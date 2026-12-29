---
title: "LiteLLM AI 网关上的 Mistral AI API"
sidebar_label: "Mistral AI"
description: "调用 Mistral Large、Codestral 与 Magistral，支持工具调用与推理力度；用 Voxtral 转写音频、克隆音色合成语音，并生成文本嵌入。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Mistral AI API

Mistral AI 通过 Mistral API 提供其对话、推理、嵌入与音频模型；LiteLLM 通过 `mistral/` 前缀从 Python SDK 或 AI 网关调用它们。

https://docs.mistral.ai/api/

## API 密钥
```python
# env variable
os.environ['MISTRAL_API_KEY']
```

## 使用示例
```python
from litellm import completion
import os

os.environ['MISTRAL_API_KEY'] = ""
response = completion(
    model="mistral/mistral-tiny", 
    messages=[
       {"role": "user", "content": "hello from litellm"}
   ],
)
print(response)
```

## 使用示例：流式
```python
from litellm import completion
import os

os.environ['MISTRAL_API_KEY'] = ""
response = completion(
    model="mistral/mistral-tiny", 
    messages=[
       {"role": "user", "content": "hello from litellm"}
   ],
    stream=True
)

for chunk in response:
    print(chunk)
```



## 通过 LiteLLM 代理使用

### 1. 在 config.yaml 中配置 Mistral 模型

```yaml
model_list:
  - model_name: mistral-small-latest
    litellm_params:
      model: mistral/mistral-small-latest
      api_key: "os.environ/MISTRAL_API_KEY" # ensure you have `MISTRAL_API_KEY` in your .env
```

### 2. 启动代理

```
litellm --config config.yaml
```

### 3. 测试


<Tabs>
<TabItem value="Curl" label="Curl 请求">

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
--header 'Content-Type: application/json' \
--data ' {
      "model": "mistral-small-latest",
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

response = client.chat.completions.create(model="mistral-small-latest", messages = [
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
    model = "mistral-small-latest",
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

## 支持的模型

:::info
此处 https://docs.mistral.ai/platform/endpoints 列出的所有模型均受支持。我们会在[这里](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)持续维护模型列表、价格、Token 窗口等信息。

:::


| 模型名称     | 函数调用                                                | 推理支持 |
|----------------|--------------------------------------------------------------|-------------------|
| Mistral Small  | `completion(model="mistral/mistral-small-latest", messages)` | 否 |
| Mistral Medium | `completion(model="mistral/mistral-medium-latest", messages)`| 否 |
| Mistral Large 2  | `completion(model="mistral/mistral-large-2407", messages)` | 否 |
| Mistral Large Latest  | `completion(model="mistral/mistral-large-latest", messages)` | 否 |
| **Magistral Small**  | `completion(model="mistral/magistral-small-2506", messages)` | 是 |
| **Magistral Medium** | `completion(model="mistral/magistral-medium-2506", messages)`| 是 |
| Mistral 7B     | `completion(model="mistral/open-mistral-7b", messages)`      | 否 |
| Mixtral 8x7B   | `completion(model="mistral/open-mixtral-8x7b", messages)`    | 否 |
| Mixtral 8x22B  | `completion(model="mistral/open-mixtral-8x22b", messages)`   | 否 |
| Codestral      | `completion(model="mistral/codestral-latest", messages)`     | 否 |
| Mistral NeMo      | `completion(model="mistral/open-mistral-nemo", messages)`     | 否 |
| Mistral NeMo 2407      | `completion(model="mistral/open-mistral-nemo-2407", messages)`     | 否 |
| Codestral Mamba      | `completion(model="mistral/open-codestral-mamba", messages)`     | 否 |
| Codestral Mamba    | `completion(model="mistral/codestral-mamba-latest"", messages)`     | 否 |

## 函数调用（Function Calling）

```python
from litellm import completion

# set env
os.environ["MISTRAL_API_KEY"] = "your-api-key"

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
                    "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]},
                },
                "required": ["location"],
            },
        },
    }
]
messages = [{"role": "user", "content": "What's the weather like in Boston today?"}]

response = completion(
    model="mistral/mistral-large-latest",
    messages=messages,
    tools=tools,
    tool_choice="auto",
)
# Add any assertions, here to check response args
print(response)
assert isinstance(response.choices[0].message.tool_calls[0].function.name, str)
assert isinstance(
    response.choices[0].message.tool_calls[0].function.arguments, str
)
```

## 推理

Mistral 本身并不直接支持推理，而是建议在其 magistral 模型上配合特定的[系统提示词](https://docs.mistral.ai/capabilities/reasoning/)使用。设置 `reasoning_effort` 参数后，LiteLLM 会把这段系统提示词前置到请求中。

如果请求中已带有系统消息，LiteLLM 会把两者作为一个系统消息列表一并发送（开启 `litellm._turn_on_debug()` 即可验证）。

### 支持的模型

| 模型名称     | 函数调用                                                |
|----------------|--------------------------------------------------------------|
| Magistral Small  | `completion(model="mistral/magistral-small-2506", messages)` |
| Magistral Medium | `completion(model="mistral/magistral-medium-2506", messages)`|

### 使用推理强度参数

`reasoning_effort` 参数控制模型在推理上投入多少精力，配合 magistral 模型使用。

```python
from litellm import completion
import os

os.environ['MISTRAL_API_KEY'] = "your-api-key"

response = completion(
    model="mistral/magistral-medium-2506",
    messages=[
        {"role": "user", "content": "What is 15 multiplied by 7?"}
    ],
    reasoning_effort="medium"  # Options: "low", "medium", "high"
)

print(response)
```

### 带系统消息的示例

如果你已经有系统消息，LiteLLM 会把推理指引前置进去：

```python
response = completion(
    model="mistral/magistral-medium-2506",
    messages=[
        {"role": "system", "content": "You are a helpful math tutor."},
        {"role": "user", "content": "Explain how to solve quadratic equations."}
    ],
    reasoning_effort="high"
)

# The system message becomes:
# "When solving problems, think step-by-step in <think> tags before providing your final answer...
#  
#  You are a helpful math tutor."
```

### 通过 LiteLLM 代理使用

也可以通过 LiteLLM 代理来使用推理能力：

<Tabs>
<TabItem value="Curl" label="Curl 请求">

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
--header 'Content-Type: application/json' \
--data '{
      "model": "magistral-medium-2506",
      "messages": [
        {
          "role": "user",
          "content": "What is the square root of 144? Show your reasoning."
        }
      ],
      "reasoning_effort": "medium"
    }'
```
</TabItem>
<TabItem value="openai" label="OpenAI v1.0.0+">

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

response = client.chat.completions.create(
    model="magistral-medium-2506", 
    messages=[
        {
            "role": "user",
            "content": "Calculate the area of a circle with radius 5. Show your work."
        }
    ],
    reasoning_effort="high"
)

print(response)
```
</TabItem>
</Tabs>

### 重要说明

- **模型兼容性**：推理参数仅对 magistral 模型生效
- **向后兼容性**：非 magistral 模型会忽略推理参数，照常工作

## 语音转写

可以使用 Mistral 的 Voxtral 模型，通过 `litellm.transcription()` 进行语音转写（audio transcription）。

### SDK 用法

```python
from litellm import transcription
import os

os.environ["MISTRAL_API_KEY"] = ""

audio_file = open("path/to/audio.wav", "rb")

response = transcription(
    model="mistral/voxtral-mini-latest",
    file=audio_file,
)

print(response.text)
```

### 使用可选参数

```python
response = transcription(
    model="mistral/voxtral-mini-latest",
    file=audio_file,
    language="en",
    temperature=0.0,
    response_format="json",
)
```

### Mistral 专属参数

除 OpenAI 兼容参数外，Mistral 还支持以下额外参数：

| 参数 | 类型 | 说明 |
|-----------|------|-------------|
| `diarize` | `bool` | 启用说话人分离（diarization） |

```python
response = transcription(
    model="mistral/voxtral-mini-latest",
    file=audio_file,
    diarize=True,
)
```

### 通过 LiteLLM 代理使用

```yaml
model_list:
  - model_name: voxtral
    litellm_params:
      model: mistral/voxtral-mini-latest
      api_key: os.environ/MISTRAL_API_KEY
    model_info:
      mode: audio_transcription
```

```bash
litellm --config /path/to/config.yaml
```

```bash
curl --location 'http://0.0.0.0:4000/v1/audio/transcriptions' \
--header "Authorization: Bearer $LITELLM_API_KEY" \
--form 'file=@"audio.wav"' \
--form 'model="voxtral"'
```

## 文本转语音

Mistral 的 Voxtral 文本转语音（TTS）模型通过 `litellm.speech()` 和代理的 `/v1/audio/speech` 路由把文本变成音频。`mistral/voxtral-mini-tts-2603` 与 `mistral/voxtral-mini-tts-latest` 均受支持 <SinceVersion v="1.102.0" />。

### SDK 用法

```python
from litellm import speech
import os

os.environ["MISTRAL_API_KEY"] = ""

response = speech(
    model="mistral/voxtral-mini-tts-2603",
    input="The quick brown fox jumped over the lazy dog.",
    voice="alloy",
)

response.write_to_file("speech.mp3")
```

### 音色

`voice` 既可以是 OpenAI 音色名，也可以是 Mistral 原生音色 ID。LiteLLM 把下面六个 OpenAI 名称映射到 Mistral 音色，使用这些名称的集成无需任何改动即可继续工作：

| OpenAI 音色 | Mistral 音色        |
|-------------|---------------------|
| `alloy`     | `en_paul_neutral`   |
| `echo`      | `gb_oliver_neutral` |
| `fable`     | `en_paul_cheerful`  |
| `onyx`      | `en_paul_confident` |
| `nova`      | `gb_jane_sarcasm`   |
| `shimmer`   | `gb_jane_sarcasm`   |

其他取值会原样透传给 Mistral，因此 `en_paul_excited` 这样的原生 ID 可以直接使用。`coral`、`ash` 等较新的 OpenAI 音色不在映射范围内，Mistral 对它们和对任何不认识的音色一样，返回 404 `invalid_voice` 错误。`nova` 和 `shimmer` 都映射到同一个带讽刺语气的音色，想要中性的女声请直接传 `gb_jane_neutral`。`GET https://api.mistral.ai/v1/audio/voices?limit=100` 会列出你的账号可用的音色；该端点分页返回，省略 `limit` 时返回 10 个音色。

### 响应格式

`response_format` 接受 `mp3`、`wav`、`pcm`、`flac` 和 `opus`，省略时默认为 `mp3`。LiteLLM 会把响应的 `content-type` 设成与你要求的格式一致：`opus` 以 `audio/ogg` 返回，其余四种分别以 `audio/mpeg`、`audio/wav`、`audio/pcm` 和 `audio/flac` 返回。OpenAI 的 `aac` 格式不受支持，Mistral 会以 422 拒绝它。Mistral 的 `pcm` 是 24 kHz 单声道的原始 32 位浮点小端采样，而不是 OpenAI 的 `pcm` 返回的 16 位有符号采样，请按 float32 读取，或者改用 `wav`。

### 音色克隆

把一个 base64 编码的音频样本作为 `ref_audio` 传入，Voxtral 就会用样本中的声音朗读输入内容：

```python
import base64
from litellm import speech

with open("sample.wav", "rb") as sample:
    ref_audio = base64.b64encode(sample.read()).decode()

response = speech(
    model="mistral/voxtral-mini-tts-2603",
    input="This sentence comes back in the sampled voice.",
    ref_audio=ref_audio,
)

response.write_to_file("cloned.mp3")
```

在代理上，把同样的 `ref_audio` 字段放进 `/v1/audio/speech` 的 JSON 请求体即可。当请求还带有 `voice` 时——包括部署上设置的默认 `voice`——Mistral 会使用 `ref_audio`，因此像 OpenAI SDK 这样强制要求 `voice` 的客户端可以随便传一个音色，再通过 `extra_body` 把 `ref_audio` 带上。

### 不支持的参数

Mistral 的语音 API 会以 422 拒绝 `speed` 和 `instructions`，所以 LiteLLM 会在发送请求前丢弃这两个参数，而不是让调用失败。即使传了其中一个，调用仍会返回音频，只是按 Mistral 接受的参数生成。

### 通过 LiteLLM 代理使用

```yaml
model_list:
  - model_name: voxtral-tts
    litellm_params:
      model: mistral/voxtral-mini-tts-2603
      api_key: os.environ/MISTRAL_API_KEY
```

```bash
litellm --config /path/to/config.yaml
```

```bash
curl --location 'http://0.0.0.0:4000/v1/audio/speech' \
--header "Authorization: Bearer $LITELLM_API_KEY" \
--header 'Content-Type: application/json' \
--data '{
    "model": "voxtral-tts",
    "input": "The quick brown fox jumped over the lazy dog.",
    "voice": "alloy"
}' \
--output speech.mp3
```

### 成本追踪

Voxtral TTS 按输入字符计费，费率取自[模型成本表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)中的 `input_cost_per_character`。LiteLLM 统计 `input` 中的非空白字符，因此一个含 2 个空格的 19 字符句子会按 17 个字符记账。Mistral 自己的字符计量通过 `x-ratelimit-input-characters-query-cost` 响应头上报，它会把空格也算进去，所以只要 `input` 含有空白字符，LiteLLM 追踪到的花费就低于 Mistral 计量的数字。

## Token 计数

<SinceVersion v="1.111.0" />

LiteLLM 通过 Mistral 的 `/v1/responses/input_tokens` 端点，为 Mistral 模型提供上游原生的 token 计数。用法与细节见 [Token 计数](../count_tokens.md)。

部署在 Azure 上的 Mistral（配置了 Azure 的 `api_base`、设置了 `MISTRAL_AZURE_API_BASE`，或仅设置了 `MISTRAL_AZURE_API_KEY`）则改用 LiteLLM 的本地分词器计数，提示词和 Azure 密钥都不会发往 `api.mistral.ai`。

```python
import asyncio
import litellm

async def main():
    result = await litellm.acount_tokens(
        model="mistral/mistral-large-4",
        messages=[{"role": "user", "content": "Hello, how are you?"}],
    )
    print(f"Token count: {result.total_tokens}")
    print(f"Tokenizer: {result.tokenizer_type}")  # "mistral_api"

asyncio.run(main())
```

## 文件与批处理 API

LiteLLM 会把 OpenAI 兼容的 `/v1/files` 与 `/v1/batches` 端点路由到 Mistral 的文件与批处理 API。完整流程和成本追踪（cost tracking）参见 [Mistral AI Batch API](./mistral_batches)。

## 使用示例：嵌入
```python
from litellm import embedding
import os

os.environ['MISTRAL_API_KEY'] = ""
response = embedding(
    model="mistral/mistral-embed",
    input=["good morning from litellm"],
)
print(response)
```


## 支持的模型
此处 https://docs.mistral.ai/platform/endpoints 列出的所有模型均受支持

| 模型名称               | 函数调用                                                                                                                                                      |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Mistral Embeddings | `embedding(model="mistral/mistral-embed", input)` | 


