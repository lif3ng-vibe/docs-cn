---
title: "Hostinger AI Router 搭配 LiteLLM：配置"
sidebar_label: "Hostinger AI Router"
description: "通过 Python SDK 或 AI 网关以 `hostinger_router/` 前缀调用 Hostinger AI Router 模型：对话补全、流式、Responses 与嵌入。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Hostinger AI Router

<SinceVersion v="1.109.0" />

## 概览

| 属性 | 详情 |
|-------|-------|
| 描述 | Hostinger AI Router 是一个托管的 OpenAI 兼容网关，聚合 OpenAI、Anthropic、Google 等模型家族，按 Hostinger 积分计费。 |
| LiteLLM 上的提供商路由 | `hostinger_router/` |
| 提供商文档 | [Hostinger AI Router ↗](https://www.hostinger.com/ai-router) |
| Base URL | `https://router.hostinger.com/v1` |
| 支持的操作 | [`/chat/completions`](#用法---litellm-python-sdk)、[`/responses`](#responses-api)、[`/messages`](#anthropic-messages-api)、[`/embeddings`](#嵌入) |

<br />
<br />

**我们支持全部 Hostinger AI Router 模型：发送请求时加上 `hostinger_router/` 前缀即可**。路由器自身的模型 id（如 `claude-sonnet-5` 或 `gpt-5.2`）放在前缀之后。

## 可用模型

| 模型 | 模式 |
|-------|------|
| `hostinger_router/claude-sonnet-5` | chat |
| `hostinger_router/gpt-5.2` | chat |
| `hostinger_router/text-embedding-3-small` | embedding |
| `hostinger_router/text-embedding-3-large` | embedding |

LiteLLM 为上述模型追踪花费，并按 1 个 Hostinger 积分 = 0.01 美元换算。路由器目录中的其他模型同样可以用 `hostinger_router/` 前缀调用，但在补上价格之前，LiteLLM 会把它的花费记为 0 美元；价格可以在代理上通过 `model_info` 自行设置。

每个对话模型都支持 `/chat/completions`、`/responses` 和 `/messages`。当 LiteLLM 知道某模型在路由器上直接提供 `/v1/responses` 或 `/v1/messages` 时——例如 `/responses` 上的 `gpt-5.2` 或 `/messages` 上的 `claude-sonnet-5`——就会直接调用该路由；对其他所有模型，LiteLLM 会先做转换，再经由路由器的 `/v1/chat/completions` 发送。

## 必需变量

```python showLineNumbers title="环境变量"
os.environ["HOSTINGER_ROUTER_API_KEY"] = ""  # your Hostinger AI Router API key
```

在 hPanel 的 AI Router 区块创建 API 密钥。

可以用以下方式覆盖 Base URL：

```
os.environ["HOSTINGER_ROUTER_API_BASE"] = "https://router.hostinger.com/v1"
```

## 用法 - LiteLLM Python SDK

### 非流式

```python showLineNumbers keep-model-ids title="Hostinger AI Router 非流式补全"
import os
from litellm import completion

os.environ["HOSTINGER_ROUTER_API_KEY"] = ""  # your Hostinger AI Router API key

response = completion(
    model="hostinger_router/claude-sonnet-5",
    messages=[{"content": "Hello, how are you?", "role": "user"}],
)

print(response)
```

### 流式

```python showLineNumbers title="Hostinger AI Router 流式补全"
import os
from litellm import completion

os.environ["HOSTINGER_ROUTER_API_KEY"] = ""  # your Hostinger AI Router API key

response = completion(
    model="hostinger_router/gpt-5.2",
    messages=[{"content": "Hello, how are you?", "role": "user"}],
    stream=True,
)

for chunk in response:
    print(chunk)
```

### Responses API

对 `gpt-5.2` 的 `/responses` 调用，LiteLLM 会直接发往路由器自己的 `/v1/responses` 端点；其他模型的调用则经 `/v1/chat/completions` 转换后发送。

```python showLineNumbers title="Hostinger AI Router Responses API"
import os
import litellm

os.environ["HOSTINGER_ROUTER_API_KEY"] = ""  # your Hostinger AI Router API key

response = litellm.responses(
    model="hostinger_router/gpt-5.2",
    input="Name three primary colors",
)

print(response.output[0].content[0].text)
```

### Anthropic Messages API

对 `claude-sonnet-5` 的 `/messages` 调用，LiteLLM 会直接发往路由器自己的 `/v1/messages` 端点；其他模型的调用则经 `/v1/chat/completions` 转换后发送。

```python showLineNumbers keep-model-ids title="Hostinger AI Router Messages API"
import asyncio
import os
import litellm

os.environ["HOSTINGER_ROUTER_API_KEY"] = ""  # your Hostinger AI Router API key

async def main():
    response = await litellm.anthropic.messages.acreate(
        model="hostinger_router/claude-sonnet-5",
        messages=[{"role": "user", "content": "Name three primary colors"}],
        max_tokens=200,
    )
    print(response["content"])

asyncio.run(main())
```

### 嵌入

```python showLineNumbers title="Hostinger AI Router 嵌入"
import os
import litellm

os.environ["HOSTINGER_ROUTER_API_KEY"] = ""  # your Hostinger AI Router API key

response = litellm.embedding(
    model="hostinger_router/text-embedding-3-small",
    input=["hello from litellm"],
)

print(len(response.data[0]["embedding"]))
```

## 用法 - LiteLLM 代理

把以下内容加入 LiteLLM 代理配置文件：

```yaml showLineNumbers keep-model-ids title="config.yaml"
model_list:
  - model_name: hostinger-claude
    litellm_params:
      model: hostinger_router/claude-sonnet-5
      api_key: os.environ/HOSTINGER_ROUTER_API_KEY

  - model_name: hostinger-gpt
    litellm_params:
      model: hostinger_router/gpt-5.2
      api_key: os.environ/HOSTINGER_ROUTER_API_KEY

  - model_name: hostinger-embedding
    litellm_params:
      model: hostinger_router/text-embedding-3-small
      api_key: os.environ/HOSTINGER_ROUTER_API_KEY
```

也可以在管理界面（Admin UI）中添加这些模型：进入 Models 页面，点击 Add Model，提供商选择 Hostinger Router，然后粘贴你的 API 密钥。

启动 LiteLLM 代理服务器：

```bash showLineNumbers title="启动 LiteLLM 代理"
export LITELLM_MASTER_KEY="sk-$(openssl rand -hex 32)"
printf 'Local proxy key: %s\n' "$LITELLM_MASTER_KEY"
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

在另一个终端里，把 `LITELLM_API_KEY` 设为上面打印出来的密钥，然后调用代理：

<Tabs>
<TabItem value="curl" label="cURL">

```bash showLineNumbers title="经代理调用 Hostinger AI Router - 对话补全"
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "hostinger-claude",
    "messages": [{"role": "user", "content": "hello from litellm"}]
  }'
```

```bash showLineNumbers title="经代理调用 Hostinger AI Router - Responses API"
curl http://localhost:4000/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "hostinger-gpt",
    "input": "hello from litellm"
  }'
```

```bash showLineNumbers title="经代理调用 Hostinger AI Router - Messages API"
curl http://localhost:4000/v1/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "hostinger-claude",
    "max_tokens": 200,
    "messages": [{"role": "user", "content": "hello from litellm"}]
  }'
```

```bash showLineNumbers title="经代理调用 Hostinger AI Router - 嵌入"
curl http://localhost:4000/v1/embeddings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "hostinger-embedding",
    "input": ["hello from litellm"]
  }'
```

</TabItem>
<TabItem value="openai-sdk" label="OpenAI SDK">

```python showLineNumbers title="经代理调用 Hostinger AI Router - OpenAI SDK"
import os
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:4000",
    api_key=os.environ["LITELLM_API_KEY"],
)

response = client.chat.completions.create(
    model="hostinger-claude",
    messages=[{"role": "user", "content": "hello from litellm"}],
)

print(response.choices[0].message.content)
```

</TabItem>
</Tabs>

关于 LiteLLM 代理的更多详细用法，见 [LiteLLM 代理文档](../providers/litellm_proxy)。
