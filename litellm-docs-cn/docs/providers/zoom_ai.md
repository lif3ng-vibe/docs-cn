---
title: "Zoom AI Services 语音转文字搭配 LiteLLM"
sidebar_label: "Zoom AI Services"
description: "在 LiteLLM AI 网关上用 litellm.transcription() 或 OpenAI 兼容的 /audio/transcriptions 端点，通过 Zoom Scribe 转写音频。"
---

# Zoom AI Services

<SinceVersion v="1.114.0" />

LiteLLM 支持 Zoom Scribe Fast（Zoom AI Services 中的同步文件转写 API）。

| 属性 | 详情 |
|-------|-------|
| 描述 | Zoom Scribe 转写已录制的音频，提供说话人标签、词级时间戳以及可选的文本润色。 |
| LiteLLM 上的提供商路由 | `zoom_ai/` |
| 支持的模型 | `zoom_ai/zoom-scribe-en`、`zoom_ai/zoom-scribe-en-pro`、`zoom_ai/zoom-scribe-multilingual`、`zoom_ai/whisper`、`zoom_ai/auto`，以及单语言模型 `zoom_ai/zoom-scribe-ar`、`-de`、`-es`、`-fr`、`-it`、`-ja`、`-ko`、`-pt`、`-zh` |
| 提供商文档 | [Zoom Scribe API ↗](https://developers.zoom.us/docs/ai-services/scribe/) |
| 支持的 OpenAI 端点 | `/audio/transcriptions` |

把 `ZOOM_AI_API_KEY` 设为你的 Zoom AI Services 密钥，或传入 `api_key`。要使用其他主机，请设置 `ZOOM_AI_API_BASE` 或传入 `api_base`。LiteLLM 会在其后追加 `/scribe/transcribe`，默认主机为 `https://api.zoom.us/v2/aiservices`。

`zoom_ai/auto` 允许 Scribe 自行选择模型。不带 `language` 时，LiteLLM 需要先让 Scribe 判定语言，再运行该语言的模型。只有几秒钟的音频片段可能被误判成错误的语言，因此这种场景下你需要传入 `language`，或者对短片段使用 `zoom-scribe-multilingual`。LiteLLM 会按 Scribe 声明实际运行的模型为每次调用计价，按音频的计费秒数收费；若该模型没有独立定价，则按 Fast 费率计价，因为 Scribe 的自动选择只会挑标准模型。

只要开启这些功能，说话人分离（diarisation）与语言检测就会按秒在模型费率之外额外计费。只要 Scribe 返回了 `polished_text`，文本润色也按同样方式计费。当你传入 `language_detection`（值为 `once` 或 `continuous`），或在未指定 `language` 与文本润色的情况下运行 `zoom-scribe-multilingual` 或 `auto` 时，语言检测处于开启状态。

文本润色只支持英语，且 Scribe 无法把它与语言检测同时使用。因此在 `text_polishing=True` 且未指定 `language` 时，LiteLLM 会直接关闭语言检测，Scribe 会把音频按英语转写。用非英语的 `language` 或非英语模型做润色会收到 Zoom 返回的 400。

Scribe 一次性接收整段录音，上传过大时会返回 413。30 分钟的录音转成 MP3 约 7MB 可以正常处理，同一段音频若是 80MB 的 WAV 则会收到 413，因此长录音应压缩为 MP3、M4A 或 WebM。

## 快速上手

```python
import os
from pathlib import Path

import litellm

os.environ["ZOOM_AI_API_KEY"] = ""

audio = Path("meeting.wav")
result = litellm.transcription(model="zoom_ai/zoom-scribe-en", file=audio)
print(result.text)

detailed = litellm.transcription(
    model="zoom_ai/zoom-scribe-en",
    file=audio,
    response_format="diarized_json",
    text_polishing=True,
)
for segment in detailed.segments:
    print(segment.get("speaker"), segment["text"])
print(getattr(detailed, "polished_text", None))
```

当 Scribe 未能完成文本润色时，响应中不会出现 `polished_text`。

## LiteLLM 代理用法

保存为 `config.yaml`，设置 `ZOOM_AI_API_KEY` 与 `LITELLM_MASTER_KEY`，然后用 `litellm --config config.yaml` 启动代理。

```yaml
model_list:
  - model_name: zoom-scribe
    litellm_params:
      model: zoom_ai/zoom-scribe-en
      api_key: os.environ/ZOOM_AI_API_KEY
    model_info:
      mode: audio_transcription
  - model_name: zoom-scribe-auto
    litellm_params:
      model: zoom_ai/auto
      api_key: os.environ/ZOOM_AI_API_KEY
    model_info:
      mode: audio_transcription

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

用 curl 发送一段录音。

```bash
curl http://localhost:4000/v1/audio/transcriptions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -F model=zoom-scribe \
  -F file=@meeting.wav \
  -F response_format=verbose_json
```

也可以使用 OpenAI SDK，把 Scribe 自己的选项放进 `extra_body`。

```python
import os
from pathlib import Path

from openai import OpenAI

client = OpenAI(base_url="http://localhost:4000/v1", api_key=os.environ["LITELLM_MASTER_KEY"])
result = client.audio.transcriptions.create(
    model="zoom-scribe-auto",
    file=Path("meeting.wav"),
    response_format="verbose_json",
    extra_body={"vocabulary": ["LiteLLM"]},
)
print(result.text)
```

## 参数与响应

`language` 接受两位字母代码或区域设置（如 `en`、`en-US`），LiteLLM 会把两位字母代码作为其区域设置发送。不传 `language` 时，单语言模型（如 `zoom-scribe-fr`）会使用自己的语言。`zoom-scribe-multilingual` 会持续检测语言，除非开启了文本润色；`zoom_ai/whisper` 不做检测、一律按英语转写，所以请把 `language` 传给 Whisper。

`response_format` 接受 `json`、`text`、`verbose_json`、`diarized_json`、`srt` 与 `vtt`。`diarized_json` 会开启说话人标签；`srt`/`vtt` 会基于词级时间戳生成字幕，并在说话人变化处新建一条字幕。其他格式会返回 400，若设置了 `drop_params` 则被直接丢弃。要在 `verbose_json` 或 `diarized_json` 中获得词级时间戳，请传 `timestamp_granularities=["word"]`。

LiteLLM 会把这些 Scribe 选项透传给 Zoom：`diarization`、`word_time_offsets`、`channel_separation` 与 `profanity_filter` 接受布尔值；`segmentation_mode` 与 `vocabulary_id` 接受字符串；`vocabulary` 接受需要加权提升的短语列表；`language_detection` 接受模式（如 `continuous`）或 Scribe 的完整 JSON 对象；`text_polishing=True` 会在原始 `text` 之外附上一份润色后的 `polished_text`。

`json` 返回 `text` 与 `usage`，`text` 只返回转写文本。`verbose_json` 还会返回 `duration`、Scribe 报告时的 `language`、带数字 id 的 `segments`，以及 Scribe 返回时的 `words` 及其时间戳。`diarized_json` 按 OpenAI 的说话人分离格式返回 `segments`（id 为字符串，带 `type` 与 `speaker`）。`usage` 返回计费秒数。
