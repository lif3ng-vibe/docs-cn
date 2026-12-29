---
title: "LiteLLM AI 网关的 Parseable 追踪"
sidebar_label: "Parseable"
description: "从 Python SDK 或 AI 网关经 OpenTelemetry 把 LiteLLM 的追踪、日志与指标发送到 Parseable，并提供用量、Token 与成本仪表板。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Parseable

Parseable 为 [LiteLLM SDK](https://www.parseable.com/docs/ingest-data/ai-agents/litellm-sdk) 与 [LiteLLM Gateway](https://www.parseable.com/docs/ingest-data/gateways/litellm) 提供了配置指南。

## 概览

通过 OpenTelemetry 把 LiteLLM 的追踪、日志与指标发送到 [Parseable](https://www.parseable.com/)。SDK 集成记录调用 LiteLLM 的 Python 应用所产生的遥测数据。Gateway 集成记录网关的追踪与 Prometheus 指标，覆盖路由、失败、花费、Token 用量、速率限制与基础设施依赖。

两种集成都会通过一个 OpenTelemetry Collector 发送遥测数据。Collector 保存 Parseable 凭据，并把追踪、日志与指标路由到各自独立的数据集。

## 前置要求

你需要一个正在运行的 Parseable 实例、一个具备摄取权限的 Parseable API 密钥、一个 LiteLLM 可访问的 OpenTelemetry Collector，以及一个模型提供商 API 密钥。

## 监控 LiteLLM

当你的 Python 应用直接 import 并调用 LiteLLM 时，选择 LiteLLM SDK。当应用通过一个中心化的 LiteLLM 端点发送请求时，选择 LiteLLM Gateway。

<Tabs>
<TabItem value="LiteLLM SDK" label="LiteLLM SDK" default>

为追踪、日志与指标分别创建独立的 Parseable 数据集，然后配置 OpenTelemetry Collector 转发每一种信号。数据集与 Collector 的配置见 [Parseable LiteLLM SDK 指南](https://www.parseable.com/docs/ingest-data/ai-agents/litellm-sdk)。

<Tabs>
<TabItem value="No Code" label="No Code (Recommended)" default>

**第 1 步**：安装 LiteLLM 与 OpenTelemetry 相关包。

```bash
pip install litellm \
  opentelemetry-api \
  opentelemetry-sdk \
  opentelemetry-exporter-otlp
```

**第 2 步**：在调用 LiteLLM 之前启用 OpenTelemetry 回调。

```python
import litellm

litellm.callbacks = ["otel"]
```

**第 3 步**：把 LiteLLM 指向 OpenTelemetry Collector。

```bash
export OTEL_EXPORTER="otlp_http"
export OTEL_ENDPOINT="http://localhost:4318"
export OTEL_SERVICE_NAME="litellm-sdk"
export LITELLM_OTEL_V2="true"
export LITELLM_OTEL_INTEGRATION_ENABLE_METRICS="true"
export LITELLM_OTEL_INTEGRATION_ENABLE_EVENTS="true"
export USE_OTEL_LITELLM_REQUEST_SPAN="true"
export OTEL_SEMCONV_STABILITY_OPT_IN="gen_ai_latest_experimental"
export OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT="no_content"
```

`LITELLM_OTEL_INTEGRATION_ENABLE_EVENTS` 会把 GenAI 事件以日志形式导出。`USE_OTEL_LITELLM_REQUEST_SPAN` 与 `OTEL_SEMCONV_STABILITY_OPT_IN` 会创建 Parseable 仪表板查询所用到的 `CLIENT` span。

**第 4 步**：运行应用。

```python
import litellm

litellm.callbacks = ["otel"]

response = litellm.completion(
    model="openai/{{openai_small}}",
    messages=[{"role": "user", "content": "What is observability?"}],
)

print(response.choices[0].message.content)
```

</TabItem>

<TabItem value="Code" label="Code">

当你需要启用 GenAI 事件与指标，或者控制消息捕获与语义约定设置时，请使用基于代码的配置。

**第 1 步**：安装 LiteLLM 与 OpenTelemetry 相关包。

```bash
pip install litellm \
  opentelemetry-api \
  opentelemetry-sdk \
  opentelemetry-exporter-otlp
```

**第 2 步**：配置 LiteLLM 的 OpenTelemetry 回调。

```python
import litellm

litellm.callbacks = ["otel"]
```

**第 3 步**：发起一次 LiteLLM 请求。

```python
response = litellm.completion(
    model="openai/{{openai_small}}",
    messages=[
        {"role": "user", "content": "Explain distributed tracing."}
    ],
    metadata={"mask_input": True, "mask_output": True},
)

print(response.choices[0].message.content)
```

`USE_OTEL_LITELLM_REQUEST_SPAN=true` 会为每个 SDK 请求创建一个模型调用 span。`OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT="no_content"` 与请求级掩码会确保原始提示词与响应不进入导出的遥测数据。

</TabItem>
</Tabs>

## 在 Parseable 中查看追踪、日志与指标

从 Traces 页面打开 `<sdk-traces-dataset>`，从 Logs 页面打开 `<sdk-logs-dataset>`，从 Metrics 页面打开 `<sdk-metrics-dataset>`。SDK 指标包括请求时长、Token 用量、成本与流式延迟。

[Parseable SDK 指南](https://www.parseable.com/docs/ingest-data/ai-agents/litellm-sdk)提供了 Collector 管道、数据集表头、SQL 查询与故障排查步骤。

## 仪表板

[LiteLLM SDK Observability 仪表板](https://github.com/parseablehq/dashboards/blob/main/litellm-sdk-observability/litellm-sdk-observability-sql.json)包含九个部分共 50 个面板。它的 SQL 查询把 LiteLLM 的日志、追踪与指标结合起来，覆盖请求健康度、延迟、Token 用量、花费与遥测质量。

在 Parseable 中导入该 JSON 模板。把 **Logs Dataset** 设为 `<sdk-logs-dataset>`，**Traces Dataset** 设为 `<sdk-traces-dataset>`，**Metrics Dataset** 设为 `<sdk-metrics-dataset>`。用 Service、Environment、Request Model、Provider 与 Log Level 变量来筛选仪表板面板。

### 模型与用量

Models and Usage 部分展示模型与提供商分布、流式用量、场景分布与 SDK 清单。可以用它比较各模型的流量，并确认哪些服务与 SDK 版本在产生遥测数据。

![LiteLLM SDK models and usage dashboard in Parseable](https://raw.githubusercontent.com/parseablehq/dashboards/main/litellm-sdk-observability/assets/ModelsAndUsage.png)

### Token 与成本

Tokens and Cost 部分展示输入与输出 Token 消耗、按模型随时间变化的花费，以及模型经济性。可以用它找出高用量模型，并把 Token 量与记录到的花费做对比。

![LiteLLM SDK tokens and cost dashboard in Parseable](https://raw.githubusercontent.com/parseablehq/dashboards/main/litellm-sdk-observability/assets/TokensAndCost.png)

其余部分覆盖 Traffic and Reliability、Performance and Latency、Cost and FinOps、Logs、Trace Explorer 与 Metrics and Telemetry。导入与自定义说明见 [Parseable Dashboards](https://www.parseable.com/docs/user-guide/dashboards)。

</TabItem>

<TabItem value="LiteLLM Gateway" label="LiteLLM Gateway">

Gateway 把 OpenTelemetry 追踪发送到 Collector，并在 `/metrics` 暴露网关指标供 Collector 抓取。数据集与 Collector 的配置见 [Parseable LiteLLM Gateway 指南](https://www.parseable.com/docs/ingest-data/gateways/litellm)。

**第 1 步**：安装 LiteLLM Gateway 与遥测相关包。

```bash
pip install "litellm[proxy]" \
  opentelemetry-api \
  opentelemetry-sdk \
  opentelemetry-exporter-otlp-proto-http \
  opentelemetry-instrumentation-fastapi \
  prometheus-client==0.20.0
```

**第 2 步**：在 `config.yaml` 中启用 OpenTelemetry 与 Prometheus 回调。

```yaml
litellm_settings:
  callbacks:
    - otel
    - prometheus

callback_settings:
  otel:
    attributes:
      exclude_list:
        - hidden_params
        - metadata.requester_metadata
        - metadata.requester_ip_address
        - metadata.spend_logs_metadata
        - metadata.mcp_tool_call_metadata
        - metadata.vector_store_request_metadata
        - metadata.prompt_management_metadata
```

这份属性排除列表可以避免请求级元数据制造高基数的指标序列。

**第 3 步**：把 LiteLLM 指向 OpenTelemetry Collector。

```bash
export LITELLM_MASTER_KEY="<litellm-master-key>"
export LITELLM_OTEL_V2="true"
export LITELLM_OTEL_INTEGRATION_ENABLE_METRICS="true"
export USE_OTEL_LITELLM_REQUEST_SPAN="true"
export OTEL_SEMCONV_STABILITY_OPT_IN="gen_ai_latest_experimental"
export OTEL_EXPORTER="otlp_http"
export OTEL_ENDPOINT="http://localhost:4318"
export OTEL_SERVICE_NAME="litellm-gateway"
export OTEL_ENVIRONMENT_NAME="production"
export OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT="no_content"
```

在 LiteLLM 与 Collector 的 Prometheus receiver 中使用同一个 `LITELLM_MASTER_KEY`。请求 span 与语义约定设置会创建 Parseable 仪表板查询所用到的 `CLIENT` span。

**第 4 步**：启动 Gateway。

```bash
litellm --config config.yaml --port 4000
```

配置 Collector 通过 OTLP/HTTP 接收追踪，并使用 LiteLLM 主密钥抓取 `http://<litellm-host>:4000/metrics`。把追踪发送到 Parseable 的 `<gateway-traces-dataset>`，把指标发送到 `<gateway-metrics-dataset>`。

## 在 Parseable 中查看追踪与指标

从 Traces 页面打开 `<gateway-traces-dataset>`，查看请求路径、路由、防护栏、缓存或数据库活动以及提供商调用。从 Metrics 页面打开 `<gateway-metrics-dataset>`，查看 GenAI 指标与 LiteLLM Prometheus 指标。

## 仪表板

[LiteLLM Proxy Observability 仪表板](https://github.com/parseablehq/dashboards/blob/main/litellm-proxy-observability/litellm-proxy-observability-mixed.json)包含七个部分共 52 个面板。它把 SQL 追踪查询与 PromQL 网关指标结合起来，覆盖请求健康度、延迟、Token、花费、模型行为与部署健康度。

在 Parseable 中导入该 JSON 模板。把 **Trace Dataset** 设为 `<gateway-traces-dataset>`，把 **Metrics Dataset** 设为 `<gateway-metrics-dataset>`。

### 网关概览

Overview 部分展示请求数、追踪错误率、总 Token 数、总花费、平均请求延迟、P95 请求延迟与 P95 首 Token 时间。它还包括在途请求面板与按模型的请求量面板。用这些信号来选择后续要看的部分：Traffic and Reliability、Latency、Tokens and Cost、Cost and FinOps、Models and Usage 或 Trace Explorer。

![LiteLLM Gateway Observability dashboard in Parseable](https://raw.githubusercontent.com/parseablehq/dashboards/main/litellm-proxy-observability/assets/Overview.png)

### 模型与用量

Models and Usage 部分展示模型与提供商分布、结束原因、流式用量与服务清单。其中的 Model Performance and Cost 表对比每个模型的调用次数、错误率、平均与 P95 延迟、Token 量与成本。

![LiteLLM Gateway models and usage dashboard in Parseable](https://raw.githubusercontent.com/parseablehq/dashboards/main/litellm-proxy-observability/assets/ModelsAndUsage.png)

### Token 与成本

Tokens and Cost 部分展示输入与输出 Token 总量、每次调用的平均成本、每次调用的平均 Token 数、Token 速率以及按模型的花费速率。其中的时序面板对比所选时间段内的 Token 消耗与模型成本。

![LiteLLM Gateway tokens and cost dashboard in Parseable](https://raw.githubusercontent.com/parseablehq/dashboards/main/litellm-proxy-observability/assets/TokensAndCost.png)

导入与自定义说明见 [Parseable Dashboards](https://www.parseable.com/docs/user-guide/dashboards)。

</TabItem>
</Tabs>
