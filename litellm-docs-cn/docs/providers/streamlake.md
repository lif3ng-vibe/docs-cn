---
title: "LiteLLM AI 网关上的 StreamLake API"
sidebar_label: "StreamLake"
description: "通过 Python SDK 或 AI 网关调用 StreamLake 模型。配置 API 密钥、模型或端点 ID，以及可选的 API 基地址。"
---

# StreamLake

[StreamLake](https://streamlake.ai) 提供 OpenAI 兼容的对话补全 API。使用 `streamlake/` 前缀加上模型名，或加上你 StreamLake 账户里的端点 ID。

<SinceVersion v="1.109.0-dev.2" />

提供商支持由 [PR #41006](https://github.com/BerriAI/litellm/pull/41006) 引入。请使用该开发版本，或包含该提供商的更新构建。

## 概览

| 属性 | 说明 |
|----------|---------|
| 提供商前缀 | `streamlake/` |
| API 密钥环境变量 | `STREAMLAKE_API_KEY` |
| 默认 API 基地址 | `https://vanchin.streamlake.ai/api/gateway/v1/endpoints` |
| 可选的 API 基地址覆盖 | `STREAMLAKE_API_BASE` 或 `api_base` 参数 |
| 上游端点 | `/chat/completions` |
| 提供商文档 | [StreamLake API 文档](https://streamlake.ai/document/DOC/mg6k6nlp8j6qxicx4c9) |

## 配置

在 StreamLake 账户中创建 API 密钥，并在启动 SDK 或代理之前导出：

```bash
export STREAMLAKE_API_KEY="your-streamlake-api-key"
```

账户可用的模型用 `streamlake/<model-name>`，已部署的端点用 `streamlake/<endpoint-id>`。把下文示例里的 `ep-your-endpoint-id` 换成你实际的端点 ID。LiteLLM 在把模型值发给 StreamLake 之前会先去掉 `streamlake/` 前缀。

## LiteLLM Python SDK

```python
from litellm import completion

response = completion(
    model="streamlake/ep-your-endpoint-id",
    messages=[{"role": "user", "content": "Hello from LiteLLM"}],
    max_tokens=128,
)

print(response.choices[0].message.content)
```

流式输出时传入 `stream=True`，然后遍历响应分块：

```python
from litellm import completion

response = completion(
    model="streamlake/ep-your-endpoint-id",
    messages=[{"role": "user", "content": "Hello from LiteLLM"}],
    max_tokens=128,
    stream=True,
)

for chunk in response:
    print(chunk.choices[0].delta.content or "", end="")
```

LiteLLM 会把 `max_tokens` 映射为 StreamLake 的 `max_completion_tokens`。工具调用与推理能力取决于所选模型。

## LiteLLM 网关

把下面这段配置保存为 `config.yaml`：

```yaml
model_list:
  - model_name: streamlake-model
    litellm_params:
      model: streamlake/ep-your-endpoint-id
      api_key: os.environ/STREAMLAKE_API_KEY
```

在已导出 API 密钥的环境中启动代理：

```bash
litellm --config config.yaml
```

使用配置好的模型别名发送请求：

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "streamlake-model",
    "messages": [{"role": "user", "content": "Hello from LiteLLM"}],
    "max_tokens": 128
  }'
```

如果你的代理开启了鉴权，还要带上 `Authorization: Bearer <your-litellm-key>`。这是你的 LiteLLM 密钥，不是 StreamLake API 密钥。

LiteLLM 还能通过转换层为对话模型接收 [Anthropic Messages](/docs/anthropic_unified) 和 [Responses API](/docs/response_api) 请求。这些请求走的是 StreamLake 的对话补全端点，而不是 StreamLake 原生的 Messages 或 Responses 端点。
