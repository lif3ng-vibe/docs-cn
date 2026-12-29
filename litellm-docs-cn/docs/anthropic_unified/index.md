import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import SinceVersion from '@site/src/components/SinceVersion';

# /v1/messages

借助 LiteLLM，以 Anthropic 的 `v1/messages` 格式调用你的所有 LLM API。


## 概述

| 功能 | 支持情况 | 说明 |
|-------|-------|-------|
| 成本追踪 | ✅ | 适用于所有受支持的模型 |
| 日志记录 | ✅ | 适用于所有集成 |
| 终端用户追踪 | ✅ | |
| 流式 | ✅ | |
| 回退机制 | ✅ | 可在受支持的模型之间使用 |
| 负载均衡 | ✅ | 可在受支持的模型之间使用 |
| 防护栏 | ✅ | 应用于输入与输出文本。流式输出时，防护栏可以拦截响应，但掩码之类的文本改写仅对非流式响应生效 |
| 受支持的提供商 | **LiteLLM 支持的所有提供商** | `openai`、`anthropic`、`bedrock`、`vertex_ai`、`gemini`、`azure`、`azure_ai` 等 |

## 用法
---

### LiteLLM Python SDK

<Tabs>
<TabItem value="anthropic" label="Anthropic">

#### 非流式示例
```python showLineNumbers title="使用 LiteLLM Python SDK 的 Anthropic 示例"
import litellm
response = await litellm.anthropic.messages.acreate(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    api_key=api_key,
    model="anthropic/{{anthropic}}",
    max_tokens=100,
)
```

#### 流式示例
```python showLineNumbers title="使用 LiteLLM Python SDK 的 Anthropic 流式示例"
import litellm
response = await litellm.anthropic.messages.acreate(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    api_key=api_key,
    model="anthropic/{{anthropic}}",
    max_tokens=100,
    stream=True,
)
async for chunk in response:
    print(chunk)
```

</TabItem>

<TabItem value="openai" label="OpenAI">

#### 非流式示例
```python showLineNumbers title="使用 LiteLLM Python SDK 的 OpenAI 示例"
import litellm
import os

# Set API key
os.environ["OPENAI_API_KEY"] = "your-openai-api-key"

response = await litellm.anthropic.messages.acreate(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="openai/{{openai_large}}",
    max_tokens=100,
)
```

#### 流式示例
```python showLineNumbers title="使用 LiteLLM Python SDK 的 OpenAI 流式示例"
import litellm
import os

# Set API key
os.environ["OPENAI_API_KEY"] = "your-openai-api-key"

response = await litellm.anthropic.messages.acreate(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="openai/{{openai_large}}",
    max_tokens=100,
    stream=True,
)
async for chunk in response:
    print(chunk)
```

</TabItem>

<TabItem value="gemini" label="Google AI Studio">

#### 非流式示例
```python showLineNumbers title="使用 LiteLLM Python SDK 的 Google Gemini 示例"
import litellm
import os

# Set API key
os.environ["GEMINI_API_KEY"] = "your-gemini-api-key"

response = await litellm.anthropic.messages.acreate(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="gemini/{{gemini_flash}}",
    max_tokens=100,
)
```

#### 流式示例
```python showLineNumbers title="使用 LiteLLM Python SDK 的 Google Gemini 流式示例"
import litellm
import os

# Set API key
os.environ["GEMINI_API_KEY"] = "your-gemini-api-key"

response = await litellm.anthropic.messages.acreate(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="gemini/{{gemini_flash}}",
    max_tokens=100,
    stream=True,
)
async for chunk in response:
    print(chunk)
```

</TabItem>

<TabItem value="vertex" label="Vertex AI">

#### 非流式示例
```python showLineNumbers title="使用 LiteLLM Python SDK 的 Vertex AI 示例"
import litellm
import os

# Set credentials - Vertex AI uses application default credentials
# Run 'gcloud auth application-default login' to authenticate
os.environ["VERTEXAI_PROJECT"] = "your-gcp-project-id"
os.environ["VERTEXAI_LOCATION"] = "us-central1"

response = await litellm.anthropic.messages.acreate(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="vertex_ai/{{gemini_flash}}",
    max_tokens=100,
)
```

#### 流式示例
```python showLineNumbers title="使用 LiteLLM Python SDK 的 Vertex AI 流式示例"
import litellm
import os

# Set credentials - Vertex AI uses application default credentials
# Run 'gcloud auth application-default login' to authenticate
os.environ["VERTEXAI_PROJECT"] = "your-gcp-project-id"
os.environ["VERTEXAI_LOCATION"] = "us-central1"

response = await litellm.anthropic.messages.acreate(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="vertex_ai/{{gemini_flash}}",
    max_tokens=100,
    stream=True,
)
async for chunk in response:
    print(chunk)
```

</TabItem>

<TabItem value="bedrock" label="AWS Bedrock">

#### 非流式示例
```python showLineNumbers title="使用 LiteLLM Python SDK 的 AWS Bedrock 示例"
import litellm
import os

# Set AWS credentials
os.environ["AWS_ACCESS_KEY_ID"] = "your-access-key-id"
os.environ["AWS_SECRET_ACCESS_KEY"] = "your-secret-access-key"
os.environ["AWS_REGION_NAME"] = "us-west-2"  # or your AWS region

response = await litellm.anthropic.messages.acreate(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="bedrock/us.anthropic.{{anthropic}}",
    max_tokens=100,
)
```

#### 流式示例
```python showLineNumbers title="使用 LiteLLM Python SDK 的 AWS Bedrock 流式示例"
import litellm
import os

# Set AWS credentials
os.environ["AWS_ACCESS_KEY_ID"] = "your-access-key-id"
os.environ["AWS_SECRET_ACCESS_KEY"] = "your-secret-access-key"
os.environ["AWS_REGION_NAME"] = "us-west-2"  # or your AWS region

response = await litellm.anthropic.messages.acreate(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="bedrock/us.anthropic.{{anthropic}}",
    max_tokens=100,
    stream=True,
)
async for chunk in response:
    print(chunk)
```

</TabItem>
</Tabs>

响应示例：
```json
{
  "content": [
    {
      "text": "Hi! this is a very short joke",
      "type": "text"
    }
  ],
  "id": "msg_013Zva2CMHLNnXjNJJKqJ2EF",
  "model": "{{anthropic}}",
  "role": "assistant",
  "stop_reason": "end_turn",
  "stop_sequence": null,
  "type": "message",
  "usage": {
    "input_tokens": 2095,
    "output_tokens": 503,
    "cache_creation_input_tokens": 2095,
    "cache_read_input_tokens": 0
  }
}
```

### LiteLLM 代理服务器

<Tabs>
<TabItem value="anthropic-proxy" label="Anthropic">

1. 配置 config.yaml

```yaml
model_list:
    - model_name: anthropic-claude
      litellm_params:
        model: {{anthropic}}
        api_key: os.environ/ANTHROPIC_API_KEY
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```python showLineNumbers title="使用 LiteLLM 代理服务器的 Anthropic 示例"
import anthropic

# point anthropic sdk to litellm proxy 
client = anthropic.Anthropic(
    base_url="http://0.0.0.0:4000",
    api_key="sk-<your-litellm-api-key>",
)

response = client.messages.create(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="anthropic-claude",
    max_tokens=100,
)
```

</TabItem>

<TabItem value="openai-proxy" label="OpenAI">

1. 配置 config.yaml

```yaml
model_list:
    - model_name: openai-gpt4
      litellm_params:
        model: openai/{{openai_large}}
        api_key: os.environ/OPENAI_API_KEY
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```python showLineNumbers title="使用 LiteLLM 代理服务器的 OpenAI 示例"
import anthropic

# point anthropic sdk to litellm proxy 
client = anthropic.Anthropic(
    base_url="http://0.0.0.0:4000",
    api_key="sk-<your-litellm-api-key>",
)

response = client.messages.create(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="openai-gpt4",
    max_tokens=100,
)
```

</TabItem>

<TabItem value="gemini-proxy" label="Google AI Studio">

1. 配置 config.yaml

```yaml
model_list:
    - model_name: gemini-2-flash
      litellm_params:
        model: gemini/{{gemini_flash}}
        api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```python showLineNumbers title="使用 LiteLLM 代理服务器的 Google Gemini 示例"
import anthropic

# point anthropic sdk to litellm proxy 
client = anthropic.Anthropic(
    base_url="http://0.0.0.0:4000",
    api_key="sk-<your-litellm-api-key>",
)

response = client.messages.create(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="gemini-2-flash",
    max_tokens=100,
)
```

</TabItem>

<TabItem value="vertex-proxy" label="Vertex AI">

1. 配置 config.yaml

```yaml
model_list:
    - model_name: vertex-gemini
      litellm_params:
        model: vertex_ai/{{gemini_flash}}
        vertex_project: your-gcp-project-id
        vertex_location: us-central1
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```python showLineNumbers title="使用 LiteLLM 代理服务器的 Vertex AI 示例"
import anthropic

# point anthropic sdk to litellm proxy 
client = anthropic.Anthropic(
    base_url="http://0.0.0.0:4000",
    api_key="sk-<your-litellm-api-key>",
)

response = client.messages.create(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="vertex-gemini",
    max_tokens=100,
)
```

</TabItem>

<TabItem value="bedrock-proxy" label="AWS Bedrock">

1. 配置 config.yaml

```yaml
model_list:
    - model_name: bedrock-claude
      litellm_params:
        model: bedrock/us.anthropic.{{anthropic}}
        aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
        aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
        aws_region_name: us-west-2
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```python showLineNumbers title="使用 LiteLLM 代理服务器的 AWS Bedrock 示例"
import anthropic

# point anthropic sdk to litellm proxy 
client = anthropic.Anthropic(
    base_url="http://0.0.0.0:4000",
    api_key="sk-<your-litellm-api-key>",
)

response = client.messages.create(
    messages=[{"role": "user", "content": "Hello, can you tell me a short joke?"}],
    model="bedrock-claude",
    max_tokens=100,
)
```

</TabItem>

<TabItem value="curl-proxy" label="curl">

```bash showLineNumbers title="使用 LiteLLM 代理服务器的示例"
curl -L -X POST 'http://0.0.0.0:4000/v1/messages' \
-H 'content-type: application/json' \
-H "x-api-key: $LITELLM_API_KEY" \
-H 'anthropic-version: 2023-06-01' \
-d '{
  "model": "anthropic-claude",
  "messages": [
    {
      "role": "user",
      "content": "Hello, can you tell me a short joke?"
    }
  ],
  "max_tokens": 100
}'
```

</TabItem>
</Tabs>

## 消息线程（beta）

Anthropic 的[消息线程](https://platform.claude.com/docs/en/build-with-claude/message-threads)（message threads）会在多轮对话之间把会话保存在 Anthropic 的服务器上。首个请求用完整提示词创建线程，之后的每个请求只发送新消息加上上一条响应的 `id`，模型可以更早开始作答，你也无需再为重发历史记录付费。<SinceVersion v="1.111.0" />

在原生 Anthropic 部署上（`anthropic/`、Microsoft Foundry 的 `azure_ai/` Claude 部署，以及 AWS 上的 Claude Platform `bedrock/claude_platform/` 部署），LiteLLM 会透传请求体中的 `thread` 字段，替你添加 `message-threads-2026-08-12` beta 请求头，并原样返回响应的 `id`，因此客户端从代理拿到的 id 就是它后续续接所用的 id。流式请求的处理方式相同。Google Cloud 上的 Claude `anthropic_google_cloud/` 部署也以同样方式透传。<SinceVersion v="1.116.0" />

用完整提示词创建线程：

```bash
curl -X POST http://0.0.0.0:4000/v1/messages \
  -H "x-api-key: $LITELLM_API_KEY" \
  -H "content-type: application/json" \
  -d '{
    "model": "anthropic/claude-sonnet-5-5",
    "max_tokens": 1024,
    "system": "You are a terse assistant.",
    "messages": [{"role": "user", "content": "My name is Ada."}],
    "thread": {"type": "create"}
  }'
```

接着只发送新消息和你刚拿到的响应 `id` 来续写线程。续写请求不能携带 `system` 或 `tools`，因为线程中已经存储了这些内容：

```bash
curl -X POST http://0.0.0.0:4000/v1/messages \
  -H "x-api-key: $LITELLM_API_KEY" \
  -H "content-type: application/json" \
  -d '{
    "model": "anthropic/claude-sonnet-5-5",
    "max_tokens": 1024,
    "messages": [{"role": "user", "content": "What is my name?"}],
    "thread": {"type": "continue", "previous_message_id": "msg_01XFDUDYJgAACzvnptvVoYEL"}
  }'
```

Anthropic SDK 的线程辅助方法（Python 与 TypeScript SDK 中的 `client.beta.messages.threads`）经由代理使用时的行为与直接调用 Anthropic 一致。当 Anthropic 无法续写某个线程时，它会返回 404 并把 `error.details.error_code` 设为 `thread_not_found`，代理会原样转发该状态码与错误码，因此辅助方法重放完整对话的机制仍然有效。

在不原生支持线程的部署上——即所有经过格式转换的提供商（例如 `openai/`、Bedrock 和 Vertex AI），以及任何 `model_info.supported_endpoints` 会把 `/v1/messages` 转发给 OpenAI 兼容服务器的部署——创建请求会在发起任何上游调用之前收到 400，`error.details.error_code` 为 `thread_unsupported_request`，与 Anthropic 对无法建线程的请求给出的答复一致。以 `unsupported_request_behavior="continue_unthreaded"` 创建的 SDK 线程辅助方法随后会不带线程地发送对话。开启 `drop_params` 后，LiteLLM 会改为不带线程地处理创建请求并记录一条警告：

```yaml
litellm_settings:
  drop_params: true
```

在这类部署上，续写请求总是在任何上游调用之前收到 404 `thread_not_found`，因此 SDK 线程辅助方法会重放完整对话，而不是得到一个无视前几轮内容的回答。

代理上的每个密钥共享该部署的 Anthropic 凭证，因此 LiteLLM 会把每个线程响应的 `id` 绑定到接收它的虚拟密钥（virtual key）；当请求没有密钥时，则绑定到登录用户、团队、终端用户、组织和智能体。用另一个密钥发起的续写会在所有路由上收到 404 `thread_not_found`，SDK 辅助方法随即用完整对话开启一个新线程。在 `/v1/messages`、`/v1/chat/completions` 和 `/v1/responses` 上，续写时引用本代理从未在线程中返回过的 `id` 也会得到同样的 404，因此在代理之外或透传路由上开启的线程无法在此续写。只有从 `/v1/messages` 开启的线程会被绑定，因此像 `/anthropic/v1/messages` 这类用部署凭证转发请求的透传路由，会原样转发一个代理从未绑定的 `id`。最先收到某个 `id` 的密钥将保留它，因此响应缓存命中把同一个 `id` 返回给另一个密钥时，并不会移交该线程。绑定持续一小时，比 Anthropic 保留空闲线程的时间更长。

当代理有多个 worker 或 pod 时，需要为代理配置 Redis，让每个 worker 都能看到这些绑定关系。否则，落到另一个 worker 上的续写请求会收到 404，SDK 辅助方法会重放对话。只要设置 Redis 环境变量即可：

```bash
export REDIS_HOST=redis.internal
export REDIS_PORT=6379
export REDIS_PASSWORD=<your-redis-password>
litellm --config config.yaml --num_workers 4
```

包含多个部署的模型组可能把续写请求发到一个其 Anthropic 凭证看不到该线程的部署上，这会返回 404 `thread_not_found`，并使 SDK 辅助方法重放对话。开启部署亲和性（deployment affinity），让每个密钥始终落到创建其线程的那个部署：

```yaml
router_settings:
  optional_pre_call_checks: ["deployment_affinity"]
```

`anthropic-beta` 值的集合是线程的固定字段之一，如果某一轮的集合与创建请求不一致，Anthropic 会以 `thread_fingerprint_mismatch` 拒绝该轮。创建请求仍会获得 LiteLLM 基于其 `tools` 和 `messages` 添加的 beta 请求头，例如 advisor 工具的请求头。代理会把创建请求发送的完整集合随线程绑定一起存储，并添加到 `/v1/messages`、`/v1/chat/completions` 和 `/v1/responses` 上的每一次续写中，因此续写无需你自行发送这些请求头即可与创建请求匹配。当你直接调用 LiteLLM Python SDK（不经代理）时，没有任何东西存储该集合，因此每次续写都要自己发送创建请求的 beta 请求头。

## 请求格式
---

请求体将采用 Anthropic messages API 格式。**litellm 在该端点上遵循 Anthropic messages 规范**。

#### 请求体示例

```json
{
  "model": "{{anthropic}}",
  "max_tokens": 1024,
  "messages": [
    {
      "role": "user",
      "content": "Hello, world"
    }
  ]
}
```

#### 必填字段
- **model**（字符串）：  
  模型标识符（例如 `"{{anthropic}}"`）。
- **max_tokens**（整数）：  
  停止生成前可生成的最大 Token 数量。  
  _注意：模型可能在达到该上限之前就停下来；该值必须大于 1。_
- **messages**（对象数组）：  
  按顺序排列的对话轮次列表。  
  每个 message 对象必须包含：
  - **role**（枚举：`"user"` 或 `"assistant"`）：  
    指定消息的说话方。
  - **content**（字符串或内容块数组）：  
    构成消息的文本或内容块（例如包含带有 `"text"` 之类 `type` 的对象的数组）。  
    _等价示例：_
    ```json
    {"role": "user", "content": "Hello, Claude"}
    ```
    等价于：
    ```json
    {"role": "user", "content": [{"type": "text", "text": "Hello, Claude"}]}
    ```

#### 可选字段
- **metadata**（对象）：  
  包含请求的附加元数据（例如以 `user_id` 作为不透明标识符）。
- **resumption**（对象）：  
  请求 Anthropic 返回可恢复的响应（例如 `{"type": "enabled"}`）。LiteLLM 会将其透传，并在 `anthropic/` 部署上添加 `resumption-2026-10-08` beta 请求头。Bedrock、Vertex AI 和 Azure AI 部署都会丢弃该字段，请求将按普通请求运行。
- **server_timeout_minutes**（整数）：  
  Anthropic 继续处理该请求的时长（例如 `30`）。与 `resumption` 在相同的部署上透传或丢弃，并使用相同的 beta 请求头。
- **stop_sequences**（字符串数组）：  
  自定义停止序列，生成的文本中一旦出现，模型就会停止。
- **stream**（布尔值）：  
  指示是否使用服务器推送事件（server-sent events）流式返回响应。
- **system**（字符串或数组）：  
  为模型提供上下文或特定指令的系统提示词。
- **temperature**（数字）：  
  控制模型响应的随机性。有效范围：`0 < temperature < 1`。
- **thinking**（对象）：
  启用扩展思考（extended thinking）的配置。启用后包含：
  - **budget_tokens**（整数）：
    最少 1024 个 Token（且必须小于 `max_tokens`）。
  - **type**（枚举）：
    例如 `"enabled"`。
  - **summary**（字符串，可选）：
    为思考块启用摘要样式。可选值：`"auto"`、`"concise"`、`"detailed"`、`"disabled"`。
    路由到非 Anthropic 提供商（例如 `openai/{{openai_large}}`）时，`summary` 的值会原样保留并转发给下游 API。
- **tool_choice**（对象）：  
  指示模型应如何使用所提供的工具。
- **tools**（对象数组）：  
  模型可用工具的定义。每个工具包含：
  - **name**（字符串）：  
    工具名称。
  - **description**（字符串）：  
    工具的详细描述。
  - **input_schema**（对象）：  
    描述工具预期输入格式的 JSON schema。
- **top_k**（整数）：  
  将采样限制为得分最高的前 K 个选项。
- **top_p**（数字）：  
  启用核采样（nucleus sampling），按累计概率截断。有效范围：`0 < top_p < 1`。


## 响应格式
---

响应将采用 Anthropic messages API 格式。

#### 响应示例

```json
{
  "content": [
    {
      "text": "Hi! My name is Claude.",
      "type": "text"
    }
  ],
  "id": "msg_013Zva2CMHLNnXjNJJKqJ2EF",
  "model": "{{anthropic}}",
  "role": "assistant",
  "stop_reason": "end_turn",
  "stop_sequence": null,
  "type": "message",
  "usage": {
    "input_tokens": 2095,
    "output_tokens": 503,
    "cache_creation_input_tokens": 2095,
    "cache_read_input_tokens": 0
  }
}
```

#### 响应字段

- **content**（对象数组）：  
  包含模型生成的内容块。每个块包括：
  - **type**（字符串）：  
    内容的类型（例如 `"text"`、`"tool_use"`、`"thinking"` 或 `"redacted_thinking"`）。
  - **text**（字符串）：  
    模型生成的文本。  
    _注意：最大长度为 5,000,000 个字符。_
  - **citations**（对象数组或 `null`）：  
    提供引用详情的可选字段。每条引用包括：
    - **cited_text**（字符串）：  
      被引用的原文摘录。
    - **document_index**（整数）：  
      指向被引用文档的索引。
    - **document_title**（字符串或 `null`）：  
      被引用文档的标题。
    - **start_char_index**（整数）：  
      引用的起始字符索引。
    - **end_char_index**（整数）：  
      引用的结束字符索引。
    - **type**（字符串）：  
      通常为 `"char_location"`。

- **id**（字符串）：  
  响应消息的唯一标识符。  
  _注意：ID 的格式和长度可能随时间推移而变化。_

- **model**（字符串）：  
  生成该响应的模型。

- **role**（字符串）：  
  生成消息的角色。响应中该值始终为 `"assistant"`。

- **stop_reason**（字符串）：  
  说明模型停止生成文本的原因。可能的取值包括：
  - `"end_turn"`：模型到达了自然的停止点。
  - `"max_tokens"`：因达到最大 Token 上限而停止生成。
  - `"stop_sequence"`：遇到了自定义停止序列。
  - `"tool_use"`：模型调用了一个或多个工具。

- **stop_sequence**（字符串或 `null`）：  
  导致生成中断的具体停止序列（如适用）；否则为 `null`。

- **type**（字符串）：  
  响应对象的类型，始终为 `"message"`。

- **usage**（对象）：  
  提供用于计费和限流的 Token 用量详情。包括：
  - **input_tokens**（整数）：  
    处理的输入 Token 总数。
  - **output_tokens**（整数）：  
    生成的输出 Token 总数。
  - **cache_creation_input_tokens**（整数或 `null`）：  
    用于创建缓存条目的 Token 数量。
  - **cache_read_input_tokens**（整数或 `null`）：  
    从缓存读取的 Token 数量。
