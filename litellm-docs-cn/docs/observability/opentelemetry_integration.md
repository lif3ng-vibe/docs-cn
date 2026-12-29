---
title: "LiteLLM 的 OpenTelemetry 追踪：v1 配置"
sidebar_label: "OpenTelemetry v1"
description: "用 v1 集成把 LiteLLM 追踪记录发送到 Jaeger、Zipkin、Datadog 等任意 OpenTelemetry collector：span 层级、traceparent 与脱敏。"
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# OpenTelemetry v1

OpenTelemetry 是一项 CNCF 可观测性标准。它可以对接任何可观测性工具，例如 Jaeger、Zipkin、Datadog、New Relic、Traceloop、Levo AI 等。

<Image img={require('../../img/traceloop_dash.png')} />

:::tip[Looking for full-request tracing?]

LiteLLM 代理有一个更新的、可选加入的 **[OpenTelemetry v2](./opentelemetry_v2)** 集成：它为每次请求生成一条追踪记录（HTTP → 认证 → 防护栏 → LLM 调用 → 数据库写入），遵循官方 GenAI 语义约定，并为 Arize、Phoenix、Langfuse、Weave 等提供预设。用 `LITELLM_OTEL_V2=true` 启用。

:::

:::note[Change in v1.81.0]

从 v1.81.0 起，请求/响应默认作为属性设置在父级 `Received Proxy Server Request` span 上，**不再**有独立的 `litellm_request` span，除非你显式选择加入。要恢复嵌套的 `litellm_request` span，请设置 `USE_OTEL_LITELLM_REQUEST_SPAN=true`。完整情况见 [Span 层级](#span-hierarchy)；何时翻转这个开关见[为什么看不到 `litellm_request` span？](#why-dont-i-see-a-litellm_request-span)。

:::

## 快速上手

安装 OpenTelemetry SDK：

```
uv add opentelemetry-api opentelemetry-sdk opentelemetry-exporter-otlp
```

设置环境变量（不同供应商可能需要不同变量）：


<Tabs>

<TabItem value="traceloop" label="Log to Traceloop Cloud">

```shell
OTEL_EXPORTER="otlp_http"
OTEL_ENDPOINT="https://api.traceloop.com"
OTEL_HEADERS="Authorization=Bearer%20<your-api-key>"
```

</TabItem>

<TabItem value="otel-col" label="Log to OTEL HTTP Collector">

```shell
OTEL_EXPORTER_OTLP_ENDPOINT="http://0.0.0.0:4318"
OTEL_EXPORTER_OTLP_PROTOCOL=http/json
OTEL_EXPORTER_OTLP_HEADERS="api-key=key,other-config-value=value"
```

</TabItem>

<TabItem value="otel-col-grpc" label="Log to OTEL GRPC Collector">

```shell
OTEL_EXPORTER_OTLP_ENDPOINT="http://0.0.0.0:4318"
OTEL_EXPORTER_OTLP_PROTOCOL=grpc
OTEL_EXPORTER_OTLP_HEADERS="api-key=key,other-config-value=value"
```

> 注意：OTLP gRPC 需要 `grpcio`。用 `uv add "litellm[grpc]"`（或 `grpcio`）安装。

</TabItem>

<TabItem value="laminar" label="Log to Laminar">

```shell
OTEL_EXPORTER="otlp_grpc"
OTEL_ENDPOINT="https://api.lmnr.ai:8443"
OTEL_HEADERS="authorization=Bearer <project-api-key>"
```

> 注意：OTLP gRPC 需要 `grpcio`。用 `uv add "litellm[grpc]"`（或 `grpcio`）安装。

</TabItem>

<TabItem value="splunk" label="Splunk Observability Cloud">

```shell
OTEL_EXPORTER_OTLP_ENDPOINT="https://ingest.<realm>.observability.splunkcloud.com/v2/trace/otlp"
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
OTEL_EXPORTER_OTLP_HEADERS="X-SF-Token=<your-ingest-access-token>"
OTEL_SERVICE_NAME="litellm-proxy"
```

**LiteLLM 代理**的配置、摄取令牌格式与追踪验证，见 **[Splunk Observability Cloud (OpenTelemetry)](/docs/observability/splunk_observability_cloud)**。

</TabItem>

</Tabs>

只需 1 行代码，即可用 OpenTelemetry 立刻把你的 LLM 响应记录到**所有提供商**：

```python
litellm.callbacks = ["otel"]
```

## Span 层级 {#span-hierarchy}

LiteLLM 代理处理的每个 LLM 请求都会产生一棵以 `Received Proxy Server Request` 为根的 span 树。下文中的条件性 span 只有在对应开关被设置、或对应功能被使用时才会发出。

```
Received Proxy Server Request                      (SpanKind.SERVER, root)
│
├── litellm_request                                (INTERNAL, only when USE_OTEL_LITELLM_REQUEST_SPAN=true)
│   ├── raw_gen_ai_request                         (INTERNAL — provider request/response, content-capture-gated)
│   └── guardrail                                  (INTERNAL — one per executed guardrail)
│
├── raw_gen_ai_request                             (INTERNAL — when litellm_request is collapsed into the root)
├── guardrail                                      (INTERNAL — when litellm_request is collapsed into the root)
│
├── auth, router, self, proxy_pre_call,            (INTERNAL — service-hook spans, see below)
│   redis, postgres, batch_write_to_db
│
└── Failed Proxy Server Request                    (INTERNAL — only on exception)
```

在 **semconv 模式**（`OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`）下，LLM 调用 span 创建时的名称变为 `{operation} {model}`（例如 `chat {{openai_large}}`），类型为 `SpanKind.CLIENT`，且 `raw_gen_ai_request` 会被抑制。是否发出该 span 仍由同一个 `USE_OTEL_LITELLM_REQUEST_SPAN` 开关决定。见[选择启用最新 GenAI 语义约定](#opt-in-to-latest-genai-semantic-conventions)。

SDK（无代理）在不存在父级上下文时会以 `litellm_request` 作为根；纯 SDK 使用中不存在 `Received Proxy Server Request` span。

### Span 名称参考

| Span 名称 | Span 类型 | 父级 | 何时发出 |
|---|---|---|---|
| `Received Proxy Server Request` | `SERVER` | 根（或外部 `traceparent`，如果存在） | 每个发往 LiteLLM 代理的 HTTP 请求一次 |
| `litellm_request` | `INTERNAL` | 代理根（代理）或根（SDK） | `USE_OTEL_LITELLM_REQUEST_SPAN=true`（代理）或不存在父级上下文（SDK）时。semconv 模式下被 `{operation} {model}` 取代 |
| `raw_gen_ai_request` | `INTERNAL` | 存在时为 `litellm_request`，否则为代理根 | 每次上游提供商调用一个。在 `llm.{provider}.*` 下携带提供商原生的请求/响应。semconv 模式下以及消息内容捕获被禁用时抑制 |
| `guardrail` | `INTERNAL`（OpenInference kind = `guardrail`） | 存在时为 `litellm_request`，否则为代理根 | 每次防护栏执行（调用前、调用中或调用后）一个 span |
| `Failed Proxy Server Request` | `INTERNAL` | 代理根 | 代理在完成请求之前抛出异常时 |
| `{route}`（例如 `/user/info`、`/key/info`） | `INTERNAL` | 代理根 | 管理端点调用（非 LLM 代理路由） |
| `auth`、`router`、`self`、`proxy_pre_call`、`redis`、`postgres`、`batch_write_to_db`、`reset_budget_job`、`pod_lock_manager` | `INTERNAL` | 代理根 | 服务钩子 span——见下文 |

### 服务钩子 span（又称 "infrastructure" span） {#service-hook-spans-aka-infrastructure-spans}

LiteLLM 有一个单独的钩子（`async_service_success_hook` / `async_service_failure_hook`），用于记录路由器、认证检查、Redis、Postgres 以及代理调用前管线等内部子系统的耗时。当 OTEL 集成处于活动状态且上下文中存在父级 span 时，这些钩子各自会创建一个 INTERNAL 子 span。

span 的**名称就是 `ServiceTypes` 枚举值**（`auth`、`router`、`self`、`proxy_pre_call`、`redis`、`postgres` 等）。完整集合定义在 `litellm/types/services.py` 中。`self` 是 LiteLLM SDK 自身（例如 `make_openai_chat_completion_request` 的耗时）；`router` 在一次请求中可能出现多次（一次对应 `async_get_available_deployment`，一次对应外层的 `acompletion`）。

每个服务钩子 span 携带：

| 属性 | 值 |
|---|---|
| `service` | 服务枚举值（例如 `"router"`、`"redis"`） |
| `call_type` | 具体操作（例如 `"async_get_available_deployment"`、`"acompletion"`、`"add_litellm_data_to_request"`） |
| `error` | 仅在失败 span 上设置 |
| （自定义 event_metadata） | 调用方附加的任意内容 |

这些 span 是**运维/基础设施 span**，不是 GenAI 语义 span。它们对 SRE 级别的调试很有用（LiteLLM 内部的时间花在哪里？），但它们**不**携带 `gen_ai.*` 属性。如果你只想在后端看到 AI 语义 span，请按 `gen_ai.system` 的存在与否（或按 span 名称）过滤。

目前**没有可以单独禁用某个服务钩子 span 的环境变量**。如果需要过滤它们，请在 OTLP collector / 后端那一层做（例如通过一个按 `name` 丢弃的尾采样器）。

### 为什么看不到 `litellm_request` span？ {#why-dont-i-see-a-litellm_request-span}

**v1.81.0** 起行为有变。默认情况下 `USE_OTEL_LITELLM_REQUEST_SPAN=false`，代理会把 `litellm_request` span 合并进父级 `Received Proxy Server Request` span，把它的 `gen_ai.*` 属性改设到父级上。这样做：

- 避免在父子 span 之间重复属性。
- 减少 span 数量（以及存储成本），每次请求约省 1 个 span。
- 在父级上下文已存在时保持追踪浅层。

要恢复旧行为（每个 LLM 调用都有自己的 `litellm_request` span，作为代理根 span 的子级），请设置：

```shell
USE_OTEL_LITELLM_REQUEST_SPAN=true
```

以下情况适合开启：

- 一次 HTTP 请求发起多次 `litellm.completion` 调用，而默认行为下最后一次调用的属性会覆盖共享父级上较早的属性。
- 你想给 `raw_gen_ai_request` 与 `guardrail` 子级一个干净的父级，而不是 HTTP 请求 span。
- 你后端的 UI 是围绕 `litellm_request` 这类 AI 语义 span 名称构建的。

这**不是回归**；该变更是有意的。这个开关在每次请求时都会重新读取，因此无需重启即可翻转。

在 semconv 模式（`OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`）下，是否发出 LLM 调用 span 仍由同一个 `USE_OTEL_LITELLM_REQUEST_SPAN` 开关决定；semconv 模式只改变 span 的名称（变为 `{operation} {model}`）、类型（变为 `CLIENT`）与子级结构。

### 上下文传播（W3C `traceparent`） {#context-propagation-w3c-traceparent}

LiteLLM 遵循 W3C Trace Context 请求头。如果你的客户端（或上游网关）发送了 `traceparent` 请求头，LiteLLM 会把 `Received Proxy Server Request` span 创建为那条外部追踪的子级，因此 LiteLLM 的 span 会内联出现在你的应用已有的分布式追踪里。

父级上下文的解析顺序（优先级从高到低）：

1. 请求 `metadata` 中显式的 `litellm_parent_otel_span`。
2. 入站的 `traceparent` HTTP 请求头（通过 `TraceContextTextMapPropagator` 提取）。
3. OTEL 全局上下文（线程局部）中当前活跃的 span。
4. 无；LiteLLM 的 span 就是根。

要让每条 LiteLLM 追踪无视入站请求头与活跃上下文、都自成一根，请设置 `OTEL_IGNORE_CONTEXT_PROPAGATION=true`。

## 运行多个 OpenTelemetry Handler

你可以在同一个进程里运行多个 OpenTelemetry handler，例如一个通用 OTLP 导出器搭配一个后端专属的子类。给第一个之后的每个 handler 设置 `skip_set_global=True`，让每个都拥有自己私有的 `TracerProvider`、`MeterProvider` 与 `LoggerProvider`。这样 span、指标与日志事件只会流经该 handler 自己的导出器。

```python
import litellm
from litellm.integrations.opentelemetry import OpenTelemetry, OpenTelemetryConfig

# Primary handler. Claims the global TracerProvider.
primary = OpenTelemetry(config=OpenTelemetryConfig(
    exporter="otlp_http",
    endpoint="https://your-collector/v1/traces",
))

# Secondary handler. Has its own private providers.
secondary = OpenTelemetry(config=OpenTelemetryConfig(
    exporter="otlp_http",
    endpoint="https://second-collector/v1/traces",
    skip_set_global=True,
))

litellm.callbacks = [primary, secondary]
```

初始化顺序无关紧要。无论哪个先构造，两个 handler 都会收到各自的 span。

### 跨 collector 的行为（例如 LangSmith + 通用 OTEL）

当两个会产生 OTEL 的集成同时活动时，例如一个定制过的 LangSmith OTEL handler 加上通用 `otel` 导出器，二者都遵循相同的 `traceparent` 传播规则与相同的父级解析顺序（见[上下文传播](#context-propagation-w3c-traceparent)）。只要其中一个 handler 使用了 `skip_set_global=True`，两者就会：

- 对同一请求看到相同的 `trace_id`。
- 发出相同的 span 层级（`Received Proxy Server Request` → 启用时为 `litellm_request` → `raw_gen_ai_request` / `guardrail`）。
- 只在 span 发往哪个导出器上有所不同。

如果一个定制的 LangSmith OTEL handler 被配置为仅当请求带有 `traceparent` 时才挂载 `litellm_request`（否则什么都不做），通用 OTEL handler 仍会发出它的完整层级。这两个视图仍可各自独立阅读，因为 span 名称与属性完全相同。

## 捕获消息内容

LiteLLM 使用标准的 `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` 环境变量来控制是否捕获提示词与补全，以及在哪里捕获：

```shell
# Do not capture message content
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=NO_CONTENT

# Capture content on span attributes only
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=SPAN_ONLY

# Capture content on event attributes only
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=EVENT_ONLY

# Capture content on both spans and events
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=SPAN_AND_EVENT
```

也接受布尔形式：`true` 映射为 `EVENT_ONLY`，`false` 映射为 `NO_CONTENT`。

### 每个 handler 的内容策略 {#per-handler-content-policy}

运行多个 OpenTelemetry handler 时，可以在每个 `OpenTelemetryConfig` 上设置 `capture_message_content`，让各 handler 采用不同的内容策略。例如，把完整提示词发给一个调试后端，同时从一个合规导向的 OTLP collector 中剥离内容：

```python
import litellm
from litellm.integrations.opentelemetry import OpenTelemetry, OpenTelemetryConfig

stripped = OpenTelemetry(config=OpenTelemetryConfig(
    exporter="otlp_http",
    endpoint="https://compliance-collector/v1/traces",
    capture_message_content="NO_CONTENT",
))

verbose = OpenTelemetry(config=OpenTelemetryConfig(
    exporter="otlp_http",
    endpoint="https://debug-collector/v1/traces",
    capture_message_content="SPAN_AND_EVENT",
    skip_set_global=True,
))

litellm.callbacks = [stripped, verbose]
```

解析顺序（优先级从高到低）：

1. `litellm.turn_off_message_logging=True` 强制 `NO_CONTENT`（动态总开关；覆盖以下所有项）。
2. `OpenTelemetryConfig.capture_message_content`（按 handler 的字段，在 handler 初始化时采样）。
3. `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` 环境变量（在 handler 初始化时采样）。
4. 旧的按实例 `message_logging` 标志，默认 `True`，映射为 `SPAN_AND_EVENT`。

## 选择启用最新 GenAI 语义约定 {#opt-in-to-latest-genai-semantic-conventions}

设置 `OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental` 可以发出遵循[最新 OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-spans/)的 span：

```shell
OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
```

这会改变 LLM 调用 span 的名称、类型与结构，抑制非标准的 `raw_gen_ai_request` 子 span，在 `gen_ai.system` 旁边添加 `gen_ai.provider.name` 属性，在存在时填充更多请求与缓存 Token 属性，并把逐消息的事件合并为单个 `gen_ai.client.inference.operation.details` 事件。逐行的差异见下文的 [Spans 参考](#spans-reference)与 [属性参考](#attributes-reference)。

`OpenTelemetryConfig.semconv_stability_opt_in`（一组 `OTELSemconvCategory` 值，例如 `{OTELSemconvCategory.GEN_AI_LATEST_EXPERIMENTAL}`）是程序化的等价物，并与环境变量取并集。该开关按 OTEL 规范支持逗号分隔多个值。

## 从 OpenTelemetry 日志中抹除消息与响应内容

### 从所有 OpenTelemetry 日志中抹除消息与响应

设置 `litellm.turn_off_message_logging=True`。这会阻止消息与响应被记录到 OpenTelemetry，但请求元数据仍会被记录。

### 从特定的 OpenTelemetry 日志中抹除消息与响应

OpenTelemetry 日志器不读取 Langfuse 的 `mask_input`、`mask_output` 或 `update_trace_keys` 元数据键，因此在请求上传入它们并不会让消息内容离开 span。要让内容不进入某个特定的 OpenTelemetry handler，请给它单独设置 `capture_message_content="NO_CONTENT"`（见[每个 handler 的内容策略](#per-handler-content-policy)），或设置 `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=NO_CONTENT`

## 故障排查

### 我看不到 `litellm_request` span

这是 v1.81.0+ 默认行为（`USE_OTEL_LITELLM_REQUEST_SPAN=false`）下的预期结果：代理根 span 吸收了 LLM 调用属性，不存在独立的 `litellm_request` span。要恢复嵌套 span，请设置 `USE_OTEL_LITELLM_REQUEST_SPAN=true`。见[为什么看不到 `litellm_request` span？](#why-dont-i-see-a-litellm_request-span)。

如果你在 semconv 模式下，LLM 调用 span 存在但被重命名为 `{operation} {model}`（例如 `chat {{openai_large}}`），请按 `gen_ai.system` 搜索，而不是按字面名称 `litellm_request`。

### 我只看到基础设施 span（`router`、`auth`、`redis`、`proxy_pre_call`）

这些是[服务钩子 span](#service-hook-spans-aka-infrastructure-spans)。它们与 AI 语义 span（`raw_gen_ai_request`、`guardrail`，以及启用时的 `litellm_request`）并行发出，而不是取而代之。如果你在追踪中任何地方都看不到 `gen_ai.*` 属性：

1. 确认 `litellm.callbacks`（或 `litellm_settings.callbacks`）包含 `"otel"`。
2. 确认请求确实命中了 `/chat/completions`（或其他 LLM）路由。管理端点（`/key/info`、`/user/info` 等）不会有 `gen_ai.*` 属性。
3. 检查是否设置了 `litellm.turn_off_message_logging=true` 或某种 `NO_CONTENT` 捕获模式，因为它们会抑制消息与原始提供商属性。
4. 设置 `USE_OTEL_LITELLM_REQUEST_SPAN=true`，让 LLM 属性落到名为 `litellm_request` 的 span 上，而不是与 HTTP 请求属性混在 `Received Proxy Server Request` 上。

### 在失败请求上追踪 LiteLLM 代理的用户/密钥/组织/团队信息

LiteLLM 在**成功与失败**的请求上都会发出 `metadata.user_api_key_*` 属性（密钥哈希、密钥别名、组织 ID、用户 ID、团队 ID）。存在 `litellm_request` span 时它们出现在其上，否则出现在 `Received Proxy Server Request` 上。

<Image img={require('../../img/otel_debug_trace.png')} />

### 追踪没有落到集成上 {#not-seeing-traces-land-on-integration}

如果你看不到追踪落到你的集成上，请在 LiteLLM 环境中设置 `DEBUG_OTEL="True"` 再试一次。

```shell
export DEBUG_OTEL="True"
```

这会把日志相关的问题输出到控制台。常见原因：

- `OTEL_EXPORTER_OTLP_ENDPOINT` 指向 HTTPS 端点，但协议是 `grpc`（或相反）。
- `OTEL_HEADERS` 缺少你后端期望的认证头。
- 防火墙/sidecar 丢弃了 4317/4318 上的出站 OTLP 流量。
- gRPC 未安装 `grpcio`（`uv add "litellm[grpc]"`）。

### span 被截断或丢弃

OTLP 导出器会分批发送 span。非常大的 `gen_ai.input.messages`/`gen_ai.output.messages`（例如数 MB 的提示词）可能在 collector 处超出默认的 OTLP 属性大小限制。两个办法：

- 把大负载移出追踪（设置 `litellm.turn_off_message_logging=true`，改用 Spend Logs / 冷存储，并通过 `metadata.cold_storage_object_key` 引用）。
- 调高 collector 的 `max_attribute_value_length` 与 OTLP receiver 的 `max_recv_msg_size_mib`。

## 控制指标属性基数 {#control-metric-attribute-cardinality}

启用指标后，每个 `gen_ai.client.*` 采样点都会打上一组公共属性，以便你按模型、提供商、密钥与团队切分直方图。默认情况下，这组属性还包括 `hidden_params` 这样的按请求字段和多个 `metadata.*` 值。它们几乎每个请求都不同，因此每一个都会让后端跟踪的时间序列数量相乘（每种不同的属性组合一条序列）。在高流量下这会引爆指标基数，某些后端（例如 Splunk Observability Cloud）会开始限流或丢弃指标。

要限制基数，可以过滤哪些属性被打到指标上。在 `callback_settings.otel` 下嵌一个 `attributes` 块，内容是 `include_list`（白名单；只发出列出的属性）或 `exclude_list`（黑名单；发出除所列之外的一切）。两者互斥，同时设置会在启动时抛出配置错误。没有 `attributes` 块时行为不变，每个属性都会发出，因此现有仪表板不受影响。

该过滤器只作用于指标。span 保留完整属性集，因此追踪依旧丰富，而指标基数保持有界。

### 丢弃高基数属性（exclude_list）

最常见的情况。保留稳定的身份属性，丢弃驱动基数的按请求数据块。

```yaml
litellm_settings:
  callbacks: ["otel"]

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

### 只发出明确的集合（include_list）

当你想要最小、最可预测的属性集时，请精确列出要保留的属性。任何未列出的属性都会从指标中剔除。

```yaml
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
        - metadata.user_api_key_org_id
```

`gen_ai.token.type` 无法被过滤。它是一个结构性的区分维度，在过滤之后才打到输入与输出 Token 序列上，以保证二者可区分；在 `include_list` 或 `exclude_list` 中列出它会在启动时被拒绝，而不是被静默忽略。

### 从 metadata 字段发出单个值

有些 `metadata.*` 字段（例如 `metadata.requester_metadata`）承载了很多值，其中一些每次请求都会变化。要保留这类字段内部的某个单一值，把它的点路径加入 `include_list`：

```yaml
callback_settings:
  otel:
    attributes:
      include_list:
        - gen_ai.request.model
        - metadata.requester_metadata.component
        - metadata.requester_metadata.context.platform
```

这样配置后，发送 `"metadata": {"component": "batch", "context": {"platform": "aws"}}` 的请求会产生带 `metadata.requester_metadata.component="batch"` 与 `metadata.requester_metadata.context.platform="aws"` 的指标，该字段里的其他内容一概不带。

路径以下面列出的某个 `metadata.*` 名称开头，后接其内部的键，用点分隔。值以字符串形式发出。若请求没有该路径，或路径指向对象或列表，该请求的指标就省略这个属性。路径只在 `include_list` 中生效；`exclude_list` 会拒绝它们，想排除就在那里排除整个字段。

每个不同的值都会创建自己的时间序列，所以要挑选取值来自较小、固定集合的值，例如组件名或区域名。`metadata.requester_metadata` 下的值来自调用方的请求，若某个值每次请求都变（例如请求 ID），就会每个请求多出一条序列。

### 有效的属性名

两份列表在启动时都会对照下面的集合做校验，且 `include_list` 还接受 [metadata 字段内部的路径](#emit-one-value-from-a-metadata-field)。未知名称会抛出配置错误，因此一个拼写错误绝不可能静默退回到发出全部属性。有效名称是 `gen_ai.*` 核心属性、`hidden_params`，以及这些 `metadata.*` 键：

- `gen_ai.operation.name`
- `gen_ai.system`
- `gen_ai.request.model`
- `gen_ai.framework`
- `hidden_params`
- `metadata.user_api_key_hash`
- `metadata.user_api_key_alias`
- `metadata.user_api_key_team_id`
- `metadata.user_api_key_org_id`
- `metadata.user_api_key_user_id`
- `metadata.user_api_key_team_alias`
- `metadata.user_api_key_user_email`
- `metadata.user_api_key_end_user_id`
- `metadata.spend_logs_metadata`
- `metadata.requester_ip_address`
- `metadata.requester_metadata`
- `metadata.prompt_management_metadata`
- `metadata.applied_guardrails`
- `metadata.mcp_tool_call_metadata`
- `metadata.vector_store_request_metadata`

## 配置参考 {#configuration-reference}

以下所有开关均从环境变量读取，除非另有说明。布尔开关接受 `true`/`false`（不区分大小写）。

### 导出器与资源

| 变量 | 默认值 | 用途 |
|---|---|---|
| `OTEL_EXPORTER`（别名：`OTEL_EXPORTER_OTLP_PROTOCOL`） | `console` | 导出器类型。常见取值：`console`、`otlp_http`、`otlp_grpc`、`http/json`、`http/protobuf`、`grpc` |
| `OTEL_ENDPOINT`（别名：`OTEL_EXPORTER_OTLP_ENDPOINT`） | 无 | OTLP 端点 URL |
| `OTEL_HEADERS`（别名：`OTEL_EXPORTER_OTLP_HEADERS`） | 无 | 逗号分隔的 `key=value,key2=value2` 请求头列表 |
| `OTEL_SERVICE_NAME` | `litellm` | 资源属性 `service.name` |
| `OTEL_ENVIRONMENT_NAME` | `production` | 资源属性 `deployment.environment` |
| `OTEL_MODEL_ID` | `OTEL_SERVICE_NAME` | 资源属性 `model_id` |
| `OTEL_TRACER_NAME` | `litellm` | Tracer 名称 |
| `LITELLM_METER_NAME` | `litellm` | Meter 名称（启用指标时） |
| `LITELLM_LOGGER_NAME` | `litellm` | Logger 名称（启用事件时） |
| `OTEL_LOGS_EXPORTER` | 无 | 启用事件时使用的日志导出器（例如 `console`） |

当 `otlp_http` 导出器与一个使用内部 CA 的 collector 通信时，它会遵循 `SSL_CERT_FILE`（CA bundle 的路径）与 `litellm_settings.ssl_verify`（`false` 关闭校验）。若已设置，OpenTelemetry SDK 自己的 `OTEL_EXPORTER_OTLP_CERTIFICATE` 仍然优先

### Span / 指标 / 事件开关

| 变量 | 默认值 | 效果 |
|---|---|---|
| `USE_OTEL_LITELLM_REQUEST_SPAN` | `false` | 强制 `litellm_request` 始终作为代理根 span 的子级发出。见[为什么看不到 `litellm_request` span？](#why-dont-i-see-a-litellm_request-span) |
| `OTEL_SEMCONV_STABILITY_OPT_IN` | 未设置 | 设为 `gen_ai_latest_experimental` 以切换到[最新 GenAI 语义约定](#opt-in-to-latest-genai-semantic-conventions)。按 OTEL 规范支持逗号分隔 |
| `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` | 未设置 → 回退到旧的 `message_logging`（默认 `True` → `SPAN_AND_EVENT`） | `NO_CONTENT` / `SPAN_ONLY` / `EVENT_ONLY` / `SPAN_AND_EVENT`。也接受布尔形式（`true`→`EVENT_ONLY`，`false`→`NO_CONTENT`） |
| `LITELLM_OTEL_INTEGRATION_ENABLE_METRICS` | `false` | 启用 OTLP 指标（TTFT、TPOT、响应时长、成本、Token 用量、操作时长） |
| `OTEL_METRIC_EXPORT_INTERVAL` | `5000` | <SinceVersion v="1.114.0" /> 指标导出频率，单位毫秒。在默认的累积（cumulative）时间性下，每个代理 worker 的导出都会重发该 worker 迄今记录的全部序列，因此把间隔调长（例如 `60000`）可以减少按数据点计费的后端需要摄取的数据点。若取值不是不小于 `1000` 的有限数值，则保留 `5000` 并记录一条警告；其他服务已设置的值对 LiteLLM 同样生效。当应用已经自建 OpenTelemetry `MeterProvider` 时，handler 会复用它，间隔由该 provider 的 reader 决定。带 `skip_set_global=True` 的 handler 会自建 reader，转而遵循此变量。`langfuse_otel` 仅在其 Langfuse 密钥未设置而回退到这些 `OTEL_*` 设置时才记录指标 |
| `LITELLM_OTEL_INTEGRATION_ENABLE_EVENTS` | `false` | 启用 OTLP 语义日志（`gen_ai.content.prompt`/`gen_ai.content.completion`，semconv 模式下为 `gen_ai.client.inference.operation.details`） |
| `OTEL_IGNORE_CONTEXT_PROPAGATION` | `false` | 为 `true` 时忽略入站 `traceparent` 请求头与任何活跃 span——每条 LiteLLM 追踪都自成一根 |
| `DEBUG_OTEL` | `false` | 把导出器与 span 创建的诊断信息打印到 stderr |
| `litellm.turn_off_message_logging`（Python 全局 / `litellm_settings.turn_off_message_logging`） | `false` | 内容捕获的总开关。抑制 `llm.{provider}.*` 原始请求/响应、`gen_ai.input.messages`、`gen_ai.output.messages` 与 `gen_ai.content.*` 日志事件。覆盖按 handler 的 `capture_message_content` |

### 按请求的 `metadata` 键

Langfuse 的 `mask_input`、`mask_output` 与 `update_trace_keys` 键对 OpenTelemetry span 无效。请用 `litellm.turn_off_message_logging` 或 `NO_CONTENT` 捕获模式来抹除内容。

| 键 | 效果 |
|---|---|
| `generation_name` | 用该值覆盖 `raw_gen_ai_request` span 的名称 |

### `OpenTelemetryConfig` 的程序化等价项

| 字段 | 默认值 | 用途 |
|---|---|---|
| `exporter` | `console` | 同 `OTEL_EXPORTER` |
| `endpoint` | 无 | 同 `OTEL_ENDPOINT` |
| `headers` | 无 | 同 `OTEL_HEADERS` |
| `enable_metrics` | `false` | 同 `LITELLM_OTEL_INTEGRATION_ENABLE_METRICS` |
| `enable_events` | `false` | 同 `LITELLM_OTEL_INTEGRATION_ENABLE_EVENTS` |
| `capture_message_content` | 环境变量 | 按 handler 覆盖；取值空间与 `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` 相同 |
| `semconv_stability_opt_in` | 空集合 | 一组 `OTELSemconvCategory` 值，与 `OTEL_SEMCONV_STABILITY_OPT_IN` 取并集 |
| `skip_set_global` | `false` | 不占用进程级全局的 `TracerProvider`/`MeterProvider`/`LoggerProvider` |
| `ignore_context_propagation` | `false` | 同 `OTEL_IGNORE_CONTEXT_PROPAGATION` |
| `attributes` | 无 | 指标属性的 include/exclude 过滤器。见[控制指标属性基数](#control-metric-attribute-cardinality) |

## 附录：Span、指标与属性参考

本附录枚举 LiteLLM 发出的每个 span、指标与 AI 语义属性，包括启用 [semconv 模式](#opt-in-to-latest-genai-semantic-conventions)后各自如何变化。

### Spans 参考 {#spans-reference}

LLM 调用 span 是 AI 语义的核心。它的名称、类型与辅助子 span 取决于 semconv 模式是否激活。

| Span | 类型 | 默认模式 | Semconv 模式 |
|---|---|---|---|
| 代理请求帧 | `SERVER` | `Received Proxy Server Request` | `Received Proxy Server Request`（不变） |
| LLM 调用 span | `INTERNAL`（默认）/ `CLIENT`（semconv） | `litellm_request`（仅当 `USE_OTEL_LITELLM_REQUEST_SPAN=true`；否则属性落在代理帧 span 上） | `{operation} {model}`（例如 `chat gpt-4`、`embeddings text-embedding-3-small`）；与默认模式相同的 `USE_OTEL_LITELLM_REQUEST_SPAN` 开关 |
| 原始提供商负载 | `INTERNAL` | `raw_gen_ai_request`（允许消息内容捕获时） | 不发出（数据落在 LLM 调用 span 与合并事件上） |
| 防护栏检查 | `INTERNAL` | 每次防护栏调用一个 span，按防护栏命名 | 不变 |
| 管理端点 | `INTERNAL` | 每次代理管理调用一个 span，按端点命名 | 不变 |

semconv 模式下发出的操作名：`chat`（默认）、`embeddings`（调用类型包含 `embedding` 时）、`text_completion`（调用类型包含 `text_completion` 时）。

### 事件参考

在配置上设置 `enable_events=True` 后，事件会落到 LiteLLM 管理的 `LoggerProvider` 上。

| 事件 | 默认模式 | Semconv 模式 |
|---|---|---|
| 逐消息提示词 | `gen_ai.content.prompt`（每条输入消息一个事件） | 被合并事件取代 |
| 逐 choice 补全 | `gen_ai.content.completion`（每个 choice 一个事件） | 被合并事件取代 |
| 合并的推理详情 | 不发出 | `gen_ai.client.inference.operation.details`（每次调用一个事件，按规范携带 `gen_ai.input.messages` 与 `gen_ai.output.messages` 数组） |

### 指标参考 {#metrics-reference}

在 `OpenTelemetryConfig` 上设置 `enable_metrics=True` 后，LiteLLM 会发出以下直方图。指标名称与 OTEL GenAI 语义约定一致。

| 指标 | 单位 | 说明 |
|---|---|---|
| `gen_ai.client.operation.duration` | `s` | 端到端操作时长，包含 LiteLLM 开销。 |
| `gen_ai.client.token.usage` | `{token}` | Token 用量。每次调用记录两个直方图（标签 `gen_ai.token.type` 为 `"input"` 或 `"output"`）。 |
| `gen_ai.usage.cost` | `USD` | 计算出的请求成本。 |
| `gen_ai.server.time_to_first_token` | `s` | 从请求开始到首个流式 Token 的时间（仅流式请求）。 |
| `gen_ai.server.time_per_output_token` | `s` | 每个输出 Token 的平均耗时（生成时间 / 补全 Token 数）。 |
| `gen_ai.client.response.duration` | `s` | LLM API 生成时间，不含 LiteLLM 开销。 |

:::note[本版本更名]

`gen_ai.usage.cost`、`gen_ai.server.time_to_first_token` 与 `gen_ai.server.time_per_output_token` 之前分别以 `gen_ai.client.token.cost`、`gen_ai.client.response.time_to_first_token` 与 `gen_ai.client.response.time_per_output_token` 发出。旧拼写不属于 GenAI 语义约定，也没有任何供应商仪表板查询它们，因此没有任何预构建内容能为 LiteLLM 的成本或延迟绘图。如果你手工基于旧名称搭建了面板或告警，请把它们指向上面的新名称

:::

每个直方图上的公共标签：`gen_ai.operation.name`、`gen_ai.request.model`、`gen_ai.framework="litellm"`。当 LiteLLM 知道调用的提供商时会加上 `gen_ai.system`，因此没有提供商信息的调用不携带 `gen_ai.system` 标签。

| 常见指标诉求 | 指标 |
|---|---|
| TTFT | `gen_ai.server.time_to_first_token` |
| TPS | 由 `1 / gen_ai.server.time_per_output_token` 推导 |
| Token 用量 | `gen_ai.client.token.usage`（按 `gen_ai.token.type` 拆分） |
| 供应商/模型延迟（不含开销） | `gen_ai.client.response.duration` |
| 供应商/模型延迟（含开销） | `gen_ai.client.operation.duration` |

### 从 Span 推导指标

即使指标未启用，下面每个指标也都可以从 span 推导。大多数仪表板正是这么做的。

| 指标 | 如何从 span 推导 |
|---|---|
| **TTFT**（首 Token 时间） | 仅限流式请求。使用专用指标 `gen_ai.server.time_to_first_token`，或通过自定义回调从请求 `kwargs` 中取 `completion_start_time`。 |
| **TPOT**（每输出 Token 时间） | 使用 `gen_ai.server.time_per_output_token` 指标，或按 `gen_ai.client.response.duration ÷ gen_ai.usage.output_tokens` 推导。 |
| **总响应时长** | `gen_ai.client.response.duration` 指标，或 LLM 调用 span 的 `end_time − start_time`（或代理根 span 减去 LiteLLM 开销——见 `hidden_params.litellm_overhead_time_ms`）。 |
| **供应商（提供商）延迟** | `raw_gen_ai_request` span 的时长（默认模式）——纯粹等待上游提供商的时间。semconv 模式下使用 `gen_ai.client.response.duration`。 |
| **LiteLLM 开销** | 代理根 span 上的 `hidden_params.litellm_overhead_time_ms`。或 `Received Proxy Server Request.duration − raw_gen_ai_request.duration`。 |
| **Token 用量** | LLM span 上的 `gen_ai.usage.input_tokens`、`gen_ai.usage.output_tokens`、`gen_ai.usage.total_tokens`（或 `gen_ai.client.token.usage` 指标）。 |
| **成本** | LLM span 上的 `gen_ai.cost.total_cost`（以及其余 `gen_ai.cost.*`）；或 `gen_ai.usage.cost` 指标。 |
| **防护栏评估时间** | 每个 `guardrail` span 的时长。用 `guardrail_name` 与 `guardrail_mode` 区分。 |
| **路由器 / 认证 / Redis / 数据库延迟** | 对应[服务钩子 span](#service-hook-spans-aka-infrastructure-spans)（`router`、`auth`、`redis`、`postgres` 等）的时长。 |
| **重试 / 回退次数** | 代理根 span 上的 `hidden_params.x-litellm-attempted-retries` 与 `hidden_params.x-litellm-attempted-fallbacks`。 |
| **是否流式？** | `llm.is_streaming` 属性（`"True"`/`"False"`）。 |

### 属性参考 {#attributes-reference}

设置在 LLM 调用 span 上的属性。名称遵循 [OTEL GenAI semconv](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-spans/)。

| 属性 | 默认模式 | Semconv 模式 |
|---|---|---|
| `gen_ai.operation.name` | litellm 的 `call_type`（例如 `acompletion`） | semconv 操作（`chat`、`embeddings`、`text_completion`）；`pass_through_endpoints` 下的路由读作 `litellm.passthrough`，任何透传目标都可以用 [`x-litellm-operation-name`](../proxy/pass_through_cost_tracking#naming-the-operation) 指定自己的名称 |
| `gen_ai.system` | 提供商名称（例如 `openai`） | 不变 |
| `gen_ai.provider.name` | 不设置 | 提供商名称（按规范改名的 Required 属性） |
| `gen_ai.framework` | `litellm` | `litellm` |
| `gen_ai.request.model` | 模型 | 模型 |
| `gen_ai.request.max_tokens`、`temperature`、`top_p` | 请求中设置了时 | 请求中设置了时 |
| `gen_ai.request.frequency_penalty`、`presence_penalty`、`top_k`、`seed`、`stop_sequences`、`stream`、`choice.count` | 不设置 | 请求中设置了时 |
| `gen_ai.response.model`、`gen_ai.response.id` | 响应中存在时 | 不变 |
| `gen_ai.response.finish_reasons` | 响应中存在时，为字符串数组，例如 `["stop"]`。Responses API 调用会把响应的 `status` 记在这里，例如 `["completed"]` | 不变 |
| `gen_ai.usage.input_tokens`、`gen_ai.usage.output_tokens`、`gen_ai.usage.total_tokens` | 存在时 | 不变 |
| `gen_ai.usage.cache_creation.input_tokens`、`gen_ai.usage.cache_read.input_tokens` | 不设置 | 响应中存在时 |
| `gen_ai.input.messages`、`gen_ai.output.messages`、`gen_ai.system_instructions` | 消息内容捕获允许时，为 JSON 编码的 `{role, parts: [...]}` 对象数组 | 不变 |
| `gen_ai.cost.input_cost`、`output_cost`、`total_cost`（及相关成本拆分属性） | LiteLLM 专属的成本属性 | 不变 |

#### `gen_ai.cost.*`（成本拆分，所有模式）

LiteLLM 会把 `standard_logging_payload["cost_breakdown"]` 中的每个键展开为 `gen_ai.cost.{key}`。当前观察到的键：

| 属性 | 含义 |
|---|---|
| `gen_ai.cost.input_cost` | 提示词 Token 成本（USD） |
| `gen_ai.cost.output_cost` | 补全 Token 成本（USD） |
| `gen_ai.cost.total_cost` | 计费总额（USD） |
| `gen_ai.cost.tool_usage_cost` | 归因于工具/函数调用的成本 |
| `gen_ai.cost.original_cost` | 折扣前成本 |
| `gen_ai.cost.discount_percent`、`gen_ai.cost.discount_amount` | 应用的折扣 |
| `gen_ai.cost.margin_percent`、`gen_ai.cost.margin_fixed_amount`、`gen_ai.cost.margin_total_amount` | 利润组成 |

#### `litellm.*`（代理根与 LLM span）

| 属性 | 值 |
|---|---|
| `litellm.call_id` | 每次 `litellm.completion` 调用唯一。用它把追踪数据与 LiteLLM Spend Logs 及 LiteLLM UI 关联 |
| `litellm.request.type` | 同 `call_type`（例如 `acompletion`、`aembedding`、`aimage_generation`） |

#### `llm.*`（代理根与 LLM span）

| 属性 | 值 |
|---|---|
| `llm.request.type` | LiteLLM 的 `call_type` |
| `llm.is_streaming` | `"True"` 或 `"False"` |
| `llm.user` | `user` 参数，如果设置了 |

#### `llm.{provider}.*`（原始提供商请求/响应，仅默认模式）

**只在 `raw_gen_ai_request` 上设置**，以避免属性重复。对原始提供商请求体中的每个键，LiteLLM 都发出 `llm.{provider}.{key}`。原始响应体同理。

在 `openai` 上观察到的示例：

```
llm.openai.messages
llm.openai.model
llm.openai.temperature
llm.openai.max_tokens
llm.openai.id
llm.openai.object
llm.openai.created
llm.openai.choices
llm.openai.usage
llm.openai.system_fingerprint
llm.openai.service_tier
llm.openai.extra_body
```

对 Anthropic，把 `openai` 换成 `anthropic`（`llm.anthropic.messages`、`llm.anthropic.stop_reason` 等）。其他提供商模式相同。

当 `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=NO_CONTENT`、`litellm.turn_off_message_logging=true`，或在 semconv 模式下（此时整个 `raw_gen_ai_request` span 被抑制），这些属性会被抑制。

#### `metadata.*`（代理根，有时为 LLM span）

LiteLLM 遍历 `standard_logging_payload["metadata"]`，把每个条目发为 `metadata.{key}`。常见键（不完整）：

| 属性 | 含义 |
|---|---|
| `metadata.user_api_key_hash` | 所用虚拟密钥的 SHA 哈希 |
| `metadata.user_api_key_alias` | 虚拟密钥别名 |
| `metadata.user_api_key_team_id`、`metadata.user_api_key_team_alias` | 团队标识符 |
| `metadata.user_api_key_org_id`、`metadata.user_api_key_org_alias` | 组织标识符 |
| `metadata.user_api_key_user_id`、`metadata.user_api_key_user_email` | LiteLLM 内部用户标识符 |
| `metadata.user_api_key_end_user_id` | 请求中传入的终端用户 |
| `metadata.user_api_key_project_id`、`metadata.user_api_key_project_alias` | 项目标识符 |
| `metadata.user_api_key_spend`、`metadata.user_api_key_max_budget`、`metadata.user_api_key_budget_reset_at` | 预算状态 |
| `metadata.user_api_key_request_route` | 命中的路由（例如 `/v1/chat/completions`） |
| `metadata.requester_ip_address`、`metadata.user_agent` | 客户端标识符 |
| `metadata.requester_metadata`、`metadata.requester_custom_headers` | 请求头与请求上下文 |
| `metadata.applied_guardrails` | 本次请求执行的防护栏列表 |
| `metadata.mcp_tool_call_metadata`、`metadata.vector_store_request_metadata` | MCP 与向量存储请求信息 |
| `metadata.usage_object` | 完整的 Token 用量对象 |
| `metadata.spend_logs_metadata` | 持久化到 Spend Logs 的自定义元数据 |
| `metadata.cold_storage_object_key` | 请求负载被移入冷存储时 |
| `metadata.user_api_key_auth_metadata` | 额外的认证上下文 |

外加 `hidden_params`：一个保存 JSON 序列化字典的属性，包含 `litellm_overhead_time_ms`、`api_base`、`response_cost`、`additional_headers`、`model_id`、`x-litellm-attempted-retries`、`x-litellm-attempted-fallbacks` 等。

#### 防护栏 span 属性

设置在每个 `guardrail` 子 span 上：

| 属性 | 值 |
|---|---|
| `openinference.span.kind` | `"guardrail"`（按 OpenInference 约定） |
| `guardrail_name` | 例如 `"presidio-pii"`、`"lakera"`、`"aporia"` |
| `guardrail_mode` | `"pre_call"`、`"during_call"`、`"post_call"` 等 |
| `masked_entity_count` | 防护栏做了实体掩码时 |
| `guardrail_response` | 防护栏的响应/动作 |

span 的 `start_time`/`end_time` 取自防护栏自身的计时，因此 span 时长等于**防护栏评估时间**。

目前没有独立的 `guardrail_pre`/`guardrail_post` span 名称。二者都以 `guardrail` 发出，通过 `guardrail_mode` 属性区分。

#### 服务钩子 span 属性

见[服务钩子 span](#service-hook-spans-aka-infrastructure-spans)。每个都携带 `service`、`call_type`、可选的 `error`，以及调用方附加的任意自定义事件元数据。

#### 异常属性

在 `Failed Proxy Server Request` 上（以及失败时的任何 LLM 调用 span 上）：

| 属性 | 值 |
|---|---|
| `exception` | `str(original_exception)` |
| Span 状态 | `StatusCode.ERROR` |

#### 资源属性（每个 span）

| 属性 | 默认值 | 覆盖方式 |
|---|---|---|
| `service.name` | `litellm` | `OTEL_SERVICE_NAME` |
| `deployment.environment` | `production` | `OTEL_ENVIRONMENT_NAME` |
| `model_id` | 与 `service.name` 一致 | `OTEL_MODEL_ID` |
| `telemetry.sdk.{language,name,version}` | 由 SDK 设置 | — |

### 稳定性

span 名称、指标名称以及上述属性集在 LiteLLM 补丁版本之间保持稳定。LLM 调用 span 的名称与类型会在[默认模式与 semconv 模式](#opt-in-to-latest-genai-semantic-conventions)之间变化，迁移通过文档记录的选择加入开关完成，而不是随版本切换。

## 支持

关于 LiteLLM OTEL 集成的问题，请在 [BerriAI/litellm](https://github.com/BerriAI/litellm/issues) 提 issue。关于 OpenLLMetry / Traceloop 语义约定的问题，见 [Slack](https://traceloop.com/slack) 或发送邮件至 [dev@traceloop.com](mailto:dev@traceloop.com)。
