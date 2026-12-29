---
title: "Cysuo 与 LiteLLM AI 网关"
sidebar_label: "Cysuo"
description: "通过 Python SDK 或 AI 网关调用 Cysuo（广州）上的 DeepSeek V4、GLM-5.3 与 ERNIE 5.5，覆盖 chat、Responses 与 Messages 三种接口，并支持成本追踪。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Cysuo

<SinceVersion v="1.117.0" />

## 概览

| 属性 | 详情 |
|-------|-------|
| 描述 | Cysuo 是广州的一家模型市场，通过 OpenAI 与 Anthropic 兼容 API 提供 DeepSeek、GLM 和 ERNIE 文本模型。 |
| LiteLLM 上的提供商路由 | `cysuo/` |
| 提供商文档链接 | [Cysuo 模型市场 ↗](https://cysuo.com/model-market) |
| 基础 URL | `https://api.cysuo.com/v1` |
| 支持的操作 | [`/chat/completions`](#使用示例---litellm-python-sdk)、[`/responses`](#responses-api)、[`/messages`](#使用示例---litellm-代理服务器) |

<br />
<br />

**我们支持全部 Cysuo 文本模型，只需在发送请求时加上 `cysuo/` 前缀**

## 可用模型

下表价格为 Cysuo 的人民币牌价，按 2026-12-03 CFETS 中间价 6.7052 人民币兑 1 美元折算成美元。

| 模型 | 上下文 | 输入 $/1M | 缓存输入 $/1M | 输出 $/1M |
|-------|---------|------------|-------------------|-------------|
| `cysuo/deepseek-v4-flash-0731` | 1M | 0.45 | 0.01 | 1.34 |
| `cysuo/deepseek-v4-pro-0813` | 1M | 1.34 | 0.04 | 4.03 |
| `cysuo/deepseek-v4.1-flash` | 1M | 0.30 | 0.01 | 1.19 |
| `cysuo/deepseek-v4.1-flash-1017` | 1M | 0.30 | 0.01 | 1.19 |
| `cysuo/ernie-5.5-flash-preview` | 1M | 0.15 | 0.01 | 0.60 |
| `cysuo/glm-5.1` | 200k | 0.89 | 0.09 | 3.58 |
| `cysuo/glm-5.2` | 1M | 1.19 | 0.30 | 4.18 |
| `cysuo/glm-5.3` | 1M | 1.19 | 0.30 | 4.18 |
| `cysuo/glm-5.3-flash` | 1M | 0.12 | 0.03 | 0.42 |

`cysuo/deepseek-v4.1-flash`、`cysuo/deepseek-v4.1-flash-1017` 与 `cysuo/glm-5.3-flash` 也接受图片输入。

## 必需变量

```python showLineNumbers title="Environment Variables"
os.environ["CYSUO_API_KEY"] = ""  # your Cysuo key
os.environ["CYSUO_API_BASE"] = ""  # optional, defaults to https://api.cysuo.com/v1
```

每个 Cysuo 密钥都会路由到它在 Cysuo 上被启用的供应商资源，而一项资源只服务其模型页列出的协议。要使用 `/chat/completions` 与 `/responses`，请启用一项提供 OpenAI 协议的资源；要使用 `/messages`，请启用一项提供 Anthropic 协议的资源。

## 使用示例 - LiteLLM Python SDK

### 非流式

```python showLineNumbers title="Cysuo Non-streaming Completion"
import os
from litellm import completion

os.environ["CYSUO_API_KEY"] = ""  # your Cysuo key

response = completion(
    model="cysuo/deepseek-v4.1-flash-1017",
    messages=[{"role": "user", "content": "Hello, how are you?"}],
)

print(response.choices[0].message.content)
```

### 流式

```python showLineNumbers title="Cysuo Streaming Completion"
import os
from litellm import completion

os.environ["CYSUO_API_KEY"] = ""  # your Cysuo key

response = completion(
    model="cysuo/glm-5.3",
    messages=[{"role": "user", "content": "Write a short story about AI"}],
    stream=True,
)

for chunk in response:
    print(chunk)
```

### Responses API

Cysuo 原生提供 `/v1/responses`，因此 LiteLLM 会把 `litellm.responses` 调用直接发给它。Cysuo 并不能稳定地保留过去的响应记录：即使请求直达 Cysuo，带 `previous_response_id` 的请求也可能随模型不同而返回 400，或在缺失早前轮次的情况下作答。请改为在 `input` 中传入完整对话。

```python showLineNumbers title="Cysuo Responses API"
import os
import litellm

os.environ["CYSUO_API_KEY"] = ""  # your Cysuo key

response = litellm.responses(
    model="cysuo/glm-5.3",
    input="Say hello",
)

print(response.output_text)
```

## 使用示例 - LiteLLM 代理服务器

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: deepseek-flash
    litellm_params:
      model: cysuo/deepseek-v4.1-flash-1017
      api_key: os.environ/CYSUO_API_KEY
  - model_name: glm
    litellm_params:
      model: cysuo/glm-5.3
      api_key: os.environ/CYSUO_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

启动代理：

```bash showLineNumbers title="Start LiteLLM Proxy"
export CYSUO_API_KEY="your-api-key"
export LITELLM_MASTER_KEY="sk-local-cysuo"
litellm --config config.yaml --port 4000

# RUNNING on http://0.0.0.0:4000
```

按上述方式配置的部署会在代理上同时提供 `/v1/chat/completions`、`/v1/responses` 与 `/v1/messages`。每个请求都会按原样发往对应的 Cysuo 端点，两种 API 形态之间不做任何转换，因此 Claude Code 可以经由 `/v1/messages` 使用 Cysuo 模型。

<Tabs>
<TabItem value="chat" label="Chat Completions">

```bash showLineNumbers title="curl"
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "deepseek-flash",
    "messages": [{"role": "user", "content": "Hello, how are you?"}]
  }'
```

</TabItem>
<TabItem value="openai-sdk" label="OpenAI SDK">

```python showLineNumbers title="Cysuo via Proxy - OpenAI SDK"
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:4000",
    api_key="sk-local-cysuo",
)

response = client.chat.completions.create(
    model="deepseek-flash",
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
    "model": "glm",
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
    "model": "glm",
    "max_tokens": 256,
    "messages": [{"role": "user", "content": "Hello, how are you?"}]
  }'
```

</TabItem>
</Tabs>

你也可以在管理界面（Admin UI）里添加 Cysuo：进入 Models，点击 Add Model，选择 Cysuo 作为提供商，挑一个 `cysuo/` 模型或通配路由，然后粘贴你的密钥。

## 成本追踪

LiteLLM 的模型成本表已收录上述 9 个模型的价格，因此无需额外配置即可追踪花费。缓存的提示词 token 按各模型的缓存输入费率计费。成本会通过 `x-litellm-response-cost` 响应头返回，并记入花费日志。

Cysuo 上每项供应商资源的计费不高于牌价，且多数远低于牌价。例如，服务 `cysuo/deepseek-v4.1-flash-1017` 的资源每百万输入 token 收费 0.56 至 0.8 人民币，而其牌价为 2 人民币。因此 LiteLLM 记录的花费可能达到你 Cysuo 账单的 2.5 至 3.6 倍，密钥预算也会相应更早触发拦截。要与你的密钥实际使用的资源对齐，请在该部署上按每 token 美元价设置其价格：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: glm
    litellm_params:
      model: cysuo/glm-5.1
      api_key: os.environ/CYSUO_API_KEY
      input_cost_per_token: 0.000000385
      output_cost_per_token: 0.00000154
```

## 自定义 API 地址

**方式 1：环境变量**

```python showLineNumbers title="Custom API Base via env var"
import os
from litellm import completion

os.environ["CYSUO_API_BASE"] = "https://custom.cysuo.example/v1"
os.environ["CYSUO_API_KEY"] = ""  # your API key

response = completion(
    model="cysuo/glm-5.3",
    messages=[{"role": "user", "content": "Hello!"}],
)
```

**方式 2：直接传入**

```python showLineNumbers title="Custom API Base via parameter"
from litellm import completion

response = completion(
    model="cysuo/glm-5.3",
    messages=[{"role": "user", "content": "Hello!"}],
    api_base="https://custom.cysuo.example/v1",
    api_key="your-api-key",
)
```
