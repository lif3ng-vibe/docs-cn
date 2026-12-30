---
title: "LiteLLM AI 网关的 Lago 用量计费"
sidebar_label: "Lago"
description: "通过 config.yaml 回调，把 LiteLLM 的用量与成本从 Python SDK 或 AI 网关发送到 Lago 做基于用量的计费，以及 Lago 日志对象。"
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Lago

[Lago](https://www.getlago.com/) 提供自托管与云端两种形态的计量与基于用量的计费方案。

<Image img={require('../../img/lago.jpeg')} />

## 快速开始
只需 1 行代码，即可通过 Lago 立即记录**横跨所有提供商**的响应

获取你的 Lago [API 密钥](https://docs.getlago.com/guide/self-hosted/docker#find-your-api-key)

```python
litellm.callbacks = ["lago"] # logs cost + usage of successful calls to lago
```


<Tabs>
<TabItem value="sdk" label="SDK">

```python
# uv add lago 
import litellm
import os

os.environ["LAGO_API_BASE"] = "" # http://0.0.0.0:3000
os.environ["LAGO_API_KEY"] = ""
os.environ["LAGO_API_EVENT_CODE"] = "" # The billable metric's code - https://docs.getlago.com/guide/events/ingesting-usage#define-a-billable-metric
os.environ["LAGO_API_CHARGE_BY"] = "user_id" # the default, end_user_id, is only populated for proxy requests

# LLM API Keys
os.environ['OPENAI_API_KEY']=""

# set lago as a callback, litellm will send the data to lago
litellm.success_callback = ["lago"] 
 
# openai call
response = litellm.completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ],
  metadata={"user_api_key_user_id": "your_customer_id"} # 👈 SET YOUR CUSTOMER ID HERE
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 添加到 Config.yaml
```yaml
model_list:
- litellm_params:
    api_base: https://openai-function-calling-workers.tasslexyz.workers.dev/
    api_key: my-fake-key
    model: openai/my-fake-model
  model_name: fake-openai-endpoint

litellm_settings:
  callbacks: ["lago"] # 👈 KEY CHANGE
```

2. 启动代理服务器

```
litellm --config /path/to/config.yaml
```

3. 测试一下！

<Tabs>
<TabItem value="curl" label="Curl">

```bash
curl --location 'http://0.0.0.0:4000/chat/completions' \
--header 'Content-Type: application/json' \
--data ' {
      "model": "fake-openai-endpoint",
      "messages": [
        {
          "role": "user",
          "content": "what llm are you"
        }
      ],
      "user": "your-customer-id" # 👈 SET YOUR CUSTOMER ID
    }
'
```
</TabItem>
<TabItem value="openai_python" label="OpenAI Python SDK">

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(model="{{openai_small}}", messages = [
    {
        "role": "user",
        "content": "this is a test request, write a short poem"
    }
], user="my_customer_id") # 👈 whatever your customer id is

print(response)
```
</TabItem>
<TabItem value="langchain" label="Langchain">

```python
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
import os 

os.environ["OPENAI_API_KEY"] = "anything"

chat = ChatOpenAI(
    openai_api_base="http://0.0.0.0:4000",
    model = "{{openai_small}}",
    extra_body={
        "user": "my_customer_id"  # 👈 whatever your customer id is
    }
)

messages = [
    SystemMessage(
        content="You are a helpful assistant that im using to make a test request to."
    ),
    HumanMessage(
        content="test from litellm. tell me why it's amazing in 1 sentence"
    ),
]
response = chat.invoke(messages)

print(response)
```
</TabItem>
</Tabs>
</TabItem>
</Tabs>


<Image img={require('../../img/lago_2.png')} />

## 高级 - Lago 的日志对象 

这是 LiteLLM 记录到 Lago 的内容

```
{
    "event": {
      "transaction_id": "<generated_unique_id>",
      "external_subscription_id": <customer_id>, # selected by LAGO_API_CHARGE_BY
      "code": os.getenv("LAGO_API_EVENT_CODE"), 
      "properties": {
          "model": <string>,
          "response_cost": <number>, # 👈 LITELLM CALCULATED RESPONSE COST - https://github.com/BerriAI/litellm/blob/d43f75150a65f91f60dc2c0c9462ce3ffc713c1f/litellm/utils.py#L1473
          "prompt_tokens": <number>,
          "completion_tokens": <number>,
          "total_tokens": <number>
      }
    }
}
```

`LAGO_API_CHARGE_BY` 决定作为 `external_subscription_id` 发送的取值。`end_user_id`（默认值）取自代理请求的 `user` 参数，`user_id` 取自虚拟密钥（virtual key）的 `user_id`，`team_id` 取自虚拟密钥的 `team_id`。如果所选值缺失，则不会向 Lago 发送任何内容。SDK 侧不存在代理请求，因此请设置 `LAGO_API_CHARGE_BY=user_id`，并把客户 ID 通过 `metadata={"user_api_key_user_id": ...}` 传入
