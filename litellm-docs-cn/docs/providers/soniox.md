---
title: "LiteLLM 接入 Soniox 语音转文字"
sidebar_label: "Soniox"
description: "通过 litellm.transcription()、OpenAI 兼容的 /audio/transcriptions 端点，或 LiteLLM AI 网关上 /v1/realtime WebSocket 的实时通道，用 Soniox 转写音频。"
---

# Soniox

<SinceVersion v="1.89.0" />

LiteLLM 支持用 Soniox 的异步语音转文字（speech-to-text）API 处理录音，代理也会通过 OpenAI 兼容的 `/v1/realtime` WebSocket 把实时音频流转给 Soniox（[见下文](#实时转写)）。

| 属性 | 详情 |
|-------|-------|
| 描述 | Soniox 转写录音和实时语音，支持说话人分离（diarization）与语言识别。 |
| LiteLLM 上的提供商路由 | `soniox/` |
| 支持的模型 | `soniox/stt-async-v6` 处理录音，`soniox/stt-rt-v6` 用于实时 |
| 提供商文档 | [Soniox 语音转文字 ↗](https://soniox.com/docs/stt/async/async-transcription) |
| 支持的 OpenAI 端点 | `/audio/transcriptions`、`/realtime`（仅转写，代理） |

把 `SONIOX_API_KEY` 设为你的 Soniox 密钥，或直接传 `api_key`。录音转写要用其他提供商主机时，设置 `SONIOX_API_BASE` 或传 `api_base`。默认主机是 `https://api.soniox.com`。

## 快速上手

```python
import os
from pathlib import Path

import litellm

os.environ["SONIOX_API_KEY"] = "your-api-key"

result = litellm.transcription(model="soniox/stt-async-v6", file=Path("lecture.wav"), language="en")
print(result.text)
```

`language` 会作为语言提示传给 Soniox，`response_format` 由 LiteLLM 处理。

## LiteLLM 代理用法

保存为 `config.yaml`，设置 `SONIOX_API_KEY` 和 `LITELLM_MASTER_KEY`，然后用 `litellm --config config.yaml` 启动代理。

```yaml
model_list:
  - model_name: soniox-async
    litellm_params:
      model: soniox/stt-async-v6
      api_key: os.environ/SONIOX_API_KEY
    model_info:
      mode: audio_transcription

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

```bash
curl http://localhost:4000/v1/audio/transcriptions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -F model=soniox-async \
  -F file=@lecture.wav
```

## 实时转写

<SinceVersion v="1.109.0" />

代理通过 OpenAI 兼容的 `/v1/realtime` WebSocket 提供 Soniox 的实时模型（名称都以 `stt-rt-` 开头）。客户端使用 OpenAI Realtime 转写协议，LiteLLM 负责把音频转发给 Soniox 的流式 API。

### 1. 把模型加入配置

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: soniox-rt
    litellm_params:
      model: soniox/stt-rt-v6
      api_key: os.environ/SONIOX_API_KEY
      enable_speaker_diarization: false
      context:
        terms: ["LiteLLM"]

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

`api_key` 缺省回退到 `SONIOX_API_KEY`。`api_base` 是 Soniox 的 WebSocket URL，默认 `wss://stt-rt.soniox.com/transcribe-websocket`。以下 Soniox 选项可以在 `litellm_params` 里设为部署级默认值：`language_hints`、`language_hints_strict`、`enable_language_identification`、`enable_speaker_diarization`、`context`、`translation`、`client_reference_id`、`max_endpoint_delay_ms`、`endpoint_sensitivity` 和 `endpoint_latency_adjustment_level`。

### 2. 配置会话

在发送音频之前先发一条 `session.update`。输入音频必须是单声道 PCM16，采样率默认 24 kHz。

```json
{
  "type": "session.update",
  "session": {
    "type": "transcription",
    "audio": {
      "input": {
        "format": {"type": "audio/pcm", "rate": 16000},
        "transcription": {
          "language": "es",
          "prompt": "UN Security Council briefing",
          "context": {"terms": ["Gaza", "Rafah"]},
          "enable_speaker_diarization": true,
          "enable_language_identification": true
        }
      }
    }
  }
}
```

客户端可以在自己会话的 `transcription` 下设置这些字段。除 `language` 外，其余字段都要求更新的代理版本 <SinceVersion v="1.117.0" />。

| 字段 | 规则 |
| --- | --- |
| `language` | 作为初始语言提示发给 Soniox，排在部署的 `language_hints` 之前。部署设置了自己的 `language_hints_strict` 时会被忽略。 |
| `prompt` | 字符串。LiteLLM 把它作为 Soniox context 的 `text` 发送，追加在部署的 context 文本之后。 |
| `context` | 字符串（作为 context `text` 发送），或只含 `general`、`text`、`terms`、`translation_terms` 的对象。各部分会并入部署的 context，重复条目只发送一次。 |
| `enable_speaker_diarization` | `true` 或 `false`。覆盖部署的设置。 |
| `enable_language_identification` | `true` 或 `false`。覆盖部署的设置。 |

类型不对的设置会被丢弃，其余更新照常生效，客户端会收到一个 `error` 事件，其中列出被丢弃的内容。部署上设置了 [`drop_params`](/docs/completion/drop_params) 时，LiteLLM 会直接省略它并只记一条警告。

Soniox 把 context 上限设为 8k token。如果 LiteLLM 估算会话的 prompt 与 context 加上部署的 context 超过该上限，就会丢弃会话的 prompt 和 context，保留部署的 context，并记一条警告。

Soniox 对 context 按文本计费，因此 LiteLLM 会把这笔成本加进会话的花费与预算，叠加在音频时长之上 <SinceVersion v="1.117.0" />。部署的 context、会话的 prompt 和 context 都计入，每个会话算一次；`translation_terms` 仅在部署设置了 `translation` 时计入。Soniox 不返回 context 的 token 数，LiteLLM 自行估算并按模型的 `input_cost_per_token` 计价。设为 `null` 的 context 部分视为不存在。

第一条 `session.update` 或首次追加音频会启动 Soniox 流。此后任何修改 prompt、context 或两个开关的 `session.update` 都会报 `Soniox realtime can't change the session once the stream has started` 错误。设置 `drop_params` 时 LiteLLM 会忽略改动并记一条警告。要用不同设置，必须开一个新会话。

### 3. 读取转写结果

开启说话人分离或语言识别后，每条 `conversation.item.input_audio_transcription.delta` 事件都会带上 Soniox 为该段文本报告的 `speaker` 和 `language`。`conversation.item.input_audio_transcription.completed` 事件带有一个 `segments` 列表，在说话人或语言每次变化处切分转写文本。

```json
{
  "type": "conversation.item.input_audio_transcription.completed",
  "transcript": "Hi doctor Salam Hi",
  "segments": [
    {"speaker": "1", "language": "en", "text": "Hi doctor"},
    {"speaker": "2", "language": "fa", "text": "Salam"},
    {"speaker": "1", "language": "en", "text": "Hi"}
  ]
}
```
