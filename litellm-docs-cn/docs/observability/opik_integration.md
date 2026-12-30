---
title: "LiteLLM AI 网关的 Comet Opik 追踪"
sidebar_label: "Comet Opik"
description: "从 Python SDK 或 AI 网关把 LiteLLM 追踪记录发送到 Comet Opik，支持按请求传入 Opik 专属参数，并由 API 密钥添加元数据。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import Image from '@theme/IdealImage';

# Comet Opik
Opik 是一个开源的端到端 [LLM 评估平台](https://www.comet.com/site/products/opik/?utm_source=litelllm&utm_medium=docs&utm_content=intro_paragraph)，帮助开发者在开发与生产阶段追踪 LLM 提示词与响应。你可以定义并运行评估，在部署前测试你的 LLM 应用，检查幻觉、准确性、上下文检索等。


<Image img={require('../../img/opik.png')} />

:::info
我们希望知道如何把回调做得更好！欢迎与 LiteLLM [创始人](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)约聊，或加入我们的 [discord](https://discord.gg/wuPM9dRgDw)
:::

## 前置要求

如何设置 Opik，详见 [Opik 快速上手指南](https://www.comet.com/docs/opik/quickstart/)。如何自托管 Opik，详见我们的[自托管指南](https://www.comet.com/docs/opik/self-host/local_deployment)。

## 快速开始
只需 4 行代码，即可用 Opik 立刻把你的响应记录到**所有提供商**

在[这里](https://www.comet.com/signup?utm_source=litelllm&utm_medium=docs&utm_content=api_key_cell)注册即可获取你的 Opik API 密钥！

```python
import litellm
litellm.callbacks = ["opik"]
```

完整示例：

<Tabs>
<TabItem value="sdk" label="SDK">

```python
import litellm
import os

# Configure the Opik API key or call opik.configure()
os.environ["OPIK_API_KEY"] = ""
os.environ["OPIK_WORKSPACE"] = ""

# LLM provider API Keys:
os.environ["OPENAI_API_KEY"] = ""

# set "opik" as a callback, litellm will send the data to an Opik server (such as comet.com)
litellm.callbacks = ["opik"]

# openai call
response = litellm.completion(
    model="{{openai_small}}",
    messages=[
        {"role": "user", "content": "Why is tracking and evaluation of LLMs important?"}
    ]
)
```

如果你是在一个使用 Opik `@track` 装饰器追踪的函数里使用 liteLLM，
则需要在 metadata 属性中提供 `current_span_data` 字段，
这样 LLM 调用才会被归入正确的追踪记录：

```python
from opik import track
from opik.opik_context import get_current_span_data
import litellm

litellm.callbacks = ["opik"]

@track()
def streaming_function(input):
    messages = [{"role": "user", "content": input}]
    response = litellm.completion(
        model="{{openai_small}}",
        messages=messages,
        metadata = {
            "opik": {
                "current_span_data": get_current_span_data(),
                "tags": ["streaming-test"],
            },
        }
    )
    return response

response = streaming_function("Why is tracking and evaluation of LLMs important?")
chunks = list(response)
```

</TabItem>
<TabItem value="proxy" label="Proxy">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: {{openai_small}}-testing
    litellm_params:
      model: {{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

litellm_settings:
  callbacks: ["opik"]

environment_variables:
  OPIK_API_KEY: ""
  OPIK_WORKSPACE: ""
```

2. 启动代理

```bash
litellm --config config.yaml
```

3. 测试一下！ 

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{openai_small}}-testing",
  "messages": [
    {
      "role": "user",
      "content": "What's the weather like in Boston today?"
    }
  ]
}'
```

</TabItem>
</Tabs>

## Opik 专属参数

这些参数可以在 metadata 中通过 `opik` 键传入。

### 字段 

- `project_name` - 要接收数据的 Opik 项目名称。
- `current_span_data` - 用于追踪的当前 span 数据。
- `tags` - 用于追踪的标签。
- `thread_id` - 把多条相关追踪记录归为一组的线程 ID。

### 用法

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from opik import track
from opik.opik_context import get_current_span_data
import litellm

litellm.callbacks = ["opik"]

messages = [{"role": "user", "content": input}]
response = litellm.completion(
    model="{{openai_small}}",
    messages=messages,
    metadata = {
        "opik": {
            "project_name": "your-opik-project-name",
            "current_span_data": get_current_span_data(),
            "tags": ["streaming-test"],
            "thread_id": "your-thread-id"
        },
    }
)
return response
```
</TabItem>
<TabItem value="proxy" label="Proxy">

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{openai_small}}",
  "messages": [
    {
      "role": "user",
      "content": "What's the weather like in Boston today?"
    }
  ],
  "metadata": {
    "opik": {
      "project_name": "your-opik-project-name",
      "current_span_data": "...",
      "tags": ["streaming-test"],
      "thread_id": "your-thread-id"
    },
  }
}'
``` 

</TabItem>
</Tabs>



你也可以在请求头中用 `opik_*` 前缀传入这些字段：

```shell
curl --location --request POST 'http://0.0.0.0:4000/chat/completions' \
    --header 'Content-Type: application/json' \
    --header "Authorization: Bearer $LITELLM_API_KEY" \
    --header 'opik_project_name: your-opik-project-name' \
    --header 'opik_thread_id: your-thread-id' \
    --header 'opik_tags: ["streaming-test"]' \
    --data '{
    "model": "{{openai_small}}",
    "messages": [
        {
        "role": "user",
        "content": "What's the weather like in Boston today?"
        }
    ]
}'
```

## 来自 API 密钥的自动元数据

有些情况下，请求方可能没有能力或不知道如何在自己的请求中加入 Opik 元数据。为了确保所有与 Opik 相关的动作都被正确追踪，当请求中没有提供元数据时，LiteLLM 代理可以自动从用户专属的 API 密钥关联元数据。

### 工作原理

在 LiteLLM 代理中创建 API 密钥时，你可以把 Opik 专属元数据附加到密钥本身。这些元数据会自动应用到使用该密钥发出的所有请求，除非请求显式提供了自己的 Opik 元数据（后者优先）。

### 用法

**第 1 步**：把 Opik 元数据保存到对应的 API 密钥
进入 "Virtual Keys"，点击你选定的 API 密钥并编辑 "Settings"。
然后把 opik 元数据保存为用户 API 密钥的元数据。

<Image img={require('../../img/opik_key_metadata.png')} />

**第 2 步**：使用该密钥——Opik 元数据会自动应用

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H 'Authorization: Bearer sk-key-from-step-1' \
-d '{
  "model": "{{openai_small}}",
  "messages": [
    {
      "role": "user",
      "content": "What's the weather like in Boston today?"
    }
  ]
}'
```

使用该密钥发出的所有请求都会自动被追踪到带有指定标签的 "TestProject" Opik 项目中，无需用户在每次请求里传入元数据。


## 支持与交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️：ishaan@berri.ai / krrish@berri.ai
