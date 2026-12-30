---
title: "LiteLLM AI 网关上的 Abliteration API"
sidebar_label: "Abliteration"
description: "通过 Python SDK 或 AI 网关运行 Abliteration 的去审查模型，支持流式、提示词缓存、工具调用、reasoning_effort 与 Responses API。"
---

# Abliteration

通过 LiteLLM 使用 `abliteration/` 模型前缀调用 [Abliteration](https://abliteration.ai)。LiteLLM 读取 `ABLITERATION_API_KEY`，并把请求发往 `https://api.abliteration.ai/v1`。

## 快速上手

在 [Abliteration 账户](https://abliteration.ai)中创建 API 密钥，然后把 `ABLITERATION_API_KEY` 设置到环境变量或密钥管理器里。Python SDK 安装 `litellm`，网关安装 `litellm[proxy]`。

```bash
export ABLITERATION_API_KEY="YOUR_ABLITERATION_API_KEY"
pip install litellm
```

```python
from litellm import completion

response = completion(
    model="abliteration/abliterated-model-large-v2",
    messages=[{"role": "user", "content": "Reply with hello."}],
    reasoning_effort="low",
)
print(response.choices[0].message.content)
```

请求成功会返回助手回复和 token 用量，无需设置 `api_base`。

## 模型与价格

下表为美元每百万 token 的价格，核对于 2026 年 10 月 26 日的[公布定价](https://abliteration.ai/pricing)与实时模型目录。上下文窗口是输入与输出共享的预算，只有当提示词装进剩余上下文时，才能用满完整的输出上限。在 LiteLLM 中给每个模型 ID 加上 `abliteration/` 前缀。

| 模型 ID | 上下文 | 最大输出 | 输入 | 缓存输入 | 输出 |
| --- | ---: | ---: | ---: | ---: | ---: |
| `abliterated-model` | 262,144 | 262,134 | $1 | $0.1 | $3 |
| `abliterated-model-large` | 1,000,000 | 999,990 | $3 | $0.3 | $5 |
| `abliterated-model-large-v2` | 1,000,000 | 999,990 | $3 | $0.3 | $5 |
| `abliterated-model-large-flash` | 1,048,576 | 262,144 | $1 | $0.1 | $2 |

`abliterated-model-large` 已弃用，但仍对既有集成可用。新的文本工作负载请使用 `abliterated-model-large-v2`。`abliterated-model` 与 `abliterated-model-large-flash` 接受图像输入，另外两个模型只接受文本。

## 网关配置

用 `pip install 'litellm[proxy]'` 安装代理。在网关进程上设置 `ABLITERATION_API_KEY`，并把 `LITELLM_MASTER_KEY` 设成一个强密钥供网关客户端使用：提供商密钥用于上游请求认证，网关密钥用于向 LiteLLM 认证你的客户端。

把下面的部署加进现有配置，或另存为 `config.yaml` 以搭建新网关。

```yaml
model_list:
  - model_name: abliteration-chat
    litellm_params:
      model: abliteration/abliterated-model-large-v2
      api_key: os.environ/ABLITERATION_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

```bash
litellm --config config.yaml --port 4000
```

在另一个已设置 `LITELLM_MASTER_KEY` 的终端里发送请求。

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "abliteration-chat",
    "messages": [{"role": "user", "content": "Reply with hello."}],
    "reasoning_effort": "low"
  }'
```

预期返回 HTTP 200，`choices[0].message.content` 中是助手消息，`usage` 中是 token 计数。

## 流式与提示词缓存

设置 `stream=True`，并在最后一个分块里请求用量。

```python
from litellm import completion

stream = completion(
    model="abliteration/abliterated-model-large-v2",
    messages=[{"role": "user", "content": "Reply with hello."}],
    reasoning_effort="low",
    stream=True,
    stream_options={"include_usage": True},
)
for chunk in stream:
    if chunk.choices:
        print(chunk.choices[0].delta.content or "", end="")
    if getattr(chunk, "usage", None):
        print(chunk.usage)
```

LiteLLM 读取 `usage.prompt_tokens_details.cached_tokens`，对复用的输入按缓存输入费率计费，未命中的输入按标准输入费率计费。重复的提示词不保证命中缓存。

Abliteration 会自动缓存提示词前缀。缓存写入按标准输入费率计费。请把稳定的指令与工具定义放在提示词开头，并为每段对话传一个稳定的 `prompt_cache_key` 以提高复用率。缓存保留不作保证，且不支持 `prompt_cache_retention`。参见 [Abliteration 提示词缓存](https://docs.abliteration.ai/capabilities/prompt-caching)。

## 工具、结构化输出与推理

对话补全支持 `tools`、`tool_choice` 和 `response_format`。工具结果的续写参见 [LiteLLM 函数调用](../completion/function_call.md)，JSON Schema 示例参见[结构化输出](../completion/json_mode.md)。

用 `reasoning_effort="low"`、`"high"` 或 `"max"` 选择推理深度。`none` 会关闭除 Large v2 之外所有模型的推理；在 Large v2 上它表示低推理并隐藏推理过程。LiteLLM 不把 `none` 列入 Large v2 公布的推理选项，因为该模型无法关闭推理。返回的推理文本可从 `message.reasoning_content` 获取。在原生 Responses 上，`abliterated-model` 接受 `xhigh` 表示推理力度，但拒绝 `max`。参见 [Abliteration 推理](https://docs.abliteration.ai/capabilities/thinking)。

## Responses API

LiteLLM 会把该提供商的 `responses()` 请求转换成 Chat Completions。下例使用与 `completion()` 相同的模型和 token 费率。Abliteration 也发布了原生 Responses API，但本集成沿用 LiteLLM 既有的转换路由。

```python
from litellm import responses

response = responses(
    model="abliteration/abliterated-model-large-v2",
    input="Reply with hello.",
    reasoning={"effort": "low"},
    store=False,
)
print(response.output)
```

网关客户端可携带配置好的部署名，向 `/v1/responses` 发送同样的请求。

## Anthropic Messages API

LiteLLM 会把 Anthropic Messages 请求转换成 Chat Completions。可以使用同一个网关部署配合 Anthropic 客户端，或直接调用 LiteLLM。Anthropic Messages 要求提供 `max_tokens`。下例使用提供商公布的 Large v2 输出上限。

```python
import asyncio
import litellm

async def main():
    response = await litellm.anthropic.messages.acreate(
        model="abliteration/abliterated-model-large-v2",
        messages=[{"role": "user", "content": "Reply with hello."}],
        max_tokens=999990,
        output_config={"effort": "low"},
    )
    print(response["content"])

asyncio.run(main())
```

网络搜索单独按每 1,000 次搜索 $8 向提供商计费，另加 token 用量。上文模型 token 费率不含该费用，也不含账户级订阅折扣。参见 [Abliteration 定价](https://docs.abliteration.ai/pricing)。

## 故障排查

遇到 `401` 请检查网关进程环境中的密钥；遇到 `402` 请检查提供商余额；遇到 `404` 请把不带前缀的模型 ID 与 `GET https://api.abliteration.ai/v1/models` 的结果比对；遇到 `429` 请遵循提供商的重试指引。模型目录可用并不保证列出的每个模型当前都可供推理。
