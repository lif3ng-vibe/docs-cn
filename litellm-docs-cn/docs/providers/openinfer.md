---
title: "通过 LiteLLM 使用 OpenInfer API：Python SDK 与网关"
sidebar_label: "OpenInfer"
description: "调用 OpenInfer Cloud 的 GLM-5.3-Flash、Qwen3.5 27B 等模型，支持流式、原生 Responses 与 Anthropic Messages 端点以及花费追踪。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# OpenInfer

<SinceVersion v="1.107.0" />

## 概览

| 属性 | 详情 |
|-------|-------|
| 说明 | OpenInfer Cloud 是一个托管式、OpenAI 兼容的推理 API。 |
| LiteLLM 上的提供商路由 | `openinfer/` |
| 提供商文档 | [OpenInfer ↗](https://openinfer.ai/) |
| Base URL | `https://api.openinfer.ai/v1` |
| 支持的操作 | [`/chat/completions`](#用法---litellm-python-sdk)、[`/responses`](#responses-api)、[`/messages`](#anthropic-messages-api) |

<br />
<br />

https://openinfer.ai/

**我们支持全部 OpenInfer 对话模型，发送补全请求时只需加上 `openinfer/` 前缀**

OpenInfer 对话模型 ID 带 `@oi/` 前缀。LiteLLM 目录键为 `openinfer/@oi/...`，因此 `@oi/` 前缀会原样发给 API。

## 可用模型

| 模型 | 上下文窗口 |
|-------|----------------|
| `openinfer/@oi/GLM-5.3-Flash` | 393,216 |
| `openinfer/@oi/Qwen3.5-27B` | 32,768 |
| `openinfer/@oi/Qwen3.5-9B` | 100,000 |

这些是 OpenInfer 公布了价格的模型，因此 LiteLLM 会追踪它们的花费。OpenInfer 只用上下文窗口约束请求，提示词与输出 token 之和必须装进窗口。

其他任何 OpenInfer 对话模型也都能用 `openinfer/` 前缀调用，但在价格录入之前，LiteLLM 会把其花费记为 $0。LiteLLM 会向所有 OpenInfer 模型发送工具调用；对官方提供但不支持工具的模型（例如 `@oi/Gemma-4-31B-It`），OpenInfer 会返回 400。

## 必需变量

```python showLineNumbers title="环境变量"
os.environ["OPENINFER_API_KEY"] = ""  # your OpenInfer API key
```

API 密钥请从 [OpenInfer 控制台](https://console.openinfer.ai/register)获取。

可以用以下方式覆盖 base URL：

```
os.environ["OPENINFER_API_BASE"] = "https://api.openinfer.ai/v1"
```

## 用法 - LiteLLM Python SDK

### 非流式

```python showLineNumbers title="OpenInfer 非流式补全"
import os
import litellm
from litellm import completion

os.environ["OPENINFER_API_KEY"] = ""  # your OpenInfer API key

messages = [{"content": "Hello, how are you?", "role": "user"}]

# OpenInfer call
response = completion(
    model="openinfer/@oi/Qwen3.5-27B",
    messages=messages
)

print(response)
```

### 流式

```python showLineNumbers title="OpenInfer 流式补全"
import os
import litellm
from litellm import completion

os.environ["OPENINFER_API_KEY"] = ""  # your OpenInfer API key

messages = [{"content": "Hello, how are you?", "role": "user"}]

# OpenInfer call with streaming
response = completion(
    model="openinfer/@oi/Qwen3.5-27B",
    messages=messages,
    stream=True
)

for chunk in response:
    print(chunk)
```

### Responses API

LiteLLM 会把 `/responses` 调用发到 OpenInfer 自己的 `/v1/responses` 端点。

```python showLineNumbers title="OpenInfer Responses API"
import os
import litellm

os.environ["OPENINFER_API_KEY"] = ""  # your OpenInfer API key

response = litellm.responses(
    model="openinfer/@oi/Qwen3.5-27B",
    input="Name three primary colors"
)

print(response.output[0].content[0].text)
```

### Anthropic Messages API

LiteLLM 会把 `/messages` 调用发到 OpenInfer 自己的 `/v1/messages` 端点。

```python showLineNumbers title="OpenInfer Messages API"
import asyncio
import os
import litellm

os.environ["OPENINFER_API_KEY"] = ""  # your OpenInfer API key

async def main():
    response = await litellm.anthropic.messages.acreate(
        model="openinfer/@oi/Qwen3.5-27B",
        messages=[{"role": "user", "content": "Name three primary colors"}],
        max_tokens=200
    )
    print(response["content"])

asyncio.run(main())
```

## 用法 - LiteLLM 代理

把下面内容加入你的 LiteLLM 代理配置文件：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: oi-qwen
    litellm_params:
      model: openinfer/@oi/Qwen3.5-27B
      api_key: os.environ/OPENINFER_API_KEY

  - model_name: oi-glm
    litellm_params:
      model: openinfer/@oi/GLM-5.3-Flash
      api_key: os.environ/OPENINFER_API_KEY
      api_base: os.environ/OPENINFER_API_BASE  # optional
```

启动 LiteLLM 代理服务器：

```bash showLineNumbers title="启动 LiteLLM 代理"
export LITELLM_MASTER_KEY="sk-$(openssl rand -hex 32)"
printf 'Local proxy key: %s\n' "$LITELLM_MASTER_KEY"
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

另开一个终端，把 `LITELLM_API_KEY` 设为上面打印出的密钥，然后调用代理：

<Tabs>
<TabItem value="openai-sdk" label="OpenAI SDK">

```python showLineNumbers title="经代理调用 OpenInfer - 非流式"
import os
from openai import OpenAI

# Initialize client with your proxy URL
client = OpenAI(
    base_url="http://localhost:4000",       # Your proxy URL
    api_key=os.environ["LITELLM_API_KEY"]   # The proxy key printed at startup
)

# Non-streaming response
response = client.chat.completions.create(
    model="oi-qwen",
    messages=[{"role": "user", "content": "hello from litellm"}]
)

print(response.choices[0].message.content)
```

```python showLineNumbers title="经代理调用 OpenInfer - 流式"
import os
from openai import OpenAI

# Initialize client with your proxy URL
client = OpenAI(
    base_url="http://localhost:4000",       # Your proxy URL
    api_key=os.environ["LITELLM_API_KEY"]   # The proxy key printed at startup
)

# Streaming response
response = client.chat.completions.create(
    model="oi-glm",
    messages=[{"role": "user", "content": "hello from litellm"}],
    stream=True
)

for chunk in response:
    if chunk.choices[0].delta.content is not None:
        print(chunk.choices[0].delta.content, end="")
```

</TabItem>
<TabItem value="litellm-sdk" label="LiteLLM SDK">

```python showLineNumbers title="经代理调用 OpenInfer - LiteLLM SDK"
import os
import litellm

# Configure LiteLLM to use your proxy
response = litellm.completion(
    model="litellm_proxy/oi-qwen",
    messages=[{"role": "user", "content": "hello from litellm"}],
    api_base="http://localhost:4000",
    api_key=os.environ["LITELLM_API_KEY"]
)

print(response.choices[0].message.content)
```

```python showLineNumbers title="经代理调用 OpenInfer - LiteLLM SDK 流式"
import os
import litellm

# Configure LiteLLM to use your proxy with streaming
response = litellm.completion(
    model="litellm_proxy/oi-glm",
    messages=[{"role": "user", "content": "hello from litellm"}],
    api_base="http://localhost:4000",
    api_key=os.environ["LITELLM_API_KEY"],
    stream=True
)

for chunk in response:
    if hasattr(chunk.choices[0], 'delta') and chunk.choices[0].delta.content is not None:
        print(chunk.choices[0].delta.content, end="")
```

</TabItem>
<TabItem value="curl" label="cURL">

```bash showLineNumbers title="经代理调用 OpenInfer - cURL"
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "oi-qwen",
    "messages": [{"role": "user", "content": "hello from litellm"}]
  }'
```

```bash showLineNumbers title="经代理调用 OpenInfer - cURL 流式"
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "oi-glm",
    "messages": [{"role": "user", "content": "hello from litellm"}],
    "stream": true
  }'
```

```bash showLineNumbers title="经代理调用 OpenInfer - cURL Responses API"
curl http://localhost:4000/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "oi-qwen",
    "input": "hello from litellm"
  }'
```

```bash showLineNumbers title="经代理调用 OpenInfer - cURL Messages API"
curl http://localhost:4000/v1/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "oi-qwen",
    "max_tokens": 200,
    "messages": [{"role": "user", "content": "hello from litellm"}]
  }'
```

</TabItem>
</Tabs>

关于 LiteLLM 代理的更多用法细节，见 [LiteLLM 代理文档](../providers/litellm_proxy)。
