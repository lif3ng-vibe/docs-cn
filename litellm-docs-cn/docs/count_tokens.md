import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Token 计数

## 概述

LiteLLM 通过调用各提供商（provider）专属的 token 计数 API 来提供精确的 token 计数。你可以在发出请求前就拿到准确的 token 数量，方便估算成本和管理上下文窗口（context window）。

| 功能 | 说明 |
|---------|---------|
| SDK 方法 | `litellm.acount_tokens()` |
| 代理端点 | `/v1/messages/count_tokens`（Anthropic 格式）、`/v1/responses/input_tokens`（OpenAI 格式） |
| 本地计数 | SDK 与没有计数 API 的提供商使用本地计数。代理上，提供商计数失败会直接返回错误。参见[代理错误](#proxy-errors-instead-of-local-estimates) |

## 支持的提供商

| 提供商 | Token 计数 API | 格式 |
|----------|-------------------|--------|
| OpenAI | [Responses API `/input_tokens`](https://platform.openai.com/docs/api-reference/responses/input-tokens) | OpenAI Responses |
| Anthropic | [Messages `/count_tokens`](https://docs.anthropic.com/en/docs/build-with-claude/token-counting) | Anthropic Messages |
| Mistral | [Responses API `/v1/responses/input_tokens`](https://docs.mistral.ai/api/endpoint/responses#operation-count_input_tokens_v1_responses_input_tokens_post) | OpenAI Responses |
| Vertex AI (Claude) | Vertex AI Partner Models Token Counter | Anthropic Messages |
| Bedrock (Claude) | AWS Bedrock CountTokens API；若其拒绝某个 Claude 模型，则改用 bedrock-mantle（参见 [Bedrock Claude 模型](#bedrock-claude-模型)） | Anthropic Messages |
| Gemini | Google AI Studio countTokens API | Anthropic Messages |
| Vertex AI (Gemini) | Vertex AI countTokens API | Anthropic Messages |
| Azure AI (Claude) | Azure AI Anthropic Messages `/count_tokens` | Anthropic Messages |
| Claude on Google Cloud | Claude on Google Cloud 针对该部署所在工作区的 `count_tokens` | Anthropic Messages |
| DeepSeek | DeepSeek Anthropic API `count_tokens` | Anthropic Messages |
| xAI (grok)，以及选择加入的 Azure AI grok | xAI `/v1/tokenize-text`，外加成本映射表的 framing（参见 [xAI grok 模型](#xai-grok-models)） | grok 聊天模板中的文本 |
| 没有计数 API 的提供商（Groq、Together AI、Fireworks AI、OpenRouter、自托管 vLLM 等） | 本地 tiktoken 计数；若为模型设置了分词器，则用其 Hugging Face 分词器 | N/A |

## SDK 用法

### 基本用法

```python
import asyncio
import litellm

async def main():
    # OpenAI
    result = await litellm.acount_tokens(
        model="openai/{{openai_large}}",
        messages=[{"role": "user", "content": "Hello, how are you?"}],
    )
    print(f"Token count: {result.total_tokens}")
    print(f"Tokenizer: {result.tokenizer_type}")  # "openai_api"

    # Anthropic
    result = await litellm.acount_tokens(
        model="anthropic/{{anthropic}}",
        messages=[{"role": "user", "content": "Hello, how are you?"}],
    )
    print(f"Token count: {result.total_tokens}")
    print(f"Tokenizer: {result.tokenizer_type}")  # "anthropic_api"

    # Mistral
    result = await litellm.acount_tokens(
        model="mistral/mistral-large-4",
        messages=[{"role": "user", "content": "Hello, how are you?"}],
    )
    print(f"Token count: {result.total_tokens}")
    print(f"Tokenizer: {result.tokenizer_type}")  # "mistral_api"

asyncio.run(main())
```

### 含工具与系统消息

```python
import asyncio
import litellm

async def main():
    result = await litellm.acount_tokens(
        model="openai/{{openai_large}}",
        messages=[{"role": "user", "content": "What's the weather in Paris?"}],
        tools=[{
            "type": "function",
            "function": {
                "name": "get_weather",
                "description": "Get weather for a city",
                "parameters": {
                    "type": "object",
                    "properties": {"city": {"type": "string"}},
                },
            },
        }],
        system="You are a helpful weather assistant.",
    )
    print(f"Token count (with tools): {result.total_tokens}")

asyncio.run(main())
```

### 响应格式

`litellm.acount_tokens()` 返回 `TokenCountResponse`：

```python
TokenCountResponse(
    total_tokens=15,           # Token count
    request_model="openai/{{openai_large}}",  # Model requested
    model_used="{{openai_large}}",      # Model used for counting
    tokenizer_type="openai_api",    # "openai_api", "anthropic_api", "mistral_api", "bedrock_api", "bedrock_mantle_api", "xai_api", "local_tokenizer"
    original_response={"input_tokens": 15},  # Raw API response
    error=False,               # True if counting failed
    error_message=None,        # Error details if failed
)
```

### SDK 回退行为

在 SDK 中，如果提供商没有计数 API 或缺少 API 密钥，`acount_tokens()` 会改用本地 tiktoken 计数。代理计数路由不会这样做，而是直接返回错误。参见[代理错误：不再返回本地估算](#proxy-errors-instead-of-local-estimates)。

```python
# Unsupported provider → automatic fallback
result = await litellm.acount_tokens(
    model="together_ai/meta-llama/Llama-3-8b-chat-hf",
    messages=[{"role": "user", "content": "Hello"}],
)
print(result.tokenizer_type)  # "local_tokenizer"
```

在代理（proxy）侧，本地计数运行在 worker 线程中，因此处理大负载不会阻塞其他请求。每个 worker 进程同一时间最多对 `TOKEN_COUNTER_MAX_CONCURRENT_COUNTS` 个负载计数（默认 4），其余进入队列，从而限制了一批大计数请求可能占用的内存。长度超过 `TOKEN_COUNTER_MAX_EXACT_CHARS` 个字符（默认 4,000,000，约合 100 万 token）的字符串改为估算：对均匀分布的 16 个样本分词（这些样本合计覆盖相同数量的字符），再按字符串长度等比放大结果，让最大负载的开销保持在有界范围。

### Bedrock Claude 模型

bedrock-runtime 的 CountTokens API 会以 400 拒绝部分 Claude 模型（撰写本文时包括 Claude Opus 4.8、5 和 5.5）。对被它拒绝的 Claude 模型，LiteLLM 会把同样的请求体发给 bedrock-mantle（`https://bedrock-mantle.<region>.api.aws/anthropic/v1/messages/count_tokens`），使用该部署的 AWS 凭证签名，并报告 `tokenizer_type: "bedrock_mantle_api"`。bedrock-runtime 能直接计数的模型不会走到 Mantle，保持 `tokenizer_type: "bedrock_api"`。

凭证除了 `bedrock:CountTokens`，还需要 IAM 操作 `bedrock-mantle:CountTokens`。缺少该权限时 Mantle 会返回 403；SDK 此时会改用本地分词器，代理计数路由则直接返回该 403。Bedrock API 密钥（`AWS_BEARER_TOKEN_BEDROCK`）会作为 bearer token 发送给 Mantle，因此同样受这条策略约束。

设置 `BEDROCK_MANTLE_API_BASE` 可以把 Mantle 调用指向另一台主机（例如 VPC 端点）。`api_base` 和 `aws_bedrock_runtime_endpoint` 只对 bedrock-runtime 生效。对于非 Claude 模型（例如 Amazon Nova），或该区域内 Mantle 不提供服务的 Claude 模型，SDK 会使用本地计数，代理则返回 AWS 的 400 或 404。如果部署设置了 [`token_count_framing` 或其他 framing 键](#local-estimates-for-models-without-a-count-api)，代理会改为返回本地估算值。若该区域没有 Mantle 主机，代理会返回 500。

## 代理用法

### OpenAI 格式：`/v1/responses/input_tokens`

<Tabs>
<TabItem value="curl" label="curl">

```bash
curl -X POST "http://localhost:4000/v1/responses/input_tokens" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_large}}",
    "input": "Hello, how are you?"
  }'
```

</TabItem>
<TabItem value="python" label="Python (httpx)">

```python
import httpx

response = httpx.post(
    "http://localhost:4000/v1/responses/input_tokens",
    headers={
        "Content-Type": "application/json",
        "Authorization": "Bearer sk-<your-litellm-api-key>"
    },
    json={
        "model": "{{openai_large}}",
        "input": "Hello, how are you?"
    }
)

print(response.json())
# {"object": "response.input_tokens", "input_tokens": 13}
```

</TabItem>
</Tabs>

**响应**：
```json
{"object": "response.input_tokens", "input_tokens": 13}
```

### Anthropic 格式：`/v1/messages/count_tokens`

完整文档参见 [Anthropic Token 计数](./anthropic_count_tokens.md)。

```bash
curl -X POST "http://localhost:4000/v1/messages/count_tokens" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{anthropic}}",
    "messages": [
      {"role": "user", "content": "Hello, how are you?"}
    ]
  }'
```

### 代理错误：不再返回本地估算

从 v1.108.0 起，代理的计数路由在无法从提供商拿到计数时，不再返回本地 tiktoken 估算值。v1.108.0 之前，它们会返回一个带着估算值的 200。对某些模型，这个估算值与真实计数差距相当大。代理计数路由包括：

- `/v1/messages/count_tokens`
- `/v1/responses/input_tokens`
- Google `:countTokens`
- `/utils/token_counter?call_endpoint=true`

每类错误都会以你所用 API 的错误格式返回：Anthropic、OpenAI 或 Google。

| 条件 | 响应 |
|-----------|----------|
| 提供商的计数 API 失败（例如密钥错误、服务中断或 429）。 | 透传提供商的状态码与消息。 |
| OpenAI、Anthropic 或 Azure AI 部署缺少 API 密钥 | 返回 401，并指出缺失的密钥 |
| Bedrock 部署缺少 AWS 凭证 | 返回 500，附带凭证错误 |
| Gemini 部署缺少 API 密钥 | 返回 Google 的错误 |
| Vertex AI partner model（例如 GLM）没有计数 API | 返回 400，并指明该模型 |
| 非 Claude 的 Bedrock 模型（例如 Amazon Nova）没有计数 API | 返回 AWS 的 400 或 404 |
| 设置了 `litellm.disable_token_counter`，且提供商没有计数 API | 返回 503 |
| Anthropic、OpenAI、Azure AI Claude、Mistral 或 Claude on Google Cloud 部署的计数 API 在超时前没有返回。 | 返回 408 <SinceVersion v="1.111.0" /> |

如果部署设置了 `token_count_framing` 或其他 framing 键，代理会用本地估算值替代提供商的 400 或 404。参见[无计数 API 模型的本地估算](#local-estimates-for-models-without-a-count-api)。`model_info` 里带 `custom_tokenizer` 的 Vertex AI partner model 仍会使用本地计数，不会返回那个 400。`xai/` 部署会用本地估算值替代 xAI 返回的任何错误，除非设置了 `litellm.disable_token_counter`。参见[xAI grok 模型](#xai-grok-models)。`deepseek/` 部署会用本地估算值替代 DeepSeek 返回的 400、404、405、408、422、429 或 5xx；设置了 `litellm.disable_token_counter` 时则返回 503。`bedrock_mantle/` 部署会用本地估算值替代 Mantle 返回的任何错误；设置了 `litellm.disable_token_counter` 时则返回错误本身。<SinceVersion v="1.117.0" />

这项变更不适用于没有计数 API 的提供商（例如 Groq），它们会继续使用本地计数。SDK 函数 `litellm.acount_tokens()` 也会继续使用本地计数。

只带 `prompt` 的 `/utils/token_counter?call_endpoint=true` 请求会作为单条用户消息发给提供商的计数 API（与携带同样文本的 `messages` 一致），因此会返回相同的计数或相同的错误。v1.111.0 之前，只有 Gemini 和 Vertex AI 部署会把 prompt 发给计数 API。`mode` 不是 `chat` 或 `responses` 的部署（例如 OpenAI 嵌入模型）会把 prompt 当作原始文本计数。Gemini 与 Vertex AI 是例外：无论 `mode` 是什么，它们都会把 prompt 发给计数 API。因此 Vertex AI 嵌入模型（例如 `text-embedding-005`）在带 `call_endpoint=true` 的 prompt 上会返回 Vertex 的 404。想拿本地计数，就不要带 `call_endpoint=true`。没有部署的模型，以及提供商没有计数 API 的模型（例如 `groq/` 部署），同样会把 prompt 当作原始文本计数。代理从部署的 `model_info` 或其成本映射表条目读取 `mode`。两处都没有 `mode` 的部署按 `chat` 处理，因此成本映射表未列出的嵌入模型需要在 `model_info` 里设置 `mode: embedding`。<SinceVersion v="1.111.0" />

代理根据模型的提供商前缀选择计数 API。因此 `api_base` 指向另一个 OpenAI 兼容服务（例如 Groq）的 `openai/` 部署，会把 prompt 发给那台服务器的 `/responses/input_tokens` 路由；若该服务器没有这条路由，则返回它的错误。在该部署的 `model_info` 里设置 `token_count_framing`，可以用本地估算值替代那台服务器返回的 400 或 404。返回 405 的服务器（例如 Fireworks AI）仍会返回 405，此时应给部署配置提供商自己的前缀（例如 `fireworks_ai/`），这样就会本地计数。

对 Anthropic、OpenAI、Azure AI Claude 与 Mistral 部署，代理会按以下顺序等待计数 API：部署的 `timeout`，否则其 `request_timeout`，否则 `litellm_settings` 中的 `request_timeout` 或 `REQUEST_TIMEOUT` 环境变量，否则 `router_settings` 中的 `timeout`，否则 6000 秒。`stream_timeout` 不适用于计数调用。如果计数 API 在该时限内没有响应，代理返回 408。这适用于 `/utils/token_counter?call_endpoint=true`、`/v1/messages/count_tokens`、`/v1/responses/input_tokens` 和 Google `:countTokens`。DeepSeek 部署使用同样的设置，但最多等待 10 秒，计数超时会返回本地估算值而非 408。<SinceVersion v="1.111.0" /> 密钥或团队 `router_settings` 中的 `timeout` 适用于对话调用，但不适用于计数调用。

Claude on Google Cloud 部署与之相同，最早出现在 v1.116.0-rc.1。<SinceVersion v="1.116.0" /> Bedrock Mantle（`bedrock_mantle/`）部署使用同样的设置，只是超时最多 30 秒，超时后返回本地估算值而非 408。<SinceVersion v="1.117.0" /> 对 `bedrock/`、Vertex AI Claude、xAI 与 Azure AI grok 部署的计数调用不使用上述任何设置，固定等待 30 秒。Gemini 与 Vertex AI Gemini 的计数调用忽略除 `litellm_settings` 中的 `request_timeout` 和 `REQUEST_TIMEOUT` 之外的所有上述设置；两者都未设置时等待 600 秒，超时返回 500。

```yaml
model_list:
  - model_name: claude-sonnet
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
      timeout: 10  # seconds for chat and count calls to this deployment

router_settings:
  timeout: 30  # for deployments with no timeout
```

### 无计数 API 模型的本地估算

要让提供商无法计数的模型得到本地估算值，在该部署的 `model_info` 里设置 `token_count_framing`。它是一个 token 数。代理会把这个数加到本地估算值上，用于覆盖本地分词器看不到的聊天模板 token；对没有计数 API 的提供商，也会把它加到每个本地估算值上。如果请求恰好属于某个更细分 framing 键的适用范围，代理会改用那个键的值。

framing 键只会把提供商的 400 或 404 变成本地估算值。framing 键包括 `token_count_framing` 以及[工具请求与 Responses API 的 framing](#framing-for-tool-requests-and-the-responses-api)中的三个键。其中任何一个都会为发往该部署的每个请求打开本地估算（包括该键并不适用的请求）。在 v1.107.0 到 v1.109.x 上，只有 `token_count_framing` 会这样做。从 v1.110.0 起，如果只设置了 `token_count_tool_framing`，不带函数工具的对话请求会按成本映射表条目的 `token_count_framing` 值得到本地估算（条目没有该值则不加 framing）。所以请把 `token_count_framing` 也一并设置。对 401、403、429 或 5xx 错误，代理只返回错误本身。你需要为模型组的每个部署都设置 framing 键；未设置的部署会继续返回 400。

另一种做法：设置 `token_count_model`，改用提供商能够计数的另一个模型来计数。使用 `model`、`region` 和 `litellm_provider` 三个键，其中 `region` 和 `litellm_provider` 可选。`litellm_provider` 指明对 `model` 计数的提供商（例如 `xai`）。以 `xai/` 开头的 `model` 隐含 `litellm_provider: xai`。xAI 相关内容参见 [Azure AI grok](#azure-ai-grok)。设置了 `token_count_model` 后，提供商返回的 400 或 404 会改用该模型计数，而不是本地估算。如果用 `token_count_model` 计数也失败，代理会返回错误。每个本地估算值仍会应用 framing 键（例如对没有计数 API 的提供商，或不带 `call_endpoint=true` 的 `/utils/token_counter` 请求）。

```yaml
model_list:
  - model_name: glm
    litellm_params:
      model: vertex_ai/zai-org/glm-5-maas
    model_info:
      token_count_framing: 8  # tokens added to the local estimate

  - model_name: claude-sonnet
    litellm_params:
      model: bedrock/us.anthropic.claude-sonnet-5-5
    model_info:
      token_count_model:
        model: us.anthropic.claude-opus-5-5
        region: us-west-2  # replaces the built-in us-east-1 value
```

内置成本映射表已经为部分模型设置了这些值，例如 Bedrock 与 Databricks 上的 Kimi K3，以及 Bedrock 上的 Claude Sonnet 5.5 与 Haiku 5.5。这些模型无需 `model_info` 就能提供计数；在 `model_info` 里设置的值会覆盖内置值。

`/v1/messages/count_tokens`、`/v1/responses/input_tokens` 和 `:countTokens` 的响应会在 `litellm_count_source` 中给出计数来源。`/utils/token_counter` 上该字段名为 `count_source`。取值如下：

- `provider`：部署所属提供商的计数 API
- `token_count_model`：`token_count_model` 中模型的计数 API。字段 `litellm_count_model` 包含该模型的名称。
- `local_estimate`：本地计数

### 工具请求与 Responses API 的 framing

某些托管方会在请求带工具、或请求发往它们自己的 Responses API 时，附加一段不同的隐藏提示词。`model_info` 中的三个键为这类请求设置 framing。<SinceVersion v="1.110.0" />

| 键 | 适用于 |
|-----|------------|
| `token_count_framing` | 更细分键未覆盖的所有请求 |
| `token_count_tool_framing` | 带函数工具的请求 |
| `token_count_responses_framing` | 原生 Responses 请求 |
| `token_count_responses_tool_framing` | 带函数工具的原生 Responses 请求 |

代理会为每个本地估算值加一层 framing。来自提供商计数 API 的计数则完全不加 framing。唯一的例外是来自 xAI 的计数：xAI 只统计文本、不统计隐藏提示词，因此会加上 framing。参见[xAI grok 模型](#xai-grok-models)。只带 `prompt` 的 `/utils/token_counter` 请求完全不加 framing，除非它为提供商有计数 API 的 chat 部署设置了 `call_endpoint=true`；此时 prompt 按一条用户消息计数，并按与 `messages` 相同的方式加 framing。更细分的键会取代 `token_count_framing`，而不是叠加。例如在 `token_count_framing: 149` 与 `token_count_tool_framing: 302` 下，只带一个函数工具的请求会加 302 个 token，而不是 451。

函数工具指有名字的工具（Anthropic 的 `web_search` 工具除外）。这包括 OpenAI 函数工具、Anthropic 自定义工具，以及 `web_fetch`、`code_execution` 等 Anthropic 内置工具。只带 Anthropic `web_search` 工具、或只带完全无名字工具（例如 Responses 的 `web_search` 和 `file_search` 工具）的请求，按无函数工具请求的键处理。

原生 Responses 请求指发往"代理会调用提供商自身 Responses API"的部署的 `/v1/responses/input_tokens` 请求。当代理把部署桥接到对话补全时，托管方会附加其聊天提示词，因此计数基于 chat 键。例如，Azure AI 部署在其 `api_base` 不在 `.services.ai.azure.com` 或 `.openai.azure.com` 上，或部署或请求设置了 `use_chat_completions_api: true` 时，会走桥接。若 `router_settings` 的 `default_litellm_params` 带有 `api_base` 或 `use_chat_completions_api`，代理会用那个值替代部署上的值。`/v1/messages/count_tokens` 与 `/utils/token_counter` 总是使用 chat 键。

某个键未设置时，代理会按列表顺序使用下一个键。对话请求指除原生 Responses 请求之外的所有计数请求：

| 请求 | 键（按顺序） |
|---------|----------------|
| 对话，无函数工具 | `token_count_framing` |
| 对话，带函数工具 | `token_count_tool_framing`、`token_count_framing` |
| 原生 Responses，无函数工具 | `token_count_responses_framing`、`token_count_framing` |
| 原生 Responses，带函数工具 | `token_count_responses_tool_framing`、`token_count_responses_framing`、`token_count_tool_framing`、`token_count_framing` |

如果 `model_info` 为某类请求设置了列表中的一个或多个键，代理对该请求就只使用 `model_info` 中的键；否则使用成本映射表的内置值。因此只在 `model_info` 里设置 `token_count_framing` 会作用于所有请求并替换全部内置值；只设置 `token_count_tool_framing` 会作用于两类 API 上的工具请求，无函数工具请求则保留内置值。每个值都是整数个 token（零或正数），其他取值会被代理忽略。

当模型本身的聊天模板就包含工具时，本地估算也会把工具计入（例如 Grok 4.1、Grok 4.3、DeepSeek V4.1）。代理优先从部署在 `model_info` 或 `litellm_params` 里设置的 `base_model` 取模型，否则从 `litellm_params.model` 取。内置 framing 值来自同名成本映射表条目，因此写 `base_model` 时要带上提供商前缀（例如 `azure_ai/grok-4-1-fast-reasoning`）。如果写成 `base_model: grok-4-1-fast-reasoning`，代理仍按 Grok 4.1 的方式渲染工具，但找不到成本映射表条目，因此不会加 framing。所以使用自定义名称的部署必须带前缀设置 `base_model` 才能拿到内置 framing 值：

```yaml
model_list:
  - model_name: prod-grok
    litellm_params:
      model: azure_ai/prod-grok
      api_base: https://my-resource.services.ai.azure.com
      api_key: os.environ/AZURE_AI_API_KEY
    model_info:
      base_model: azure_ai/grok-4-1-fast-reasoning
```

```bash
curl -X POST "http://localhost:4000/v1/messages/count_tokens" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "prod-grok",
    "messages": [{"role": "user", "content": "What is the weather in Paris?"}],
    "tools": [{
      "name": "get_weather",
      "description": "Get the current weather for a city",
      "input_schema": {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]}
    }]
  }'
# {"input_tokens": 352, "litellm_count_source": "local_estimate"}
```

不设置 `base_model`，同样的请求只会得到 54 个 token，因为代理用的是通用工具渲染且不加 framing。仍在使用旧名称 `grok-4-1` 的 xAI 部署没有成本映射表条目，因为 xAI 对这些名称实际提供的是 Grok 4.3。要按 Grok 4.3 计数，需要设置 `base_model: xai/grok-4.3`。`base_model` 还会改变代理从成本映射表为该部署读取的其他值（花费追踪所用的价格等）。参见[自定义定价](./proxy/custom_pricing.md)。

成本映射表为以下条目以及其他条目提供了实测 framing 值：

| 成本映射表条目 | 设置的键 |
|----------------|----------|
| `azure_ai/grok-4-1-fast-reasoning` | 全部四个键 |
| `azure_ai/grok-4-1-fast-non-reasoning` | 全部四个键 |
| `xai/grok-4.7` | `token_count_framing`、`token_count_tool_framing` |
| `xai/grok-4.20` | `token_count_framing`、`token_count_tool_framing` |
| `xai/grok-4.3` | `token_count_framing`、`token_count_tool_framing` |
| `deepseek/deepseek-v4-flash` | `token_count_framing`、`token_count_tool_framing` |
| `deepseek/deepseek-v4-pro` | `token_count_framing`、`token_count_tool_framing` |
| `fireworks_ai/deepseek-v4p1-flash` | `token_count_framing` |
| `fireworks_ai/accounts/fireworks/models/deepseek-v4p1-flash` | `token_count_framing` |

代理在启动时和 `/reload/model_cost_map` 时从 GitHub 加载成本映射表，因此这些值会同步到较旧的代理。v1.107.0 到 v1.109.x，以及 v1.104.4、v1.105.2、v1.106.1 起的补丁版本，会把条目的 `token_count_framing` 值加到每个本地估算值上（包括工具请求），且不读取三个新键。要在这些版本上使用不同的值，可以在 `model_info` 里设置 `token_count_framing`，它会覆盖内置值。更早的版本不读取任何 framing 键。[`.LITELLM_LOCAL_MODEL_COST_MAP=True`](./proxy/config_settings.md) 会保留所安装版本的成本映射表，但也会保留该版本的模型价格。

### 自定义命名部署的分词器

本地计数使用部署所服务模型的分词器。如果 `litellm_params.model` 中的名称无法映射到本地分词器（例如名为 `azure_ai/my-flash` 的 Azure AI Foundry 部署），代理会依次从 `model_info`、再从 `litellm_params` 读取 `base_model`，并用该模型的分词器计数。v1.112.0 之前，只有 OpenAI 或 Kimi K3 的 `base_model` 会改变分词器，其他这类部署会用 tiktoken 计数。<SinceVersion v="1.112.0" /> 这适用于 `/utils/token_counter`、`/v1/messages/count_tokens`、`/v1/responses/input_tokens` 和 Google `:countTokens` 上的所有本地计数。

代理会去掉 `base_model` 第一个 `/` 之前的内容，然后按剩余名称匹配：

| 剩余名称 | `base_model` 示例 | 分词器 | 下载 |
|------------------|----------------------|-----------|----------|
| 包含 `deepseek-v3` 或 `deepseek-v4`（不区分大小写；`.` 或 `_` 也可替代 `-`，`deepseek-chat-v3` 同样匹配），或为 `deepseek-chat`、`deepseek-reasoner`、`deepseek-flash`（可带或不带 `:free`） | `azure_ai/deepseek-v4-flash` | DeepSeek | 无，随 LiteLLM 内置 |
| 成本映射表列为 `anthropic` 模型（Claude 3.x 除外）且只带一层提供商前缀的 Claude 名称 | `anthropic/claude-sonnet-5-5`、`vertex_ai/claude-opus-5-5` | Anthropic | 无，随 LiteLLM 内置 |
| 包含 `llama-2` 或 `llama-3` | `hosted_vllm/meta-llama/Llama-3.3-70B-Instruct` | Llama | 从 `huggingface.co` 下载 |
| OpenAI 或 Azure OpenAI 模型 | `azure/gpt-4o` | 该模型对应的 tiktoken 编码 | 无 |

其他名称一律让部署继续使用 tiktoken。这涵盖所有未在成本映射表中列为 `anthropic` 模型的 Claude 名称（例如 `anthropic/claude-opus-4-1`、`bedrock/us.anthropic.claude-sonnet-5-5` 或 `vertex_ai/claude-opus-5-5@default`）、带两层前缀的名称（例如 `openrouter/anthropic/claude-sonnet-5-5`）、Claude 3.x、Bedrock Llama id（例如 `bedrock/meta.llama3-3-70b-instruct-v1:0`）、DeepSeek R1 以及 Cohere 模型。无论如何，写 `base_model` 时都应带上提供商前缀，因为内置 framing 值来自完整名称对应的成本映射表条目。Bedrock Kimi K3 的 `base_model`（例如 `bedrock/us.moonshotai.kimi-k3`）同样会用 Kimi K3 分词器计数（与 v1.112.0 之前一致），它通过自己的成本映射表条目生效，该分词器仍从 `huggingface.co` 下载。

如果部署自身的模型属于上表中的 DeepSeek、Claude 或 Llama 名称，代理会保留那个分词器，只有当 `base_model` 属于 OpenAI 模型时才会切换。以 OpenAI 模型命名的部署（例如 `openai/gpt-4o`）仍可接受 DeepSeek、Claude 或 Llama 的 `base_model`。如果该分词器加载失败或设置了 `disable_hf_tokenizer_download`，则会按 `base_model` 名称的 tiktoken 编码计数，而不是部署自身模型的编码（两者可能相差几个 token）。`model_info` 中的 `custom_tokenizer` 优先于这两个名称。

```yaml
model_list:
  - model_name: my-flash
    litellm_params:
      model: azure_ai/my-flash
      api_base: os.environ/AZURE_AI_API_BASE
      api_key: os.environ/AZURE_AI_API_KEY
    model_info:
      base_model: azure_ai/deepseek-v4-flash
```

```bash
curl -X POST "http://localhost:4000/v1/messages/count_tokens" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "my-flash",
    "messages": [{"role": "user", "content": "東京で一番おいしいラーメン屋はどこですか？"}]
  }'
# {"input_tokens": 22, "litellm_count_source": "local_estimate"}
```

名为 `azure_ai/deepseek-v4-flash` 的部署会得到相同计数。不设置 `base_model` 时，同样的请求会得到 29 个 token，因为代理用 tiktoken 计数。

Llama 的 `base_model` 会让代理在第一次需要它的计数时，从 `huggingface.co` 下载分词器到 Hugging Face 缓存；随后每个 worker 在自己的第一次计数时加载它。第一次计数最多等待 5 秒；如果下载未在时限内完成，就会像 v1.112.0 之前那样回退到 tiktoken，下载则在后台继续，供后续计数使用。在每个 worker 上，`base_model` 映射到同一分词器的部署会共享一次加载。下载失败时计数会用 tiktoken，代理会在 60 秒后再次尝试下载（可通过 `HUGGINGFACE_TOKENIZER_LOAD_RETRY_SECONDS` 调整）。

因此，Llama 的 `base_model` 会带来一个 v1.112.0 之前代理不会发出的 `huggingface.co` 请求，在网络受限的环境里需要把它纳入考量。以下每一项设置都会阻断该请求。代理环境中的 `HF_HUB_OFFLINE=1` 只会阻断 Hugging Face 下载，DeepSeek 与 Claude 分词器不受影响。此时 Llama `base_model` 只有在其分词器已在 Hugging Face 缓存中时才会用 Llama 计数，否则用 tiktoken。`custom_tokenizer` 不在缓存中的部署则会在每次计数时返回 500。`litellm_settings.disable_hf_tokenizer_download: true` 会让 Llama `base_model` 用 tiktoken 计数，同时也会把 DeepSeek 与 Claude 分词器换成 tiktoken。`LITELLM_OFFLINE_MODE=true` 会让 Llama `base_model` 用 tiktoken 计数（即使分词器已缓存），并保留 DeepSeek 与 Claude 分词器，但也会冻结成本映射表，并停止[出站请求](./proxy/outbound_requests.md)中的其他请求。

### xAI grok 模型

xAI 没有能直接给出对话请求计数的 API，不过它的 `/v1/tokenize-text` API 会返回文本的 token 数。对 `xai/` 部署，代理会按 Grok 的聊天模板渲染请求，并把文本传给 `tokenize-text`，然后加上该部署的 framing，因为发给 `tokenize-text` 的文本不含 xAI 加到每个请求上的隐藏提示词。计数来源为 `provider`。v1.114.0 之前，这类部署会得到本地估算值。<SinceVersion v="1.114.0" />

```yaml
model_list:
  - model_name: grok-4.7
    litellm_params:
      model: xai/grok-4.7
      api_key: os.environ/XAI_API_KEY
```

```bash
curl -X POST "http://localhost:4000/v1/messages/count_tokens" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "grok-4.7",
    "messages": [{"role": "user", "content": "What is the capital of France?"}]
  }'
# {"input_tokens": 1222, "litellm_count_source": "provider"}
```

同样的请求发到 `/v1/messages`，xAI 会按 1222 个输入 token 计费（含缓存 token）。`/v1/responses/input_tokens` 与 `/utils/token_counter?call_endpoint=true` 的计数方式相同。在 SDK 中，`litellm.acount_tokens(model="xai/grok-4.7", ...)` 同样用 `tokenize-text` 计数，加上成本映射表的 framing，并返回 `tokenizer_type: "xai_api"`。

framing 来自成本映射表条目的 [`token_count_framing`](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json) 与 `token_count_tool_framing` 字段。`model_info` 的值优先于这些值，规则与[工具请求与 Responses API 的 framing](#framing-for-tool-requests-and-the-responses-api)一致。xAI 可能改动其隐藏提示词，因此内置值可能过时。如果成本映射表和 `model_info` 都没有为该模型设置 `token_count_framing`，代理就不会调用 xAI，而是返回本地估算值（`xai/grok-4.20-multi-agent` 就是一例）。要让 xAI 为该模型计数，需在 `model_info` 里设置 `token_count_framing`。

代理使用部署的 `api_key` 与 `api_base` 调用 xAI；部署未设置时使用 `XAI_API_KEY` 与 `XAI_API_BASE`。既没有密钥也没有 `XAI_API_KEY` 的部署最终会得到本地估算值。

如果 xAI 调用因任何原因失败（密钥错误、429、5xx、30 秒内无响应等），代理会返回加上 framing 的本地估算值，来源为 `local_estimate`。这与其他提供商不同——它们只返回错误。设置了 `litellm.disable_token_counter` 时，代理返回来自 xai 的错误。带图像的请求、Google `:countTokens` 请求，以及代理无法转换为聊天消息的 Anthropic 请求，都会得到加上 framing 的本地估算值。

`response_format` 的 JSON schema、Anthropic 的 `output_format` 或 Responses 的 `text.format` schema 会随 prompt 一起发给 xAI。计数包含托管方对 schema 或 `json_object` 计费的指令 token。

2026 年 12 月，GitHub 上的成本映射表为多个 `xai/` Grok 模型加入了 `token_count_framing` 值（例如 `xai/grok-4.7`、`xai/grok-4.20`）。读取 framing 键的较旧代理会把这些值加到自己的本地 `xai/` 计数上，因此不升级的话总数会不同。`LITELLM_LOCAL_MODEL_COST_MAP=True` 可保留旧计数。

#### Azure AI grok

Azure AI 没有 Grok 模型的计数 API，而且只有在你显式选择加入后，代理才会把 Azure prompt 发给 xAI。要让 xAI 为 Azure AI Grok 部署计数，需要把部署 `model_info` 中的 `token_count_model` 设为该 xAI 模型，同时设置 `litellm_provider: xai`，并在代理环境中设置 `XAI_API_KEY`。成本映射表里存在的 `token_count_model` 不算选择加入，只有 `model_info` 才算。

```yaml
model_list:
  - model_name: prod-grok
    litellm_params:
      model: azure_ai/prod-grok
      api_base: https://my-resource.services.ai.azure.com
      api_key: os.environ/AZURE_AI_API_KEY
    model_info:
      base_model: azure_ai/grok-4-1-fast-reasoning
      token_count_model:
        model: grok-4-1-fast-reasoning  # or xai/grok-4-1-fast-reasoning, which needs no litellm_provider
        litellm_provider: xai
```

```bash
curl -X POST "http://localhost:4000/v1/messages/count_tokens" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "prod-grok",
    "messages": [{"role": "user", "content": "请用三句话介绍一下长城的历史，以及它为什么被列为世界文化遗产。"}]
  }'
# {"input_tokens": 174, "litellm_count_source": "token_count_model", "litellm_count_model": "grok-4-1-fast-reasoning"}
```

同样的请求，Azure 会按 174 个输入 token 计费（含缓存 token）。不设置 `token_count_model` 时，代理会返回 195 个 token 的本地估算值。

代理绝不会把 Azure 部署的 `api_key` 或 `api_base` 发给 xai，而是使用 `XAI_API_KEY` 与 `XAI_API_BASE`。未设置 `XAI_API_KEY` 时返回 401，并在错误中指明 `XAI_API_KEY`。调用 xAI 失败时代理只返回错误（不给估算值），因为你明确要求了 xAI 计数。错误会带有 xAI 的状态码与消息；xAI 超时、无法连接或响应中没有 token id 时则为 502。

计数包含 Azure 部署的 framing，因为 Azure 有自己的隐藏提示词。代理按[工具请求与 Responses API 的 framing](#framing-for-tool-requests-and-the-responses-api)所述，从 `base_model` 拉取成本映射表条目。撰写本文时，只有 `azure_ai/grok-4-1-fast-reasoning` 与 `azure_ai/grok-4-1-fast-non-reasoning` 条目（及其 `eu/`、`us/` 副本）有实测的 `token_count_framing`。其他 Azure AI Grok 模型请在 `model_info` 里设置 `token_count_framing` 以及工具请求用的 `token_count_tool_framing`。`token_count_framing` 未知时，代理会记录一条警告，并表现得像没有设置 `token_count_model` 一样。

## 代理配置

```yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

  - model_name: mistral-large-4
    litellm_params:
      model: mistral/mistral-large-4
      api_key: os.environ/MISTRAL_API_KEY
```
