---
title: "通过 LiteLLM 使用 Cloudflare Workers AI API"
sidebar_label: "Cloudflare Workers AI"
description: "通过 LiteLLM Python SDK 调用 Llama 2、CodeLlama 等 Cloudflare Workers AI 对话模型，支持流式、Clef 决策模型与 Clairic 抽取。"
---

# Cloudflare Workers AI

LiteLLM 通过 Python SDK 使用 `cloudflare/` 前缀以及你的 `CLOUDFLARE_API_KEY` 与 `CLOUDFLARE_ACCOUNT_ID` 调用 Cloudflare Workers AI 的对话与决策模型，支持流式。

https://developers.cloudflare.com/workers-ai/models/text-generation/

## API 密钥
```python
# env variable
os.environ['CLOUDFLARE_API_KEY'] = "3dnSGlxxxx"
os.environ['CLOUDFLARE_ACCOUNT_ID'] = "03xxxxx"
```

## 使用示例
```python
from litellm import completion
import os

os.environ['CLOUDFLARE_API_KEY'] = "3dnSGlxxxx"
os.environ['CLOUDFLARE_ACCOUNT_ID'] = "03xxxxx"

response = completion(
    model="cloudflare/@cf/meta/llama-2-7b-chat-int8",
    messages=[
       {"role": "user", "content": "hello from litellm"}
   ],
)
print(response)
```

## 使用示例（流式）
```python
from litellm import completion
import os

os.environ['CLOUDFLARE_API_KEY'] = "3dnSGlxxxx"
os.environ['CLOUDFLARE_ACCOUNT_ID'] = "03xxxxx"

response = completion(
    model="cloudflare/@hf/thebloke/codellama-7b-instruct-awq",
    messages=[
       {"role": "user", "content": "hello from litellm"}
   ],
    stream=True
)

for chunk in response:
    print(chunk)
```

## 支持的模型
凡在 https://developers.cloudflare.com/workers-ai/models/text-generation/ 列出的模型均受支持。

| 模型名称                           | 调用方式                                                 |
|-----------------------------------|----------------------------------------------------------|
| @cf/meta/llama-2-7b-chat-fp16     | `completion(model="mistral/mistral-tiny", messages)`    |
| @cf/meta/llama-2-7b-chat-int8     | `completion(model="mistral/mistral-small", messages)`   |
| @cf/mistral/mistral-7b-instruct-v0.1 | `completion(model="mistral/mistral-medium", messages)` |
| @hf/thebloke/codellama-7b-instruct-awq | `completion(model="codellama/codellama-medium", messages)` |

## 图像生成

<SinceVersion v="1.114.0" />

LiteLLM 通过 `litellm.image_generation()` 与代理的 `/v1/images/generations` 端点支持 Cloudflare Workers AI 文生图模型，使用 `CLOUDFLARE_API_KEY` 与 `CLOUDFLARE_ACCOUNT_ID`（路由到 `/ai/run/{model}`）。

```python
import os
import litellm

os.environ["CLOUDFLARE_API_KEY"] = "your-cloudflare-api-key"
os.environ["CLOUDFLARE_ACCOUNT_ID"] = "your-cloudflare-account-id"

response = litellm.image_generation(
    model="cloudflare/@cf/black-forest-labs/flux-1-schnell",
    prompt="A red fox in a snowy forest",
    size="1024x1024",
)
```

支持的 OpenAI 参数有 `n` 与 `size`（格式为 `<width>x<height>`，映射到 Workers AI 的 `width` 与 `height`），响应会返回 base64 编码的图像数据（`b64_json`）。模型专属的 Workers AI 字段（如 `steps`、`seed` 或 `guidance`）请放入 `extra_body` 传递。

