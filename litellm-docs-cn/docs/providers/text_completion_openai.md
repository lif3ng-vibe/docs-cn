---
title: "LiteLLM 上的 OpenAI Text Completion API"
sidebar_label: "OpenAI (Text Completion)"
description: "通过 text-completion-openai/ 前缀，在 SDK 或 AI 网关上用 gpt-5.4、gpt-5.4-mini 与 gpt-5.4-nano 调用 OpenAI 传统的 Completions 端点发送提示词。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# OpenAI（文本补全）

LiteLLM 支持 OpenAI 的文本补全（text completion）模型。

:::note

OpenAI 的模型页面把传统 Completions 端点标注为当前模型不支持。截至 2026 年 10 月，gpt-5.4、gpt-5.4-mini 与 gpt-5.4-nano 仍能在该端点上响应，而 gpt-5.5 及之后的模型会返回 404。这些本质上是对话模型，因此该端点只会把你的提示词当作纯文本续写下去，而不是回答它，续写文本里还可能混入模型内部的格式化 token。LiteLLM 目前尚未在这条路由上追踪花费。想要对话式回答与花费追踪，请使用 `openai/` 前缀，它同样可以服务 [`/completions`](../text_completion.md) 请求。

:::

### 必需的 API 密钥

```python
import os 
os.environ["OPENAI_API_KEY"] = "your-api-key"
```

### 用法
```python keep-model-ids
import os 
from litellm import completion

os.environ["OPENAI_API_KEY"] = "your-api-key"

# openai call
response = completion(
    model = "text-completion-openai/gpt-5.4-mini", 
    messages=[{ "content": "Hello, how are you?","role": "user"}]
)
```

### 用法 - LiteLLM 代理服务器

下面演示如何通过 LiteLLM 代理服务器调用 OpenAI 模型。

### 1. 在环境中保存密钥

```bash
export OPENAI_API_KEY=""
```

### 2. 启动代理

<Tabs>
<TabItem value="config" label="config.yaml">

```yaml keep-model-ids
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: openai/{{openai_small}}                          # The `openai/` prefix will call openai.chat.completions.create
      api_key: os.environ/OPENAI_API_KEY
  - model_name: gpt-5.4-mini-completions
    litellm_params:
      model: text-completion-openai/gpt-5.4-mini # The `text-completion-openai/` prefix will call openai.completions.create
      api_key: os.environ/OPENAI_API_KEY
```
</TabItem>
<TabItem value="config-*" label="config.yaml - 代理所有 OpenAI 模型">

这份配置让你用一个 API 密钥接入所有 OpenAI 模型。**警告：这种方式不会做任何负载均衡**
也就是说，发往 `{{openai_large}}`、`{{openai_small}}` 的请求都会走这条路由。

```yaml
model_list:
  - model_name: "*"             # all requests where model not in your config go to this deployment
    litellm_params:
      model: openai/*           # set `openai/` to use the openai route
      api_key: os.environ/OPENAI_API_KEY
```
</TabItem>
<TabItem value="cli" label="CLI">

```bash keep-model-ids
$ litellm --model text-completion-openai/gpt-5.4-mini

# Server running on http://0.0.0.0:4000
```
</TabItem>

</Tabs>

### 3. 测试


<Tabs>
<TabItem value="Curl" label="Curl 请求">

```shell keep-model-ids
curl --location 'http://0.0.0.0:4000/chat/completions' \
--header 'Content-Type: application/json' \
--data ' {
      "model": "gpt-5.4-mini-completions",
      "messages": [
        {
          "role": "user",
          "content": "what llm are you"
        }
      ]
    }
'
```
</TabItem>
<TabItem value="openai" label="OpenAI v1.0.0+">

```python keep-model-ids
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(model="gpt-5.4-mini-completions", messages = [
    {
        "role": "user",
        "content": "this is a test request, write a short poem"
    }
])

print(response)

```
</TabItem>
<TabItem value="langchain" label="Langchain">

```python keep-model-ids
from langchain_openai import OpenAI

llm = OpenAI(
    base_url="http://0.0.0.0:4000", # set base_url to the LiteLLM Proxy
    api_key="anything",
    model="gpt-5.4-mini-completions",
    temperature=0.1
)

response = llm.invoke("test from litellm. tell me why it's amazing in 1 sentence")

print(response)
```
</TabItem>
</Tabs>


## OpenAI 文本补全模型 / Instruct 模型

| 模型名              | 函数调用                                           |
|---------------------|----------------------------------------------------|
| gpt-5.4             | `response = completion(model="text-completion-openai/gpt-5.4", messages=messages)` |
| gpt-5.4-mini        | `response = completion(model="text-completion-openai/gpt-5.4-mini", messages=messages)` |
| gpt-5.4-nano        | `response = completion(model="text-completion-openai/gpt-5.4-nano", messages=messages)` |

OpenAI 将于 2027 年 4 月 1 日停用 gpt-5.4-nano。
