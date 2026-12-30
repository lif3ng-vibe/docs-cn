---
title: "通过 LiteLLM 使用 Perplexity Orchestrator API"
sidebar_label: "Perplexity Orchestrator"
description: "用一把密钥经 Perplexity Orchestrator API 调用 Claude、GPT、Gemini、Grok 及开放权重模型，覆盖对话补全、Responses 与 Messages 路由，并支持成本追踪。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Perplexity Orchestrator

<SinceVersion v="1.112.0" />

Perplexity 的 Orchestrator API 用一把 Perplexity API 密钥即可访问 Anthropic、OpenAI、Google、xAI 及开放权重厂商的模型，同时支持 OpenAI Chat Completions、OpenAI Responses 和 Anthropic Messages 三种格式。LiteLLM 以 `perplexity_orchestrator/` 前缀调用它。该提供商最早随 `v1.112.0-rc.1` 发布，1.108.x LTS 线则随 `v1.108.16` 提供。

Perplexity 的 Sonar 模型和 Agent API 请改用 [`perplexity/` 提供商](./perplexity.md)。

## 概览

| 属性 | 详情 |
|-------|-------|
| 说明 | 一把 Perplexity 密钥访问 Anthropic、OpenAI、Google、xAI 与开放权重模型 |
| LiteLLM 上的提供商路由 | `perplexity_orchestrator/<vendor>/<model>` |
| 提供商文档 | [Perplexity Orchestrator](https://docs.perplexity.ai/docs/orchestrator/quickstart) |
| 默认 Base URL | `https://api.perplexity.ai/orchestrator/v1` |
| 支持的操作 | `/chat/completions`、`/responses`、`/messages` |

## API 密钥

LiteLLM 从 `PERPLEXITY_API_KEY` 或 `PERPLEXITYAI_API_KEY` 读取密钥。两者同时设置时优先使用 `PERPLEXITYAI_API_KEY`——这也是 `perplexity/` 提供商读取的变量，因此两个提供商发送同一把密钥。

```python showLineNumbers title="环境变量"
import os

os.environ["PERPLEXITY_API_KEY"] = "pplx-..."
```

## 模型名称

模型写作 `perplexity_orchestrator/` 加上 Orchestrator 的模型 ID，ID 以所属厂商开头，例如 `perplexity_orchestrator/anthropic/claude-haiku-5-5`、`perplexity_orchestrator/openai/gpt-6-luna` 或 `perplexity_orchestrator/xai/grok-4.7`。LiteLLM 把 `perplexity_orchestrator/` 之后的部分作为请求的 `model` 发送。`perplexity_orchestrator/perplexity/auto` 则由 Orchestrator 为每个请求挑选模型。Perplexity 的[模型页](https://docs.perplexity.ai/docs/orchestrator/models)列出了全部 ID。

## 用法 - LiteLLM Python SDK

```python showLineNumbers title="对话补全" keep-model-ids
import os
from litellm import completion

os.environ["PERPLEXITY_API_KEY"] = "pplx-..."

response = completion(
    model="perplexity_orchestrator/anthropic/claude-haiku-5-5",
    messages=[{"role": "user", "content": "Say hello in one word"}],
)
print(response.choices[0].message.content)
```

```python showLineNumbers title="Responses API" keep-model-ids
import litellm

response = litellm.responses(
    model="perplexity_orchestrator/openai/gpt-6-luna",
    input="Say hello in one word",
    max_output_tokens=64,
)
print(response.output_text)
```

```python showLineNumbers title="Anthropic Messages" keep-model-ids
import asyncio
import litellm

response = asyncio.run(
    litellm.anthropic.messages.acreate(
        model="perplexity_orchestrator/anthropic/claude-haiku-5-5",
        max_tokens=64,
        messages=[{"role": "user", "content": "Say hello in one word"}],
    )
)
print(response["content"][0]["text"])
```

## 用法 - LiteLLM 代理

```yaml showLineNumbers title="config.yaml" keep-model-ids
model_list:
  - model_name: claude-haiku
    litellm_params:
      model: perplexity_orchestrator/anthropic/claude-haiku-5-5
      api_key: os.environ/PERPLEXITY_API_KEY
  - model_name: gpt-6-luna
    litellm_params:
      model: perplexity_orchestrator/openai/gpt-6-luna
      api_key: os.environ/PERPLEXITY_API_KEY
  - model_name: auto
    litellm_params:
      model: perplexity_orchestrator/perplexity/auto
      api_key: os.environ/PERPLEXITY_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

```bash showLineNumbers title="启动 LiteLLM 代理"
export PERPLEXITY_API_KEY="pplx-..."
export LITELLM_MASTER_KEY="sk-$(openssl rand -hex 16)"
litellm --config config.yaml --port 4000
```

LiteLLM 会按请求进来的格式，把每条路由转发到 base URL 下对应的 Orchestrator 路由，即 `/chat/completions`、`/responses` 或 `/messages`，而不会把请求转译成对话补全。

<Tabs>
<TabItem value="chat" label="/v1/chat/completions">

```bash showLineNumbers title="通过 LiteLLM 代理调用 Chat Completions"
curl -sS -D - http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -d '{
    "model": "claude-haiku",
    "messages": [{"role": "user", "content": "Say hello in one word"}]
  }'
```

代理以对话补全格式应答，并在响应头中带上本次调用的成本：

```text showLineNumbers title="响应（节选）" keep-model-ids
HTTP/1.1 200 OK
x-litellm-model-name: perplexity_orchestrator/anthropic/claude-haiku-5-5
x-litellm-response-cost: 4.5e-06

{"model":"claude-haiku","object":"chat.completion","choices":[{"finish_reason":"stop","index":0,"message":{"content":"Hello!","role":"assistant"}}],"usage":{"completion_tokens":6,"prompt_tokens":15,"total_tokens":21}}
```

</TabItem>
<TabItem value="responses" label="/v1/responses">

```bash showLineNumbers title="通过 LiteLLM 代理调用 Responses API" keep-model-ids
curl -sS -D - http://localhost:4000/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -d '{
    "model": "gpt-6-luna",
    "input": "Say hello in one word",
    "max_output_tokens": 64
  }'
```

代理以 Responses API 格式应答：

```text showLineNumbers title="响应（节选）" keep-model-ids
HTTP/1.1 200 OK
x-litellm-model-name: perplexity_orchestrator/openai/gpt-6-luna
x-litellm-response-cost: 3.6e-06

{"model":"gpt-6-luna","object":"response","output":[{"content":[{"text":"Hello","type":"output_text"}],"role":"assistant","status":"completed","type":"message"}],"status":"completed","usage":{"input_tokens":11,"output_tokens":5,"total_tokens":16}}
```

</TabItem>
<TabItem value="messages" label="/v1/messages">

```bash showLineNumbers title="通过 LiteLLM 代理调用 Anthropic Messages"
curl -sS -D - http://localhost:4000/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: $LITELLM_MASTER_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "claude-haiku",
    "max_tokens": 64,
    "messages": [{"role": "user", "content": "Say hello in one word"}]
  }'
```

代理以 Anthropic Messages 格式应答：

```text showLineNumbers title="响应（节选）" keep-model-ids
HTTP/1.1 200 OK
x-litellm-model-name: perplexity_orchestrator/anthropic/claude-haiku-5-5
x-litellm-response-cost: 4e-06

{"content":[{"text":"Hello","type":"text"}],"model":"claude-haiku","role":"assistant","stop_reason":"end_turn","type":"message","usage":{"cache_creation_input_tokens":0,"cache_read_input_tokens":0,"input_tokens":15,"output_tokens":5}}
```

</TabItem>
</Tabs>

也可以在管理界面（Admin UI）里添加这些模型：进入 Models 页，点 Add Model，提供商选 Perplexity Orchestrator。它独立于 Perplexity 列出，而 Perplexity 提供商下不会列出 Orchestrator 的模型。API 密钥为必填，API base 可选。

## 成本追踪

LiteLLM 按成本映射中 `perplexity_orchestrator/` 的条目为每次调用计价，这些条目跟随 Perplexity 的 [Orchestrator 价目表](https://docs.perplexity.ai/docs/orchestrator/models)。成本会写入 `x-litellm-response-cost` 响应头和花费日志。这些条目覆盖下表所列费率。

| 费率 | 模型 |
|-------|-------|
| 长上下文输入与输出 | Claude 输入超过 100k token、GPT 超过 272k、Grok 超过 200k |
| 缓存读取 | 所有模型 |
| 5 分钟缓存写入 | Claude 与大多数 GPT 模型 |
| 1 小时缓存写入 | Claude |
| `flex` 与 `priority` 服务层级 | GPT |

带 `"service_tier": "flex"` 的 GPT 请求按 flex 费率计费。与上文相同的 `gpt-6-luna` 调用在 flex 下成本为 `1.8e-06`，在默认层级为 `3.6e-06`。

对 `perplexity/auto` 请求，LiteLLM 按实际应答模型的费率计费，该模型由 Orchestrator 在响应中给出。SDK 会把它作为 `response.model` 返回：

```python showLineNumbers title="用 SDK 自动路由" keep-model-ids
import litellm

response = litellm.completion(
    model="perplexity_orchestrator/perplexity/auto",
    messages=[{"role": "user", "content": "Say hello in one word"}],
)
print(response.model, litellm.completion_cost(completion_response=response))
```

```text showLineNumbers title="输出" keep-model-ids
perplexity_orchestrator/openai/gpt-6-luna 3.6e-06
```

代理则把你配置的模型组名作为 `model` 返回，并把成本放进响应头：

```bash showLineNumbers title="通过 LiteLLM 代理自动路由"
curl -sS -D - http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -d '{
    "model": "auto",
    "messages": [{"role": "user", "content": "Say hello in one word"}]
  }'
```

```text showLineNumbers title="响应（节选）" keep-model-ids
HTTP/1.1 200 OK
x-litellm-model-name: perplexity_orchestrator/perplexity/auto
x-litellm-response-cost: 3.6e-06

{"model":"auto","object":"chat.completion","choices":[{"finish_reason":"stop","index":0,"message":{"content":"Hello","role":"assistant"}}],"usage":{"completion_tokens":5,"prompt_tokens":11,"total_tokens":16}}
```

## 不支持的参数

对 Orchestrator 上的 `seed`、`logit_bias`、`top_logprobs`、`functions`、`function_call`、`modalities`、`audio`、`prediction`、`web_search_options`、`verbosity`、`prompt_cache_retention`，以及 Responses API 的 `previous_response_id`，LiteLLM 一律视为不支持。此外它只接受以下参数的默认值：`n`（1）、`frequency_penalty` 与 `presence_penalty`（0）、`logprobs`、`store` 与 `background`（false）、`service_tier`（`auto` 或 `default`；GPT 模型还接受 `flex` 和 `priority`）。遇到这类请求，LiteLLM 直接返回 400，不会调用 Orchestrator：

```bash showLineNumbers title="带 seed 的请求" keep-model-ids
curl -sS http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -d '{
    "model": "gpt-6-luna",
    "seed": 7,
    "messages": [{"role": "user", "content": "Say hello in one word"}]
  }'
```

```text showLineNumbers title="响应" keep-model-ids
HTTP/1.1 400 Bad Request

{"error":{"message":"litellm.UnsupportedParamsError: perplexity_orchestrator does not support parameters: ['seed'], for model=openai/gpt-6-luna. To drop these, set `litellm.drop_params=True` or for proxy: ...","type":"invalid_request_error","code":"400"}}
```

开启 `drop_params` 后，LiteLLM 会去掉该参数并发送其余请求，因此同一条 curl 会得到 200：

```yaml showLineNumbers title="config.yaml"
litellm_settings:
  drop_params: true
```

出现在 `allowed_openai_params` 中的参数（无论写在请求还是部署上）会跳过这项检查，按原样发往 Orchestrator。若 Orchestrator 不接受某个取值（例如 `seed` 或大于 1 的 `n`），它会自行返回 400。

## 提示词缓存

在 `/v1/messages` 上，LiteLLM 按原样转发 `cache_control`，包括 `ttl` 为 `"1h"` 的情况。只有当提示词长度超过模型的最小可缓存长度时，模型才会缓存它。

```bash showLineNumbers title="通过 LiteLLM 代理设置 1 小时缓存断点"
curl -sS -D - http://localhost:4000/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: $LITELLM_MASTER_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "claude-haiku",
    "max_tokens": 64,
    "system": [
      {
        "type": "text",
        "text": "<a system prompt of at least 4,096 tokens>",
        "cache_control": {"type": "ephemeral", "ttl": "1h"}
      }
    ],
    "messages": [{"role": "user", "content": "Say hello in one word"}]
  }'
```

第一次调用写入缓存，LiteLLM 按 1 小时费率对写入计费；一小时内的后续调用按缓存读取费率计费：

```text showLineNumbers title="首次调用（节选）"
x-litellm-response-cost: 0.0029379
x-litellm-response-cost-cache-creation: 0.0029336

"usage":{"cache_creation":{"ephemeral_1h_input_tokens":14668,"ephemeral_5m_input_tokens":0},"cache_creation_input_tokens":14668,"cache_read_input_tokens":0,"input_tokens":13,"output_tokens":6}
```

```text showLineNumbers title="后续调用（节选）"
x-litellm-response-cost: 0.00015098
x-litellm-response-cost-cache-read: 0.00014668

"usage":{"cache_creation":{"ephemeral_1h_input_tokens":0,"ephemeral_5m_input_tokens":0},"cache_creation_input_tokens":0,"cache_read_input_tokens":14668,"input_tokens":13,"output_tokens":6}
```

在 `/v1/chat/completions` 和 `/v1/responses` 上，Claude 模型或 `perplexity/auto` 请求上的 `cache_control` 标记会作为 Orchestrator 的 `prompt_cache_breakpoint` 字段发出。
