---
title: "Gradium 文本转语音 API 搭配 LiteLLM"
sidebar_label: "Gradium"
description: "通过 Python SDK 或 AI 网关在 /v1/audio/speech 上用 Gradium 生成语音，支持 OpenAI 音色映射、区域端点与按字符成本追踪。"
---

# Gradium

<SinceVersion v="1.112.0" />

Gradium 是一家语音 AI 提供商。LiteLLM 通过 OpenAI 兼容的 `/audio/speech` 端点调用 Gradium 的文本转语音 API，因此既有 OpenAI 客户端无需改动代码即可使用。

| 属性 | 详情 |
|----------|---------|
| 描述 | 使用 Gradium 的语音 AI 模型把文本转换为自然流畅的语音。 |
| LiteLLM 上的提供商路由 | `gradium/` |
| 提供商文档 | [Gradium TTS ↗](https://docs.gradium.ai/api-reference/endpoint/tts-post) |
| 支持的端点 | `/audio/speech` |

## 模型

使用 `gradium/default` 表示 Gradium 的默认模型，或用 `gradium/gradium-tts-beta` 表示 beta 模型。`gradium/` 之后的任何其他名称都会作为 `model_name` 原样转发给 Gradium。成本表中已收录 `gradium/default` 与 `gradium/gradium-tts-beta` 的价格。

## 凭证与区域

LiteLLM 不读取任何 Gradium 环境变量，也没有默认区域。每个部署或每次调用都必须同时设置 `api_key` 与 `api_base`。密钥会以 `x-api-key` 请求头发往上游。

| API 地址 | 区域 |
|----------|--------|
| `https://api.gradium.ai` | 就近区域 |
| `https://eu.api.gradium.ai` | 欧洲 |
| `https://us.api.gradium.ai` | 美国 |

Gradium 自己的文档在这些主机上显示的末尾 `/api` 在这里是可选的，所以 `https://eu.api.gradium.ai` 与 `https://eu.api.gradium.ai/api` 指向同一端点。在 LiteLLM 管理界面的 Add Model 表单中添加 Gradium 模型时，API Base 字段是一个下拉框，内含上述三个地址。

## 快速上手

### LiteLLM Python SDK

```python showLineNumbers title="Generate speech with the SDK"
import os
from pathlib import Path

import litellm

response = litellm.speech(
    model="gradium/default",
    input="the quick brown fox jumped over the lazy dogs",
    voice="alloy",
    response_format="wav",
    api_key=os.environ["GRADIUM_API_KEY"],
    api_base="https://eu.api.gradium.ai",
)
response.write_to_file(Path("speech.wav"))
```

异步代码可使用 `litellm.aspeech`，参数相同。

### LiteLLM 代理

#### 1. 配置代理

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: gradium-tts
    litellm_params:
      model: gradium/default
      api_key: os.environ/GRADIUM_API_KEY
      api_base: https://eu.api.gradium.ai

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

`os.environ/GRADIUM_API_KEY` 告诉代理在加载配置时从该变量读取密钥。变量名可以自定。

#### 2. 启动代理

```bash showLineNumbers title="Start LiteLLM proxy server"
export GRADIUM_API_KEY="your-gradium-api-key"
export LITELLM_MASTER_KEY="sk-your-master-key"
litellm --config config.yaml
```

#### 3. 生成语音

```bash showLineNumbers title="curl"
curl http://localhost:4000/v1/audio/speech \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gradium-tts",
    "input": "the quick brown fox jumped over the lazy dogs",
    "voice": "alloy",
    "response_format": "wav"
  }' \
  --output speech.wav
```

## 流式

在请求体中设置 `stream: true`，或在 SDK 中设置 `stream=True`，即可在 Gradium 发送音频的同时转发给客户端。不设置时，LiteLLM 会缓冲整段音频并在一次响应中返回。

## 音色

OpenAI 音色名 `alloy`、`ash`、`ballad`、`coral`、`echo`、`fable`、`nova`、`onyx`、`sage`、`shimmer`、`verse`、`marin` 与 `cedar` 会映射到 Gradium 目录中的英文音色，选取时尽量匹配对应 OpenAI 音色的性别。任何其他取值都会作为原始音色 ID 发给 Gradium，因此你可以把任意 Gradium 音色的 ID（包括其他语言的音色，以及自定义或克隆音色）作为 `voice` 传入。法语文本请从 Gradium 音色库中挑选一个法语音色并传入其 ID。缺少 voice 的请求会返回 400。

## 响应格式

| `response_format` | Gradium `output_format` |
|-------------------|-------------------------|
| `wav`（默认） | `wav` |
| `pcm` | `pcm_24000`（24 kHz） |
| `opus` | `opus` |

Gradium 自己的格式名同样接受并原样转发，包括 `ulaw_8000`、`mulaw_8000`、`alaw_8000`、`pcm_8000`、`pcm_16000`、`pcm_22050`、`pcm_24000`、`pcm_44100` 与 `pcm_48000`。

## 不支持的参数

Gradium 没有 mp3、aac 或 flac 编码器，这些格式会返回 400，而不是返回格式标注有误导性的音频。`instructions`，以及除 OpenAI 默认值 `1.0` 之外的任何 `speed`，在 Gradium 端点上都没有对应物，因此同样返回 400。要调整语速，请使用 Gradium 自己的 `padding_bonus` 设置，见下文说明。

设置 [`drop_params`](../completion/drop_params.md) 可改为丢弃这些参数。被丢弃的格式会回退到 wav。你可以在单次调用上设置（SDK 中传 `drop_params=True`，或请求体中传 `"drop_params": true`）、在部署上设置（`litellm_params` 下的 `drop_params: true`），或对所有模型生效（`litellm.drop_params = True`，或代理配置 `litellm_settings` 下的 `drop_params: true`）。

## Gradium 设置

在请求体中传入 Gradium 的 `json_config`，LiteLLM 会原样转发给 Gradium。例如 `padding_bonus` 控制语速：负值更快，正值更慢，详见 [Gradium 的语音设置](https://docs.gradium.ai/guides/voice-settings)。

```bash showLineNumbers title="Speak faster"
curl http://localhost:4000/v1/audio/speech \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gradium-tts",
    "input": "the quick brown fox jumped over the lazy dogs",
    "voice": "alloy",
    "response_format": "wav",
    "json_config": {"padding_bonus": -2.0}
  }' \
  --output speech.wav
```

在 SDK 中，把 `json_config={"padding_bonus": -2.0}` 传给 `litellm.speech`。使用 OpenAI 客户端时，放入 `extra_body`。

## 成本追踪

Gradium 对每个输入字符（含空格）收取 1 个 credit，LiteLLM 也按同样的字符数计费。成本表把 `gradium/default` 与 `gradium/gradium-tts-beta` 按 XS 套餐的附加 credit 费率定价，即每 10 万 credit 7 美元，合每字符 0.00007 美元。

更大的套餐每 credit 更便宜，Pro Voice Clone 音色按每字符 1.2 credit 计费。目前 LiteLLM 对两者都按 XS 费率计费，因为部署的 `input_cost_per_character` 尚不影响语音调用的成本。此外 Gradium 的响应也不会说明使用的是哪类音色，LiteLLM 因此无法区分克隆音色与目录音色。
