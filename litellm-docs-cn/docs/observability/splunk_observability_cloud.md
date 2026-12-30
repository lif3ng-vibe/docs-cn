---
title: "LiteLLM 的 Splunk Observability Cloud 追踪"
sidebar_label: "Splunk Observability Cloud"
description: "通过 otel 回调与标准 OTLP 环境变量，把 LiteLLM AI 网关的追踪记录发送到 Splunk Observability Cloud，并加以验证。"
---

# Splunk Observability Cloud

使用内置的 **`otel`** 回调与标准 OpenTelemetry OTLP 环境变量，把 LiteLLM 追踪记录发送到 [Splunk Observability Cloud](https://www.splunk.com/en_us/products/observability-cloud.html)。

LiteLLM 采用与 [OpenTelemetry 集成](./opentelemetry_integration.md)相同的 OpenTelemetry 路径。Splunk 的 OTLP/HTTP 追踪摄取 URL 使用 **`/v2/trace/otlp`**（而不是 **`/v1/traces`**）；LiteLLM 会规范化通用的 collector URL，但会**保留** Splunk 风格的 `/v2/trace/otlp` 端点，确保 span 正确送达 Splunk。

## 视频演示

<iframe width="840" height="500" src="https://www.loom.com/embed/9dc21b753bbe4f6fb3c1b44c06e39c20" frameBorder="0" allowFullScreen title="LiteLLM Splunk Observability Cloud OTEL demo"></iframe>

也可以[在 Loom 上观看](https://www.loom.com/share/9dc21b753bbe4f6fb3c1b44c06e39c20)。

## 前置要求

1. 一个 Splunk Observability Cloud 账号，以及一个**摄取访问令牌**（用作 `X-SF-Token`）。
2. 从 Splunk Observability Cloud 界面或文档获取你的 **realm**（例如 `eu1`、`us0`）。

## LiteLLM 代理

流程与 [Datadog Logs](./datadog#datadog-logs) 等集成相同：先配置 **`config.yaml`**，再设置环境变量，然后启动代理。

**第 1 步**：在 `config.yaml` 中启用 OpenTelemetry 回调：

```yaml
litellm_settings:
  callbacks: ["otel"]
```

**第 2 步**：设置以下 OTLP 环境变量。

你可以从进程环境、`.env` 文件或 `config.yaml` 中代理的 **`environment_variables`** 配置块加载它们（[配置字段](/docs/proxy/configs)）。

| 用途 | 变量 |
|--------|----------|
| 追踪摄取 URL（Splunk OTLP/HTTP） | `OTEL_EXPORTER_OTLP_ENDPOINT` — 例如 `https://ingest.<realm>.observability.splunkcloud.com/v2/trace/otlp` |
| 认证 | `OTEL_EXPORTER_OTLP_HEADERS` 或 `OTEL_HEADERS` — 例如 `X-SF-Token=<your-access-token>`（多个请求头时用逗号分隔的 `key=value` 对） |
| 协议 | `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf` 用于 OTLP/HTTP（仅当目标是 gRPC OTLP 端点时才用 `grpc`） |
| 可选的资源命名 | `OTEL_SERVICE_NAME`、`OTEL_ENVIRONMENT_NAME` 等 |

**优先级**：`OTEL_EXPORTER_OTLP_PROTOCOL` 会先于旧版 `OTEL_EXPORTER` 读取。两者都设置时，OTLP 协议变量优先。两者都设置时，`OTEL_EXPORTER_OTLP_ENDPOINT` 优先于 `OTEL_ENDPOINT`。

```shell
OTEL_EXPORTER_OTLP_ENDPOINT="https://ingest.eu1.observability.splunkcloud.com/v2/trace/otlp"
OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
OTEL_EXPORTER_OTLP_HEADERS="X-SF-Token=<your-ingest-access-token>"
OTEL_SERVICE_NAME="litellm-proxy"
```

**第 3 步**：启动代理：

```bash
litellm --config /path/to/config.yaml
```

## 验证追踪记录

1. 在 Splunk Observability Cloud 中，打开 **APM** / **Traces**（产品名称可能因版本而异）。
2. 按服务名过滤（`OTEL_SERVICE_NAME`，未设置时默认为 `litellm`）。
3. 可选：在 LiteLLM 的环境中设置 `DEBUG_OTEL=True`，让导出器问题在日志中显形（参见 [OpenTelemetry 故障排查](/docs/observability/opentelemetry_integration#not-seeing-traces-land-on-integration)）。

## 另见

- [OpenTelemetry：追踪 LLM](./opentelemetry_integration.md)
- [Splunk Observability Cloud：OTLP 导出器](https://docs.splunk.com/observability/en/gdi/opentelemetry/opentelemetry.html)（供应商文档）
