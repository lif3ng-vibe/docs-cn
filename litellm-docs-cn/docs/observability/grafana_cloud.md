---
title: "LiteLLM 的 Grafana Cloud 追踪：OTLP 配置"
sidebar_label: "Grafana Cloud"
description: "通过 OTLP 把 LiteLLM AI 网关的追踪记录与 GenAI 指标发送到 Grafana Cloud，含 Basic auth 令牌配置、现成仪表板与 Prometheus 指标。"
---

# Grafana Cloud

通过 OTLP 把 LiteLLM 的追踪记录与 GenAI 指标发送到 [Grafana Cloud](https://grafana.com/products/cloud/)

## 前置要求

- 一个 Grafana Cloud stack
- 一个具备 `traces:write` 与 `metrics:write` 权限范围的访问策略令牌，来自 **Connections > Add new connection > OpenTelemetry (OTLP)**
- 你所在 stack 的 OTLP 端点与数字实例 ID，显示在同一页面上

## 配置

Grafana Cloud 使用 HTTP Basic 认证验证 OTLP：用户名是实例 ID，密码是令牌。先构造好凭据：

```shell
echo -n "<instance-id>:<access-policy-token>" | base64
```

把 LiteLLM 指向该网关：

```shell title=".env"
LITELLM_OTEL_V2=true
LITELLM_OTEL_INTEGRATION_ENABLE_METRICS=true

OTEL_EXPORTER="otlp_http"
OTEL_ENDPOINT="https://otlp-gateway-prod-us-west-0.grafana.net/otlp"
OTEL_HEADERS="Authorization=Basic%20<base64-from-above>"
```

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["otel"]

callback_settings:
  otel:
    attributes:
      include_list:
        - gen_ai.operation.name
        - gen_ai.system
        - gen_ai.request.model
        - gen_ai.framework
        - metadata.user_api_key_team_id
```

`include_list` 把指标属性限制在有限的集合内，这正是 `rate()` 与 `increase()` 能够顺利聚合、且活跃序列数保持较低的原因。在发送生产流量之前就把它设置好。它只作用于指标，因此追踪记录仍保留完整属性集；黑名单形式见 [控制指标属性基数](./opentelemetry_v2#control-metric-attribute-cardinality)

启动代理并发送一个请求。追踪记录会进入 Tempo，指标进入托管的 Prometheus，两者都可以在 Explore 中查询

:::info[为什么是 `Basic%20` 而不是 `Basic `]

`OTEL_HEADERS` 遵循 OTLP 规范，其值按 [W3C Baggage](https://www.w3.org/TR/baggage/#baggage-http-header-format) 格式编码，因此空格写作 `%20`。Grafana Cloud 的设置页面给你的正是这种形式的值。字面空格也可以正常工作

:::

只发送追踪记录时，去掉 `LITELLM_OTEL_INTEGRATION_ENABLE_METRICS` 即可

## 追踪记录

每个请求对应一条追踪记录：路由的服务端 span、一个 `auth` span，以及一个承载规范 [OpenTelemetry GenAI](https://opentelemetry.io/docs/specs/semconv/gen-ai/) 属性的 `chat <model>` span，涵盖模型、提供商、token 计数与延迟

![LiteLLM traces in Grafana Cloud Tempo](/img/observability/grafana_cloud_traces.png)

![gen_ai span attributes on a LiteLLM LLM-call span](/img/observability/grafana_cloud_span_attributes.png)

## 指标

指标以 OTLP 直方图的形式到达，可在 Explore 中按其 Prometheus 规范化名称查询：

| LiteLLM 指标 | 查询名称 |
|---|---|
| `gen_ai.client.operation.duration` | `gen_ai_client_operation_duration_seconds_bucket` |
| `gen_ai.client.token.usage` | `gen_ai_client_token_usage_bucket` |
| `gen_ai.usage.cost` | `gen_ai_usage_cost_USD_sum` |
| `gen_ai.server.time_to_first_token` | `gen_ai_server_time_to_first_token_seconds_bucket` |
| `gen_ai.server.time_per_output_token` | `gen_ai_server_time_per_output_token_seconds_bucket` |
| `gen_ai.client.response.duration` | `gen_ai_client_response_duration_seconds_bucket` |

![LiteLLM GenAI spend by model in Grafana Cloud](/img/observability/grafana_cloud_metrics.png)

![LiteLLM token throughput by model in Grafana Cloud](/img/observability/grafana_cloud_token_rate.png)

## 仪表板

LiteLLM 在 [cookbook/litellm_proxy_server/grafana_dashboard/dashboard_genai_otel](https://github.com/BerriAI/litellm/tree/main/litellm/integrations/prometheus_helpers/grafana_dashboards/dashboard_genai_otel) 提供了针对这些指标的仪表板。通过 **Dashboards > New > Import** 导入 JSON，并选择你的 Prometheus 数据源

内容包括花费、token、请求数与 p95 时长的统计卡片，随后是请求速率、每小时花费、按输入与输出拆分的 token 吞吐量，以及 p95 时长、首 token 时间与提供商生成耗时，全部按模型拆分

![LiteLLM GenAI dashboard in Grafana Cloud](/img/observability/grafana_cloud_litellm_dashboard.png)

## Prometheus 指标

OTLP 路径覆盖的是每个请求的 GenAI 遥测。LiteLLM 的运维指标（预算、速率限制、部署健康度、花费）位于代理的 `/metrics` 端点上，需要通过抓取才能到达 Grafana Cloud。把 [Grafana Alloy](https://grafana.com/docs/alloy/latest/) 指向代理：

```alloy title="config.alloy"
prometheus.scrape "litellm" {
  targets      = [{__address__ = "litellm-proxy:4000"}]
  bearer_token = "<litellm-api-key>"
  forward_to   = [prometheus.remote_write.grafana_cloud.receiver]
}

prometheus.remote_write "grafana_cloud" {
  endpoint {
    url = "https://prometheus-prod-<region>.grafana.net/api/prom/push"
    basic_auth {
      username = "<instance-id>"
      password = "<access-policy-token>"
    }
  }
}
```

`/metrics` 默认要求 LiteLLM API 密钥，`bearer_token` 提供的正是它；在 `litellm_settings` 下设置 `require_auth_for_metrics_endpoint: false` 可以让它无需认证即可访问。多 worker 部署需要设置 `PROMETHEUS_MULTIPROC_DIR`，这样各 worker 才能上报合并后的视图

以与 OTLP 相同的方式约束标签集合：

```yaml title="config.yaml"
litellm_settings:
  prometheus_metrics_config:
    - group: "core"
      metrics:
        - "litellm_proxy_total_requests_metric"
        - "litellm_spend_metric"
      include_labels:
        - "model"
        - "team"
```

完整的指标参考以及 LiteLLM 为它们维护的仪表板，见 [Prometheus 指标](../proxy/prometheus)
