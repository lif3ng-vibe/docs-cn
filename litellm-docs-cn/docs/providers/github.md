---
title: "LiteLLM 上的 GitHub Models API：配置"
sidebar_label: "Github"
description: "通过 Python SDK 或 AI 网关调用 Llama 3.2 11B Vision、Mixtral 等 GitHub Models，支持流式与工具调用，并附 LangChain 客户端示例。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Github
https://github.com/marketplace/models

:::tip

**我们支持全部 Github 模型，发送 LiteLLM 请求时只需以 `model=github/<any-model-on-github>` 作为前缀**
忽略公司前缀：meta/Llama-3.2-11B-Vision-Instruct 对应 model=github/Llama-3.2-11B-Vision-Instruct。

:::

## API 密钥
```python
# env variable
os.environ['GITHUB_API_KEY']
```

## 使用示例
```python
from litellm import completion
import os

os.environ['GITHUB_API_KEY'] = ""
response = completion(
    model="github/Llama-3.2-11B-Vision-Instruct", 
    messages=[
       {"role": "user", "content": "hello from litellm"}
   ],
)
print(response)
```

## 流式使用示例
```python
from litellm import completion
import os

os.environ['GITHUB_API_KEY'] = ""
response = completion(
    model="github/Llama-3.2-11B-Vision-Instruct", 
    messages=[
       {"role": "user", "content": "hello from litellm"}
   ],
    stream=True
)

for chunk in response:
    print(chunk)
```



## 通过 LiteLLM 代理使用

### 1. 在 config.yaml 中配置 Github 模型

```yaml
model_list:
  - model_name: github-Llama-3.2-11B-Vision-Instruct # Model Alias to use for requests
    litellm_params:
      model: github/Llama-3.2-11B-Vision-Instruct
      api_key: "os.environ/GITHUB_API_KEY" # ensure you have `GITHUB_API_KEY` in your .env
```

### 2. 启动代理

```
litellm --config config.yaml
```

### 3. 测试

向 LiteLLM 代理发起请求

<Tabs>
<TabItem value="Curl" label="Curl 请求">

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
--header 'Content-Type: application/json' \
--data ' {
      "model": "github-Llama-3.2-11B-Vision-Instruct",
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

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

response = client.chat.completions.create(model="github-Llama-3.2-11B-Vision-Instruct", messages = [
    {
        "role": "user",
        "content": "this is a test request, write a short poem"
    }
])

print(response)

```
</TabItem>
<TabItem value="langchain" label="Langchain">

```python
from langchain.chat_models import ChatOpenAI
from langchain.prompts.chat import (
    ChatPromptTemplate,
    HumanMessagePromptTemplate,
    SystemMessagePromptTemplate,
)
from langchain.schema import HumanMessage, SystemMessage

chat = ChatOpenAI(
    openai_api_base="http://0.0.0.0:4000", # set openai_api_base to the LiteLLM Proxy
    model = "github-Llama-3.2-11B-Vision-Instruct",
    temperature=0.1
)

messages = [
    SystemMessage(
        content="You are a helpful assistant that im using to make a test request to."
    ),
    HumanMessage(
        content="test from litellm. tell me why it's amazing in 1 sentence"
    ),
]
response = chat(messages)

print(response)
```
</TabItem>
</Tabs>



## 支持的模型 - 全部 Github 模型均受支持
我们支持全部 Github 模型，发送补全（completion）请求时只需加上 `github/` 前缀

| 模型名称           | 用法                                              |
|--------------------|---------------------------------------------------------|
| llama-3.1-8b-Instant     | `completion(model="github/Llama-3.1-8b-Instant", messages)`     | 
| Llama-3.1-70b-Versatile    | `completion(model="github/Llama-3.1-70b-Versatile", messages)`    | 
| Llama-3.2-11B-Vision-Instruct     | `completion(model="github/Llama-3.2-11B-Vision-Instruct", messages)`     | 
| Llama3-70b-8192    | `completion(model="github/Llama3-70b-8192", messages)`    | 
| Llama2-70b-4096    | `completion(model="github/Llama2-70b-4096", messages)`    | 
| Mixtral-8x7b-32768 | `completion(model="github/Mixtral-8x7b-32768", messages)` |
| Phi-4 | `completion(model="github/Phi-4", messages)` |

## Github 工具调用与函数调用示例

```python
# Example dummy function hard coded to return the current weather
import json
def get_current_weather(location, unit="fahrenheit"):
    """Get the current weather in a given location"""
    if "tokyo" in location.lower():
        return json.dumps({"location": "Tokyo", "temperature": "10", "unit": "celsius"})
    elif "san francisco" in location.lower():
        return json.dumps(
            {"location": "San Francisco", "temperature": "72", "unit": "fahrenheit"}
        )
    elif "paris" in location.lower():
        return json.dumps({"location": "Paris", "temperature": "22", "unit": "celsius"})
    else:
        return json.dumps({"location": location, "temperature": "unknown"})




# Step 1: send the conversation and available functions to the model
messages = [
    {
        "role": "system",
        "content": "You are a function calling LLM that uses the data extracted from get_current_weather to answer questions about the weather in San Francisco.",
    },
    {
        "role": "user",
        "content": "What's the weather like in San Francisco?",
    },
]
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_current_weather",
            "description": "Get the current weather in a given location",
            "parameters": {
                "type": "object",
                "properties": {
                    "location": {
                        "type": "string",
                        "description": "The city and state, e.g. San Francisco, CA",
                    },
                    "unit": {
                        "type": "string",
                        "enum": ["celsius", "fahrenheit"],
                    },
                },
                "required": ["location"],
            },
        },
    }
]
response = litellm.completion(
    model="github/Llama-3.2-11B-Vision-Instruct",
    messages=messages,
    tools=tools,
    tool_choice="auto",  # auto is default, but we'll be explicit
)
print("Response\n", response)
response_message = response.choices[0].message
tool_calls = response_message.tool_calls


# Step 2: check if the model wanted to call a function
if tool_calls:
    # Step 3: call the function
    # Note: the JSON response may not always be valid; be sure to handle errors
    available_functions = {
        "get_current_weather": get_current_weather,
    }
    messages.append(
        response_message
    )  # extend conversation with assistant's reply
    print("Response message\n", response_message)
    # Step 4: send the info for each function call and function response to the model
    for tool_call in tool_calls:
        function_name = tool_call.function.name
        function_to_call = available_functions[function_name]
        function_args = json.loads(tool_call.function.arguments)
        function_response = function_to_call(
            location=function_args.get("location"),
            unit=function_args.get("unit"),
        )
        messages.append(
            {
                "tool_call_id": tool_call.id,
                "role": "tool",
                "name": function_name,
                "content": function_response,
            }
        )  # extend conversation with function response
    print(f"messages: {messages}")
    second_response = litellm.completion(
        model="github/Llama-3.2-11B-Vision-Instruct", messages=messages
    )  # get a new response from the model where it can see the function response
    print("second response\n", second_response)
```
