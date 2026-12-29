---
title: "OpenCode Console API 搭配 LiteLLM AI 网关"
sidebar_label: "OpenCode Console"
description: "通过 LiteLLM 使用 OpenCode Console 的按量付费模型，只需一个 API 密钥，自动选择 API 格式，并支持会话亲和。"
---

# OpenCode Console

<SinceVersion v="1.116.0" />

通过 LiteLLM 使用 OpenCode Console 的按量付费模型，模型前缀为 `opencode/`。Console 会用你的账户余额为每个请求扣费。若使用预付费的 Go 与 Go Plus 订阅，请使用 [OpenCode Go](https://docs.litellm.ai/docs/providers/opencode_go) 中介绍的 `opencode_go/` 前缀。两项服务接受同一个 API 密钥。

## 连接你的账户

在 [OpenCode Console](https://opencode.ai/console) 创建 API 密钥，并在 Billing 下充值余额。余额为空时 Console 会返回 402 错误。在你运行 LiteLLM 的 shell 中设置该密钥，并确保它不进入版本控制。

```bash
export OPENCODE_API_KEY="your-opencode-api-key"
```

### Python SDK

```python
from litellm import completion

response = completion(
    model="opencode/qwen3.8-flash",
    messages=[{"role": "user", "content": "Say hello."}],
    litellm_session_id="my-conversation-1",
)

print(response.choices[0].message.content)
print(response.usage)
```

### LiteLLM 网关

```yaml keep-model-ids
model_list:
  - model_name: console-chat
    litellm_params:
      model: opencode/qwen3.8-flash
      api_key: os.environ/OPENCODE_API_KEY
  - model_name: console-embedding
    litellm_params:
      model: opencode/text-embedding-3-small
      api_key: os.environ/OPENCODE_API_KEY
```

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -H 'x-litellm-session-id: my-conversation-1' \
  -d '{"model":"console-chat","messages":[{"role":"user","content":"Say hello."}]}'
```

## API 格式与会话

对 Console 对话模型，LiteLLM 接受 Chat Completions、Responses 与 Anthropic Messages 请求。由模型目录决定上游格式，它可能与客户端使用的格式不同。Console 还在 `/v1/embeddings` 提供嵌入、`/v1/audio/speech` 提供语音合成、`/v1/audio/transcriptions` 提供转写、`/v1/decisions` 提供决策模型。

OpenCode 要求[每段对话使用一个稳定的会话 ID](https://opencode.ai/docs/console/gateways/)。LiteLLM 会把传入的 ID 以 `x-opencode-session` 转发。SDK 调用请传 `litellm_session_id`；网关调用请发送 `x-litellm-session-id`。客户端显式给出的 `x-opencode-session` 请求头优先级最高。未提供时 LiteLLM 不会自行编造会话 ID。

## 模型与定价

使用 [Console 模型列表](https://opencode.ai/v2/docs/console/models/)中的模型 ID 并加 `opencode/` 前缀。LiteLLM 的目录收录了 Console 公布的费率（在可得范围内），但你的账户实际被收取的金额仍以 Console 为准。模型费率与可用性都可能独立于 LiteLLM 的发布节奏变化。

## 配置参考

| 设置 | 用途 |
| --- | --- |
| `api_key` | 为某次请求或部署显式指定 OpenCode API 密钥。 |
| `OPENCODE_API_KEY` | 默认的 OpenCode API 密钥。 |
| `api_base` | 显式覆盖上游基础 URL。通常无需设置。 |
| `OPENCODE_API_BASE` | 未设置 `api_base` 时 Console 的基础 URL 覆盖。单一覆盖值必须支持你所用模型的全部格式。 |

`OPENCODE_API_BASE` 只作用于 `opencode/` 模型。`opencode_go/` 模型读取 `OPENCODE_GO_API_BASE`，因此设置 `OPENCODE_API_BASE` 不会影响 Go 调用。
