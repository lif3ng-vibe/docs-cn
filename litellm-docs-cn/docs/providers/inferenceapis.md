---
title: "Inference APIs 搭配 LiteLLM AI 网关"
sidebar_label: "Inference APIs"
description: "通过 Python SDK 或 AI 网关调用 Inference APIs 上的 DeepSeek V4、GLM-5.3、Qwen3.8 与 gpt-oss，覆盖对话补全、Responses 与 Messages API，并支持成本追踪。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Inference APIs

<SinceVersion v="1.107.0" />

## 概览

| 属性 | 详情 |
|-------|-------|
| 描述 | Inference APIs 通过一个 OpenAI 兼容 API 提供开源权重模型（DeepSeek、Qwen、GLM、Llama、gpt-oss、MiniMax、Kimi）。 |
| LiteLLM 上的提供商路由 | `inferenceapis/` |
| 提供商文档 | [Inference APIs 文档 ↗](https://inferenceapis.com/docs) |
| Base URL | `https://api.inferenceapis.com/v1` |
| 支持的操作 | [`/chat/completions`](#用法---litellm-python-sdk)、[`/responses`](#responses-api)、[`/messages`](#用法---litellm-代理服务器) |

<br />
<br />

**我们支持全部 Inference APIs 对话模型：发送请求时加上 `inferenceapis/` 前缀即可**。

## 可用模型

模型 id 保留其组织前缀，因此完整的 LiteLLM 模型名含有两道斜杠，例如 `inferenceapis/openai/gpt-oss-120b`。

| 模型 | 上下文 | 输入 $/1M | 输出 $/1M |
|-------|---------|------------|-------------|
| `inferenceapis/deepseek-ai/DeepSeek-V4-Flash` | 1M | 0.19 | 0.38 |
| `inferenceapis/deepseek-ai/DeepSeek-V4.1-Flash` | 1M | 0.40 | 1.60 |
| `inferenceapis/deepseek-ai/DeepSeek-V4-Pro` | 1M | 1.72 | 5.15 |
| `inferenceapis/zai-org/GLM-5.3` | 1M | 1.82 | 5.72 |
| `inferenceapis/zai-org/GLM-5.3-Flash` | 1M | 0.20 | 0.66 |
| `inferenceapis/Qwen/Qwen3.8-Flash` | 1M | 0.15 | 0.50 |
| `inferenceapis/Qwen/Qwen3-VL-235B-A22B-Instruct` | 262k | 0.26 | 1.15 |
| `inferenceapis/MiniMaxAI/MiniMax-M3` | 524k | 0.39 | 1.56 |
| `inferenceapis/moonshotai/Kimi-K2.7-Code` | 262k | 0.89 | 4.42 |
| `inferenceapis/meta-llama/Llama-3.3-70B-Instruct-Turbo` | 131k | 0.20 | 0.50 |
| `inferenceapis/openai/gpt-oss-120b` | 131k | 0.20 | 0.80 |
| `inferenceapis/openai/gpt-oss-20b` | 131k | 0.04 | 0.19 |

Inference APIs 也接受这些模型的短别名，例如 `inferenceapis/deepseek-chat` 或 `inferenceapis/glm-5.3`，LiteLLM 会按别名对应的规范模型定价。`GET https://api.inferenceapis.com/v1/models` 会列出每个别名及其规范 id。

## 必需变量

```python showLineNumbers title="环境变量"
os.environ["INFERENCEAPIS_API_KEY"] = ""  # your Inference APIs key
os.environ["INFERENCEAPIS_API_BASE"] = ""  # optional, defaults to https://api.inferenceapis.com/v1
```

## 用法 - LiteLLM Python SDK

### 非流式

```python showLineNumbers title="Inference APIs 非流式补全"
import os
from litellm import completion

os.environ["INFERENCEAPIS_API_KEY"] = ""  # your Inference APIs key

response = completion(
    model="inferenceapis/deepseek-ai/DeepSeek-V4-Flash",
    messages=[{"role": "user", "content": "Hello, how are you?"}],
)

print(response.choices[0].message.content)
```

### 流式

```python showLineNumbers title="Inference APIs 流式补全"
import os
from litellm import completion

os.environ["INFERENCEAPIS_API_KEY"] = ""  # your Inference APIs key

response = completion(
    model="inferenceapis/deepseek-ai/DeepSeek-V4-Flash",
    messages=[{"role": "user", "content": "Write a short story about AI"}],
    stream=True,
)

for chunk in response:
    print(chunk)
```

### Responses API

Inference APIs 原生提供 `/v1/responses`，因此 LiteLLM 会把 `litellm.responses` 调用直接发送过去。

```python showLineNumbers title="Inference APIs Responses API"
import os
import litellm

os.environ["INFERENCEAPIS_API_KEY"] = ""  # your Inference APIs key

response = litellm.responses(
    model="inferenceapis/deepseek-ai/DeepSeek-V4-Flash",
    input="Say hello",
)

print(response.output_text)
```

Inference APIs 不存储响应，因此带 `previous_response_id` 的调用会返回 400；请改为把此前的对话轮次放进 `input`。

## 用法 - LiteLLM 代理服务器

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: deepseek-v4-flash
    litellm_params:
      model: inferenceapis/deepseek-ai/DeepSeek-V4-Flash
      api_key: os.environ/INFERENCEAPIS_API_KEY
  - model_name: gpt-oss-120b
    litellm_params:
      model: inferenceapis/openai/gpt-oss-120b
      api_key: os.environ/INFERENCEAPIS_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

启动代理：

```bash showLineNumbers title="启动 LiteLLM 代理"
export INFERENCEAPIS_API_KEY="your-api-key"
export LITELLM_MASTER_KEY="sk-local-inferenceapis"
litellm --config config.yaml --port 4000

# RUNNING on http://0.0.0.0:4000
```

按上述方式配置的部署会在代理上提供 `/v1/chat/completions`、`/v1/responses` 和 `/v1/messages`。每个请求都按原样发往对应的 Inference APIs 端点，不同 API 形态之间不做转换。

<Tabs>
<TabItem value="chat" label="对话补全">

```bash showLineNumbers title="curl"
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "deepseek-v4-flash",
    "messages": [{"role": "user", "content": "Hello, how are you?"}]
  }'
```

</TabItem>
<TabItem value="openai-sdk" label="OpenAI SDK">

```python showLineNumbers title="经代理调用 Inference APIs - OpenAI SDK"
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:4000",
    api_key="sk-local-inferenceapis",
)

response = client.chat.completions.create(
    model="deepseek-v4-flash",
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
    "model": "deepseek-v4-flash",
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
    "model": "deepseek-v4-flash",
    "max_tokens": 256,
    "messages": [{"role": "user", "content": "Hello, how are you?"}]
  }'
```

</TabItem>
</Tabs>

也可以在管理界面（Admin UI）中添加 Inference APIs：进入 Models 页面，点击 Add Model，提供商选择 Inference APIs，填入一个 `inferenceapis/` 模型 id，然后粘贴你的密钥。

## 成本追踪

LiteLLM 的模型成本映射已包含上述 12 个对话模型及其别名的价格，因此无需额外配置即可追踪花费。模型若有缓存输入价格，缓存提示词 token 会按该模型的缓存输入费率计费。成本会通过 `x-litellm-response-cost` 响应头返回，并记入花费日志。

## 自定义 API Base

**方式 1：环境变量**

```python showLineNumbers title="通过环境变量设置自定义 API Base"
import os
from litellm import completion

os.environ["INFERENCEAPIS_API_BASE"] = "https://custom.inferenceapis.example/v1"
os.environ["INFERENCEAPIS_API_KEY"] = ""  # your API key

response = completion(
    model="inferenceapis/deepseek-ai/DeepSeek-V4-Flash",
    messages=[{"role": "user", "content": "Hello!"}],
)
```

**方式 2：直接传参**

```python showLineNumbers title="通过参数设置自定义 API Base"
from litellm import completion

response = completion(
    model="inferenceapis/deepseek-ai/DeepSeek-V4-Flash",
    messages=[{"role": "user", "content": "Hello!"}],
    api_base="https://custom.inferenceapis.example/v1",
    api_key="your-api-key",
)
```
