---
title: "ZeroGPU API 搭配 LiteLLM：Python SDK 与网关"
sidebar_label: "ZeroGPU"
description: "运行 gpt-oss-120b、GLM-5.3 Flash、Llama 3.1 等 ZeroGPU 模型，支持流式输出、工具调用、推理力度、Messages 兼容与成本追踪。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# ZeroGPU

<SinceVersion v="1.109.0" />

## 概览

| 属性 | 说明 |
|-------|-------|
| 简介 | ZeroGPU 是面向 AI 推理的算力效率层。它通过一个 OpenAI 兼容 API，在一套由边缘算力驱动的网络上，用专用的小型和 nano 语言模型运行文本生成、分类、信息抽取、内容审核、嵌入、语音等大批量任务 |
| LiteLLM 上的提供商路由 | `zerogpu/` |
| 提供商文档链接 | [ZeroGPU 文档](https://docs.zerogpu.ai) |
| 默认基地址 | `https://api.zerogpu.ai/v1` |
| 支持的操作 | `/chat/completions` 和 `/responses`，另外 `/messages` 走 LiteLLM 的适配器 |

LiteLLM 的 `zerogpu/` 路由覆盖下表所列的 ZeroGPU 文本生成模型。ZeroGPU 在 LiteLLM 上是独立的提供商，而不是通用的 OpenAI 兼容路由，因此其花费按 `zerogpu/` 成本表条目计价，并归入提供商 `zerogpu` 上报。

## API 密钥

```python showLineNumbers title="环境变量"
import os

os.environ["ZEROGPU_API_KEY"] = "your-api-key"
os.environ["ZEROGPU_API_BASE"] = "https://api.zerogpu.ai/v1"  # optional override
```

## 模型

| 模型 | 上下文窗口 | 输入 / 每百万 token | 输出 / 每百万 token | 缓存读取 / 每百万 token |
|-------|----------------|-------------------|--------------------|------------------------|
| `zerogpu/deepseek-v4.1-flash` | 1,048,576 | $0.30 | $1.20 | $0.003 |
| `zerogpu/glm-5.3-flash` | 1,048,576 | $0.10 | $0.35 | $0.015 |
| `zerogpu/gpt-4.1-mini` | 1,047,576 | $0.40 | $1.60 | $0.10 |
| `zerogpu/gpt-5.4-nano` | 272,000 | $0.20 | $1.25 | $0.02 |
| `zerogpu/gpt-5.6-luna` | 272,000 | $0.20 | $1.20 | $0.20 |
| `zerogpu/gpt-6-luna` | 272,000 | $0.10 | $0.50 | $0.01 |
| `zerogpu/gpt-oss-120b` | 128,000 | $0.15 | $0.60 | $0.03 |
| `zerogpu/LFM2.5-1.2B-Instruct` | 32,768 | $0.02 | $0.05 | n/a |
| `zerogpu/LFM2.5-1.2B-Thinking` | 32,768 | $0.02 | $0.05 | n/a |
| `zerogpu/llama-3.1-8b-instruct-fast` | 131,072 | $0.15 | $0.28 | $0.025 |
| `zerogpu/llama-3.2-3b-instruct-fast` | 131,072 | $0.05 | $0.30 | $0.025 |
| `zerogpu/qwen3-30b-a3b-fp8` | 32,768 | $0.10 | $0.45 | $0.05 |
| `zerogpu/qwen3.6-35b-a3b` | 262,144 | $0.20 | $1.50 | $0.20 |

定价与 [ZeroGPU 模型目录](https://docs.zerogpu.ai/docs/model-catalog)一致。`deepseek-v4.1-flash`、`glm-5.3-flash`、`gpt-4.1-mini`、`gpt-5.4-nano`、`gpt-5.6-luna`、`gpt-6-luna`、`gpt-oss-120b`、`llama-3.1-8b-instruct-fast`、`qwen3-30b-a3b-fp8` 和 `qwen3.6-35b-a3b` 支持 `tools`、`tool_choice` 以及 `json_schema` 形式的 `response_format`。推理模型是 `deepseek-v4.1-flash`、`glm-5.3-flash`、`gpt-5.4-nano`、`gpt-5.6-luna`、`gpt-6-luna`、`gpt-oss-120b`、`qwen3-30b-a3b-fp8` 和 `qwen3.6-35b-a3b`。

## 用法 - LiteLLM Python SDK

### Chat Completions

```python showLineNumbers title="ZeroGPU 对话补全"
import os
from litellm import completion

os.environ["ZEROGPU_API_KEY"] = "your-api-key"

response = completion(
    model="zerogpu/gpt-oss-120b",
    messages=[{"role": "user", "content": "Write a python function that reverses a string"}],
)

print(response.choices[0].message.content)
```

### 流式

```python showLineNumbers title="ZeroGPU 流式对话补全"
import os
from litellm import completion

os.environ["ZEROGPU_API_KEY"] = "your-api-key"

response = completion(
    model="zerogpu/gpt-oss-120b",
    messages=[{"role": "user", "content": "Explain a binary search in two sentences"}],
    stream=True,
)

for chunk in response:
    print(chunk)
```

### 工具调用

```python showLineNumbers title="ZeroGPU 工具调用"
import os
from litellm import completion

os.environ["ZEROGPU_API_KEY"] = "your-api-key"

tools = [
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "Get the current weather for a city",
            "parameters": {
                "type": "object",
                "properties": {"city": {"type": "string", "description": "City name"}},
                "required": ["city"],
            },
        },
    }
]

response = completion(
    model="zerogpu/gpt-oss-120b",
    messages=[{"role": "user", "content": "What is the weather in Paris?"}],
    tools=tools,
    tool_choice="auto",
)

print(response.choices[0].message.tool_calls)
```

### 推理力度

LiteLLM 只会把 `reasoning_effort` 转发给成本表中标记了 `supports_reasoning` 的 ZeroGPU 模型，也就是上文列出的推理模型。其余模型——`gpt-4.1-mini`、`llama-3.1-8b-instruct-fast`、`llama-3.2-3b-instruct-fast`、`LFM2.5-1.2B-Instruct` 和 `LFM2.5-1.2B-Thinking`——会拒绝该参数，所以当同一次调用可能落到这些模型上时，请传 `drop_params=True`，LiteLLM 会替它们丢掉该参数而不是拒绝整个请求。

```python showLineNumbers title="ZeroGPU 推理力度" keep-model-ids
import os
from litellm import completion

os.environ["ZEROGPU_API_KEY"] = "your-api-key"

response = completion(
    model="zerogpu/gpt-5.6-luna",
    messages=[{"role": "user", "content": "How many prime numbers are there below 100?"}],
    reasoning_effort="high",
    drop_params=True,
)

print(response.choices[0].message.content)
```

## 用法 - LiteLLM 代理

把 ZeroGPU 加进你的 LiteLLM 代理配置：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: gpt-oss-120b
    litellm_params:
      model: zerogpu/gpt-oss-120b
      api_key: os.environ/ZEROGPU_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

启动代理：

```bash showLineNumbers title="启动 LiteLLM 代理"
export ZEROGPU_API_KEY="your-api-key"
export LITELLM_MASTER_KEY="sk-local-zerogpu"
litellm --config config.yaml --port 4000

# RUNNING on http://0.0.0.0:4000
```

<Tabs>
<TabItem value="openai-sdk" label="OpenAI SDK">

```python showLineNumbers title="通过代理调用 ZeroGPU - OpenAI SDK"
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:4000",
    api_key="sk-local-zerogpu",
)

response = client.chat.completions.create(
    model="gpt-oss-120b",
    messages=[{"role": "user", "content": "hello from litellm"}],
)

print(response.choices[0].message.content)
```

</TabItem>

<TabItem value="curl" label="cURL">

```bash showLineNumbers title="通过代理调用 ZeroGPU - cURL"
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -d '{
    "model": "gpt-oss-120b",
    "messages": [{"role": "user", "content": "hello from litellm"}]
  }'
```

</TabItem>
</Tabs>

也可以在管理界面里添加 ZeroGPU：进入 Models，点 Add Model，提供商选 ZeroGPU，选一个 `zerogpu/` 模型，再粘贴你的密钥。API Base 字段可留空，默认为 `https://api.zerogpu.ai/v1`。

## Anthropic Messages 与 Responses 兼容性

LiteLLM 会把 Anthropic Messages 形态的请求转换成 ZeroGPU 对话补全，SDK 门面和代理的 `/v1/messages` 端点都支持：

```bash showLineNumbers title="经 LiteLLM 代理发送 Anthropic Messages"
curl http://localhost:4000/v1/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "gpt-oss-120b",
    "max_tokens": 128,
    "messages": [{"role": "user", "content": "hello from litellm"}]
  }'
```

`litellm.responses()` 和代理的 `/v1/responses` 端点会原生调用 ZeroGPU 自己的 `/responses` 端点，而不是绕道对话补全桥接，因此无需额外配置。

## 成本追踪

`zerogpu/` 模型已登记在 LiteLLM 的模型成本表中，因此每次请求的花费会自动计算，通过 `x-litellm-response-cost` 响应头返回，并按提供商 `zerogpu` 记入花费日志。当 ZeroGPU 在 `prompt_tokens_details.cached_tokens` 里上报缓存的提示词 token 时，LiteLLM 会按上表的缓存读取费率对这部分计费，提示词其余部分按输入费率计费。

```python showLineNumbers title="读取响应成本"
print(f"Request cost: ${response._hidden_params['response_cost']}")
```

## 自定义端点

设置 `ZEROGPU_API_BASE` 或传入 `api_base`，即可让 `zerogpu/` 路由指向另一个 ZeroGPU 端点。无论哪种方式，路由都会保留提供商身份和定价。

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: gpt-oss-120b
    litellm_params:
      model: zerogpu/gpt-oss-120b
      api_base: https://your-zerogpu-endpoint/v1
      api_key: os.environ/ZEROGPU_API_KEY
```
