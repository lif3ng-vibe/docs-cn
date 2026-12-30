---
title: "通过 LiteLLM 使用 Cloudflare Workers AI API"
sidebar_label: "Cloudflare Workers AI"
description: "通过 LiteLLM Python SDK 调用 Llama 2、CodeLlama 等 Cloudflare Workers AI 对话模型，支持流式、Clef 决策模型与 Clairic 抽取。"
---

# Cloudflare Workers AI

LiteLLM 通过 Python SDK 使用 `cloudflare/` 前缀以及你的 `CLOUDFLARE_API_KEY` 与 `CLOUDFLARE_ACCOUNT_ID` 调用 Cloudflare Workers AI 的对话与决策模型，支持流式。

https://developers.cloudflare.com/workers-ai/models/text-generation/

## 对话与决策模型端点

Cloudflare Workers AI 对对话补全与决策模型使用不同的端点：

| 模型类型 | Workers AI 端点 | 请求形状 |
| --- | --- | --- |
| 对话补全 | `/ai/v1/chat/completions` | OpenAI 兼容的 `model` 与 `messages` |
| Decisions（Clef） | `/ai/run/{model}` | Workers AI 原生的 `state`、带类型的问题 `questions`、受支持模型可选的 `images`，以及 `@cf/cloudflare/clef-omni` 可选的[音频与视频剪辑](../decisions.md#音频与视频输入) |

两条路径都遵循 `https://api.cloudflare.com/client/v4/accounts/{account_id}`。

对话补全方面，LiteLLM 默认使用以 `/ai/v1` 结尾的 `api_base`。如果你提供的对话 `api_base` 以 `/ai/run` 结尾，LiteLLM 会记录一条警告并把它改写为 `/ai/v1`。

对 `@cf/cloudflare/clef`、`@cf/cloudflare/clef-flash`、`@cf/cloudflare/clef-omni` 这类决策模型，LiteLLM 使用原生的 `/ai/run/{model}` 端点。这些模型仍然必须走 `/ai/run` 路径。显式配置时，请为决策部署保留一个以 `/ai/run` 结尾的独立 `api_base`；不要为了与对话部署保持一致而把它改成 `/ai/v1`。

Clef 模型不接受通过 `/ai/v1/chat/completions` 传入的对话 `messages`。这些模型请使用 LiteLLM 的 decisions API；LiteLLM 会把决策请求转换成 Cloudflare 的原生格式。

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

## Clairic 抽取

[Clairic](https://developers.cloudflare.com/workers-ai/models/clairic/) 是 Cloudflare 的带类型抽取（extraction）模型。以 `cloudflare/@cf/cloudflare/clairic` 或 `cloudflare/clairic` 调用，使用同样的 `CLOUDFLARE_API_KEY` 与 `CLOUDFLARE_ACCOUNT_ID`，走代理的 `/v1/extraction` 路由或 `litellm.extraction`。请求与响应格式、报错和定价见 [/v1/extraction](../extraction.md)。 <SinceVersion v="1.108.0" />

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

