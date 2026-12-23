import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# OpenTelemetry v2

OpenTelemetry v2（OTel v2）是 LiteLLM 代理的下一代追踪。它为每次请求生成**一条干净的追踪记录**，覆盖进入的 HTTP 调用、认证、防护栏、LLM 调用本身，以及内部的数据库/缓存操作，全部嵌在同一棵树里。

它遵循标准的 [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)，因此产生的追踪记录在任何 OTel 后端（Grafana Tempo、Jaeger、Honeycomb、Datadog 等）中都可读，并为流行的 LLM 可观测性工具（Arize、Phoenix、Langfuse、Weave、Langtrace、Levo、AgentOps、SigNoz）提供了现成的预设。

:::info[Opt-in feature]

OTel v2 **默认关闭**。在你设置 `LITELLM_OTEL_V2=true` 之前，它什么也不会运行。它与现有的 [OpenTelemetry 集成](./opentelemetry_integration)相互独立，二者选其一。如果你正从 v1 迁移，见[迁移到 OpenTelemetry v2](./opentelemetry_v2_migration)。

:::

## 你会得到什么

发到代理的一次请求会产生**一条追踪记录**，形如：

```
POST /v1/chat/completions                  ← HTTP request (server span)
├── auth /v1/chat/completions              ← authentication
│   ├── postgres get_key_object            ← DB lookups during auth
│   └── postgres get_team_membership
├── execute_guardrail presidio-pii         ← each guardrail that runs
├── chat {{openai_large}}                     ← the LLM call (model, tokens, cost)
└── batch_write_to_db                      ← spend/usage written to DB
```

亮点：

- **端到端的一条追踪**——HTTP 请求、认证、防护栏、LLM 调用与数据库写入都住在同一条追踪记录里，且嵌套关系正确。
- **丰富的 GenAI 属性**——每个 LLM 调用 span 都带有 `gen_ai.*` 属性：模型、提供商、Token 用量、成本、结束原因、请求参数等。
- **基于标准**——构建于官方 OpenTelemetry GenAI 语义约定之上，可与任何兼容 OTel 的后端配合。
- **供应商预设**——一行配置即可把追踪发送到 Arize、Phoenix、Langfuse、Weave、Langtrace、Levo、AgentOps 或 SigNoz，且格式符合各工具的预期。
- **默认安全**——除非你显式选择加入，否则提示词与响应**不会**被捕获。高频路由（健康检查、指标抓取、UI 资源）会被自动排除。
- **分布式追踪**——如果你的客户端发送了 `traceparent` 请求头，LiteLLM 的 span 会嵌进你已有的追踪里。

## 入门

关于 Auto Router 的配置身份、选中的模型与恢复的分类器失败，见 [Auto Router OTEL Telemetry](/docs/auto_router/telemetry)。

在代理环境中设置 `LITELLM_OTEL_V2=true`，然后从下面选择一个目的地。

### 1. 把追踪发送到任意 OTLP 收集器 {#1-send-traces-to-any-otlp-collector}

这条路径通过 OTLP（OpenTelemetry 协议）把 span 发送到你在下述端点已经运行的收集器或后端；如果你还没有，就先留在快速上手里的 console 导出器上，等有了再切换。在代理环境中设置功能开关以及标准的 `OTEL_*` 环境变量即可，不需要改配置。

<Tabs>

<TabItem value="otlp-http" label="OTLP HTTP collector">

```shell
LITELLM_OTEL_V2=true
OTEL_EXPORTER="otlp_http"
OTEL_ENDPOINT="http://localhost:4318"
```

</TabItem>

<TabItem value="otlp-grpc" label="OTLP gRPC collector">

```shell
LITELLM_OTEL_V2=true
OTEL_EXPORTER="otlp_grpc"
OTEL_ENDPOINT="http://localhost:4317"
```

> gRPC 导出需要 `grpcio`。用 `pip install grpcio` 安装。

</TabItem>

</Tabs>

通过 `OTEL_HEADERS` 传入你的后端需要的认证头：

```shell
OTEL_HEADERS="api-key=your-key,x-tenant=acme"
```

然后照常启动代理：

```shell
litellm --config config.yaml
```

发起一个请求，你就能在后端里看到每次请求一条的追踪记录。

#### 发送到多个收集器 {#send-to-more-than-one-collector}

`OTEL_ENDPOINT` 只能放一个 URL。要把所有追踪同时发送到多个收集器（例如一个 Datadog Agent 与一个 Grafana Tempo），请在 config.yaml 的 `callback_settings.otel.exporters` 下列出它们，并把 `otel` 加进 `callbacks`：

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["otel"]

callback_settings:
  otel:
    exporters:
      - kind: otlp_http
        endpoint: http://datadog-agent:4318
      - kind: otlp_grpc
        endpoint: http://tempo:4317
      - kind: otlp_http
        endpoint: https://collector.example.com
        headers: os.environ/COLLECTOR_HEADERS
```

每个条目都会变成独立的导出器，而且每一个都会收到每次请求的完整追踪，根 span 也在内。一个条目需要 `kind`（`otlp_http`、`otlp_grpc`，或用于无法解码 protobuf 的收集器的 `http/json`）、一个 `endpoint`，以及可选的 `headers`（逗号分隔的 `key=value` 对）；`os.environ/VAR` 可以把某个头的值留在文件之外。`otlp_http` 端点是一个会追加 `/v1/traces` 的基础 URL，因此当收集器在其他路径上提供追踪服务时，请把 `traces_endpoint` 设为完整 URL。

这份列表只在 `otel` 出现在 `callbacks` 中时才会被读取；否则代理会回退到 `OTEL_*` 变量，如果这些变量也未设置，就把 span 打印到 stdout。列表一旦设置，就会在追踪层面取代 `OTEL_EXPORTER`、`OTEL_ENDPOINT` 与 `OTEL_HEADERS`，而[指标](#metrics)与事件仍走单一的 `OTEL_*` 目的地。列表作用于整个代理；密钥或团队无法各自添加通用收集器（见[按密钥 / 按团队凭据](#per-key--per-team-credentials-multi-tenant)）。OpenTelemetry v1 会忽略这份列表。

如果你更愿意在 LiteLLM 里只保留一个端点，可以把 `OTEL_ENDPOINT` 指向一个 [OpenTelemetry Collector](https://opentelemetry.io/docs/collector/)，并把你的后端列为它 `traces` 管道中的导出器；collector 会把每条追踪复制给所有后端。

### 2. 把追踪发送到特定工具（预设） {#2-send-traces-to-a-specific-tool-presets}

对于 LLM 可观测性工具，请使用**预设**。预设知道该工具的端点，并按该工具期望的架构发出属性。启用方式：把它的名字加进配置的 `callbacks`，并把该工具的凭据设为环境变量。

<Tabs>

<TabItem value="arize" label="Arize">

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["arize"]
```

```shell
LITELLM_OTEL_V2=true
ARIZE_SPACE_ID="your-space-id"
ARIZE_API_KEY="your-api-key"
ARIZE_PROJECT_NAME="your-project-name"   # recommended: names the project traces land in
```

</TabItem>

<TabItem value="phoenix" label="Arize Phoenix">

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["arize_phoenix"]
```

```shell
LITELLM_OTEL_V2=true
PHOENIX_API_KEY="your-api-key"
PHOENIX_COLLECTOR_ENDPOINT="https://app.phoenix.arize.com/v1/traces"
PHOENIX_PROJECT_NAME="my-project"   # optional
```

</TabItem>

<TabItem value="langfuse" label="Langfuse">

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["langfuse_otel"]
```

```shell
LITELLM_OTEL_V2=true
LANGFUSE_PUBLIC_KEY="pk-..."
LANGFUSE_SECRET_KEY="sk-..."
LANGFUSE_HOST="https://cloud.langfuse.com"   # or your self-hosted URL
```

</TabItem>

<TabItem value="weave" label="Weave (W&B)">

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["weave_otel"]
```

```shell
LITELLM_OTEL_V2=true
WANDB_API_KEY="your-api-key"
WANDB_PROJECT_ID="your-entity/your-project"
```

</TabItem>

<TabItem value="langtrace" label="Langtrace">

Langtrace 不直接接受 litellm 的 OTLP span。它在自定义路径（`/api/trace`）上通过 `x-api-key` 请求头摄取 JSON 编码的 OTLP，而 litellm v2 发送的是 protobuf 到 `/v1/traces`。请在两者之间放一个 OpenTelemetry Collector：litellm 导出到 collector，collector 再把 span 重新编码为 JSON 并转发给 Langtrace。`langtrace` 回调仍然负责应用 Langtrace 的属性架构；delivery 部分由 collector 处理。

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["langtrace"]
```

```shell
LITELLM_OTEL_V2=true
OTEL_ENDPOINT="http://otel-collector:4318"
```

Collector 配置（`otel-collector-config.yaml`），需在 collector 的环境中设置 `LANGTRACE_API_KEY`：

```yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318
exporters:
  otlphttp/langtrace:
    encoding: json
    compression: none
    traces_endpoint: https://app.langtrace.ai/api/trace
    headers:
      x-api-key: ${env:LANGTRACE_API_KEY}
      Content-Type: application/json
service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [otlphttp/langtrace]
```

</TabItem>

<TabItem value="levo" label="Levo">

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["levo"]
```

```shell
LITELLM_OTEL_V2=true
LEVOAI_API_KEY="your-api-key"
LEVOAI_ORG_ID="your-org-id"
LEVOAI_WORKSPACE_ID="your-workspace-id"
LEVOAI_COLLECTOR_URL="your-levo-collector-url"   # contact Levo support for this
```

</TabItem>

<TabItem value="agentops" label="AgentOps">

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["agentops"]
```

```shell
LITELLM_OTEL_V2=true
AGENTOPS_API_KEY="your-api-key"
```

</TabItem>

<TabItem value="signoz" label="SigNoz">

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["signoz"]
```

```shell
LITELLM_OTEL_V2=true
SIGNOZ_INGESTION_ENDPOINT="https://ingest.<region>.signoz.cloud:443"   # or your self-hosted collector, e.g. http://signoz-otel-collector:4318
SIGNOZ_INGESTION_KEY="your-ingestion-key"                              # omit for self-hosted SigNoz
```

</TabItem>

</Tabs>

:::tip[同时发送到多个后端]

要把同样的追踪发送给多个供应商，请在 `callbacks` 中列出每个预设，并设置各自的环境变量。例如 Langfuse 与 Arize 一起用：

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["langfuse_otel", "arize"]
```

每个预设都会添加自己的目的地，因此你的 span 会并行到达所有目的地，且各自使用该工具的原生格式。如果目标是多个通用 OTLP 收集器而非供应商工具，见[发送到多个收集器](#send-to-more-than-one-collector)。

:::

### 预设参考

每个预设都会变成挂在同一个共享 tracer 上的一个导出器。下表列出了每个预设写入 `callbacks` 的回调名、它读取的凭据、发送位置、它在规范 `gen_ai.*` 键之上叠加的属性词汇，以及是否支持按请求（按团队/密钥）凭据。

| 预设 | 回调 | 必需环境变量 | 可选环境变量 | 目的地 | 属性词汇 | 按请求凭据 |
|---|---|---|---|---|---|---|
| Arize AX | `arize` | `ARIZE_SPACE_ID`（`ARIZE_SPACE_KEY` 已废弃）、`ARIZE_API_KEY` | `ARIZE_PROJECT_NAME`（命名追踪落地的项目）、`ARIZE_ENDPOINT`（gRPC，默认 `https://otlp.arize.com/v1`）、`ARIZE_HTTP_ENDPOINT`（HTTP） | Arize AX 平台 | OpenInference | 是 |
| Arize Phoenix | `arize_phoenix` | `PHOENIX_API_KEY`（仅 Phoenix Cloud；自托管不需要） | `PHOENIX_COLLECTOR_HTTP_ENDPOINT` 或 `PHOENIX_COLLECTOR_ENDPOINT`（协议由值推断）、`PHOENIX_PROJECT_NAME` | Phoenix（自托管或 Phoenix Cloud） | OpenInference | 否 |
| Langfuse | `langfuse_otel` | `LANGFUSE_PUBLIC_KEY`、`LANGFUSE_SECRET_KEY` | `LANGFUSE_HOST`（或 `LANGFUSE_OTEL_HOST`；默认 `https://us.cloud.langfuse.com`，EU 为 `https://cloud.langfuse.com`）、`OTEL_IGNORE_CONTEXT_PROPAGATION`（设为 `true` 丢弃入站 `traceparent`） | Langfuse Cloud 或自托管 | Langfuse | 是 |
| Weave (W&B) | `weave_otel` | `WANDB_API_KEY`、`WANDB_PROJECT_ID`（`<entity>/<project>`） | `WANDB_HOST`（默认 `https://trace.wandb.ai`） | Weights & Biases Weave | OpenInference + Weave | 是 |
| Langtrace | `langtrace` | 自身无必需项 | — | Langtrace，经由 OpenTelemetry Collector（Langtrace 只接受 JSON 的 OTLP） | Langtrace | 否 |
| Levo | `levo` | `LEVOAI_API_KEY`、`LEVOAI_ORG_ID`、`LEVOAI_WORKSPACE_ID`、`LEVOAI_COLLECTOR_URL` | — | Levo collector | 仅规范的 `gen_ai.*` | 否 |
| AgentOps | `agentops` | `AGENTOPS_API_KEY` | `AGENTOPS_SERVICE_NAME`（默认 `agentops`）、`AGENTOPS_ENVIRONMENT`（无默认值） | AgentOps（`https://otlp.agentops.ai/v1/traces`） | 仅规范的 `gen_ai.*` | 否 |
| SigNoz | `signoz` | `SIGNOZ_INGESTION_ENDPOINT`（OTLP 基础 URL；会追加 `/v1/traces`） | `SIGNOZ_INGESTION_KEY`（以 `signoz-ingestion-key` 发送；自托管可省略） | SigNoz Cloud 或自托管 SigNoz，OTLP HTTP | 仅规范的 `gen_ai.*` | 是 |

注意：

- **Arize AX 与 Arize Phoenix**：全功能 AX 平台用 `arize`，Phoenix 本地或自托管工作流用 `arize_phoenix`。二者使用的凭据与端点不同，请为你实际运行的后端选择对应回调。产品专属配置见独立的 [Arize AX](./arize_integration) 与 [Arize Phoenix](./phoenix_integration) 指南。
- **Langtrace** 在自定义路径上只摄取 JSON 的 OTLP，因此 litellm v2（发送 protobuf 到 `/v1/traces`）无法直接导出给它。请经由一个重新编码为 JSON 的 OpenTelemetry Collector 中转；`langtrace` 预设只负责往你的 span 上添加 Langtrace 属性架构。collector 配置见上文 Langtrace 标签页。
- 属性是叠加式的：每个预设的 span 始终携带规范的 OpenTelemetry `gen_ai.*` 属性；表中列出的词汇叠加在其上，目的地工具即可读取自己的原生架构。

## 查看你的追踪 {#seeing-your-traces}

后端配置好预设之后，每个请求都会以请求根 span 之下的一个 `chat <model>` span 出现在该工具的 UI 中。下面每个标签页介绍该供应商容易踩坑的地方（项目映射、端点变体、元数据键）。

<Tabs>

<TabItem value="arize-shot" label="Arize">

#### Arize 会展示什么

打开你的 Arize 项目；追踪会出现在 `ARIZE_PROJECT_NAME` 命名的项目下。`openinference` 映射器会把 OpenInference 词汇与规范的 `gen_ai.*` 键一并打在 LLM 调用 span 上，因此 Arize 能读取它的原生架构，同时不会丢掉规范键。

#### `openinference` 映射器添加的属性

| 属性 | 对应内容 |
|---|---|
| `openinference.span.kind` | 固定为 `LLM` |
| `llm.model_name`、`llm.provider` | model、provider |
| `llm.token_count.prompt`、`completion`、`total` | 用量拆分 |
| `llm.invocation_parameters` | 请求参数的 JSON 块 |
| `llm.input_messages.{idx}.message.role`、`content` | 提示词（内容捕获开启时），[有上限](#chat-messages-are-capped) |
| `llm.output_messages.{idx}.message.role`、`content` | 响应（内容捕获开启时），[有上限](#chat-messages-are-capped) |
| `llm.output_messages.{idx}.message.tool_calls.{idx}.tool_call.id`、`.tool_call.function.name`、`.tool_call.function.arguments` | 助手工具调用（内容捕获开启时），见 [OpenInference 工具调用与元数据](#openinference-tool-calls-and-metadata) |
| `metadata` | 白名单内请求元数据的 JSON，见 [OpenInference 工具调用与元数据](#openinference-tool-calls-and-metadata) |
| `input.value`、`output.value` | 每条消息的 role 与文本组成的 JSON 数组，工具调用包含在内（内容捕获开启时） |
| `llm.tools.{idx}.tool.name`、`description`、`json_schema` | 工具定义，[有上限](#tool-definitions-are-capped) |

权威词汇见完整的 [OpenInference 规范](https://github.com/Arize-ai/openinference/blob/main/spec/semantic_conventions.md)。

#### 配置说明

- `ARIZE_SPACE_KEY` 是 `ARIZE_SPACE_ID` 的废弃名称；预设出于向后兼容仍会读取它，但新配置请优先使用 `ARIZE_SPACE_ID`。

![LiteLLM trace in Arize](/img/observability/otel_v2_arize.png)

</TabItem>

<TabItem value="phoenix-shot" label="Arize Phoenix">

#### Phoenix 会展示什么

打开 Phoenix；项目名来自 `PHOENIX_PROJECT_NAME`（默认 `default`），会被打上 `openinference.project.name` 资源属性。Phoenix 使用与 Arize AX 相同的 OpenInference 词汇。

在代理上，你可以把某个团队或密钥的 LLM span 发送到同一个 collector 上的另一个 Phoenix 项目。在团队或密钥上设置 `phoenix_project_name`；见[按团队或密钥把追踪路由到 Phoenix 项目](./phoenix_integration#route-traces-to-a-phoenix-project-per-team-or-key)。

#### `openinference` 映射器添加的属性

与上面的 Arize 标签页相同。

#### 配置说明

Phoenix 的 collector 端点不止一种形态，选错形态是最常见的 Phoenix 配置错误。请把 `PHOENIX_COLLECTOR_HTTP_ENDPOINT`（或 `PHOENIX_COLLECTOR_ENDPOINT`，前者未设置时由它接管）指向与你的部署形态匹配的那一种。两个变量都不绑定协议：litellm 会从值中推断，只有 `grpc://` 端点或不含 `/v1/traces` 路径的 `:4317` 端点走 gRPC，其余走 HTTP。

| 部署形态 | 端点 |
|---|---|
| Phoenix Cloud（Spaces） | `https://app.phoenix.arize.com/s/<space-name>/v1/traces` |
| Phoenix Cloud（legacy） | `https://app.phoenix.arize.com/legacy/v1/traces` |
| Phoenix Cloud（旧版） | `https://app.phoenix.arize.com/v1/traces` |
| 自托管 | `http://localhost:6006/v1/traces` |

![LiteLLM trace in Phoenix](/img/observability/otel_v2_phoenix.png)

</TabItem>

<TabItem value="langfuse-shot" label="Langfuse">

#### Langfuse 会展示什么

打开 Langfuse 的追踪视图；LLM 调用 span 会显示为一个 Langfuse **generation**，可按团队筛选。端点解析顺序是 `LANGFUSE_OTEL_HOST`，然后 `LANGFUSE_HOST`，然后是美国云的默认值，自托管主机上会追加 `/api/public/otel`。

#### `langfuse` 映射器添加的属性

| 属性 | 用途 |
|---|---|
| `langfuse.observation.type` | 固定为 `generation`，让该 span 显示为一次模型调用 |
| `langfuse.observation.model.name` | generation 上显示的模型 |
| `langfuse.observation.model.parameters` | 请求参数的 JSON（temperature、top_p、max_tokens、penalties、seed） |
| `langfuse.observation.id` | 与 `litellm.call_id` 相同 |
| `langfuse.observation.input` / `output` | 提示词与响应正文（内容捕获开启时） |
| `langfuse.observation.usage_details` | 输入/输出/总 Token 计数 |
| `langfuse.observation.cost_details` | 总成本 |
| `langfuse.trace.metadata.team_id`、`team_alias` | 可筛选的团队身份 |

这些属性由预设从请求与响应中设置，而非来自客户端提供的 metadata 字典，因此无需额外配置即可获得。

#### 配置说明

- 认证是 HTTP Basic，`Authorization: Basic <base64(public_key:secret_key)>`；预设会用 `LANGFUSE_PUBLIC_KEY` 与 `LANGFUSE_SECRET_KEY` 构造它，你无需直接设置该头。
- 如果你的客户端已经发送 W3C `traceparent`，而 Langfuse 认错了父级，请在代理环境中设置 `OTEL_IGNORE_CONTEXT_PROPAGATION=true` 丢弃入站上下文。
- 默认情况下，你的 Langfuse 项目会收到整棵请求树。设置 `LITELLM_OTEL_LANGFUSE_SPAN_SCOPE=llm_only` 可以只保留 generation；见[只把模型调用发送给 Langfuse](#send-only-the-model-calls-to-langfuse)。
- 这是一条 Langfuse 风格的路径；面向通用 OTel 后端时，请改用[通用 OTLP 配置](#1-send-traces-to-any-otlp-collector)。

![LiteLLM trace in Langfuse](/img/observability/otel_v2_langfuse.png)

</TabItem>

<TabItem value="weave-shot" label="Weave (W&B)">

#### Weave 会展示什么

打开 `wandb.ai/<entity>/weave` 上的 Weave 项目。Weave 消费 OpenInference 加一层小的 Weave 覆盖，因此 `weave_otel` 预设会把两个映射器组合到同一个 span 上。

#### `weave` 映射器添加的属性

`openinference` 映射器（见 Arize 标签页）先运行，然后 `weave` 映射器添加：

| 属性 | 用途 |
|---|---|
| `weave.display_name` | `"{operation} {model}"`（例如 `chat gpt-4o`） |
| `weave.call_id` | 与 `litellm.call_id` 相同 |
| `weave.output` | choices 的 JSON 数组（内容捕获开启时） |

#### 配置说明

- `WANDB_PROJECT_ID` 必须写成 `entity/project` 形式，这是最常见的配置错误。
- `weave_otel` 预设是基于 OTel 的 Weave 集成，与较旧的 `wandb` success-callback 日志器无关（后者使用 `wandb` Python 包直接写 W&B，不经过 OTel）；如果你找的是那个，见 [W&B 旧版页面](./wandb_integration)。

![LiteLLM trace in Weave](/img/observability/otel_v2_weave.png)

</TabItem>

<TabItem value="agentops-shot" label="AgentOps">

#### AgentOps 会展示什么

打开 AgentOps 仪表板。AgentOps 不添加供应商映射器，因此 span 以规范的 `gen_ai.*` 架构到达（启用了 legacy 时再加 `legacy`）。

#### AgentOps 预设添加的属性

不添加供应商映射器，因此 LLM 调用 span 只带有 [Span 属性](#span-attributes)中列出的规范键。预设会在追踪记录上控制两个资源级标签：

| 属性 | 用途 |
|---|---|
| `service.name` | 来自 `AGENTOPS_SERVICE_NAME`（默认 `agentops`） |
| `deployment.environment` | 来自 `AGENTOPS_ENVIRONMENT`；仅在设置时打上 |

#### 配置说明

- AgentOps 在第一次导出 span 时才生成认证令牌，而不是在启动时，因此首次导出看起来可能稍有延迟；每个进程只发生一次，属于预期行为。
- 如果你想在 AgentOps UI 中区分不同环境，请设置 `AGENTOPS_SERVICE_NAME` / `AGENTOPS_ENVIRONMENT`。

![LiteLLM trace in AgentOps](/img/observability/otel_v2_agentops.png)

</TabItem>

<TabItem value="langtrace-shot" label="Langtrace">

#### Langtrace 会展示什么

打开 Langtrace UI；span 会带着 `langtrace.*` 与 `llm.*` 键流经你的 OpenTelemetry Collector。

#### `langtrace` 映射器添加的属性

| 属性 | 对应内容 |
|---|---|
| `langtrace.service.name` | provider |
| `llm.model`、`gen_ai.response.model`、`gen_ai.response_id`、`gen_ai.system_fingerprint` | 请求/响应标识符 |
| `llm.temperature`、`top_p`、`top_k`、`max_tokens`、`frequency_penalty`、`presence_penalty` | 请求参数 |
| `llm.stream` | 流式标志 |
| `llm.token.counts.prompt`、`completion`、`total` | 用量拆分 |
| `llm.prompts`、`llm.completions` | JSON 数组（内容捕获开启时） |

#### 配置说明

Langtrace 在自定义路径上只摄取 JSON 的 OTLP，因此 litellm 会经由一个重新编码为 JSON 的 OpenTelemetry Collector 导出。collector 配置见[入门下的 Langtrace 标签页](#2-send-traces-to-a-specific-tool-presets)。

![LiteLLM trace in Langtrace](/img/observability/otel_v2_langtrace.png)

</TabItem>

<TabItem value="levo-shot" label="Levo">

#### Levo 会展示什么

打开 Levo 仪表板。Levo 不添加供应商映射器，因此 span 以规范的 `gen_ai.*` 架构到达（启用了 legacy 时再加 `legacy`）。

#### Levo 预设添加的属性

不添加供应商映射器。追踪只带有 [Span 属性](#span-attributes)中的规范键。预设会把 span 路由到 `LEVOAI_COLLECTOR_URL`，带 `Authorization: Bearer $LEVOAI_API_KEY`，以及由 `LEVOAI_ORG_ID` 与 `LEVOAI_WORKSPACE_ID` 构造的 `x-levo-organization-id` 和 `x-levo-workspace-id` 请求头。

#### 配置说明

- collector URL 按原样使用，不做任何路径处理，请提供 Levo 给你的确切 URL。
- 要给 span 打上环境标签，请设置 `OTEL_ENVIRONMENT_NAME`；Levo 预设除了四个必需变量之外，不读取任何自己的环境变量。

</TabItem>

<TabItem value="signoz-shot" label="SigNoz">

#### SigNoz 会展示什么

打开 **Traces**，并按 `OTEL_SERVICE_NAME`（默认 `litellm`）命名的服务筛选。每个请求就是一条追踪，服务端 span 在根部，`chat <model>` span 在其下；span 详情视图列出 `gen_ai.*` 与 `litellm.*` 属性，**Related Logs** 按钮会打开按 trace id 关联的日志行。

#### SigNoz 预设添加的属性

不添加供应商映射器。span 只带有 [Span 属性](#span-attributes)中的规范键，SigNoz 的 LLM 视图与它的 [LiteLLM 仪表板模板](https://signoz.io/docs/dashboards/dashboard-templates/litellm-proxy-dashboard/)读取的正是这些键。

#### 配置说明

- `SIGNOZ_INGESTION_ENDPOINT` 是 SigNoz Cloud（`https://ingest.<region>.signoz.cloud:443`）与自托管 collector（`http://<host>:4318`）共用的 OTLP 基础 URL。预设会追加 `/v1/traces`；已经以 `/v1/traces` 结尾的值按原样使用。值为空或未设置时会在启动时报错并点名该变量，什么也不导出。
- `SIGNOZ_INGESTION_KEY` 是可选的。设置后会以 `signoz-ingestion-key` 请求头发送；未设置则不发送认证头，这正是自托管的情况。
- 支持按团队与按密钥的路由，包括每租户端点。见 [SigNoz](./signoz#per-team-and-per-key-routing)。

</TabItem>

<TabItem value="generic-shot" label="Generic OTLP">

#### 通用 OTLP 后端会展示什么

你的后端 UI 对标准 OTel GenAI span 展示什么，这里就展示什么。`generic` 预设（以及[入门第 1 节](#1-send-traces-to-any-otlp-collector)的纯环境变量 OTLP 路径）不添加供应商映射器。

#### 添加的属性

除了 [Span 属性](#span-attributes)中列出的规范 `gen_ai.*` 与 `litellm.*` 键之外没有别的；若 `LITELLM_OTEL_LEGACY_COMPAT=true`，还会加上 `legacy` Traceloop 键。

#### 配置说明

Jaeger、Grafana Tempo、Honeycomb、Datadog、Splunk Observability Cloud 以及任何其他消费标准 OTLP 的后端都走这条路径。SigNoz 有自己的 `signoz` 预设并支持按团队摄取密钥；见 [SigNoz](./signoz)。如果某个后端不在上面的列表里，也没有专属标签页，就用这条路径。Grafana Cloud 具体见 [Grafana Cloud](./grafana_cloud)，那里介绍了 OTLP 网关的认证格式与预构建的 GenAI 仪表板。

</TabItem>

</Tabs>

## 捕获提示词与响应

默认情况下，OTel v2 只记录**元数据**（模型、Token、成本、耗时），**绝不**把提示词或响应文本写进你的追踪。这是有意为之，可以让敏感内容不进入你的可观测性后端。

要捕获消息内容，请显式选择加入：

```shell
# no_content (default) — never capture prompts/responses
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT="no_content"

# span_only — write prompts/responses as attributes on spans
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT="span_only"

# event_only — write prompts/responses on log events instead of span attributes
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT="event_only"

# span_and_event — write content to both spans and events
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT="span_and_event"
```

这道闸门是集中执行的，因此会同时作用于**所有**后端。在捕获被禁用时，用户请求无法强行把自己的提示词送进你的后端。

## Span 属性 {#span-attributes}

属性来自按顺序打在每个 span 上的一条映射器链。规范的 `genai` 映射器始终最先应用，`legacy` 兼容映射器默认开启，每个预设在其上再叠加一个供应商映射器。后到的映射器可以覆盖先前的；因此同一个 span 会携带多套描述同一次调用的词汇。

前两张表描述规范词汇下的 LLM 调用 span。下面的小节列出其他 span 类型，然后是每个供应商映射器添加的内容。

### LLM 调用 span：规范的 `gen_ai.*` + `litellm.*`

请求侧键：

| 属性 | 何时设置 |
|---|---|
| `gen_ai.operation.name` | 总是（`chat`、`text_completion`、`embeddings`） |
| `gen_ai.provider.name` | 总是 |
| `gen_ai.request.model` | 总是（面向用户的模型组名称） |
| `gen_ai.request.temperature`、`top_p`、`top_k`、`max_tokens` | 请求中设置了时 |
| `gen_ai.request.frequency_penalty`、`presence_penalty`、`seed` | 设置了时 |
| `gen_ai.request.stop_sequences` | 设置了时（字符串数组） |
| `gen_ai.tool.{idx}.name`、`description`、`parameters` | 每个工具定义一组，仅覆盖靠前的工具（[原因](#tool-definitions-are-capped)） |
| `litellm.request.tools.declared` | 请求声明了工具时；无论是否截断，都是完整数量 |
| `server.address`、`server.port` | 提供商端点已知时 |

#### 工具定义有上限 {#tool-definitions-are-capped}

只有靠前的那部分声明过的工具会拿到 `gen_ai.tool.{idx}.*` 属性。工具定义是一个无界的属性家族——每激活一套词汇，每个工具、每个字段各占一项——而 OpenTelemetry 默认把一个 span 限制在 128 个属性。一个声明上百个工具的智能体本会冲破这个上限，而且由于该上限会先淘汰最旧的属性，上面的那些 `gen_ai.*` 属性正是会被丢弃的部分，最后剩下的 span 只剩工具 schema。这个上限保证了无论请求声明多少工具，模型、Token 用量与成本都留在 span 上。

这个上限作用于整个 span，而不是按词汇划分。工具定义总共最多可以占用 span 属性预算的四分之一，这份额度会在发出它们的各套词汇之间分摊，因此能详列的工具数量取决于激活了几套词汇：默认 `genai` 加 `legacy` 两套时各 5 个工具；一旦叠加 `openinference` 这类供应商词汇，就各 3 个。这样分摊正是为了避免三套词汇把同一批工具各写一遍后加起来又超出上限。

`litellm.request.tools.declared` 始终携带真实总数，因此你能看出按工具详列在哪次被截断了。声明工具数少于额度的请求保有完整细节。

#### 对话消息有上限 {#chat-messages-are-capped}

`openinference` 映射器的 `llm.input_messages.{idx}.*` 与 `llm.output_messages.{idx}.*` 键是另一个无界家族：每条消息两个属性，提示词与响应都一样。超过几十轮之后，仅它们就会突破默认的 128 属性上限，并把写在它们之前的 `gen_ai.*` 模型、用量、成本与结束原因属性挤出去。因此它们会被塞进 span 剩余的预算：其 tracer provider 的属性数量上限（`OTEL_SPAN_ATTRIBUTE_COUNT_LIMIT`，或注入的、或按请求路由的 provider 的 `SpanLimits`）减去 span 上的其他所有属性，`error.*` 也算在内。放得下的对话会被完整索引；放不下的会整条消息地丢弃，role 与 content 一起丢，先丢价值最低的：先是中间的提示词轮次，再是多余的响应 choices，然后是消息 0 与最新一轮，最后是第一个 choice。存活的消息保留原有索引，因此即便 `OTEL_SPAN_ATTRIBUTE_VALUE_LENGTH_LIMIT` 在对话结束前截断了 `input.value` 块，消息 0 与最新几轮仍然可以定位。以 `genai` 加 `openinference` 且 `LITELLM_OTEL_LEGACY_COMPAT=false` 为例，在默认上限下，一段带有一条回复的 60 轮对话会索引 `llm.input_messages.0`、`.18` 到 `.59`，以及 `llm.output_messages.0`；默认的 `legacy` 映射器会额外添加自己的键，开启它后能存活的中间轮次更少。

这个上限只影响按索引的便捷键。`input.value` 与 `output.value` 仍会列出每条消息的 role 与文本，规范的 `gen_ai.input.messages` 与 `gen_ai.output.messages` 块携带完整的消息对象（含工具调用与非文本部分），因此整段对话都留在 span 上，Arize 也能继续渲染。这些块是单个字符串，所以 `OTEL_SPAN_ATTRIBUTE_VALUE_LENGTH_LIMIT`（默认不限）在长对话上可能截断它们；此时存活的按索引键仍能展示开场与最新几轮。Phoenix 在渲染 span 时会把按索引键压缩成稠密列表，因此索引上的空缺在那里表现为更短的消息列表，顺序不变。

响应、用量、成本与身份：

| 属性 | 何时设置 |
|---|---|
| `gen_ai.response.id`、`gen_ai.response.model` | 成功时 |
| `gen_ai.response.finish_reasons` | 成功时（字符串数组） |
| `gen_ai.usage.input_tokens`、`gen_ai.usage.output_tokens` | 成功时 |
| `gen_ai.input.messages`、`gen_ai.output.messages` | 内容捕获开启时 |
| `gen_ai.system_instructions` | 内容捕获开启且存在系统提示词时 |
| `litellm.call_id` | 总是 |
| `litellm.provider.model` | 总是（实际发给提供商的模型字符串） |
| `litellm.request.streaming` | 为 true 时 |
| `litellm.request.route` | 在代理上（根 span 以 `http.route` 报告的同一条路由：FastAPI 路由模板，例如 `/v1/responses/{response_id}`，或透传前缀（如 `/openai/...`）上的字面路径；当不存在服务端 span 时，例如该路由在 `OTEL_PYTHON_FASTAPI_EXCLUDED_URLS` 中、或未安装 FastAPI 插桩，则回退到代理在认证阶段记录的路由） |
| `litellm.cost.total` | 成功时 |
| `litellm.cost.input`、`output`、`cache_read`、`cache_creation`、`tool_usage` | 来源报告了拆分时 |
| `litellm.cost.original`、`discount_amount`、`discount_percent`、`margin_fixed_amount`、`margin_percent`、`margin_total_amount` | 有报告时 |

状态与错误：

- **失败时**：span 会记录标准的 `exception` 事件（`exception.type`、`exception.message`），根据异常类设置 `error.type`，并把自身状态设为 `ERROR`。
- **成功时**：状态保持 `UNSET`（semconv 默认值，与 FastAPI 服务端 span 一致）。只有真正的错误才设 `ERROR`，所以不要以状态 `OK` 作为告警条件。

### 其他 span 类型

**防护栏 span**，使用 `litellm.guardrail.*` 命名空间：`name`、`mode`、`status`、`provider`、`action`、`response`、`violation_categories`、`confidence_score`、`risk_score`、`masked_entity_count`、`duration`、`id`、`policy_template`、`detection_method`。`status` 取 `success`、`guardrail_intervened`、`guardrail_failed_to_respond` 或 `not_run` 之一；阻塞式的 `guardrail_intervened` 或 `guardrail_failed_to_respond` 还会把 span 状态设为 `ERROR`。

**数据存储 span**（redis、postgres）：`db.system.name`、`db.operation.name`、`litellm.service.name`、`litellm.service.call_type`。

**内部服务 span**：只有 `litellm.service.*` 键（没有 `db.*`）。

**MCP 工具调用 span**：`gen_ai.operation.name=execute_tool`、`mcp.method.name`、`mcp.session.id`、`gen_ai.tool.name`、`litellm.mcp.server.name`、`litellm.call_id`、`litellm.cost.total`。`gen_ai.tool.call.arguments` 与 `gen_ai.tool.call.result` 受与提示词内容相同的内容捕获设置约束。

**根 HTTP 服务端 span**：HTTP semconv 键 `http.request.method`、`http.route`、`http.response.status_code`、`url.path`，由 FastAPI 插桩打上（不是 LiteLLM 的任何映射器）。

每个供应商预设还会在这些规范键之上组合一个专属映射器，因此目的地能用原生架构读取追踪。各供应商的表格位于 [查看你的追踪](#seeing-your-traces)对应的标签页下。

## 属性约定 {#attribute-conventions}

LiteLLM 发出一套规范的 GenAI 属性，并通过添加映射器在其上叠加其他词汇；生效的集合由 `mapper_names` 控制，`genai` 始终排第一。`legacy` 映射器默认开启（`LITELLM_OTEL_LEGACY_COMPAT=true`），会用旧的 semconv-ai / Traceloop 名称再次发出相同的数据，因此基于这些名称构建的仪表板能在迁移期间继续工作。等你的查询都用上规范键后，用 `LITELLM_OTEL_LEGACY_COMPAT=false` 关掉它。供应商映射器（`openinference`、`langfuse`、`weave`、`langtrace`）由各自的预设添加，永不替换规范键。

`mapper_names` 本身默认只有 `genai`，因此在[通用 OTLP 路径](#1-send-traces-to-any-otlp-collector)上，span 只携带规范名称，直到你添加更多。可以通过 `MAPPER_NAMES` 环境变量设置（逗号分隔，`MAPPER_NAMES=genai,openinference`），所有路径都会读取；也可以在 config.yaml 中以 `callback_settings.otel.mapper_names` 设置（YAML 列表，在 `otel` 回调路径上读取）。这些值会叠加：列出两个，每个 span 就带两套名称，且无论你按什么顺序写，`genai` 都会被移到最前面。预设会把你设置的值再叠加一层自己的映射器，因此 `arize`、`arize_phoenix` 与 `weave_otel` 无需额外设置就带 `openinference`。自己点名 `openinference` 才能让工具调用与元数据在 Arize 与 Phoenix 中原生渲染；见 [OpenInference 工具调用与元数据](#openinference-tool-calls-and-metadata)。

最常见的键在各套词汇间对应如下：

| 规范（`genai`） | Legacy（Traceloop） | OpenInference |
|---|---|---|
| `gen_ai.usage.input_tokens` | `gen_ai.usage.prompt_tokens` | `llm.token_count.prompt` |
| `gen_ai.usage.output_tokens` | `gen_ai.usage.completion_tokens` | `llm.token_count.completion` |
| `gen_ai.provider.name` | `gen_ai.system` | `llm.provider` |
| `litellm.request.streaming` | `llm.is_streaming` | n/a |
| `gen_ai.request.model` | n/a | `llm.model_name` |

## OpenInference 工具调用与元数据 {#openinference-tool-calls-and-metadata}

在 `openinference` 映射器激活时，每个 LLM 调用 span 除了 [上面的 Arize 表](#seeing-your-traces)中的键之外，还会把模型的输出工具调用写成结构化属性，并携带一个保存白名单内请求元数据的 `metadata` 属性。在此之前，Arize 与 Phoenix 会把一次工具调用回复显示为 `{"role": "assistant", "content": null}`，且 span 的元数据面板为空：工具调用只以文本形式存在于 `input.value` 块中，请求的元数据只出现在 `litellm.metadata.*` 命名空间下。

![Before: the tool call is visible only as text inside the input.value blob, with no structured fields and no metadata attribute](https://raw.githubusercontent.com/BerriAI/litellm/assets-pr43698/assets/pr43698/pr43698-arize-before-tool-call-1126ca21921b.png)

### 输出消息上的工具调用

每条助手工具调用都会写成自己的一组按索引的属性，因此 Arize 与 Phoenix 能把工具名称与参数渲染成可读取、可筛选、可分组的一等字段。第一条输出消息上的一个工具调用形如：

```text
llm.output_messages.0.message.tool_calls.0.tool_call.id = "call_uXEPx7V2yQk5IwXzzGxL0mf9"
llm.output_messages.0.message.tool_calls.0.tool_call.function.name = "lookup_weather"
llm.output_messages.0.message.tool_calls.0.tool_call.function.arguments = "{\"city\": \"Paris\"}"
```

`tool_call.function.arguments` 是模型产出的参数组成的 JSON 字符串。Python 无法 JSON 编码的值会回退为该值的 `repr` 字符串，因此该属性始终存在。提示词较早轮次中的工具调用留在 `input.value` 与 `gen_ai.input.messages` 块内，而不获得自己的索引键，因为为整段历史建立索引会在长对话上把上面的键挤出去。无论调用方用的是哪个入口——`/v1/chat/completions`、`/v1/responses` 还是 `/v1/messages`——回复的工具调用都落在同样的 `llm.output_messages.*` 键上。与消息的 `role`、`content` 键一样，工具调用键也在内容捕获开启（`span_only` 或 `span_and_event`）时写入。

![After: the chat completion's tool call rendered from the indexed attributes](https://raw.githubusercontent.com/BerriAI/litellm/assets-pr43698/assets/pr43698/pr43698-chat-tool-call-completion-1bef719681bf.png)

![After: a /v1/responses call carrying its tool call on the final span](https://raw.githubusercontent.com/BerriAI/litellm/assets-pr43698/assets/pr43698/pr43698-recorded-responses-call-final-d438e0784b49.png)

![After: the tool result and the model's answer that follows it](https://raw.githubusercontent.com/BerriAI/litellm/assets-pr43698/assets/pr43698/pr43698-recorded-tool-result-and-answer-875a942c3efb.png)

### metadata 属性

span 还携带一个 `metadata` 属性：一个 JSON 对象，只保存请求元数据中被提升的、白名单内的子集，与[每个 span 上的请求身份](#request-identity-on-every-span)中记录的、供给 `litellm.metadata.*` 命名空间的是同一份白名单。调用方发送的原始 `metadata` 字典永远不会整体写入，`litellm.metadata.*` 也保持它原有的形状。使用默认白名单时，`metadata` 保存 `user_api_key_org_id`、`user_api_key_user_id`、`user_api_key_alias`、`user_api_key_end_user_id` 与 `requester_ip_address`：

```text
metadata = {"user_api_key_alias": "demo-key-alias", "requester_ip_address": "203.0.113.7"}
```

要把调用方自己的键提升进去，请使用同样的 `LITELLM_OTEL_BAGGAGE_METADATA_KEYS` 设置（点分的 `requester_metadata.trace_marker` 会读取调用方嵌套的 `metadata.trace_marker`）。Arize 与 Phoenix 会把这个属性显示为 span 的 Metadata 面板，并允许你按它筛选与分组追踪。注意默认白名单包含调用方的 IP 地址与密钥别名；如果这超出了你想放进可观测性后端的范围，请显式设置白名单。

![After: allowlisted metadata riding the span, rendered in the metadata panel](https://raw.githubusercontent.com/BerriAI/litellm/assets-pr43698/assets/pr43698/pr43698-recorded-allowlisted-metadata-23279e75a073.png)

响应缓存命中不会开启 LLM 调用 span，因此一次直接取自缓存的回复在 Arize 或 Phoenix 中既不显示工具调用也不显示 `metadata`；填充缓存的那次请求两者都带了。

### 起作用的是映射器，而不只是端点

设置 Arize 或 Phoenix 的 OTLP 端点能让 span 送达，两个工具也都会接收，但在通用 OTLP 路径上，它们只会带着规范的 `gen_ai.*` 名称到达，并被渲染成普通 span：没有逐消息的行、没有结构化工具调用、没有元数据面板。这两类设置回答的是两个不同的问题。端点决定 span 去哪里；`mapper_names` 决定往它们上面写哪些属性名。

要在经由自己的 collector 或纯 OTLP 路径发送的同时获得原生渲染，请在端点旁边点名 `openinference` 映射器。自托管 Phoenix：

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["otel"]

callback_settings:
  otel:
    mapper_names: ["genai", "openinference"]
```

```shell
LITELLM_OTEL_V2=true
OTEL_EXPORTER="otlp_http"
OTEL_ENDPOINT="http://localhost:6006"
```

Arize AX 走它的默认 gRPC 端点（gRPC 导出需要 `pip install grpcio`），凭据作为 OTLP 头传入：

```shell
LITELLM_OTEL_V2=true
OTEL_EXPORTER="otlp_grpc"
OTEL_ENDPOINT="https://otlp.arize.com/v1"
OTEL_HEADERS="space_id=your-space-id,api_key=your-api-key"
MAPPER_NAMES=genai,openinference   # env alternative to the YAML list above
```

如果你用的是 `arize` 或 `arize_phoenix` 预设，那就已经有了：预设无需额外设置就会把 `openinference` 打到每个 span 上，上面截图背后的正是这套配置。不带 `openinference` 映射器的 span 与之前逐字节相同，因此什么也不添加的通用 OTLP 部署看不到任何变化。

### 属性预算

按索引的 OpenInference 键会累积：开启 `openinference` 后，按一次单轮对话调用测量，每个 LLM 调用 span 大约多出 18 个属性。作用于整个 span 的 128 属性上限，以及按索引消息键如何塞进 span 剩余预算，见[对话消息有上限](#chat-messages-are-capped)与[工具定义有上限](#tool-definitions-are-capped)；工具调用键消耗的正是同一份预算。当 span 空间紧张时，映射器会先丢靠后的工具调用组，再丢中间消息的索引，`metadata` 则要等所有按索引的消息属性都丢完才轮到。很长的对话仍会丢中间消息索引；完整对话（含工具调用）始终保存在 `input.value` 与 `output.value` 块里。

## 每个 span 上的请求身份 {#request-identity-on-every-span}

LiteLLM 在认证边界把一小份请求身份值白名单写进标准的 OpenTelemetry [Baggage](https://opentelemetry.io/docs/specs/otel/baggage/)。随后一个自定义 span 处理器把这些值复制到追踪中的每个 span 上，因此防护栏、数据存储或服务 span 都能按团队或密钥筛选，无需 LiteLLM 逐一手动打标。

默认情况下，以下键会写到每个 span 上：

| 键 | 值 |
|---|---|
| `litellm.team.id` | 团队 UUID |
| `litellm.team.alias` | 团队显示名 |
| `litellm.team.metadata` | 团队的自由格式元数据，过滤到你白名单的子键 |
| `litellm.api_key.hash` | 调用方虚拟密钥的哈希 |
| `gen_ai.request.model` | 面向用户的模型组名称 |
| `litellm.provider.model` | 在提供商处实际调度的模型 |

另一组请求元数据字段会写在 `litellm.metadata.*` 命名空间下。默认值：

`litellm.metadata.user_api_key_org_id`、`litellm.metadata.user_api_key_user_id`、`litellm.metadata.user_api_key_alias`、`litellm.metadata.user_api_key_end_user_id`、`litellm.metadata.requester_ip_address`。

出于隐私考虑，有两个默认值保持保守。终端用户 ID 可以被提升，但在顶层默认关闭（它会识别到具体个人）；它出现在 `litellm.metadata.user_api_key_end_user_id` 下，按用户筛选的调用方可以启用它。团队的自由格式元数据永远不会整体发出；只有你白名单里的子键会离开进程，且白名单默认为空。

可以用 `LITELLM_OTEL_BAGGAGE_PROMOTED_KEYS`、`LITELLM_OTEL_BAGGAGE_METADATA_KEYS` 与 `LITELLM_OTEL_BAGGAGE_TEAM_METADATA_KEYS` 环境变量（逗号分隔）覆盖其中任何一项，或在 `callback_settings.otel` 下使用对应的 YAML 列表。

## 指标 {#metrics}

与追踪并行，OTel v2 可以发出 GenAI **客户端指标**：调用延迟、Token 用量与成本的直方图，由你的后端跨请求聚合。与 OTel v2 的其他部分一样，它们默认关闭。

在代理环境中、`LITELLM_OTEL_V2` 旁边设置该开关：

```shell
LITELLM_OTEL_V2=true
LITELLM_OTEL_INTEGRATION_ENABLE_METRICS=true
```

指标通过你已为追踪配置好的那个导出器发送。`OTEL_EXPORTER`（`console`、`otlp_http`、`otlp_grpc`）、`OTEL_ENDPOINT` 与 `OTEL_HEADERS` 对指标流去向的决定方式与 span 完全相同，因此接收你追踪的 collector 也会接收指标。`callback_settings.otel.exporters` 列表不改变这一点：它只路由追踪，指标继续跟随 `OTEL_*` 变量。

### 记录了什么

每次成功的 LLM 调用会记录标准的 OpenTelemetry GenAI 客户端指标：

| 指标 | 单位 | 测量内容 |
|---|---|---|
| `gen_ai.client.operation.duration` | `s` | 整次 LLM 调用的墙钟时间 |
| `gen_ai.client.token.usage` | `{token}` | 消耗的 Token，由 `gen_ai.token.type` 属性拆分为输入与输出 |
| `gen_ai.usage.cost` | `USD` | LiteLLM 为这次调用计算的成本 |
| `gen_ai.server.time_to_first_token` | `s` | 到首个流式 Token 的时间（流式调用） |
| `gen_ai.server.time_per_output_token` | `s` | 每个输出 Token 的平均耗时 |
| `gen_ai.client.response.duration` | `s` | 提供商侧的生成时间 |

:::note[本版本更名]

`gen_ai.usage.cost`、`gen_ai.server.time_to_first_token` 与 `gen_ai.server.time_per_output_token` 之前分别以 `gen_ai.client.token.cost`、`gen_ai.client.response.time_to_first_token`、`gen_ai.client.response.time_per_output_token` 发出。旧拼写不属于 GenAI 语义约定，也没有任何供应商仪表板查询它们，因此没有任何预构建内容能为 LiteLLM 的成本或延迟绘图。如果你手工基于旧名称搭建了面板或告警，请把它们指向上面的新名称

:::

每个采样点都携带与对应 span 相同的身份属性（操作、提供商/系统、请求模型、框架，以及选定的 `metadata.*` 字段），因此你可以按模型、提供商、密钥或团队对这些直方图分组。这与 [v1 OpenTelemetry 集成](./opentelemetry_integration)发出的六个指标相同，名称与单位一致，因此为其中一个构建的仪表板可以直接读另一个。

### 控制指标属性基数 {#control-metric-attribute-cardinality}

默认情况下，每个指标采样点都会打上完整的身份属性集，其中包括 `hidden_params` 这样的按请求字段和多个 `metadata.*` 值。它们几乎每个请求都不同，因此每一个都会让你的后端跟踪的时间序列数量相乘（每种不同的属性组合一条序列）。在高流量下这会引爆指标基数，某些后端（例如 Splunk Observability Cloud）会开始限流或丢弃指标。

v2 读取与 v1 相同的过滤器，来自你配置中的 `callback_settings.otel.attributes`。在那里嵌一个 `attributes` 块，内容是 `include_list`（白名单；只发出列出的属性）或 `exclude_list`（黑名单；发出除所列之外的一切）。两者互斥。该过滤器只作用于指标；span 保留完整属性集，因此追踪依旧丰富，而指标基数保持有界。

该块位于 `callback_settings.otel` 之下。设置了 `LITELLM_OTEL_V2` 时，在 `callbacks` 中列出 `otel` 会构建 v2 日志器并读取这个块（只有开关关闭时才构建旧的 v1 日志器）；在没有列出任何 `otel` 回调的默认路径上，这个块同样会被读取。

与 v1 不同，v2 没有按实例的 `attributes` 字段，因此这个全局块是唯一来源。v2 还会在请求记录的第一个指标上才惰性解析过滤器，而不是在启动时，因此坏配置（两份列表都设置了，或出现禁用名称）会在第一次被记录的请求上暴露，而编辑列表只有重启后才生效。该过滤器只在默认 OTLP 路径（回调名为 `otel` 或未设置）上读取；`arize`、`arize_phoenix`、`langfuse_otel` 这类预设目的地会以完整属性集发出指标，与 v1 相同。

```yaml title="config.yaml"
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

当你想要最小、最可预测的属性集时，请用 `include_list` 精确列出要保留的属性。任何未列出的属性都会从指标中剔除：

```yaml title="config.yaml"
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

`gen_ai.token.type` 永远不会被过滤掉。它是在过滤器运行之后才打到 `gen_ai.client.token.usage` 上的，因此无论你设置哪份列表，输入/输出拆分都能保留；而且在 `include_list` 或 `exclude_list` 中点名它都会被拒绝。

## 哪些路由会被追踪

高频的非 LLM 路由**默认排除**，避免淹没你的追踪：健康检查（`/health*`）、Prometheus 抓取（`/metrics`），以及静态 UI/文档资源（`/ui`、`/docs`、`/redoc`、`/_next`、`/openapi.json`、favicon 等）。

要修改这份集合，请使用标准的 OpenTelemetry 环境变量（逗号分隔路径，子串匹配）：

```shell
# Trace everything, including health checks
OTEL_PYTHON_FASTAPI_EXCLUDED_URLS=""

# Exclude only your own custom paths
OTEL_PYTHON_FASTAPI_EXCLUDED_URLS="/health,/internal"
```

## 按密钥 / 按团队凭据（多租户） {#per-key--per-team-credentials-multi-tenant}

一个代理可以服务多个租户：某个团队或某个虚拟密钥可以携带自己的后端凭据，这样它的追踪就落到该租户自己的 Langfuse 项目、Arize 空间、Weave 项目、New Relic 账户或 SigNoz 账户，而不是代理级的目的地。凭据来自认证阶段代理解析出的密钥与团队，绝不来自请求体，因此调用方无法挑选别的租户的后端。

这与 [Team/Key based logging](../proxy/team_logging) 描述的是同一套密钥/团队回调机制；v2 把它应用到了 OTel 预设上。没有单独的管理员所有的 "destination" 对象，`/credentials` 里放的是 LLM 提供商凭据，不是日志凭据。

### 哪些预设支持按请求凭据

| 预设 | 回调 | 密钥或团队上的字段 | 每租户变化的是什么 |
|---|---|---|---|
| Langfuse | `langfuse_otel` | `langfuse_public_key`、`langfuse_secret_key`、`langfuse_host` | 追踪落地的 Langfuse 项目，以及它们发送到的服务器 |
| Arize AX | `arize` | `arize_space_id`（或已废弃的 `arize_space_key`）、`arize_api_key` | Arize 空间 |
| Weave (W&B) | `weave_otel` | `wandb_api_key`、`weave_project_id` | W&B 账户与 Weave 项目 |
| New Relic | `newrelic` | `newrelic_api_key`、`newrelic_region`（`us` 或 `eu`，默认 `us`） | New Relic 账户及其数据中心 |
| SigNoz | `signoz` | `signoz_ingestion_key`、`signoz_ingestion_endpoint` | SigNoz 账户，以及可选的 SigNoz Cloud 区域或自托管 collector |

其余所有预设（`arize_phoenix`、`langtrace`、`levo`、`agentops`）以及纯 `otel` OTLP 导出器都没有按请求凭据，因此它们始终以代理级配置导出。对 Phoenix 来说，请按项目而不是按后端拆分租户，即在团队或密钥上设置 [`phoenix_project_name`](./phoenix_integration#route-traces-to-a-phoenix-project-per-team-or-key)。想保留同一个后端、但用租户自己的 `service.name` 标记它的 span，则改为在密钥或团队的 `metadata` 中设置 `otel_service_name`。

### 在团队上设置 {#set-it-on-a-team}

在团队上注册回调；该团队下的每个密钥随后都会用这些凭据导出：

```shell
curl -X POST 'http://localhost:4000/team/<team-id>/callback' \
  -H "Authorization: Bearer $LITELLM_API_KEY" -H 'Content-Type: application/json' \
  -d '{
    "callback_name": "langfuse_otel",
    "callback_type": "success",
    "callback_vars": {
      "langfuse_public_key": "pk-lf-...",
      "langfuse_secret_key": "sk-lf-..."
    }
  }'
```

`GET /team/<team-id>/callback` 回读一个团队注册了什么，`DELETE /team/<team-id>/callback/<callback_name>` 移除一个集成，`POST /team/<team-id>/disable_logging` 移除全部。

### 在密钥上设置

密钥可以在 `metadata.logging` 中携带自己的凭据，包括不属于任何团队的密钥：

```shell
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_API_KEY" -H 'Content-Type: application/json' \
  -d '{
    "metadata": {
      "logging": [{
        "callback_name": "arize",
        "callback_type": "success",
        "callback_vars": {"arize_space_id": "...", "arize_api_key": "..."}
      }]
    }
  }'
```

已有密钥可以在 `/key/update` 上使用同一字段。你也可以在管理界面中，于团队或密钥的日志设置里填写这两处。

### 租户会收到什么

指定了自己后端的密钥或团队会在同一个根下收到**整条追踪**：HTTP 请求、认证步骤、带 Token 与成本的模型调用，以及花费写入。在此之前，它只能收到一个孤立散落的 span，外面没有请求包着。

你为同一后端配置的导出器会停止收到这些请求。如果某个团队把 `langfuse_otel` 指向它自己的项目，你的 Langfuse 项目里关于该团队的内容会一分不剩；其他后端上的导出器（例如一个纯 `otel` collector）仍然能收到全部。

发给租户的那份副本会剥掉请求中属于你这一侧的部分：代理的数据库端点、异常文本与堆栈追踪、一个不可达防护栏的错误，以及任何 URL 上的查询字符串。

如果租户的后端不可达，它的 span 不会被改道到你的导出器。这个覆盖机制的意义就在于你不再替那个团队托管流量。

### 同时保留你自己的副本

把模式切换为 `additive`，你的导出器也会保留每个请求，全组织的视图因此保持完整：

```yaml
litellm_settings:
  otel_tenant_destination_mode: additive   # default: "override"
```

`LITELLM_OTEL_TENANT_DESTINATION_MODE=additive` 效果相同。当某个团队恰好指定了一个你本来就在导出的项目时，请求只写一次，不会写两次。

### 把租户发到它自己的 Langfuse 主机

密钥或团队上的 `langfuse_host` 会把该租户的追踪移到它自己的 Langfuse 服务器。请连同它所属的密钥对一起传入，因为单独给主机会被忽略。同时把该主机加白，否则代理会记录一条警告并把请求留在你的导出器上：

```yaml
litellm_settings:
  provider_url_destination_allowed_hosts: ["langfuse.acme.com"]
```

你自己的 `LANGFUSE_HOST` 不需要加白。SigNoz 的做法相同：密钥或团队上的 `signoz_ingestion_endpoint`，连同 `signoz_ingestion_key` 一起传入，会把该租户的追踪移到它自己的 SigNoz Cloud 区域或 collector，且其主机必须在白名单里；没有密钥或不在白名单上的端点会被忽略并给出警告。见 [SigNoz 按团队路由](./signoz#per-team-and-per-key-routing)。其余预设的端点取自代理的环境；每个租户之间只有凭据不同，外加 New Relic 的区域，从一个固定的 us/eu 表中选择。

### 只把模型调用发送给 Langfuse {#send-only-the-model-calls-to-langfuse}

默认情况下，Langfuse 项目——无论你的还是租户的——都会收到整棵请求树：HTTP 请求根、认证步骤、数据库与缓存查询、每一次防护栏运行、MCP 工具调用、模型调用与花费写入。如果你只想在 Langfuse 里看到 generation，请把 scope 设为 `llm_only`。代理会保留模型调用 span，并停止把该请求的其他所有 span 转发到那个 Langfuse 项目。模型调用 span 是代理代表调用方发起每次提供商调用时发出的那个 span，无论路由是什么：对话与文本补全、Responses API 调用、嵌入、图像、音频与 OCR 生成、内容审核、向量存储调用与智能体消息都算。它们就是携带 `gen_ai.operation.name` 的那些 span，减去 MCP 工具调用。generation 保留自己的 trace id，因此 Langfuse 仍会把一次请求的多个 generation 归到同一条追踪下，也保留调用方的 `langfuse.trace.name`、`user.id`、`session.id` 与 `langfuse.trace.tags`。由于请求根不再发送，那个 Langfuse 项目会把 generation 作为追踪的根收到；当调用方没有设置 `langfuse_trace_name` 或 `metadata.trace_name` 时，这条追踪会采用 generation 自己的名字（例如 `chat claude-3-5-haiku`），而不是以无名形式出现。只有该项目的 span 副本被改变；收到同一请求的 `full` 项目或纯 collector 仍然会在请求 span 之下看到这个 generation。当租户的 `full` 项目与你自己的 `llm_only` 导出器同属一个 Langfuse 账户时，该账户会收到一次整棵树，generation 也留在请求 span 下的原位

团队或密钥可以在其 `langfuse_otel` 回调中、凭据旁边设置它：

```shell
curl -X POST 'http://localhost:4000/team/<team-id>/callback' \
  -H "Authorization: Bearer $LITELLM_API_KEY" -H 'Content-Type: application/json' \
  -d '{
    "callback_name": "langfuse_otel",
    "callback_type": "success",
    "callback_vars": {
      "langfuse_public_key": "pk-lf-...",
      "langfuse_secret_key": "sk-lf-...",
      "langfuse_span_scope": "llm_only"
    }
  }'
```

管理界面在团队或密钥的 Langfuse OTEL 凭据旁边，以一个在 `full` 与 `llm_only` 之间选择的 `langfuse span scope` 下拉展示同一字段

你自己的 Langfuse 导出器在代理环境中有一个独立开关：

```shell
LITELLM_OTEL_LANGFUSE_SPAN_SCOPE=llm_only   # default: full
```

两者相互独立。租户的 `llm_only` 只收窄该租户的项目，运维设置只收窄由 `LANGFUSE_PUBLIC_KEY` 与 `LANGFUSE_SECRET_KEY` 构建的导出器，无论 `otel_tenant_destination_mode` 处于哪种模式。两者都不触及纯 `otel` collector 或其他任何预设，因此对同一请求的 Datadog 或 Grafana 视图依然完整。可接受的值是 `full` 与 `llm_only`，密钥或团队回调携带其他值会在保存时被拒绝。该设置只作用于 `langfuse_otel` 预设：在旧的 `langfuse` 回调或其他后端的回调上保存 `langfuse_span_scope` 同样会被拒绝，因为那里没有任何东西会读它

防护栏与 MCP span 在 `llm_only` 下会被丢弃，因此在任何模型被调用之前就拦截了请求的防护栏，在那个 Langfuse 项目里不会留下任何痕迹。如果你依赖 Langfuse 来查看这些，请保持 `full`

### 不让 Redis 与 Postgres span 进入租户追踪 {#keep-redis-and-postgres-spans-out-of-tenant-traces}

一次请求还会为代理自身的数据存储操作产生 span：用于认证与响应缓存的 Redis 查询，以及 Postgres 的花费写入。把追踪发到自己账户的密钥或团队也会收到这些。设置 `excluded_services` 可以停止把它们转发到密钥与团队目的地，而请求根、认证、防护栏与模型调用 span 照常通过：

```yaml
callback_settings:
  otel:
    excluded_services: ["redis", "postgres"]
```

或在代理环境中：

```shell
LITELLM_OTEL_EXCLUDED_SERVICES=redis,postgres
```

两者都设置时配置值优先。可接受的名称是 `redis` 与 `postgres`（`postgresql` 也可以），大小写不限。当某个 span 的 `db.system.name`（或更旧的 `db.system`）属于所列系统之一时，该 span 会被丢弃。像 `auth` 这样的未知名称会作为错误记录并被忽略；同一列表中有效的名称仍然生效，代理照常启动。两者都未设置时，什么也不会被丢弃

该设置只收窄密钥与团队目的地，即按[在团队上设置](#set-it-on-a-team)的方式、从 API 或从管理界面中团队的日志设置配置在团队或密钥上的 `langfuse_otel`、`arize`、`weave_otel` 或 `newrelic` 回调。租户这边不需要任何新东西。你自己的导出器、`otel` collector 以及 `litellm_settings.callbacks` 中列出的任何预设（包括代理级的 `langfuse_otel`）都会继续收到每个 span。`excluded_services` 没有管理界面字段，因为它是一个代理级设置

`langfuse_span_scope: llm_only` 本来就会为 Langfuse 项目丢弃这些 span，连同请求根、认证与防护栏 span 一起。当你希望租户保留请求树的其他部分时，才用 `excluded_services`

### 值得了解

密钥完全压过团队。只要某个密钥有任何 `metadata.logging` 条目，团队的回调就完全不被参考，而不是与密钥的合并，因此一个覆盖了某一个后端的密钥，必须把其他仍想要的后端重写一遍。

凭据只作用于它所属预设贡献的那个导出器。携带某租户 Arize 密钥的请求，绝不会改写一个同时配置的 Langfuse 或自托管 collector 导出器的请求头，因此租户的密钥无法泄露到不属于它的后端。租户没有点名的后端上的导出器仍然会收到该请求的 span，用的是它们自己的代理级凭据。

代理会为每一组不同的凭据缓存一个 tracer provider，最多同时 256 个，淘汰时刷掉最近最少使用的那个。租户的频繁变化只代价一次导出器重建，不会丢 span。

密钥与团队的 `callback_vars` 中拒绝 `os.environ/...` 引用；请传入解析后的值。字段名必须是已知的回调参数，未知名称会让整个条目失败。

这套路由只作用于追踪。GenAI 客户端指标（见[指标](#metrics)）始终发往代理级导出器。


## 分布式追踪

如果进来的请求带有 W3C `traceparent` 请求头，LiteLLM 会延续这条追踪而不是新开一条。你的 LiteLLM span 会内联出现在你的应用已有的分布式追踪里，因此你可以在同一个视图里跟踪一个请求，从你的应用、经过代理、直到 LLM 提供商。

## 配置参考

所有值都是环境变量。布尔开关接受 `true`/`false`。

| 变量 | 默认值 | 用途 |
|---|---|---|
| `LITELLM_OTEL_V2` | `false` | **总开关**。OTel v2 在其为 `true` 之前什么也不做。 |
| `LITELLM_OTEL_TENANT_DESTINATION_MODE` | `override` | `additive` 会在被路由到自己账户的密钥或团队之外，让你的导出器也保留该请求的副本。 |
| `LITELLM_OTEL_LANGFUSE_SPAN_SCOPE` | `full` | `llm_only` 只把模型调用 span 发送到你自己的 Langfuse 导出器。租户用密钥或团队上的 `langfuse_span_scope` 设置自己的值。见[只把模型调用发送给 Langfuse](#send-only-the-model-calls-to-langfuse)。 |
| `LITELLM_OTEL_EXCLUDED_SERVICES` | 无 | 逗号分隔的数据存储（`redis` 与 `postgres`），其 span 不转发到密钥与团队目的地。`callback_settings.otel.excluded_services` 可覆盖它。见[不让 Redis 与 Postgres span 进入租户追踪](#keep-redis-and-postgres-spans-out-of-tenant-traces)。 |
| `OTEL_EXPORTER`（别名 `OTEL_EXPORTER_OTLP_PROTOCOL`） | `console` | 导出器类型：`console`、`otlp_http`、`otlp_grpc`。 |
| `OTEL_ENDPOINT`（别名 `OTEL_EXPORTER_OTLP_ENDPOINT`） | 无 | OTLP collector URL。设置端点即隐含 `otlp_http`，除非你覆盖 `OTEL_EXPORTER`。对追踪而言，`callback_settings.otel.exporters` 列表会取代它；见[发送到多个收集器](#send-to-more-than-one-collector)。 |
| `OTEL_HEADERS`（别名 `OTEL_EXPORTER_OTLP_HEADERS`） | 无 | 面向你后端的、逗号分隔的 `key=value` 认证头。 |
| `OTEL_SERVICE_NAME` | `litellm` | 后端中显示的 `service.name` 资源属性。 |
| `OTEL_ENVIRONMENT_NAME` | 无 | `deployment.environment` 资源属性（例如 `production`）。 |
| `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` | `no_content` | 提示词/响应捕获：`no_content`、`span_only`、`event_only`、`span_and_event`。 |
| `OTEL_PYTHON_FASTAPI_EXCLUDED_URLS` | 健康检查/指标/UI 路由 | 逗号分隔、不参与追踪的路径（子串匹配）。设为 `""` 可追踪一切。 |
| `LITELLM_OTEL_INTEGRATION_ENABLE_METRICS` | `false` | 同时发出 GenAI 客户端指标（时长、Token 用量、成本、流式耗时）。见[指标](#metrics)。 |
| `LITELLM_OTEL_LEGACY_COMPAT` | `true` | 同时以旧的 Traceloop 键名发出属性。见[属性约定](#attribute-conventions)。 |
| `MAPPER_NAMES` | `genai` | 打在每个 span 上的属性词汇，逗号分隔，例如 `genai,openinference`。也可用 config.yaml 中的 `callback_settings.otel.mapper_names`。见[属性约定](#attribute-conventions)与 [OpenInference 工具调用与元数据](#openinference-tool-calls-and-metadata)。 |

每种 span 类型的全部键见 [Span 属性](#span-attributes)。

## 故障排查

**看不到追踪出现？**

1. 确认代理环境中设置了 `LITELLM_OTEL_V2=true`。
2. 先试试 `OTEL_EXPORTER="console"`。如果 span 打印到了 stdout，问题就在你的导出器端点/请求头，而不是 LiteLLM。
3. 确认你访问的是 LLM 路由（例如 `/v1/chat/completions`）。健康检查与 UI 路由默认被排除。
4. 检查是否安装了 `opentelemetry-instrumentation-fastapi`（见 Requirements）。

**只看到 LLM 调用而没有 `auth`/`postgres`/服务端 span**？这些服务端与数据库 span 需要 FastAPI 插桩包，请安装 `opentelemetry-instrumentation-fastapi`。

**看得到元数据却看不到提示词/响应**。这就是默认行为。设置 `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=span_only` 即可捕获内容。

## 支持

有问题请在 [BerriAI/litellm](https://github.com/BerriAI/litellm/issues) 提 issue。
