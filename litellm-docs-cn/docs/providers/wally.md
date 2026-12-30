---
title: "LiteLLM 接入 Wally API：Python SDK 与网关"
sidebar_label: "Wally"
description: 通过 LiteLLM 的 Python SDK 或网关调用 RunAnywhere 的 Wally 模型。配置 API 密钥、模型名称和可选的 API base。
---

# Wally

[Wally](https://runwally.com) 是 RunAnywhere 面向开放模型的托管推理服务，提供 OpenAI 兼容的对话补全 API。使用 `wally/` 前缀加上 Wally 控制台里的模型名。

<SinceVersion v="1.110.0" />

提供商支持随 [PR #45662](https://github.com/BerriAI/litellm/pull/45662) 加入，请使用该版本或包含该提供商的更新构建。

## 概览

| 属性 | 详情 |
|----------|---------|
| 提供商前缀 | `wally/` |
| API 密钥环境变量 | `WALLY_API_KEY` |
| 默认 API base | `https://inference.runanywhere.ai/v1` |
| 可选 API base 覆盖 | `WALLY_API_BASE` 或 `api_base` 参数 |
| 上游端点 | `/chat/completions` |
| 提供商文档 | [Wally OpenAI 兼容 API](https://docs.runanywhere.ai/wally-cloud/api) |

## 设置

在 RunAnywhere 控制台创建云端 API 密钥，并在启动 SDK 或代理之前导出：

```bash
export WALLY_API_KEY="your-wally-api-key"
```

控制台里列出的模型用 `wally/<model-name>` 的形式，例如 `wally/glm-5.3-flash`。LiteLLM 会在把模型值发给 Wally 之前去掉 `wally/` 前缀。

## LiteLLM Python SDK

```python
from litellm import completion

response = completion(
    model="wally/glm-5.3-flash",
    messages=[{"role": "user", "content": "Say hello in five words"}],
    max_tokens=2000,
)

print(response.choices[0].message.content)
```

流式输出传 `stream=True` 并遍历响应分块：

```python
from litellm import completion

response = completion(
    model="wally/glm-5.3-flash",
    messages=[{"role": "user", "content": "Say hello in five words"}],
    max_tokens=2000,
    stream=True,
)

for chunk in response:
    print(chunk.choices[0].delta.content or "", end="")
```

Wally 的模型支持推理，推理 token 也计入 `max_tokens`。要给两者都留足空间，否则响应可能在可见文本出现之前就结束。各模型接受的 `reasoning_effort` 档位不同，所选模型不接受的档位会由 Wally 返回 400 错误。

## LiteLLM 网关

把这段配置保存为 `config.yaml`：

```yaml
model_list:
  - model_name: glm-5.3-flash
    litellm_params:
      model: wally/glm-5.3-flash
      api_key: os.environ/WALLY_API_KEY
```

在环境变量里导出 API 密钥后启动代理：

```bash
litellm --config config.yaml
```

用配置好的模型别名发请求：

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "glm-5.3-flash",
    "messages": [{"role": "user", "content": "Say hello in five words"}],
    "max_tokens": 2000
  }'
```

代理返回 OpenAI 格式的对话补全，usage 块单独列出推理 token：

```json
{
  "choices": [{"message": {"role": "assistant", "content": "Hi, nice to meet you!"}}],
  "usage": {
    "completion_tokens": 279,
    "prompt_tokens": 17,
    "total_tokens": 296,
    "completion_tokens_details": {"reasoning_tokens": 268}
  }
}
```

如果你的代理开启了认证，还要发送 `Authorization: Bearer <your-litellm-key>`。这是你的 LiteLLM 密钥，不是 Wally API 密钥。

LiteLLM 还能通过翻译层接受面向 Wally 模型的 [Anthropic Messages](/docs/anthropic_unified) 与 [Responses API](/docs/response_api) 请求。这些请求走 Wally 的对话补全端点，而不是 Wally 原生的 Messages 或 Responses 端点。
