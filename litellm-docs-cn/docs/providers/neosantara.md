---
title: "LiteLLM AI 网关上的 Neosantara API"
sidebar_label: "Neosantara"
description: "在 Neosantara 上调用 Gemini 3.1 Flash Lite 与 GLM-4.7 Flash，通过 completion() 或 responses() 进行工具调用，支持推理力度与自定义 token 价格。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Neosantara

## 概览

| 属性 | 说明 |
|-------|-------|
| 简介 | Neosantara 提供 OpenAI 兼容的对话补全 API 和 Responses API。 |
| LiteLLM 上的提供商路由 | `neosantara/` |
| 提供商文档链接 | [Neosantara ↗](https://docs.neosantara.xyz) |
| 基地址 | `https://api.neosantara.xyz/v1` |
| 支持的操作 | [`/chat/completions`](#用法---litellm-python-sdk)、[`/responses`](#responses-api)、[函数调用](#函数调用) |

<br />
<br />

**在 LiteLLM 中通过 `neosantara/` 前缀即可使用 Neosantara 模型**。

## 必需变量

```python showLineNumbers title="环境变量"
os.environ["NEOSANTARA_API_KEY"] = ""  # your Neosantara API key
```

免费额度的 Neosantara 账户就能调用 `gemini-3.1-flash-lite`，本页示例用的正是它。部分模型——例如 `gemini-3.5-flash`——在账户充值之前会返回 403 `insufficient_tier`。

可以用下面这行覆盖默认基地址：

```python showLineNumbers title="可选的基地址覆盖"
os.environ["NEOSANTARA_API_BASE"] = "https://api.neosantara.xyz/v1"
```

## 用法 - LiteLLM Python SDK

### 非流式

```python showLineNumbers title="Neosantara 非流式补全"
import os
from litellm import completion

os.environ["NEOSANTARA_API_KEY"] = ""

response = completion(
    model="neosantara/gemini-3.1-flash-lite",
    messages=[{"role": "user", "content": "Hello from LiteLLM"}],
    max_tokens=64,
)

print(response.choices[0].message.content)
```

### 流式

```python showLineNumbers title="Neosantara 流式补全"
import os
from litellm import completion

os.environ["NEOSANTARA_API_KEY"] = ""

response = completion(
    model="neosantara/gemini-3.1-flash-lite",
    messages=[{"role": "user", "content": "Write a one-line poem about Jakarta"}],
    max_tokens=64,
    stream=True,
)

for chunk in response:
    if chunk.choices[0].delta.content is not None:
        print(chunk.choices[0].delta.content, end="")
```

## 函数调用

### Chat Completions

在 Neosantara 上，函数调用通过 `completion()` 完成。视模型而定，LiteLLM 可能要求你在这个提供商路由上显式放开相关的 OpenAI 参数。

```python showLineNumbers title="通过 completion() 调用 Neosantara 函数"
import os
from litellm import completion

os.environ["NEOSANTARA_API_KEY"] = ""

response = completion(
    model="neosantara/gemini-3.1-flash-lite",
    messages=[{"role": "user", "content": "What is the weather in Jakarta? Use the tool."}],
    tools=[
        {
            "type": "function",
            "function": {
                "name": "get_weather",
                "description": "Get weather by city name",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "city": {"type": "string"}
                    },
                    "required": ["city"]
                }
            }
        }
    ],
    tool_choice="auto",
    allowed_openai_params=["tools", "tool_choice"],
    max_tokens=128,
)

print(response.choices[0].message.tool_calls)
```

## Responses API

Neosantara 同样支持 LiteLLM 的 `responses()` 接口。

```python showLineNumbers title="Neosantara Responses API"
import os
from litellm import responses

os.environ["NEOSANTARA_API_KEY"] = ""

response = responses(
    model="neosantara/gemini-3.1-flash-lite",
    input="Reply with exactly: pong",
    max_output_tokens=8,
)

print(response.output_text)
```

### Responses API 工具调用

函数调用也能通过 `responses()` 使用：

```python showLineNumbers title="通过 responses() 调用 Neosantara 函数"
import os
from litellm import responses

os.environ["NEOSANTARA_API_KEY"] = ""

response = responses(
    model="neosantara/gemini-3.1-flash-lite",
    input="What is the weather in Jakarta? Use the tool.",
    tools=[
        {
            "type": "function",
            "name": "get_weather",
            "description": "Get weather by city name",
            "parameters": {
                "type": "object",
                "properties": {
                    "city": {"type": "string"}
                },
                "required": ["city"]
            }
        }
    ],
    max_output_tokens=128,
)

print(response.output)
```

## 参数兼容性

LiteLLM 会自动把 Neosantara 的 `max_completion_tokens` 映射为 `max_tokens`。

```python showLineNumbers title="Neosantara 的 max_completion_tokens 兼容性"
import os
from litellm import completion

os.environ["NEOSANTARA_API_KEY"] = ""

response = completion(
    model="neosantara/gemini-3.1-flash-lite",
    messages=[{"role": "user", "content": "Summarize LiteLLM in one sentence"}],
    max_completion_tokens=64,
)

print(response.choices[0].message.content)
```

## 推理力度

LiteLLM 可以把 `reasoning_effort` 透传给 Neosantara，但与 `completion()` 上的工具调用一样，你需要在这个提供商路由上显式放开该参数。

```python showLineNumbers title="Neosantara 的 reasoning_effort"
import os
from litellm import completion

os.environ["NEOSANTARA_API_KEY"] = ""

response = completion(
    model="neosantara/gemini-3.1-flash-lite",
    messages=[{"role": "user", "content": "Reply with exactly: reasoned"}],
    reasoning_effort="high",
    allowed_openai_params=["reasoning_effort"],
    max_tokens=8,
)

print(response.choices[0].message.content)
```

## 用法 - LiteLLM 代理

把下面这段加进你的 LiteLLM 代理配置文件：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: neosantara-gemini-flash-lite
    litellm_params:
      model: neosantara/gemini-3.1-flash-lite
      api_key: os.environ/NEOSANTARA_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

启动你的 LiteLLM 代理服务器：

```bash showLineNumbers title="启动 LiteLLM 代理"
export NEOSANTARA_API_KEY="your-neosantara-api-key"
export LITELLM_MASTER_KEY="${LITELLM_MASTER_KEY:-sk-$(openssl rand -hex 16)}"
printf 'Local proxy key: %s\n' "$LITELLM_MASTER_KEY"
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

在另一个终端里把 `LITELLM_MASTER_KEY` 设成上面打印的密钥，然后调用代理：

<Tabs>
<TabItem value="openai-sdk" label="OpenAI SDK">

```python showLineNumbers title="通过代理调用 Neosantara - OpenAI SDK"
import os
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:4000",
    api_key=os.environ["LITELLM_MASTER_KEY"],
)

response = client.chat.completions.create(
    model="neosantara-gemini-flash-lite",
    messages=[{"role": "user", "content": "Say hello from the proxy"}],
)

print(response.choices[0].message.content)
```

</TabItem>

<TabItem value="litellm-sdk" label="LiteLLM SDK">

```python showLineNumbers title="通过代理调用 Neosantara - LiteLLM SDK"
import os
import litellm

response = litellm.completion(
    model="litellm_proxy/neosantara-gemini-flash-lite",
    messages=[{"role": "user", "content": "Say hello from the proxy"}],
    api_base="http://localhost:4000",
    api_key=os.environ["LITELLM_MASTER_KEY"],
)

print(response.choices[0].message.content)
```

</TabItem>

<TabItem value="curl" label="cURL">

```bash showLineNumbers title="通过代理调用 Neosantara - cURL"
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -d '{
    "model": "neosantara-gemini-flash-lite",
    "messages": [{"role": "user", "content": "Say hello from the proxy"}]
  }'
```

```bash showLineNumbers title="通过代理调用 Neosantara - Responses API"
curl http://localhost:4000/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -d '{
    "model": "neosantara-gemini-flash-lite",
    "input": "Reply with exactly: pong"
  }'
```

</TabItem>
</Tabs>

### 代理上的工具与 reasoning_effort

视模型而定，代理可能对 `tools`、`tool_choice`、`parallel_tool_calls` 或 `reasoning_effort` 返回 400 `UnsupportedParamsError`，`glm-4.7-flash` 就是如此。在部署上放开这些参数即可，方式与 `completion()` 上的 `allowed_openai_params` 相同：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: neosantara-glm-flash
    litellm_params:
      model: neosantara/glm-4.7-flash
      api_key: os.environ/NEOSANTARA_API_KEY
      allowed_openai_params: ["tools", "tool_choice", "parallel_tool_calls", "reasoning_effort"]
```

### 代理上的花费追踪

Neosantara 模型不在 LiteLLM 的模型成本表中，所以代理会把它们的花费记为 $0，密钥或团队预算永远不会变动。要追踪花费，请在 `litellm_params` 里设置 `input_cost_per_token` 和 `output_cost_per_token`，参见[自定义定价](../proxy/custom_pricing.md)。两者都是每 token 美元价，把 Neosantara 每百万 token 的价格除以 1,000,000 即可。

## 注意事项

- 经 LiteLLM 调用 Neosantara 时要加 `neosantara/` 模型前缀。
- 默认的认证环境变量是 `NEOSANTARA_API_KEY`。
- `NEOSANTARA_API_BASE` 可用于把 LiteLLM 指向自定义的 Neosantara 兼容基地址。
- `max_completion_tokens` 会自动映射为 `max_tokens`。
- 在 `completion()` 和代理上，`tools`、`tool_choice`、`parallel_tool_calls` 和 `reasoning_effort` 可能需要配置 `allowed_openai_params`，LiteLLM 才会把它们透传出去。
