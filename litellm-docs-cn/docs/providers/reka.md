---
title: "Reka API 搭配 LiteLLM：Python SDK 与网关"
sidebar_label: "Reka"
description: "通过 LiteLLM 调用 Reka Flash 3、Reka Edge 以及托管的 GLM、DeepSeek、Qwen 模型，支持流式输出、图像与视频输入，以及 Responses 或 Messages API 调用。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Reka

## 概览

| 属性 | 说明 |
|-------|-------|
| 简介 | Reka 通过同一个 OpenAI 兼容 API 提供自家模型和精选的开源模型，自动启用提示词缓存，且不收平台费或加价。 |
| LiteLLM 上的提供商路由 | `reka/` |
| 提供商文档链接 | [Reka 开发者参考 ↗](https://developer.reka.ai/reference) |
| 基地址 | `https://api.reka.ai/v1` |
| 支持的操作 | [`/chat/completions`](#用法---litellm-python-sdk)、[`/responses`](#responses-api)、[`/messages`](#用法---litellm-代理服务器) |

<br />
<br />

**我们支持全部 Reka 模型，发送请求时只要加上 `reka/` 前缀即可**

## 可用模型

| 模型 | 上下文 | 最大输出 |
|-------|---------|------------|
| `reka/reka-flash-3` | 64k | 58,982 |
| `reka/reka-edge-2603` | 16k | 14,745 |
| `reka/deepseek4-flash` | 1M | 384,000 |
| `reka/deepseek-v4-pro` | 1M | 393,216 |
| `reka/glm5.3` | 262k | 131,072 |
| `reka/glm5.3-flash` | 262k | 131,072 |
| `reka/qwen3.8-27b` | 262k | 131,072 |

## 必需变量

```python showLineNumbers title="环境变量"
os.environ["REKA_API_KEY"] = ""  # your Reka API key
os.environ["REKA_API_BASE"] = ""  # optional, defaults to https://api.reka.ai/v1
```

## 用法 - LiteLLM Python SDK

### 非流式

```python showLineNumbers title="Reka 非流式补全"
import os
from litellm import completion

os.environ["REKA_API_KEY"] = ""  # your Reka API key

response = completion(
    model="reka/reka-flash-3",
    messages=[{"role": "user", "content": "Hello, how are you?"}],
)

print(response.choices[0].message.content)
```

### 流式

```python showLineNumbers title="Reka 流式补全"
import os
from litellm import completion

os.environ["REKA_API_KEY"] = ""  # your Reka API key

response = completion(
    model="reka/reka-flash-3",
    messages=[{"role": "user", "content": "Write a short story about AI"}],
    stream=True,
)

for chunk in response:
    print(chunk)
```

### 视觉

`reka-edge-2603` 接受图像和视频。图像输入使用 OpenAI 的 content-part 结构，视频以同样的方式使用 `video_url` part。给其他模型发送媒体之前，请先查看 `GET /v1/models` 返回的 `input_modalities`。

```python showLineNumbers title="Reka 图像输入"
import os
from litellm import completion

os.environ["REKA_API_KEY"] = ""  # your Reka API key

response = completion(
    model="reka/reka-edge-2603",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "What animal is this? Answer briefly."},
            {"type": "image_url", "image_url": {"url": "https://v0.docs.reka.ai/_images/000000245576.jpg"}},
        ],
    }],
)

print(response.choices[0].message.content)
```

### Responses API

Reka 没有原生提供 `/v1/responses`，所以 LiteLLM 会把 `litellm.responses` 调用转换成 Reka 的对话补全，再把结果转回 Responses API 对象。

```python showLineNumbers title="Reka Responses API"
import os
import litellm

os.environ["REKA_API_KEY"] = ""  # your Reka API key

response = litellm.responses(
    model="reka/reka-flash-3",
    input="Say hello",
)

print(response.output_text)
```

## 用法 - LiteLLM 代理服务器

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: reka-flash-3
    litellm_params:
      model: reka/reka-flash-3
      api_key: os.environ/REKA_API_KEY
  - model_name: reka-edge
    litellm_params:
      model: reka/reka-edge-2603
      api_key: os.environ/REKA_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

启动代理：

```bash showLineNumbers title="启动 LiteLLM 代理"
export REKA_API_KEY="your-api-key"
export LITELLM_MASTER_KEY="sk-local-reka"
litellm --config config.yaml --port 4000

# RUNNING on http://0.0.0.0:4000
```

按上述方式配置的部署会在代理上提供 `/v1/chat/completions`、`/v1/responses` 和 `/v1/messages`。

<Tabs>
<TabItem value="chat" label="Chat Completions">

```bash showLineNumbers title="curl"
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "reka-flash-3",
    "messages": [{"role": "user", "content": "Hello, how are you?"}]
  }'
```

</TabItem>
<TabItem value="openai-sdk" label="OpenAI SDK">

```python showLineNumbers title="通过代理调用 Reka - OpenAI SDK"
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:4000",
    api_key="sk-local-reka",
)

response = client.chat.completions.create(
    model="reka-flash-3",
    messages=[{"role": "user", "content": "hello from litellm"}],
)

print(response.choices[0].message.content)
```

</TabItem>
<TabItem value="responses" label="Responses">

```bash showLineNumbers title="curl"
curl http://localhost:4000/v1/responses \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "reka-flash-3",
    "input": "Hello, how are you?"
  }'
```

</TabItem>
<TabItem value="messages" label="Messages">

```bash showLineNumbers title="curl"
curl http://localhost:4000/v1/messages \
  -H "x-api-key: $LITELLM_MASTER_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "reka-edge",
    "max_tokens": 64,
    "messages": [{"role": "user", "content": "Hello, how are you?"}]
  }'
```

</TabItem>
</Tabs>

也可以在管理界面里添加 Reka：进入 Models，点 Add Model，提供商选 Reka，填入一个 `reka/` 模型 ID，再粘贴你的密钥。

## 成本追踪

Reka 模型尚未收录进 LiteLLM 的模型成本表，因此不会自动计算花费。Reka 按各模型的费率逐 token 计费，不收平台费，并在 [developer.reka.ai/models](https://developer.reka.ai/models) 和 `GET /v1/models` 返回的 `pricing` 对象里公布费率（每 token 美元价，字符串形式：`prompt`、`completion` 和 `input_cache_read`）。把这些值作为 `input_cost_per_token` 和 `output_cost_per_token` 配到部署上，LiteLLM 就会为它追踪花费：在 `x-litellm-response-cost` 响应头里返回金额，并记入花费日志。Reka 公布的是每百万 token 的费率，除以 1,000,000 就是每 token 的值。

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: reka-edge
    litellm_params:
      model: reka/reka-edge-2603
      api_key: os.environ/REKA_API_KEY
      input_cost_per_token: 0.0000001   # $0.10 / 1M
      output_cost_per_token: 0.0000001  # $0.10 / 1M
  - model_name: glm5.3-flash
    litellm_params:
      model: reka/glm5.3-flash
      api_key: os.environ/REKA_API_KEY
      input_cost_per_token: 0.00000015  # $0.15 / 1M
      output_cost_per_token: 0.0000005  # $0.50 / 1M
```

模型支持提示词缓存时，Reka 会自动缓存重复的提示词前缀，并按缓存输入费率对这些 token 计费；`usage.reasoning_tokens` 已包含在 `completion_tokens` 内，不会重复计费。

## 自定义 API 基地址

**方式 1：环境变量**

```python showLineNumbers title="通过环境变量自定义 API 基地址"
import os
from litellm import completion

os.environ["REKA_API_BASE"] = "https://custom.reka.example/v1"
os.environ["REKA_API_KEY"] = ""  # your API key

response = completion(
    model="reka/reka-flash-3",
    messages=[{"role": "user", "content": "Hello!"}],
)
```

**方式 2：直接传入**

```python showLineNumbers title="通过参数自定义 API 基地址"
from litellm import completion

response = completion(
    model="reka/reka-flash-3",
    messages=[{"role": "user", "content": "Hello!"}],
    api_base="https://custom.reka.example/v1",
    api_key="your-api-key",
)
```

传入 `api_base="https://api.reka.ai/v1"` 而不带 `reka/` 前缀也能解析到 Reka 提供商，也就是说 `model="reka-flash-3"` 配上这个基地址会被路由为 `reka`，并读取 `REKA_API_KEY`。
