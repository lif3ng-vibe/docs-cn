---
title: "LiteLLM AI 网关上的 OpenCode Go API"
sidebar_label: "OpenCode Go"
description: "通过 LiteLLM 使用 OpenCode Go，只需一个 API 密钥，自动选择 API 格式，支持会话亲和与预估的 token 用量费用。"
---

# OpenCode Go

通过 LiteLLM 使用 `opencode_go/` 模型前缀，即可调用你的 OpenCode Go 或 Go Plus 订阅。LiteLLM 会为每个受支持的模型选择上游 API 格式，并把用量记在 OpenCode Go 提供商名下。

OpenCode Go 是托管推理服务。OpenCode 编码应用也可以经 LiteLLM 使用其他提供商，相关配置参见 [OpenCode 快速上手](../tutorials/opencode_integration.md)。

## 连接你的 Go 账户

你需要一个有效的 Go 或 Go Plus 订阅，以及来自 [OpenCode Console](https://opencode.ai/console) 的 API 密钥。个人密钥或服务密钥均可，参见 [Console API 文档](https://opencode.ai/v2/docs/console/models/)。在 OpenCode 应用里登录订阅，并不会自动给 LiteLLM 完成认证。

在运行 LiteLLM 的 shell 里设置密钥。把占位符换成你的密钥，并不要把它提交进版本库。

```bash
export OPENCODE_API_KEY="your-opencode-api-key"
```

### Python SDK

```python
from litellm import completion, completion_cost

response = completion(
    model="opencode_go/glm-5.3-flash",
    messages=[{"role": "user", "content": "Say hello."}],
    litellm_session_id="my-conversation-1",
)

print(response.choices[0].message.content)
print(response.usage)
print(completion_cost(completion_response=response))
```

调用成功会返回助手的问候语和 token 用量。同一对话的后续轮次请复用这个会话 ID。

### LiteLLM 网关

把下面这段保存为 `config.yaml`：

```yaml keep-model-ids
model_list:
  - model_name: go-chat
    litellm_params:
      model: opencode_go/glm-5.3-flash
      api_key: os.environ/OPENCODE_API_KEY
  - model_name: go-responses
    litellm_params:
      model: opencode_go/gpt-6-luna
      api_key: os.environ/OPENCODE_API_KEY
  - model_name: go-messages
    litellm_params:
      model: opencode_go/claude-haiku-5-5
      api_key: os.environ/OPENCODE_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

设置网关密钥并启动服务器：

```bash
export LITELLM_MASTER_KEY="your-litellm-gateway-key"
litellm --config config.yaml --host 127.0.0.1 --port 4000
```

验证连通性：

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -H 'x-litellm-session-id: my-conversation-1' \
  -d '{"model":"go-chat","messages":[{"role":"user","content":"Say hello."}]}'
```

响应中 `choices[0].message.content` 就是问候语。上游 OpenCode 密钥留在网关上，客户端只用 LiteLLM 密钥。

## 让 OpenCode 使用这个网关

把这个提供商加进项目的 `opencode.json`，或合并进你已有的 `provider` 对象：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "litellm-go": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "LiteLLM Go",
      "options": {
        "baseURL": "http://localhost:4000/v1",
        "apiKey": "{env:LITELLM_MASTER_KEY}"
      },
      "models": {
        "go-chat": {"name": "Go Chat"},
        "go-responses": {"name": "Go Responses"},
        "go-messages": {"name": "Go Messages"}
      }
    }
  }
}
```

在设置了 `LITELLM_MASTER_KEY` 的 shell 里，从该项目启动 `opencode`。运行 `/models`，在 **LiteLLM Go** 下选一个模型，然后发送消息。OpenCode 与 LiteLLM 之间走 Chat Completions，LiteLLM 再把请求转换为所选 Go 模型的上游格式。

## API 格式与会话

LiteLLM 接受 Chat Completions、Responses 和 Anthropic Messages 请求。上游格式由模型目录决定，可能与客户端使用的格式不同。原生 Responses 模型走 `/responses`，原生 Messages 模型走 `/messages`，其余请求沿用 LiteLLM 既有的转换路径。Gemini 模型走 Go 的 Google 兼容端点。不支持 Responses 的 WebSocket 传输。

直接发 Responses 请求时，用 `/v1/responses` 配合 `go-responses`。直接发 Anthropic Messages 请求时，用 `/v1/messages` 配合 `go-messages`，并按该 API 的要求提供 `max_tokens`。

LiteLLM 会把传入的稳定会话 ID 以 `x-opencode-session` 转发出去。SDK 调用传 `litellm_session_id`，网关调用发送 `x-litellm-session-id`。显式的 `x-opencode-session` 请求头优先。没有提供会话 ID 时，LiteLLM 不会自己编一个。参见 [Go 的客户端与会话要求](https://opencode.ai/v2/docs/console/go/)。

## 模型与价格

使用 [Go 模型列表](https://opencode.ai/v2/docs/console/go/)中的模型 ID 并加上 `opencode_go/` 前缀。账户权限、区域设置、训练偏好和可用额度都可能限制你能调用哪些模型。如需调整，可在 OpenCode Console 里修改这些偏好。

LiteLLM 的目录收录了 Go 公布的输入、输出、缓存读取、缓存写入和上下文分档费率（如有）。这些费率用于计算**预估的额度消耗**，而不是对每次请求额外收费。订阅费、滚动限额、重置、剩余额度和额外用量余额仍由 OpenCode 管理。LiteLLM 的预算限制作用于它自己算出的美元金额，并不等同于你的 Go 套餐限额。

对于有高峰与低谷费率的 DeepSeek 模型，目录采用公布的高峰费率。因此低谷时段的请求显示出的预估消耗会高于 OpenCode 实际扣除的额度。权威的账户用量请在 Console 查看，费率表参见[最新价格页](https://opencode.ai/v2/docs/console/go/)。模型费率与可用性的变化独立于 LiteLLM 的发版节奏。

带 OpenCode `api_base` 的既有 `openai/` 和 `anthropic/` 部署仍然可用。把模型前缀换成 `opencode_go/` 并去掉显式的基地址，即可获得自动协议选择和 Go 专属目录价格。

## 配置参考

| 配置项 | 用途 |
| --- | --- |
| `api_key` | 为某次请求或某个部署显式指定 OpenCode API 密钥。 |
| `OPENCODE_GO_API_KEY` | 可选的 Go 专属密钥，优先于 `OPENCODE_API_KEY` 使用。 |
| `OPENCODE_API_KEY` | 默认的 OpenCode API 密钥。 |
| `api_base` | 显式覆盖上游基地址。通常应省略。 |
| `OPENCODE_GO_API_BASE` | 在没有 `api_base` 时生效的基地址覆盖。单一覆盖必须支持你所用的全部模型的格式。 |

Go 不会读取 `OPENCODE_API_BASE`。该变量只对 [OpenCode Console](./opencode_console.md) 模型生效。

LiteLLM 不会为该提供商回退到 `OPENAI_API_KEY` 或 `ANTHROPIC_API_KEY`。认证失败时，请在 Console 里检查 Go 密钥和订阅状态。如果新接入的模型需要不同的上游协议，请更新 LiteLLM 的模型目录，或通过[自定义模型注册](../completion/token_usage.md)登记它的 `supported_endpoints` 和价格。
