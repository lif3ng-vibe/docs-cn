---
title: "Langfuse 追踪接入 LiteLLM：配置指南"
sidebar_label: "Langfuse"
description: "把 LiteLLM 的追踪数据从 Python SDK 或 AI 网关发送到 Langfuse，按请求设置 trace ID、用户 ID、标签与元数据，并对消息脱敏。"
---

import Image from '@theme/IdealImage';

# Langfuse

## Langfuse 是什么？

Langfuse（[GitHub](https://github.com/langfuse/langfuse)）是一个开源的 LLM 工程平台，提供模型[追踪](https://langfuse.com/docs/tracing)、[提示词管理](https://langfuse.com/docs/prompts/get-started)与应用[评估](https://langfuse.com/docs/scores/overview)。Langfuse 帮助团队协作式地调试、分析并迭代他们的 LLM 应用。 


下面是一段通过 LiteLLM 使用多个模型的 Langfuse 追踪示例：
<Image img={require('../../img/langfuse-example-trace-multiple-models-min.png')} />


:::tip[推荐：使用 OpenTelemetry v2]

对于 Langfuse v3 与 v4，我们推荐使用 [OpenTelemetry v2 指南](./opentelemetry_v2#2-send-traces-to-a-specific-tool-presets)中的 `langfuse_otel` 预设。它能带来更好的 span 质量、更低的延迟，以及原生的 OpenTelemetry 语义。

还在用基于 SDK 的 `langfuse` 回调？请先读 [Langfuse SDK 迁移到 OpenTelemetry v2 指南](./langfuse_to_otel_v2_migration)，了解摄取成本、服务器兼容性以及内容捕获与元数据的变化。除非你需要在 Langfuse 里看到完整请求树，否则请用 `llm_only`。

下方的 SDK 回调（`langfuse`）需要 Langfuse Python SDK v4（`langfuse>=4.7,<5`）。它通过 LiteLLM 自身的 OpenTelemetry 管道把追踪记录导出到 Langfuse 的 OTLP 端点，因此追踪记录近乎实时地出现；SDK 的 REST 客户端只用于提示词管理与凭据校验。批量大小与提示词缓存 TTL 可通过 `LANGFUSE_FLUSH_AT` 与 `LANGFUSE_PROMPT_CACHE_DEFAULT_TTL_SECONDS` 调整（见[配置项说明](../proxy/config_settings)）。

自托管的 Langfuse 要配合 SDK v4，服务器必须在 3.63.0 或更高版本，详见 [Langfuse 兼容性矩阵](https://langfuse.com/self-hosting/upgrade/versioning#sdk-server)；OSS v2 服务器不提供回调导出所指向的 `/api/public/otel/v1/traces` 路由，追踪记录会被以 404 拒绝，代理会记录该拒绝日志。请先升级服务器再升级 LiteLLM，或在此之前继续使用旧版 LiteLLM。如果 Langfuse 前面挂着带请求体大小限制的 ingress 或反向代理，过大的批次会收到 413；回调会把该批次对半拆分后重发，只有单个 span 就超出上限的才会被丢弃，并记录一条错误日志。

:::


## 与 LiteLLM 代理（LLM 网关）配合使用

👉 [**点击此链接，开始用 LiteLLM 代理服务器向 langfuse 发送日志**](../proxy/logging)

要把不同团队或不同虚拟密钥路由到不同的 Langfuse 项目，请参见[基于团队/密钥的日志记录](../proxy/team_logging)。团队级默认值保存在受信任的 `config.yaml` 中（其中的 `os.environ/...` 引用由网关解析），而按密钥的回调则通过 `/key/generate` 或 `/key/update` 以解析后的凭据值进行配置；这些是保存在密钥上的设置，而非按请求传入的凭据。


## 与 LiteLLM Python SDK 配合使用

:::note

本节介绍使用 Langfuse Python SDK v4 的 `langfuse` 回调。你也可以直接使用 [OpenTelemetry v2 集成](./opentelemetry_v2#2-send-traces-to-a-specific-tool-presets)。

:::

### 前置要求
使用本集成前，请确保已运行 `uv add langfuse`
```shell
uv add "langfuse>=4.7,<5" litellm
```

### 快速开始
只需 2 行代码，即可通过 Langfuse 立即记录**横跨所有提供商**的响应：

<a target="_blank" href="https://colab.research.google.com/github/BerriAI/litellm/blob/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/logging_observability/LiteLLM_Langfuse.ipynb">
  <img src="https://colab.research.google.com/assets/colab-badge.svg" alt="Open In Colab"/>
</a>

从 https://cloud.langfuse.com/ 获取你的 Langfuse API 密钥
```python
litellm.success_callback = ["langfuse"]
litellm.failure_callback = ["langfuse"] # logs errors to langfuse
```
```python
# uv add langfuse 
import litellm
import os

# from https://cloud.langfuse.com/
os.environ["LANGFUSE_PUBLIC_KEY"] = ""
os.environ["LANGFUSE_SECRET_KEY"] = ""
# Optional, defaults to https://cloud.langfuse.com
os.environ["LANGFUSE_HOST"] # optional

# LLM API Keys
os.environ['OPENAI_API_KEY']=""

# set langfuse as a callback, litellm will send the data to langfuse
litellm.success_callback = ["langfuse"] 
 
# openai call
response = litellm.completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ]
)
```

### 高级用法
#### 设置自定义 Generation 名称，传入 Metadata

在 `metadata` 中传入 `generation_name`

```python
import litellm
from litellm import completion
import os

# from https://cloud.langfuse.com/
os.environ["LANGFUSE_PUBLIC_KEY"] = "pk-..."
os.environ["LANGFUSE_SECRET_KEY"] = "sk-..."


# OpenAI and Cohere keys 
# You can use any of the litellm supported providers: https://docs.litellm.ai/docs/providers
os.environ['OPENAI_API_KEY']="sk-..."

# set langfuse as a callback, litellm will send the data to langfuse
litellm.success_callback = ["langfuse"] 
 
# openai call
response = completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ],
  metadata = {
    "generation_name": "litellm-ishaan-gen", # set langfuse generation name
    # custom metadata fields
    "project": "litellm-proxy" 
  }
)
 
print(response)

```

#### 设置自定义 Trace ID、Trace User ID、Trace Metadata、Trace Version、Trace Release 与 Tags

在 `metadata` 中传入 `trace_id`、`trace_user_id`、`trace_metadata`、`trace_version`、`trace_release`、`tags`


```python
import litellm
from litellm import completion
import os

# from https://cloud.langfuse.com/
os.environ["LANGFUSE_PUBLIC_KEY"] = "pk-..."
os.environ["LANGFUSE_SECRET_KEY"] = "sk-..."

os.environ['OPENAI_API_KEY']="sk-..."

# set langfuse as a callback, litellm will send the data to langfuse
litellm.success_callback = ["langfuse"] 

# set custom langfuse trace params and generation params
response = completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ],
  metadata={
      "generation_name": "ishaan-test-generation",  # set langfuse Generation Name
      "generation_id": "gen-id22",                  # set langfuse Generation ID 
      "parent_observation_id": "obs-id9",           # set langfuse Parent Observation ID
      "version":  "test-generation-version",        # set langfuse Generation Version
      "trace_user_id": "user-id2",                  # set langfuse Trace User ID
      "session_id": "session-1",                    # set langfuse Session ID
      "tags": ["tag1", "tag2"],                     # set langfuse Tags
      "trace_name": "new-trace-name",               # set langfuse Trace Name
      "trace_id": "trace-id22",                     # set langfuse Trace ID (non-hex IDs are deterministically hashed, see note below)
      "trace_metadata": {"key": "value"},           # set langfuse Trace Metadata
      "trace_version": "test-trace-version",        # set langfuse Version. v4 has a single version attribute - on a new trace, trace_version takes precedence over version
      "trace_release": "test-trace-release",        # set langfuse Trace Release
      ### OR ### 
      "existing_trace_id": "trace-id22",            # if generation is continuation of past trace. This prevents default behaviour of setting a trace name
      ### OR enforce that certain fields are trace overwritten in the trace during the continuation ###
      "existing_trace_id": "trace-id22",
      "trace_metadata": {"key": "updated_trace_value"},            # The new value to use for the langfuse Trace Metadata
      "update_trace_keys": ["input", "output", "trace_metadata"],  # Updates the trace input & output to be this generations input & output (written via observation fields in v4) and updates the Trace Metadata to match the passed in value. Requires `langfuse_enable_update_trace_keys: true`
      "debug_langfuse": True,                                      # Will log the scalar metadata sent to litellm for the trace/generation as `metadata_passed_to_litellm` 
  },
)

print(response)

```

:::info[Langfuse v4 语义]

- **自定义 `trace_id`**：Langfuse v4 要求 W3C 格式的 trace ID（32 个小写十六进制字符）。LiteLLM 会先把你的 `trace_id` 转为小写并去掉连字符，因此形如 `01234567-89AB-CDEF-0123-456789ABCDEF` 的 UUID 会变成 `0123456789abcdef0123456789abcdef` 并按原样使用。仍不是 32 个十六进制字符的值会被确定性地哈希成合法值（通过 `Langfuse.create_trace_id(seed=<your id>)`）。同一个 `trace_id` 总是映射到同一条 Langfuse 追踪记录，但 Langfuse 中显示的 ID 是规范化或哈希后的形式，而不是你的原始字符串。
- **`version` / `trace_version`**：Langfuse v4 只有单一的 `version` 属性。在新追踪上 `trace_version` 优先于 `version`；在通过 `existing_trace_id` 续接的追踪上，`version` 仍然落在 generation 上。
- **续接的追踪**：v4 服务器会从追踪中最新的根观察（root observation）推导该追踪的 name/input/output。带 `input`/`output` 的 `update_trace_keys` 仍然有效——值通过观察字段写入。

:::

你也可以在请求头中以 `langfuse_*` 前缀传入 `metadata`：

```shell
curl --location --request POST 'http://0.0.0.0:4000/chat/completions' \
    --header 'Content-Type: application/json' \
    --header "Authorization: Bearer $LITELLM_API_KEY" \
    --header 'langfuse_trace_id: trace-id2' \
    --header 'langfuse_trace_user_id: user-id2' \
    --header 'langfuse_trace_metadata: {"key":"value"}' \
    --data '{
    "model": "{{openai_small}}",
    "messages": [
        {
        "role": "user",
        "content": "what llm are you"
        }
    ]
}'
```


#### `langfuse_otel` 的 Trace ID

<SinceVersion v="1.113.0" />

通过 `langfuse_otel` 发送的调用，只要以同一条追踪命名，就会归入同一条 Langfuse 追踪记录。属于该追踪的每次调用，都要在 `metadata` 或 `litellm_metadata` 里传相同的 `trace_id`，或在请求头里传相同的 `langfuse_trace_id`：

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
    --header 'Content-Type: application/json' \
    --header "Authorization: Bearer $LITELLM_API_KEY" \
    --data '{
    "model": "gpt-4o",
    "messages": [{"role": "user", "content": "what llm are you"}],
    "metadata": {"trace_id": "0af76519-16cd-43dd-8448-eb211c80319c"}
}'
```

当请求以多种方式命名追踪时，以列表中靠前的为准。

未设置 `LITELLM_OTEL_V2` 时：

1. 有效的 W3C `traceparent` 请求头。
2. `metadata` 中的 `existing_trace_id`，或 `langfuse_existing_trace_id` 请求头。调用会直接并入该追踪，不重命名。
3. `langfuse_trace_id` 请求头。
4. `x-litellm-trace-id` 请求头。
5. `metadata` 或 `litellm_metadata` 中的 `trace_id`。

设置 `LITELLM_OTEL_V2=true` 时：

1. 正确的 W3C `traceparent` 请求头。
2. `langfuse_trace_id` 请求头。
3. `metadata` 或 `litellm_metadata` 中的 `trace_id`。如果 `/v1/responses` 或 `/v1/messages` 请求两者都传了，`litellm_metadata` 优先，因为 `metadata` 是提供商自身的字段。

在 V2 上 `x-litellm-trace-id` 不能用来命名追踪：它是整个客户端会话共用的一个 ID，会把该会话的所有调用合并成一条追踪。`existing_trace_id` 在 V2 上同样不生效，因为请求会变成追踪的第二个根，Langfuse 会重命名该追踪。传了它的请求会各自获得自己的追踪。代理在首次遇到时记录一条警告。

- ID 的规范化方式与 `langfuse` 回调一致（转小写、去连字符）；如果不是 UUID 或 32 位十六进制字符，会被哈希成 32 位十六进制字符。Langfuse 中显示的 trace ID 是规范化后的形式。
- 希望各自成为独立追踪的每个工作单元，都要传不同的 `trace_id`。复用同一个值（例如常量）的调用会被合并成一条追踪。
- 设置 `LITELLM_OTEL_V2=true` 后，这在所有代理端点（`/v1/chat/completions`、`/v1/responses`、`/v1/messages` 及其余全部）上都生效，适用于在代理 `max_request_size_mb` 与 16MB 限制以内的 JSON、表单或文本请求体，也适用于通过 Python SDK 发起的调用。二进制请求体（如音频）不会被读取，因此请务必用 `langfuse_trace_id` 请求头来命名追踪。
- 设置 `LITELLM_OTEL_V2=true` 后，整个请求（包括它的鉴权与路由 span）都属于 Langfuse 中被命名的那条追踪。其他 OpenTelemetry 导出器与 `traceresponse` 响应头仍使用请求最初的 trace ID，这些导出器也不会拿到新的 span 属性。发往 Langfuse 的所有 span 都会链接到该追踪里的同一个 span。
- 设置 `LITELLM_OTEL_V2=true` 后，代理会提前读取请求体以提取 trace ID。提前读取在每个 worker 上同时最多持有 64MB 请求体，并且最多等待 10 秒。超出任一上限的请求会获得自己的追踪，Langfuse 中的根 span 会带上 `litellm.otel.trace_id_skipped` 属性，说明代理为何没有使用该 trace ID。每个上限首次被超出时代理会记录一条警告。
- 未设置 `LITELLM_OTEL_V2` 且配置了 `otel` 回调时，`otel` 导出器会保留请求自身的追踪，Langfuse 中的每次调用都会链接到导出器中它的请求 span。
- 会话请求头（如 `x-litellm-session-id`）不能命名追踪。这些调用属于同一会话，但各自有各自的追踪。未设置 `LITELLM_OTEL_V2` 时，会话头还会顶替请求体里传的 `trace_id`（与 `langfuse` 回调的行为相同）。因此如果你在传会话头，就必须再传一个 `langfuse_trace_id` 请求头。
- 更早的版本只是把 `trace_id` 写成 span 属性，或者在 `LITELLM_OTEL_V2=true` 时完全省略它，因此每次调用都进入各自的追踪。

#### Trace 与 Generation 参数

##### Trace 专属参数

* `trace_id`       - 追踪记录的标识符；如果是对已有追踪的续接，必须改用 `existing_trace_id` 而不是 `trace_id`，默认自动生成。ID 会被转为小写并去掉连字符；仍不是 32 个十六进制字符的值会被确定性地哈希为 32 位十六进制的 W3C trace ID（见上方说明）
* `trace_name`     - 追踪记录的名称，默认自动生成
* `session_id`     - 追踪记录的会话标识符，默认为 `None`
* `trace_version`  - 追踪记录的版本，默认取 `version` 的值。Langfuse v4 只有单一的 `version` 属性：在新追踪上 `trace_version` 优先
* `trace_release`  - 追踪记录的 release，默认为 `None`
* `trace_metadata` - 追踪记录的元数据，默认为 `None`
* `trace_user_id`  - 追踪记录的用户标识符，默认取 completion 参数 `user`
* `tags`           - 追踪记录的标签，默认为 `None`

#### Generation 专属参数

* `generation_id`         - generation 的标识符，默认自动生成
* `generation_name`       - generation 的标识符，默认自动生成
* `parent_observation_id` - 父观察（parent observation）的标识符，默认为 `None`
* `prompt`                - 该 generation 使用的 Langfuse 提示词对象，默认为 `None`


传入 metadata 中的其他键值对都会以 `requester_metadata` 记录在 generation 上。在代理侧，你在请求体中发送的任何内容都会自动生效。在 SDK 侧，需要嵌套一层才能被识别：

```python
response = litellm.completion(
    model="{{openai_large}}",
    messages=[{"role": "user", "content": "Hi"}],
    metadata={"metadata": {"my_key": "my_value"}},   # arrives as requester_metadata
)
```

#### 多个 Langfuse 项目（按请求传入凭据）

你可以通过把凭据直接传给 `completion()` 或 `acompletion()`，实现按请求把追踪记录发送到不同的 Langfuse 项目。它可以与全局环境变量并存（或取而代之），适用于不同团队或业务流程使用不同 Langfuse 项目的场景。

以关键字参数的形式传入 **`langfuse_public_key`**、**`langfuse_secret_key`**（或 **`langfuse_secret`**），以及可选的 **`langfuse_host`**：

```python
import litellm
from litellm import completion

# Optional: set a default via env for requests that don't pass credentials
# os.environ["LANGFUSE_PUBLIC_KEY"] = "pk-default..."
# os.environ["LANGFUSE_SECRET_KEY"] = "sk-default..."

litellm.success_callback = ["langfuse"]
litellm.failure_callback = ["langfuse"]

# Request 1 → Langfuse Project A
response_a = completion(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "Hello from team A"}],
    langfuse_public_key="pk-lf-project-a...",
    langfuse_secret_key="sk-lf-project-a...",
    langfuse_host="https://us.cloud.langfuse.com",  # optional
)

# Request 2 → Langfuse Project B (different project)
response_b = completion(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "Hello from team B"}],
    langfuse_public_key="pk-lf-project-b...",
    langfuse_secret_key="sk-lf-project-b...",
    langfuse_host="https://eu.cloud.langfuse.com",  # optional, can differ per project
)
```

按请求传入凭据的异步用法：

```python
import litellm
from litellm import acompletion

litellm.success_callback = ["langfuse"]
litellm.failure_callback = ["langfuse"]

response = await acompletion(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "Hi"}],
    langfuse_public_key="pk-lf-...",
    langfuse_secret_key="sk-lf-...",
    langfuse_host="https://us.cloud.langfuse.com",  # optional
)
```

- **`langfuse_public_key`**——Langfuse 项目的公钥（按请求覆写时必填）。
- **`langfuse_secret_key`** 或 **`langfuse_secret`**——Langfuse 的密钥（两种写法均可）。
- **`langfuse_host`**——Langfuse 的主机地址（例如 `https://us.cloud.langfuse.com`）；可选，默认取环境变量或 Langfuse 云端。

传入这些参数后，该请求的 Langfuse 回调就会使用这个项目（与主机）；省略时，回调使用全局 Langfuse 客户端（若设置了环境变量则由其构造）。LiteLLM 会按凭据集合缓存 Langfuse 客户端，避免每次请求都新建客户端。

#### 对特定调用禁用日志记录

要对特定调用禁用日志记录，使用 `no-log` 标志。

`completion(messages = ..., model = ...,  **{"no-log": True})`


### 结合 LangChain ChatLiteLLM 与 Langfuse {#use-langchain-chatlitellm--langfuse}
在 model_kwargs 中传入 `trace_user_id`、`session_id`
```python
import os
from langchain.chat_models import ChatLiteLLM
from langchain.schema import HumanMessage
import litellm

# from https://cloud.langfuse.com/
os.environ["LANGFUSE_PUBLIC_KEY"] = "pk-..."
os.environ["LANGFUSE_SECRET_KEY"] = "sk-..."

os.environ['OPENAI_API_KEY']="sk-..."

# set langfuse as a callback, litellm will send the data to langfuse
litellm.success_callback = ["langfuse"] 

chat = ChatLiteLLM(
  model="{{openai_small}}",
  model_kwargs={
      "metadata": {
        "trace_user_id": "user-id2", # set langfuse Trace User ID
        "session_id": "session-1" ,  # set langfuse Session ID
        "tags": ["tag1", "tag2"] 
      }
    }
  )
messages = [
    HumanMessage(
        content="what model are you"
    )
]
chat(messages)
```

### 从 Langfuse 日志中脱敏消息与响应内容 

#### 对所有 Langfuse 日志脱敏消息与响应

设置 `litellm.turn_off_message_logging=True`。这会阻止消息与响应被记录到 langfuse，但请求元数据仍会被记录。

#### 对特定的 Langfuse 日志脱敏消息与响应

在通常为文本补全或嵌入调用传入的 metadata 中，你可以设置特定键来屏蔽本次调用的消息与响应。

把 `mask_input` 设为 `True` 会屏蔽本次调用的输入，使其不被记录。

把 `mask_output` 设为 `True` 会把该调用记录的输出替换为 `redacted-by-litellm`。

请注意：如果你正在续接一条已有追踪，并把 `update_trace_keys` 设为包含 `input` 或 `output`，同时设置了对应的 `mask_input` 或 `mask_output`，那么该追踪已有的 input 与/或 output 会被替换为脱敏后的消息。此行为仅在 `langfuse_enable_update_trace_keys` 开启时生效。

### 图片与其他 Base64 媒体

<SinceVersion v="1.113.0" />

`langfuse` 回调会像 Langfuse SDK 那样，把追踪中的 base64 媒体上传到 Langfuse 媒体存储，并在原位置存一个短引用。它覆盖追踪的输入、输出与元数据中的 data URI，包括 OpenAI 的 `image_url`、Anthropic 与 Vertex 的 base64 块，以及 Gemini 的 `inline_data` 部分。之后你在 Langfuse UI 里打开追踪时，文件会从媒体存储加载。无需任何设置。

自托管的 Langfuse 需要为此准备媒体存储桶，参见 [Langfuse 自托管指南](https://langfuse.com/self-hosting/deployment/infrastructure/blobstorage)。当 Langfuse 没有媒体存储桶或上传失败时，追踪仍会保留引用但文件缺失，LiteLLM 会记录一条警告，指出是哪个媒体与哪条追踪。

上传在后台进行，不会拖延请求。等待上传的媒体保存在内存中，每个 worker 上的每套 Langfuse 凭据最多占用 `LANGFUSE_MEDIA_QUEUE_MAX_BYTES`（默认 100 MB）。队列满时，新的媒体会被跳过并记录同样的警告，直到更早的上传完成。

`langfuse_otel` 回调与 OpenTelemetry v2 的 Langfuse 路径会内联发送媒体，不做上传。

## 故障排查与常见错误
### 数据没有记录到 Langfuse？
- 确保你使用的是最新版本的 langfuse `uv add langfuse -U`。最新版本允许 litellm 把 JSON 格式的输入/输出记录到 langfuse
- 如果你在 langfuse 中看不到任何追踪记录，请参考[这份排查清单](https://langfuse.com/faq/all/missing-traces)。

## 支持与交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️ ishaan@berri.ai / krrish@berri.ai
