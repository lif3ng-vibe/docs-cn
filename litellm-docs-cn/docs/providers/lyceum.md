---
title: "Lyceum API 搭配 LiteLLM：Python SDK 与网关"
sidebar_label: "Lyceum"
description: "通过 Python SDK 或网关，用 LiteLLM 调用 Lyceum 的无服务器开放模型。配置 API 密钥、模型名称与可选的 API 地址。"
---

# Lyceum

<SinceVersion v="1.114.0" />

[Lyceum](https://lyceum.technology) 是一家欧洲 GPU 云，通过 OpenAI 兼容 API 为开放模型提供无服务器推理。使用 `lyceum/` 前缀加上 Lyceum 模型列表中的模型 ID。

提供商支持在 [PR #55796](https://github.com/BerriAI/litellm/pull/55796) 中加入，请使用包含该改动的发布版或自行构建。

## 概览

| 属性 | 详情 |
|----------|---------|
| 提供商前缀 | `lyceum/` |
| API 密钥环境变量 | `LYCEUM_API_KEY` |
| 默认 API 地址 | `https://api.lyceum.technology/openai/v1` |
| 可选的 API 地址覆盖 | `LYCEUM_API_BASE` 或 `api_base` 参数 |
| 上游端点 | `/chat/completions`、`/embeddings` |
| 提供商文档 | [Lyceum 无服务器推理](https://docs.lyceum.technology/docs/inference/serverless) |

## 设置

在 [Lyceum 仪表板](https://dashboard.lyceum.technology)创建 API 密钥，并在启动 SDK 或代理之前导出：

```bash
export LYCEUM_API_KEY="your-lyceum-api-key"
```

Lyceum 的模型 ID 保留厂商前缀，因此 LiteLLM 模型名会有两个斜杠，例如 `lyceum/z-ai/glm-5.3`。LiteLLM 会去掉 `lyceum/` 前缀，把 `z-ai/glm-5.3` 发给 Lyceum。`GET https://api.lyceum.technology/openai/v1/models` 会列出你的密钥可用的 ID。

## LiteLLM 已收录价格的模型

| LiteLLM 模型名 | 上下文 | 说明 |
|---|---|---|
| `lyceum/z-ai/glm-5.3` | 1M | |
| `lyceum/z-ai/glm-5.3-flash` | 1M | 接受图片与视频输入 |
| `lyceum/moonshotai/kimi-k3.1-pro` | 1M | 接受图片输入 |
| `lyceum/moonshotai/kimi-k2.7-code` | 256K | 接受图片输入 |
| `lyceum/deepseek/deepseek-v4.1-flash-1017` | 1M | 接受图片输入，也可用 `lyceum/deepseek/deepseek-v4.1-flash` 调用 |
| `lyceum/deepseek/deepseek-v4-flash-0731` | 1M | |
| `lyceum/minimax/minimax-m3.1-flash` | 1M | 接受图片与视频输入 |
| `lyceum/qwen/qwen3.8-27b` | 256K | 接受图片与视频输入 |
| `lyceum/qwen/qwen3.8-2.4t-a95b` | 256K | |
| `lyceum/qwen/qwen3-embedding-8b` | 32K | 嵌入模型 |

所有对话模型都支持工具调用与推理。`z-ai/glm-5.3-instant`、`z-ai/glm-5.3-flash-instant` 与 `qwen/qwen3.8-27b-instant` 是同一批模型关闭推理后的版本，价格相同。

Lyceum 也响应 `z-ai/glm-5.1` 这类别名 ID。别名在 LiteLLM 中没有自己的价格，因此 LiteLLM 会按 Lyceum 在响应中指明的模型价格记账。

## LiteLLM Python SDK

```python
from litellm import completion

response = completion(
    model="lyceum/z-ai/glm-5.3-flash",
    messages=[{"role": "user", "content": "Say hello in five words"}],
    max_tokens=2000,
)

print(response.choices[0].message.content)
```

流式调用请传 `stream=True` 并遍历响应分块：

```python
from litellm import completion

response = completion(
    model="lyceum/z-ai/glm-5.3-flash",
    messages=[{"role": "user", "content": "Say hello in five words"}],
    max_tokens=2000,
    stream=True,
)

for chunk in response:
    print(chunk.choices[0].delta.content or "", end="")
```

多数模型默认开启推理，且推理 token 也计入 `max_tokens`，所以请为两者都留出余量。LiteLLM 会把你设置的 `reasoning_effort` 原样发给 Lyceum。在模型允许的情况下传 `reasoning_effort="none"` 可关闭推理，或改用 `-instant` 模型名。

### 嵌入

```python
from litellm import embedding

response = embedding(
    model="lyceum/qwen/qwen3-embedding-8b",
    input=["Lyceum runs open models in Europe"],
)

print(len(response.data[0]["embedding"]))
```

## LiteLLM 网关

把以下配置保存为 `config.yaml`：

```yaml
model_list:
  - model_name: glm-5.3-flash
    litellm_params:
      model: lyceum/z-ai/glm-5.3-flash
      api_key: os.environ/LYCEUM_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

在代理环境中导出 `LYCEUM_API_KEY` 与 `LITELLM_MASTER_KEY` 后启动代理：

```bash
litellm --config config.yaml
```

把 `LITELLM_API_KEY` 设为主密钥或代理签发的虚拟密钥，然后用配置好的模型别名发送请求。这是你的 LiteLLM 密钥，不是 Lyceum 的 API 密钥。

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "glm-5.3-flash",
    "messages": [{"role": "user", "content": "Say hello in five words"}],
    "max_tokens": 2000
  }'
```

LiteLLM 还能通过其转换层接受针对 Lyceum 模型的 [Anthropic Messages](/docs/anthropic_unified) 与 [Responses API](/docs/response_api) 请求。这类请求走的是 Lyceum 的 chat completions 端点，而不是 Lyceum 原生的 Messages 或 Responses 端点。

带 `previous_response_id` 的 `/v1/responses` 请求只有在代理配有数据库并在 `general_settings` 下设置 `store_prompts_in_spend_logs: true` 时才能用，因为 LiteLLM 要从花费日志里重建对话。参见 [Session Management](/docs/response_api#会话管理)。没有这套配置时，以及在 Python SDK 中，请改为把此前的轮次放进 `input`。
