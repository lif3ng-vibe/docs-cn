---
title: "LiteLLM 的 Literal AI 日志记录：多步骤追踪"
sidebar_label: "Literal AI"
description: "从 Python SDK 或 AI 网关把 LiteLLM 调用日志记录到 Literal AI，通过装饰器实现多步骤智能体追踪，并把 generation 绑定到提示词。"
---

import Image from '@theme/IdealImage';

# Literal AI

[Literal AI](https://literalai.com) 是一个协作式可观测性、评估与分析平台，用于构建生产级 LLM 应用。

<Image img={require('../../img/literalai.png')} />

## 前置要求

请确保已安装 `literalai` 包：

```shell
uv add literalai litellm
```

## 快速开始

```python
import litellm
import os

os.environ["LITERAL_API_KEY"] = ""
os.environ['OPENAI_API_KEY']= ""
os.environ['LITERAL_BATCH_SIZE'] = "1" # You won't see logs appear until the batch is full and sent

litellm.success_callback = ["literalai"] # Log Input/Output to LiteralAI
litellm.failure_callback = ["literalai"] # Log Errors to LiteralAI

# openai call
response = litellm.completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ]
)
```

## 多步骤追踪

本集成与 Literal AI SDK 的装饰器兼容，可对对话与智能体进行追踪

```py
import litellm
from literalai import LiteralClient
import os

os.environ["LITERAL_API_KEY"] = ""
os.environ['OPENAI_API_KEY']= ""
os.environ['LITERAL_BATCH_SIZE'] = "1" # You won't see logs appear until the batch is full and sent

litellm.input_callback = ["literalai"] # Support other Literal AI decorators and prompt templates
litellm.success_callback = ["literalai"] # Log Input/Output to LiteralAI
litellm.failure_callback = ["literalai"] # Log Errors to LiteralAI

literalai_client = LiteralClient()

@literalai_client.run
def my_agent(question: str):
    # agent logic here
    response = litellm.completion(
        model="{{openai_small}}",
        messages=[
            {"role": "user", "content": question}
        ],
        metadata={"literalai_parent_id": literalai_client.get_current_step().id}
    )
    return response

my_agent("Hello world")

# Waiting to send all logs before exiting, not needed in a production server
literalai_client.flush()
```

进一步了解 [Literal AI 的日志能力](https://docs.literalai.com/guides/logs)。

## 把 Generation 绑定到其提示词模板

本集成开箱即用地支持托管在 Literal AI 上的提示词。也就是说，某次具体的 LLM generation 会被绑定到它的模板。

进一步了解 Literal AI 上的[提示词管理](https://docs.literalai.com/guides/prompt-management#pull-a-prompt-template-from-literal-ai)。

## OpenAI 代理用法

如果你使用的是 Lite LLM 代理，可以利用 Literal AI 的 OpenAI 插桩来记录你的调用。

```py
from literalai import LiteralClient
from openai import OpenAI

client = OpenAI(
    api_key="anything",            # litellm proxy virtual key
    base_url="http://0.0.0.0:4000" # litellm proxy base_url
)

literalai_client = LiteralClient(api_key="")

# Instrument the OpenAI client
literalai_client.instrument_openai()

settings = {
    "model": "{{openai_small}}", # model you want to send litellm proxy
    # ... more settings
}

response = client.chat.completions.create(
        messages=[
            {
                "content": "You are a helpful bot, you always reply in Spanish",
                "role": "system"
            },
            {
                "content": message.content,
                "role": "user"
            }
        ],
        **settings
    )

```
