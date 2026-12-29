---
title: "在 Python 中通过 LiteLLM 调用 OpenRouter API"
sidebar_label: "OpenRouter"
description: "调用任意 OpenRouter 模型，传递 transforms 与 route，生成文本嵌入，用 Gemini 图像模型创建或编辑图像，并通过代理访问 Jev 决策模型。"
---

# OpenRouter
LiteLLM 支持 [OpenRouter](https://openrouter.ai/docs) 的所有文本 / 对话 / 视觉 / 嵌入模型

<a target="_blank" href="https://colab.research.google.com/github/BerriAI/litellm/blob/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/LiteLLM_OpenRouter.ipynb">
  <img src="https://colab.research.google.com/assets/colab-badge.svg" alt="Open In Colab"/>
</a>

## 用法
```python
import os
from litellm import completion

os.environ["OPENROUTER_API_KEY"] = ""
os.environ["OPENROUTER_API_BASE"] = "" # [OPTIONAL] defaults to https://openrouter.ai/api/v1
os.environ["OR_SITE_URL"] = "" # [OPTIONAL]
os.environ["OR_APP_NAME"] = "" # [OPTIONAL]

response = completion(
            model="openrouter/google/palm-2-chat-bison",
            messages=messages,
        )
```

## 通过环境变量配置

在生产环境中，你可以通过环境变量动态配置 base_url：

```python
import os
from litellm import completion

# Configure with environment variables
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_BASE_URL = os.getenv("OPENROUTER_API_BASE", "https://openrouter.ai/api/v1")

# Set environment for LiteLLM
os.environ["OPENROUTER_API_KEY"] = OPENROUTER_API_KEY
os.environ["OPENROUTER_API_BASE"] = OPENROUTER_BASE_URL

response = completion(
    model="openrouter/google/palm-2-chat-bison",
    messages=messages,
    base_url=OPENROUTER_BASE_URL  # Explicitly pass base_url for clarity
)
```

这种方式让配置管理更灵活，能够轻松覆盖开发、预发布、生产等不同环境，也更容易在自托管与云端端点之间切换。

## OpenRouter 对话补全模型
🚨 LiteLLM 支持全部 OpenRouter 模型，传入 `model=openrouter/<your-openrouter-model>` 即可将请求发送到 OpenRouter。全部模型列表见[这里](https://openrouter.ai/models)

| 模型名称                | 函数调用                                       |
|---------------------------|-----------------------------------------------------|
| openrouter/openai/gpt-3.5-turbo | `completion('openrouter/openai/gpt-3.5-turbo', messages)` | `os.environ['OR_SITE_URL']`,`os.environ['OR_APP_NAME']`,`os.environ['OPENROUTER_API_KEY']` |
| openrouter/openai/gpt-3.5-turbo-16k | `completion('openrouter/openai/gpt-3.5-turbo-16k', messages)` | `os.environ['OR_SITE_URL']`,`os.environ['OR_APP_NAME']`,`os.environ['OPENROUTER_API_KEY']` |
| openrouter/openai/gpt-4    | `completion('openrouter/openai/gpt-4', messages)`       | `os.environ['OR_SITE_URL']`,`os.environ['OR_APP_NAME']`,`os.environ['OPENROUTER_API_KEY']` |
| openrouter/openai/gpt-4-32k | `completion('openrouter/openai/gpt-4-32k', messages)` | `os.environ['OR_SITE_URL']`,`os.environ['OR_APP_NAME']`,`os.environ['OPENROUTER_API_KEY']` |
| openrouter/anthropic/claude-2 | `completion('openrouter/anthropic/claude-2', messages)` | `os.environ['OR_SITE_URL']`,`os.environ['OR_APP_NAME']`,`os.environ['OPENROUTER_API_KEY']` |
| openrouter/anthropic/claude-instant-v1 | `completion('openrouter/anthropic/claude-instant-v1', messages)` | `os.environ['OR_SITE_URL']`,`os.environ['OR_APP_NAME']`,`os.environ['OPENROUTER_API_KEY']` |
| openrouter/google/palm-2-chat-bison | `completion('openrouter/google/palm-2-chat-bison', messages)` | `os.environ['OR_SITE_URL']`,`os.environ['OR_APP_NAME']`,`os.environ['OPENROUTER_API_KEY']` |
| openrouter/google/palm-2-codechat-bison | `completion('openrouter/google/palm-2-codechat-bison', messages)` | `os.environ['OR_SITE_URL']`,`os.environ['OR_APP_NAME']`,`os.environ['OPENROUTER_API_KEY']` |
| openrouter/meta-llama/llama-2-13b-chat | `completion('openrouter/meta-llama/llama-2-13b-chat', messages)` | `os.environ['OR_SITE_URL']`,`os.environ['OR_APP_NAME']`,`os.environ['OPENROUTER_API_KEY']` |
| openrouter/meta-llama/llama-2-70b-chat | `completion('openrouter/meta-llama/llama-2-70b-chat', messages)` | `os.environ['OR_SITE_URL']`,`os.environ['OR_APP_NAME']`,`os.environ['OPENROUTER_API_KEY']` |

## 传递 OpenRouter 参数：transforms、models、route
把 `transforms`、`models`、`route` 作为参数传给 `litellm.completion()`

```python
import os
from litellm import completion

os.environ["OPENROUTER_API_KEY"] = ""

response = completion(
            model="openrouter/google/palm-2-chat-bison",
            messages=messages,
            transforms = [""],
            route= ""
        )
```

## 嵌入

```python
from litellm import embedding
import os

os.environ["OPENROUTER_API_KEY"] = "your-api-key"

response = embedding(
    model="openrouter/openai/text-embedding-3-small",
    input=["good morning from litellm", "this is another item"],
)
print(response)
```

## 文本转语音

<SinceVersion v="1.115.0" />

通过 SDK 或代理的 [`POST /v1/audio/speech`](../text_to_speech.md) 路由，使用带 `openrouter/` 前缀的语音模型。在环境中设置 `OPENROUTER_API_KEY`。`input` 传一个字符串，`voice` 传该模型支持的音色 ID 字符串。在上游模型支持的情况下，还可以传入 `response_format`、`speed` 与 `instructions`。

```python
from litellm import speech

audio = speech(
    model="openrouter/google/gemini-3.1-flash-tts-preview",
    input="Hello from LiteLLM.",
    voice="Kore",
    response_format="mp3",
)
audio.stream_to_file("speech.mp3")
```

## 图像生成

OpenRouter 通过部分模型支持图像生成，例如 Google Gemini 的图像生成模型。LiteLLM 会把标准的图像生成请求转换为 OpenRouter 的对话补全格式。

### 支持的参数

- `size`：对应 OpenRouter 的 `aspect_ratio` 格式
  - `1024x1024` → `1:1`（正方形）
  - `1536x1024` → `3:2`（横版）
  - `1024x1536` → `2:3`（竖版）
  - `1792x1024` → `16:9`（宽幅横版）
  - `1024x1792` → `9:16`（长幅竖版）

- `quality`：对应 OpenRouter 的 `image_size` 格式（Gemini 模型）
  - `low` 或 `standard` → `1K`
  - `medium` → `2K`
  - `high` 或 `hd` → `4K`

- `n`：生成图像的数量

### 用法

```python
from litellm import image_generation
import os

os.environ["OPENROUTER_API_KEY"] = "your-api-key"

# Basic image generation
response = image_generation(
    model="openrouter/google/gemini-2.5-flash-image",
    prompt="A beautiful sunset over a calm ocean",
)
print(response)
```

### 带参数的高级用法

```python
from litellm import image_generation
import os

os.environ["OPENROUTER_API_KEY"] = "your-api-key"

# Generate high-quality landscape image
response = image_generation(
    model="openrouter/google/gemini-2.5-flash-image",
    prompt="A serene mountain landscape with a lake",
    size="1536x1024",  # Landscape format
    quality="high",     # High quality (4K)
)

# Access the generated image
image_data = response.data[0]
if image_data.b64_json:
    # Base64 encoded image
    print(f"Generated base64 image: {image_data.b64_json[:50]}...")
elif image_data.url:
    # Image URL
    print(f"Generated image URL: {image_data.url}")
```

### 使用 OpenRouter 专属参数

也可以通过 `image_config` 直接传入 OpenRouter 专属参数：

```python
from litellm import image_generation
import os

os.environ["OPENROUTER_API_KEY"] = "your-api-key"

response = image_generation(
    model="openrouter/google/gemini-2.5-flash-image",
    prompt="A futuristic cityscape at night",
    image_config={
        "aspect_ratio": "16:9",  # OpenRouter native format
        "image_size": "4K"       # OpenRouter native format
    }
)
print(response)
```

### 响应格式

响应遵循 LiteLLM 标准的 ImageResponse 格式：

```python
{
    "created": 1703658209,
    "data": [{
        "b64_json": "iVBORw0KGgoAAAANSUhEUgAA...",  # Base64 encoded image
        "url": None,
        "revised_prompt": None
    }],
    "usage": {
        "input_tokens": 10,
        "output_tokens": 1290,
        "total_tokens": 1300
    }
}
```

### 成本追踪

OpenRouter 会在响应中返回成本信息，LiteLLM 会自动追踪：

```python
response = image_generation(
    model="openrouter/google/gemini-2.5-flash-image",
    prompt="A cute baby sea otter",
)

# Cost is available in the response metadata
print(f"Request cost: ${response._hidden_params['additional_headers']['llm_provider-x-litellm-response-cost']}")
```

## 图像编辑

OpenRouter 通过部分模型支持图像编辑，例如 Google Gemini 的图像模型。LiteLLM 会把图像编辑请求转发到 OpenRouter 的对话补全端点，源图像以 base64 data URL 的形式传入，并携带 `modalities: ["image", "text"]`。

### 支持的模型

| 模型 | 说明 |
|-------|-------------|
| `openrouter/google/gemini-2.5-flash-image` | Gemini 2.5 Flash，支持图像编辑 |

全部可用图像模型见 [OpenRouter 模型列表](https://openrouter.ai/models?modality=image)。

### 支持的参数

| 参数 | OpenRouter 映射 | 说明 |
|-----------|--------------------|-------|
| `size` | `image_config.aspect_ratio` | `1024x1024` → `1:1`, `1536x1024` → `3:2`, `1024x1536` → `2:3`, `1792x1024` → `16:9`, `1024x1792` → `9:16` |
| `quality` | `image_config.image_size` | `low`/`standard` → `1K`, `medium` → `2K`, `high`/`hd` → `4K` |
| `n` | `n` | 图像数量 |

:::note
`quality=high`（4K）仅 `google/gemini-3-pro-image-preview` 与 `google/gemini-3.1-flash-image-preview` 支持；`google/gemini-2.5-flash-image` 模型最高支持到 `medium`（2K）。
:::

### 用法

```python
from litellm import image_edit
import os

os.environ["OPENROUTER_API_KEY"] = "your-api-key"

# Basic image edit
response = image_edit(
    model="openrouter/google/gemini-2.5-flash-image",
    image=open("original_image.png", "rb"),
    prompt="Make the sky a vibrant purple sunset",
)

print(response)
```

### 带参数的高级用法

```python
from litellm import image_edit
import os

os.environ["OPENROUTER_API_KEY"] = "your-api-key"

# Edit with size and quality parameters
response = image_edit(
    model="openrouter/google/gemini-2.5-flash-image",
    image=open("photo.png", "rb"),
    prompt="Add northern lights to the sky",
    size="1536x1024",   # Maps to aspect_ratio 3:2
    quality="high",      # Maps to image_size 4K
)

# Access the edited image
image_data = response.data[0]
if image_data.b64_json:
    import base64
    with open("edited.png", "wb") as f:
        f.write(base64.b64decode(image_data.b64_json))
```

### 多图编辑

```python
from litellm import image_edit
import os

os.environ["OPENROUTER_API_KEY"] = "your-api-key"

response = image_edit(
    model="openrouter/google/gemini-2.5-flash-image",
    image=[
        open("scene.png", "rb"),
        open("style_reference.png", "rb"),
    ],
    prompt="Blend the reference style into the scene",
)

print(response)
```

## Decisions（Jev）{#decisions-jev}

OpenRouter 在其 Decisions API（`POST https://openrouter.ai/api/alpha/decisions`）上提供 TypeSafe 的 Jev 决策模型，并在 `/chat/completions` 上拒绝这类调用。LiteLLM 代理有两条途径访问该 API。

### 通过 `/v1/systemone` 与 `/v1/decisions`

给 `model_list` 加上带 `openrouter/` 前缀的模型即可。此后它会像其他部署一样经过路由器，因此能获得负载均衡、回退和按部署配置的密钥，你可以用 System One 请求体在 [`/v1/systemone`](../decisions.md#v1systemone) 上调用它，或用 OpenAI Decisions 请求体在 [`/v1/decisions`](../decisions.md#v1decisions) 上调用。

```yaml showLineNumbers
model_list:
  - model_name: jev
    litellm_params:
      model: openrouter/typesafe/jev-1.14
      api_key: os.environ/OPENROUTER_API_KEY
```

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/systemone' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "jev",
  "state": "The sky is blue on a clear day.",
  "questions": {"blue": {"type": "noul", "instructions": "Is the sky described as blue?"}}
}'
```

从 v1.104.3 起，花费取 OpenRouter 返回的 `usage.cost`。LiteLLM 会通过 `x-litellm-response-cost` 响应头把它返回，并写入花费日志。更早的版本没有 `jev-1.14` 的价格，`v1.105.0-rc.3` 和 `v1.106.0` 的 dev 构建同样不读取 `usage.cost`。请求格式与支持的特性见 [Decisions](../decisions.md)。

### 通过 `/openrouter` 透传

`/openrouter/{path}` 会把请求体原样发给 OpenRouter。它使用的密钥来自 `model_list` 中第一个设置了 `use_in_pass_through: true` 且有密钥的 OpenRouter 部署（`openrouter/` 模型或 `custom_llm_provider: openrouter`），密钥取其 `api_key` 或其 `litellm_credential_name` 中的密钥；没有任何部署满足条件时，则取 `OPENROUTER_API_KEY`。请求总是发往 `OPENROUTER_API_BASE`，绝不会发往该部署的 `api_base`。当你手上已有 OpenRouter Decisions 请求体且不需要路由时，就用这种方式。该功能在 v1.104.0 及之后版本可用，在 v1.101.1、v1.102.1 及这两条线的后续补丁版本上也可用，但所有 v1.103 版本都没有。

路径相对于 `https://openrouter.ai/api`，也就是 `OPENROUTER_API_BASE` 去掉末尾 `/v1` 之后的部分。因此 Decisions API 就是 `/openrouter/alpha/decisions`。不要在路径里加 `/api`：`/openrouter/api/alpha/decisions` 会指向 `https://openrouter.ai/api/api/alpha/decisions`，OpenRouter 会以 404 回应。

带 `models` 列表的虚拟密钥（virtual key）必须把请求体中的模型名 `typesafe/jev-1.14` 列进该列表才能调用透传；`model_list` 里的 `jev` 这类别名不够，调用会得到 403。

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/openrouter/alpha/decisions' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "typesafe/jev-1.14",
  "state": "The sky is blue on a clear day.",
  "questions": {"blue": {"type": "noul", "instructions": "Is the sky described as blue?"}}
}'
```

响应

```json
{
  "model": "typesafe/jev-1.14-20261014",
  "answers": {"blue": {"type": "noul", "noul": 0.99}},
  "usage": {"input_tokens": 282, "output_tokens": 20, "cost": 0.000011844},
  "id": "gen-dec-1792543634-CgEHGExRXfbzgBwKxiWf",
  "provider": "TypeSafe"
}
```

LiteLLM 会按 OpenRouter 返回的带版本模型名记录每次 `/alpha/decisions` 调用，例如 `openrouter/typesafe/jev-1.14-20261014`。从 v1.104.3 起，花费取响应中的 `usage.cost`，更早的版本没有 `jev-1.14` 的价格。`v1.105.0` 的 dev 构建与候选版本以及 `v1.106.0` 的 dev 构建同样不读取 `usage.cost`。对其他 `/openrouter` 路径（如 `/openrouter/v1/chat/completions`）的调用会被转发，但记录 0 美元花费，因此预算不会把它们计入。
