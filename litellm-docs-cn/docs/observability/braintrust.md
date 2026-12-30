---
title: "LiteLLM AI 网关的 Braintrust 日志记录"
sidebar_label: "Braintrust"
description: "从 Python SDK 或 AI 网关把 LiteLLM 调用日志记录到 Braintrust，按请求设置项目 ID 或名称，并添加自定义 span 名称与属性。"
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Braintrust

[Braintrust](https://www.braintrust.dev/) 为 AI 产品提供评估、日志、提示词练习场到数据管理的一站式服务。

## 快速开始

```python
# uv add braintrust
import litellm
import os

# set env
os.environ["BRAINTRUST_API_KEY"] = ""
os.environ["BRAINTRUST_API_BASE"] = "https://api.braintrustdata.com/v1"
os.environ['OPENAI_API_KEY']=""

# set braintrust as a callback, litellm will send the data to braintrust
litellm.callbacks = ["braintrust"]

# openai call
response = litellm.completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ]
)
```

## OpenAI 代理用法

1. 把密钥加入环境变量

```env
BRAINTRUST_API_KEY=""
BRAINTRUST_API_BASE="https://api.braintrustdata.com/v1"
```

2. 把 braintrust 加入回调

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: {{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

litellm_settings:
  callbacks: ["braintrust"]
```

3. 测试一下！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-D '{
    "model": "groq-llama3",
    "messages": [
        { "role": "system", "content": "Use your tools smartly"},
        { "role": "user", "content": "What time is it now? Use your tool"}
    ]
}'
```

## 进阶 —— 传入 Project ID 或名称

建议带上 `project_id` 或 `project_name`，确保追踪数据写入正确的 Braintrust 项目。

### 自定义 Span 名称

通过在 metadata 中传入 `span_name`，可以自定义 Braintrust 日志中的 span 名称。默认的 span 名称为"Chat Completion"。

### 自定义 Span 属性

通过在 metadata 中传入 `span_id`、`root_span_id` 与 `span_parents`，可以自定义 Braintrust 日志中的 span id、根 span 名称与 span 父级。
`span_parents` 应为一个字符串，内容是由 , 连接的 span id 列表。


<Tabs>
<TabItem value="sdk" label="SDK">

```python
response = litellm.completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ],
  metadata={
    "project_id": "1234",
    # passing project_name will try to find a project with that name, or create one if it doesn't exist
    # if both project_id and project_name are passed, project_id will be used
    # "project_name": "my-special-project",
    # custom span name for this operation (default: "Chat Completion")
    "span_name": "User Greeting Handler"
  }
)
```

注意：使用 SDK 时也可以在这里传入其他 `metadata`。

```python
response = litellm.completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ],
  metadata={
    "project_id": "1234",
    "span_name": "Custom Operation",
    "item1": "an item",
    "item2": "another item"
  }
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

**Curl**

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-D '{
    "model": "groq-llama3",
    "messages": [
        { "role": "system", "content": "Use your tools smartly"},
        { "role": "user", "content": "What time is it now? Use your tool"}
    ],
    "metadata": {
        "project_id": "my-special-project",
        "span_name": "Tool Usage Request"
    }
}'
```

**OpenAI SDK**

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(
    model="{{openai_small}}",
    messages = [
        {
            "role": "user",
            "content": "this is a test request, write a short poem"
        }
    ],
    extra_body={ # pass in any provider-specific param, if not supported by openai, https://docs.litellm.ai/docs/completion/input#provider-specific-params
        "metadata": { # 👈 use for logging additional params (e.g. to braintrust)
            "project_id": "my-special-project",
            "span_name": "Poetry Generation"
        }
    }
)

print(response)
```

更多示例，[**点此查看**](../proxy/user_keys.md#chatcompletions)

</TabItem>
</Tabs>

你可以用 `BRAINTRUST_API_BASE` 指向你自托管的 Braintrust 数据平面。详见[这里](https://www.braintrust.dev/docs/guides/self-hosting)。

## 完整 API 规格

以下是 braintrust 请求可在 metadata 中传入的全部字段

`braintrust_*` - 如果你是从_代理请求头_添加 metadata，任何以 `braintrust_` 开头的 metadata 字段都会作为 metadata 传给日志请求。如果使用 SDK，直接按普通方式传 metadata 即可（如 `metadata={"project_name": "my-test-project", "item1": "an item", "item2": "another item"}`）

`project_id` - 设置本次 braintrust 调用的项目 id。默认为 `litellm`。

`project_name` - 设置本次 braintrust 调用的项目名称。会尝试查找同名项目，找不到则新建一个。如果同时传了 `project_id` 与 `project_name`，则以 `project_id` 为准。

`span_name` - 为该操作设置自定义 span 名称。默认为 `"Chat Completion"`。可用它为应用中不同类型的操作提供更具描述性的名称（如 "User Query"、"Document Summary"、"Code Generation"）。
