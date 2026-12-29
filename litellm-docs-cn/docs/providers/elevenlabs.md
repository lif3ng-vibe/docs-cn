---
title: "LiteLLM 上的 ElevenLabs 语音 API：语音转写与文本转语音"
sidebar_label: "ElevenLabs"
description: "用 ElevenLabs Scribe 转写音频，用 Eleven v3 或 Multilingual v2 生成语音，可通过 Python SDK 或 AI 网关调用，并支持 OpenAI 音色映射。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# ElevenLabs

ElevenLabs 提供高质量的 AI 语音技术，包括通过其转写 API 实现的语音转文本能力。

| 属性 | 说明 |
|----------|---------|
| 简介 | ElevenLabs 提供先进的 AI 语音技术，语音转文本和文本转语音都支持多语言与说话人分离。 |
| LiteLLM 上的提供商路由 | `elevenlabs/` |
| 提供商文档 | [ElevenLabs API ↗](https://elevenlabs.io/docs/api-reference) |
| 支持的端点 | `/audio/transcriptions`、`/audio/speech`、`/v1/realtime` |

## 快速上手

### LiteLLM Python SDK

<Tabs>
<TabItem value="basic" label="基础用法">

```python showLineNumbers title="用 ElevenLabs 做基础语音转写"
import litellm

# Transcribe audio file
with open("audio.mp3", "rb") as audio_file:
    response = litellm.transcription(
        model="elevenlabs/scribe_v1",
        file=audio_file,
        api_key="your-elevenlabs-api-key"  # or set ELEVENLABS_API_KEY env var
    )

print(response.text)
```

</TabItem>

<TabItem value="advanced" label="高级功能">

```python showLineNumbers title="带高级功能的语音转写"
import litellm

# Transcribe with speaker diarization and language specification
with open("audio.wav", "rb") as audio_file:
    response = litellm.transcription(
        model="elevenlabs/scribe_v1",
        file=audio_file,
        language="en",           # Language hint (maps to language_code)
        temperature=0.3,         # Control randomness in transcription
        diarize=True,           # Enable speaker diarization
        api_key="your-elevenlabs-api-key"
    )

print(f"Transcription: {response.text}")
print(f"Language: {response.language}")

# Access word-level timestamps if available
if hasattr(response, 'words') and response.words:
    for word_info in response.words:
        print(f"Word: {word_info['word']}, Start: {word_info['start']}, End: {word_info['end']}")
```

</TabItem>

<TabItem value="async" label="异步用法">

```python showLineNumbers title="异步语音转写"
import litellm
import asyncio

async def transcribe_audio():
    with open("audio.mp3", "rb") as audio_file:
        response = await litellm.atranscription(
            model="elevenlabs/scribe_v1",
            file=audio_file,
            api_key="your-elevenlabs-api-key"
        )

    return response.text

# Run async transcription
result = asyncio.run(transcribe_audio())
print(result)
```

</TabItem>
</Tabs>

### LiteLLM 代理

#### 1. 配置代理

<Tabs>
<TabItem value="config-yaml" label="config.yaml">

```yaml showLineNumbers title="config.yaml 中的 ElevenLabs 配置"
model_list:
  - model_name: elevenlabs-transcription
    litellm_params:
      model: elevenlabs/scribe_v1
      api_key: os.environ/ELEVENLABS_API_KEY

general_settings:
  master_key: your-master-key
```

</TabItem>

<TabItem value="env-vars" label="环境变量">

```bash showLineNumbers title="必需的环境变量"
export ELEVENLABS_API_KEY="your-elevenlabs-api-key"
export LITELLM_MASTER_KEY="your-master-key"
```

</TabItem>
</Tabs>

#### 2. 启动代理

```bash showLineNumbers title="启动 LiteLLM 代理服务器"
litellm --config config.yaml

# Proxy will be available at http://localhost:4000
```

#### 3. 发送转写请求

<Tabs>
<TabItem value="curl" label="Curl">

```bash showLineNumbers title="用 curl 转写音频"
curl http://localhost:4000/v1/audio/transcriptions \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: multipart/form-data" \
  -F file="@audio.mp3" \
  -F model="elevenlabs-transcription" \
  -F language="en" \
  -F temperature="0.3"
```

</TabItem>

<TabItem value="openai-sdk" label="OpenAI Python SDK">

```python showLineNumbers title="通过 LiteLLM 代理使用 OpenAI SDK"
from openai import OpenAI

# Initialize client with your LiteLLM proxy URL
client = OpenAI(
    base_url="http://localhost:4000",
    api_key="your-litellm-api-key"
)

# Transcribe audio file
with open("audio.mp3", "rb") as audio_file:
    response = client.audio.transcriptions.create(
        model="elevenlabs-transcription",
        file=audio_file,
        language="en",
        temperature=0.3,
        # ElevenLabs-specific parameters
        diarize=True,
        speaker_boost=True,
        custom_vocabulary="technical,AI,machine learning"
    )

print(response.text)
```

</TabItem>

<TabItem value="javascript" label="JavaScript/Node.js">

```javascript showLineNumbers title="用 JavaScript 转写音频"
import OpenAI from 'openai';
import fs from 'fs';

const openai = new OpenAI({
  baseURL: 'http://localhost:4000',
  apiKey: 'your-litellm-api-key'
});

async function transcribeAudio() {
  const response = await openai.audio.transcriptions.create({
    file: fs.createReadStream('audio.mp3'),
    model: 'elevenlabs-transcription',
    language: 'en',
    temperature: 0.3,
    diarize: true,
    speaker_boost: true
  });

  console.log(response.text);
}

transcribeAudio();
```

</TabItem>
</Tabs>

## 响应格式

ElevenLabs 以 OpenAI 兼容格式返回转写结果：

```json showLineNumbers title="转写响应示例"
{
  "text": "Hello, this is a sample transcription with multiple speakers.",
  "task": "transcribe",
  "language": "en",
  "words": [
    {
      "word": "Hello",
      "start": 0.0,
      "end": 0.5
    },
    {
      "word": "this",
      "start": 0.5,
      "end": 0.8
    }
  ]
}
```

### 常见问题

1. **API 密钥无效**：请确认 `ELEVENLABS_API_KEY` 设置正确

## 实时转写（Scribe v2 Realtime）

<SinceVersion v="1.113.0" />

LiteLLM 通过代理的 `/v1/realtime` WebSocket 路由 `scribe_v2_realtime` 和 `scribe_v3_live`，该路由与 OpenAI 兼容。客户端使用 OpenAI Realtime 转写协议，LiteLLM 在收到客户端第一条 `session.update` 时才打开 ElevenLabs Realtime 语音转文本套接字。音频随后被透传，ElevenLabs 的转写结果再映射回 OpenAI 事件。这两个模型都只支持实时场景，设置与事件相同，所以下面所有示例把 `elevenlabs/scribe_v2_realtime` 换成 `elevenlabs/scribe_v3_live` 都能工作。`scribe_v3_live` 要求 LiteLLM 版本已把它收录进模型成本表。文件转写请在 `/audio/transcriptions` 上使用 `scribe_v2`。

### 1. 把模型加进配置

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: scribe-realtime
    litellm_params:
      model: elevenlabs/scribe_v2_realtime
      api_key: os.environ/ELEVENLABS_API_KEY
      # optional ElevenLabs settings
      keyterms: ["LiteLLM", "Scribe"]
      no_verbatim: true
      vad_silence_threshold_secs: 1.2
```

`api_key` 会回退到 `ELEVENLABS_API_KEY`，且只在 `xi-api-key` 请求头里发送。`api_base` 可选，回退到 `ELEVENLABS_API_BASE`；可设为区域主机，例如 `https://api.eu.residency.elevenlabs.io`。它必须是绝对的 `https://` 或 `wss://` URL；LiteLLM 保留其主机与端口，并把路径替换为 `/v1/speech-to-text/realtime`。带内嵌凭证的 URL 和 URL 片段（fragment）会被拒绝。

这些可选的 `litellm_params` 会变成 ElevenLabs 的会话设置。取值非法时，会话在任何内容发往 ElevenLabs 之前就会失败。

| 设置 | 类型 | 效果 |
| --- | --- | --- |
| `keyterms` | 字符串列表 | 让识别偏向这些词 |
| `secondary_languages` | ISO 语言代码列表 | 额外预期出现的语言 |
| `no_verbatim` | 布尔 | 去掉填充词与不流畅表达 |
| `filter_background_audio` | 布尔 | 抑制背景音频 |
| `vad_threshold` | 数字，不小于 0 | 语音活动检测阈值 |
| `vad_silence_threshold_secs` | 数字，不小于 0 | 结束一个 VAD 分段的静音时长 |
| `min_speech_duration_ms` | 整数，不小于 0 | 计入的最短语音时长 |
| `min_silence_duration_ms` | 整数，不小于 0 | 计入的最短静音时长 |
| `enable_logging` | 布尔 | `false` 会启用 ElevenLabs 零保留模式，该模式 ElevenLabs 仅向企业账户开放 |

```bash showLineNumbers title="启动 LiteLLM 代理"
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 2. 建立连接

```text
ws://localhost:4000/v1/realtime?model=scribe-realtime
```

用 `Authorization: Bearer <proxy key>` 认证。LiteLLM 会立即返回 `session.created`（默认设置：24 kHz PCM、服务器 VAD），此时还没有任何内容发给 ElevenLabs。

### 3. 配置会话

发送一条 `session.update`（或 `transcription_session.update`）。LiteLLM 会按这些设置打开 ElevenLabs 会话，并在 ElevenLabs 接受后发送带同一会话 ID 的 `session.updated`。之后的更新会被忽略。在 `session.updated` 之前送来的音频会被缓冲并在之后重放，所以你可以立即开始推流。如果一直没有 `session.update` 且缓冲区填满（200 条消息或 10 MB），后续音频会被丢弃，直到更新到来。

```json showLineNumbers title="session.update"
{
  "type": "session.update",
  "session": {
    "type": "transcription",
    "audio": {
      "input": {
        "format": {"type": "audio/pcm", "rate": 24000},
        "turn_detection": {"type": "server_vad"},
        "transcription": {"model": "scribe_v2_realtime", "language": "en"}
      }
    }
  }
}
```

| 字段 | 规则 |
| --- | --- |
| `format` | `type` 必须是 `audio/pcm`，`channels` 必须是 `1`。`rate` 必须是 `8000`、`16000`、`22050`、`24000`、`44100` 或 `48000`；省略即为 24 kHz。 |
| `transcription.model` | 可选。只接受部署本身的模型（带或不带 `elevenlabs/` 前缀均可），例如 `scribe_v2_realtime` 或 `elevenlabs/scribe_v2_realtime`。其他任何值（包括代理别名）都会被拒绝，或者在设置了 [`drop_params`](/docs/completion/drop_params) 时被直接忽略。 |
| `transcription.language` | 可选的 ISO 639-1 或 ISO 639-3 代码。区域后缀会被去掉，`en-US` 变成 `en`。 |
| `turn_detection` | 省略或 `{"type": "server_vad"}` 选择 ElevenLabs VAD 提交；`null` 选择手动提交。其他任何 `type` 都会被拒绝，或在设置了 [`drop_params`](/docs/completion/drop_params) 时回退到服务器 VAD。 |
| Beta 布局 | `input_audio_format: "pcm16"` 加 `input_audio_transcription` 在 24 kHz 下可被接受。 |

非法的 `session.update`（格式、采样率、模型、语言或 turn detection 类型有误）会收到一个 `invalid_request_error` 类型的 `error` 事件并说明问题，随后连接关闭。配置完成之后的非法音频——例如 base64 非法或 PCM 字节数为奇数——也以同样方式关闭连接。

### 4. 推送音频

`input_audio_buffer.append` 携带 base64 编码的单声道 PCM16，采样率按配置。LiteLLM 把它转发为 ElevenLabs 的 `input_audio_chunk` 消息，并把过大的 append 拆成每块至多 32000 字节。`input_audio_buffer.commit` 和 `input_audio_buffer.end` 在两种模式下都提交自上次提交以来发送的音频。没有新音频的 commit 不会被转发，因为 ElevenLabs 会因空提交关闭会话。ElevenLabs 也会在提交的新音频不足 0.3 秒时关闭会话，所以 LiteLLM 会把较短的 commit 或 clear 用静音补足到 0.3 秒，这段静音与其他音频一样计费。提交的音频里没有人声时仍会收到 `completed` 事件，转写文本为空。`input_audio_buffer.clear` 会提交待处理音频并丢弃该分段的转写文本，因此下一次 `completed` 事件只覆盖 clear 之后发送的音频。每次 clear 只丢弃它自己那个分段的转写文本，即使上一次提交的转写文本尚未返回也一样。被清除的音频照样计费。ElevenLabs 应答被清除的分段后，如果该分段已经发过 `speech_started`，LiteLLM 会先发送 `input_audio_buffer.speech_stopped`，再发送 `input_audio_buffer.cleared`。自上次提交以来没有新音频的 clear 什么都不发送。其余所有客户端事件，包括 `response.create`，都会被丢弃。

服务器 VAD 模式下，ElevenLabs 会在 `vad_silence_threshold_secs` 的停顿后提交一个分段，所以请按实时节奏持续推送音频（包括静音），或者发送 `input_audio_buffer.commit` 立即提交。

### 5. 读取转写文本

| 事件 | 字段 | 时机 |
| --- | --- | --- |
| `session.created` | `session.type: transcription`，默认 24 kHz 服务器 VAD 设置 | 连接建立时 |
| `session.updated` | 生效的设置，同一 `session.id` | ElevenLabs 接受你的 `session.update` 之后 |
| `input_audio_buffer.speech_started` | `item_id` | 分段的第一段部分转写 |
| `conversation.item.input_audio_transcription.delta` | `item_id`、`content_index: 0`、`delta` | 新确认的词；提交时发送分段剩余部分 |
| `input_audio_buffer.speech_stopped` | `item_id` | 分段已提交或已清除 |
| `conversation.item.input_audio_transcription.completed` | `item_id`、`content_index: 0`、`transcript`、`usage: {"type": "duration", "seconds": 7.57}` | 分段的最终转写文本 |
| `input_audio_buffer.cleared` | | ElevenLabs 已应答由 `input_audio_buffer.clear` 提交的分段 |
| `error` | `error.type`、`error.message: ElevenLabs realtime transcription failed: <type>` | ElevenLabs 上报错误，例如 `auth_error` 或 `quota_exceeded` |

ElevenLabs 会不断修订每段部分转写的最后一个词，所以 delta 只有在后一个部分转写确认之后才会携带该词。分段提交时，LiteLLM 会在 `speech_stopped` 之前把转写文本剩余部分作为最后一条 delta 发出，因此一个分段的 delta 拼起来等于它的 `completed` 转写文本。对没有空格的文本（如中文和日文），以及最后一个词内部无空格的文本（如夹杂英文单词的日文），delta 只携带连续两次部分转写都一致的字符，再去掉最后一个字符和尾部标点——ElevenLabs 经常修订这些位置。如果 ElevenLabs 修订了某条 delta 已携带的文本，后续 delta 会从同一个词或字符位置继续，因此拼接后的 delta 在被修订的词上可能与 `completed` 不同。改变词数的修订（例如 `twenty five` 变成 `$25`）可能让下一条 delta 跳过或重复一个词。分段的权威文本以 `completed` 转写为准。

客户端自身造成的错误（`auth_error`、`quota_exceeded`、`rate_limited`、`invalid_request`、`input_error`、`commit_throttled`、`unaccepted_terms`、`queue_overflow`、`session_time_limit_exceeded`、`chunk_size_exceeded` 和 `insufficient_audio_activity`）的 `error.type` 是 `invalid_request_error`，ElevenLabs 的其他错误则是 `server_error`。ElevenLabs 在每次错误之后都会关闭会话。无效的 ElevenLabs 密钥会以 `auth_error` 的 `error` 事件出现，随后正常关闭，会话会被记为失败而不是成功。如果 LiteLLM 根本无法打开 ElevenLabs 套接字（网络故障、超时或握手被 HTTP 拒绝），代理会以代码 `1011` 和类似 `ElevenLabs realtime connection failed (HTTP 403)` 的原因关闭客户端连接。

### 健康检查

`scribe_v2_realtime` 和 `scribe_v3_live` 的健康检查会用部署的设置打开 ElevenLabs 实时套接字，然后只等 `session_started`，完全不发送音频，因此是免费的。密钥被拒或套接字先关闭都会把部署标记为不健康，并带上 ElevenLabs 的错误（例如 `ElevenLabs realtime transcription failed: auth_error`）。

### 价格与用量

Scribe v2 Realtime 和 Scribe v3 Live 按输入音频的秒数计价（模型成本表中的 `input_cost_per_second`）。`usage.seconds` 是自上一个 `completed` 事件以来实际发送给 ElevenLabs 的音频（含静音）。最后一个 `completed` 事件之后的音频，会在会话结束时计费。部署设置了 `keyterms` 时，每一秒还会按关键词提示附加费率计费（模型成本表中的 `elevenlabs/scribe_v2_realtime/keyterms` 或 `elevenlabs/scribe_v3_live/keyterms`）。部署自定义价格只替换基础费率，附加费率始终取自成本表。

### Python 客户端示例

服务器 VAD：完成配置后，按实时节奏以 100 ms 分块推送单声道 PCM16 WAV 文件，再补一段静音让 ElevenLabs 提交，然后打印转写事件。

```python showLineNumbers title="Scribe v2 Realtime 客户端"
import asyncio
import base64
import json
import os
import wave

import websockets

URL = "ws://localhost:4000/v1/realtime?model=scribe-realtime"
HEADERS = {"Authorization": f'Bearer {os.environ["LITELLM_API_KEY"]}'}


async def main():
    with wave.open("speech.wav") as w:  # mono PCM16
        rate, audio = w.getframerate(), w.readframes(w.getnframes())
    step = rate * 2 // 10
    async with websockets.connect(URL, additional_headers=HEADERS) as ws:
        await ws.send(json.dumps({
            "type": "session.update",
            "session": {
                "type": "transcription",
                "audio": {"input": {
                    "format": {"type": "audio/pcm", "rate": rate},
                    "turn_detection": {"type": "server_vad"},
                    "transcription": {"model": "scribe_v2_realtime"},
                }},
            },
        }))

        async def send_audio():
            for i in range(0, len(audio), step):
                chunk = base64.b64encode(audio[i : i + step]).decode()
                await ws.send(json.dumps({"type": "input_audio_buffer.append", "audio": chunk}))
                await asyncio.sleep(0.1)
            silence = base64.b64encode(b"\x00\x00" * rate * 3).decode()
            await ws.send(json.dumps({"type": "input_audio_buffer.append", "audio": silence}))

        sender = asyncio.create_task(send_audio())
        async for raw in ws:
            event = json.loads(raw)
            if event["type"].endswith(".delta"):
                print(event["delta"], end="", flush=True)
            elif event["type"].endswith(".completed"):
                print("\n" + event["transcript"], event.get("usage"))
                break
            elif event["type"] == "error":
                print(event["error"])
                break
        sender.cancel()


asyncio.run(main())
```

## 实时语音（Eleven v4 Turbo）

<SinceVersion v="1.117.0" />

LiteLLM 通过代理的 `/v1/realtime` WebSocket 路由 `eleven_v4_turbo`，让应用可以一边生成文本一边发送，并在发送结束前就开始播放音频。客户端使用 OpenAI Realtime 协议，LiteLLM 会打开 [ElevenLabs Text to Dialogue WebSocket](https://elevenlabs.io/docs/api-reference/text-to-dialogue/ttd-websocket)，并把音频映射回 OpenAI 事件。同一端点上的 Scribe 部署仍然可以转写音频。

### 1. 把模型加进配置

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: narrator
    litellm_params:
      model: elevenlabs/eleven_v4_turbo
      api_key: os.environ/ELEVENLABS_API_KEY
      voice: os.environ/ELEVENLABS_VOICE_ID
      output_format: pcm_24000
    model_info:
      mode: realtime
```

ElevenLabs 密钥需要 Text to Speech 权限。`voice` 是一个 ElevenLabs 音色 ID 或 LiteLLM 音色名（例如 `alloy`），默认为 `alloy` 的映射（ElevenLabs 音色 Rachel）。`session.created` 会报告正在使用的音色 ID。部署还接受 `language_code`、`seed`、`apply_text_normalization` 和 `enable_logging`，`api_base` 可填区域 HTTPS 或 WSS 主机。可以设置 `drop_params: true`，让 ElevenLabs 无法应用的设置以告警方式丢弃，而不是直接拒绝。

### 2. 建立连接

```
ws://localhost:4000/v1/realtime?model=narrator
```

把 LiteLLM 密钥作为 `Authorization: Bearer $LITELLM_API_KEY` 发送。连接建立后代理会返回一条 `session.created`。带 `intent=transcription` 的连接会被拒绝并返回 `invalid_request_error`，因为这个模型是朗读文本而不是转写音频。

### 3. 选择音色（可选）

要从客户端选择音色，请在第一段文本之前发送：

```json
{"type": "session.update", "session": {"audio": {"output": {"voice": "<VOICE_ID>"}}}}
```

代理为每个连接注册一个音色，对每个保持该音色的 `session.update` 都响应 `session.updated`。更换音色需要新建连接。ElevenLabs 接受音色时不会返回任何内容，所以 `session.updated` 确认的只是 LiteLLM 自己的配置；未知音色 ID 稍后会以 `voice_not_found` 的 `error` 事件返回。ElevenLabs 无法应用的设置（例如 `instructions` 或不同的输出格式）会收到 `error` 事件，除非设置了 `drop_params`；`response.create` 上的选项同理。

### 4. 发送文本

把每个片段作为带 `input_text` 内容的 user 消息发送，包括词与词之间的空格。

```json
{"type": "conversation.item.create", "item": {"type": "message", "role": "user", "content": [{"type": "input_text", "text": "Welcome to the show. "}]}}
```

ElevenLabs 缓冲到足够的文本后就会开始朗读。发送 `response.create` 可立即朗读本轮剩余文本，之后的下一段文本会开启新一轮。发送 `session.close` 可朗读剩余内容然后结束连接，请继续读取直到套接字关闭以拿到最后的音频。`response.create` 一旦发出就无法中止本轮——ElevenLabs 套接字没有取消消息，只能关闭连接来停止朗读。

客户端安静时，LiteLLM 会保持 ElevenLabs 套接字存活；客户端 5 分钟没有任何消息后，它会向 ElevenLabs 发送与 `session.close` 相同的关闭，让仍在生成中的一轮先播完。客户端安静且想维持更久时，发送 `{"keep_alive":true}`。ElevenLabs 开始朗读一轮之后，若该轮中已添加的文本在约一分钟内既没有 `response.create` 也没有 `flush`，就会被丢弃。因此在那之后的关闭——无论来自客户端还是空闲上限——会以 `something_went_wrong` 错误结束该轮，那段文本不会被朗读，也不会计费。

### 5. 读取音频

| 事件 | 内容 |
|-------|----------|
| `response.output_audio.delta` | `delta` 是部署 `output_format` 格式的 base64 音频 |
| `response.output_audio.done` | ElevenLabs 完成了本轮音频 |
| `response.done` | `response.usage.input_characters` 是本轮的字符数 |
| `error` | `error.type` 和 `error.message`，例如 `voice_not_found` 或 `rate_limit_exceeded` |

### 防护栏

如果防护栏（guardrails）正在审查该会话的文本输入，LiteLLM 会扣住本轮文本，直到客户端用 `response.create`、`session.close`、`{"flush":true}` 或 `{"close_socket":true}` 之一结束本轮，然后把整轮当作一条消息来审查。期间插入的 `{"keep_alive":true}`，或被错误拒绝的 `response.create`，都会让文本继续扣住。跨多条消息的违禁短语也能被捕获；屏蔽型防护栏会屏蔽整轮，不过该轮的音频要在该事件之后才开始播放。被拦截的一轮会收到带 `guardrail_violation` 的 `error` 事件，其中的内容不会被朗读，也不会计费。扣住的文本上限为 10 MB，超出上限的文本项会收到 `held_text_too_large` 错误且不会被加入。没有这类防护栏的会话仍会在本轮结束前持续流出音频。Eleven v4 会把方括号里的文本当作音频标签演绎，所以屏蔽型防护栏的方括号占位符（例如 `[EMAIL]`）会以音效呈现而不是被读出来。

### 健康检查

配置了 `model_info.mode: realtime` 时，健康检查会打开 ElevenLabs 套接字、注册音色再关闭，不说一个字，因此是免费的。没有配置的部署则走 HTTP 语音健康检查。

### 价格与用量

Eleven v4 Turbo 按字符计价（模型成本表中的 `input_cost_per_character`）。LiteLLM 统计它转发的字符数（含空格），因为套接字不提供计费回执，所以花费是估算值，可能与 ElevenLabs 自身的用量相差几个字符。客户端在一轮中途断开时，估算会包括已用 `response.create` 或 `session.close` 发送的文本，以及 ElevenLabs 已开始朗读或已达到约 40 字符、8 词（ElevenLabs 从这个量开始生成音频）的未 flush 文本。尚未生成任何音频的较短未 flush 文本不计入。字符不计入密钥的每分钟 token 限额，密钥预算在会话打开时检查。

### Python 客户端示例

发送两个片段，关闭会话，并把音频写入单声道 24 kHz WAV 文件。

```python showLineNumbers title="Eleven v4 Turbo 实时客户端"
import asyncio
import base64
import json
import os
import wave

import websockets

URL = "ws://localhost:4000/v1/realtime?model=narrator"
HEADERS = {"Authorization": f'Bearer {os.environ["LITELLM_API_KEY"]}'}


async def main():
    async with websockets.connect(URL, additional_headers=HEADERS) as ws:
        async def send_text():
            for text in ("Welcome to the show. ", "Here is today's first story."):
                item = {"type": "message", "role": "user", "content": [{"type": "input_text", "text": text}]}
                await ws.send(json.dumps({"type": "conversation.item.create", "item": item}))
            await ws.send(json.dumps({"type": "session.close"}))

        with wave.open("speech.wav", "wb") as audio:
            audio.setparams((1, 2, 24000, 0, "NONE", "NONE"))
            async for raw in ws:
                event = json.loads(raw)
                if event["type"] == "session.created":
                    await send_text()
                elif event["type"] == "response.output_audio.delta":
                    audio.writeframesraw(base64.b64decode(event["delta"]))
                elif event["type"] == "response.done":
                    print(event["response"]["usage"])
                elif event["type"] == "error":
                    print(event["error"])
                    break


asyncio.run(main())
```

---

## 文本转语音（TTS）

ElevenLabs 通过其 TTS API 提供高质量的文本转语音能力，支持多种音色、语言和音频格式。

### 概览

| 属性 | 说明 |
|----------|---------|
| 简介 | 用 ElevenLabs 先进的 TTS 模型把文本转换成自然听感的语音 |
| LiteLLM 上的提供商路由 | `elevenlabs/` |
| 支持的操作 | `/audio/speech` |
| 提供商文档链接 | [ElevenLabs TTS API ↗](https://elevenlabs.io/docs/api-reference/text-to-speech) |

### 支持的模型

| 模型 | 路由 | 说明 |
|-------|-------|-------------|
| Eleven v3 | `elevenlabs/eleven_v3` | 表现力最强的模型。支持 70 多种语言，音频标签可实现音效与停顿。 |
| Eleven Multilingual v2 | `elevenlabs/eleven_multilingual_v2` | 默认 TTS 模型。29 种语言，稳定、可用于生产环境。 |

### 快速上手

#### LiteLLM Python SDK

```python showLineNumbers title="用 SDK 调用 ElevenLabs 文本转语音"
import litellm
import os

os.environ["ELEVENLABS_API_KEY"] = "your-elevenlabs-api-key"

# Basic usage with voice mapping
audio = litellm.speech(
    model="elevenlabs/eleven_multilingual_v2",
    input="Testing ElevenLabs speech from LiteLLM.",
    voice="alloy",  # Maps to ElevenLabs voice ID automatically
)

# Save audio to file
with open("test_output.mp3", "wb") as f:
    f.write(audio.read())
```

#### 在 Eleven v3 中使用音频标签

Eleven v3 支持[音频标签](https://elevenlabs.io/docs/overview/capabilities/text-to-speech#audio-tags)，可直接在文本中加入音效与停顿：

```python showLineNumbers title="带音频标签的 Eleven v3"
import litellm
import os

os.environ["ELEVENLABS_API_KEY"] = "your-elevenlabs-api-key"

audio = litellm.speech(
    model="elevenlabs/eleven_v3",
    input='Welcome back. <sfx>applause</sfx> Today we have a special guest. <pause duration="1.5s"/> Let me introduce them.',
    voice="alloy",
)

with open("eleven_v3_output.mp3", "wb") as f:
    f.write(audio.read())
```

#### 高级用法：覆盖参数与 ElevenLabs 专属功能

```python showLineNumbers title="带自定义参数的高级 TTS"
import litellm
import os

os.environ["ELEVENLABS_API_KEY"] = "your-elevenlabs-api-key"

# Example showing parameter overriding and ElevenLabs-specific parameters
audio = litellm.speech(
    model="elevenlabs/eleven_multilingual_v2",
    input="Testing ElevenLabs speech from LiteLLM.",
    voice="alloy",  # Can use mapped voice name or raw ElevenLabs voice_id
    response_format="pcm",  # Maps to ElevenLabs output_format
    speed=1.1,  # Maps to voice_settings.speed
    # ElevenLabs-specific parameters - passed directly to API
    pronunciation_dictionary_locators=[
        {"pronunciation_dictionary_id": "dict_123", "version_id": "v1"}
    ],
    model_id="eleven_multilingual_v2",  # Override model if needed
)

# Save audio to file
with open("test_output.mp3", "wb") as f:
    f.write(audio.read())
```

### 音色映射

LiteLLM 会自动把常见的 OpenAI 音色名映射为 ElevenLabs 音色 ID：

| OpenAI 音色 | ElevenLabs 音色 ID | 说明 |
|--------------|---------------------|-------------|
| `alloy` | `21m00Tcm4TlvDq8ikWAM` | Rachel - 中性均衡 |
| `amber` | `5Q0t7uMcjvnagumLfvZi` | Paul - 温暖亲切 |
| `ash` | `AZnzlk1XvdvUeBnXmlld` | Domi - 富有活力 |
| `august` | `D38z5RcWu1voky8WS1ja` | Fin - 专业稳重 |
| `blue` | `2EiwWnXFnvU5JabPnv8n` | Clyde - 低沉威严 |
| `coral` | `9BWtsMINqrJLrRacOk9x` | Aria - 表现力强 |
| `lily` | `EXAVITQu4vr4xnSDxMaL` | Sarah - 友好 |
| `onyx` | `29vD33N1CtxCmqQRPOHJ` | Drew - 浑厚有力 |
| `sage` | `CwhRBWXzGAHq8TQ4Fs17` | Roger - 沉稳 |
| `verse` | `CYw3kZ02Hs0563khs1Fj` | Dave - 口语化 |

**使用自定义音色 ID**：也可以直接传入任何 ElevenLabs 音色 ID。音色名不在映射表里时，LiteLLM 会原样使用：

```python showLineNumbers title="使用自定义 ElevenLabs 音色 ID"
audio = litellm.speech(
    model="elevenlabs/eleven_multilingual_v2",
    input="Testing with a custom voice.",
    voice="21m00Tcm4TlvDq8ikWAM",  # Direct ElevenLabs voice ID
)
```

### 响应格式映射

LiteLLM 会把 OpenAI 响应格式映射为 ElevenLabs 输出格式：

| OpenAI 格式 | ElevenLabs 格式 |
|---------------|-------------------|
| `mp3` | `mp3_44100_128` |
| `pcm` | `pcm_44100` |
| `opus` | `opus_48000_128` |

也可以用 `output_format` 参数直接传 ElevenLabs 专属的输出格式。

### 支持的参数

```python showLineNumbers title="全部支持的参数"
audio = litellm.speech(
    model="elevenlabs/eleven_multilingual_v2",  # Required
    input="Text to convert to speech",           # Required
    voice="alloy",                               # Required: Voice selection (mapped or raw ID)
    response_format="mp3",                      # Optional: Audio format (mp3, pcm, opus)
    speed=1.0,                                  # Optional: Speech speed (maps to voice_settings.speed)
    # ElevenLabs-specific parameters (passed directly):
    model_id="eleven_multilingual_v2",           # Optional: Override model
    voice_settings={                             # Optional: Voice customization
        "stability": 0.5,
        "similarity_boost": 0.75,
        "speed": 1.0
    },
    pronunciation_dictionary_locators=[         # Optional: Custom pronunciation
           {"pronunciation_dictionary_id": "dict_123", "version_id": "v1"}
    ],
)
```

### LiteLLM 代理

#### 1. 配置代理

```yaml showLineNumbers title="config.yaml 中的 ElevenLabs TTS 配置"
model_list:
  - model_name: elevenlabs-tts
    litellm_params:
      model: elevenlabs/eleven_multilingual_v2
      api_key: os.environ/ELEVENLABS_API_KEY

general_settings:
  master_key: your-master-key
```

#### 2. 发送 TTS 请求

##### 简单用法（OpenAI 参数）

可以直接使用标准 OpenAI 兼容参数，无需任何提供商专属配置：

```bash showLineNumbers title="用 curl 发送简单 TTS 请求"
curl http://localhost:4000/v1/audio/speech \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "elevenlabs-tts",
    "input": "Testing ElevenLabs speech via the LiteLLM proxy.",
    "voice": "alloy",
    "response_format": "mp3"
  }' \
  --output speech.mp3
```

```python showLineNumbers title="用 OpenAI SDK 发送简单 TTS"
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:4000",
    api_key="your-litellm-api-key"
)

response = client.audio.speech.create(
    model="elevenlabs-tts",
    input="Testing ElevenLabs speech via the LiteLLM proxy.",
    voice="alloy",
    response_format="mp3"
)

# Save audio
with open("speech.mp3", "wb") as f:
    f.write(response.content)
```

##### 高级用法（ElevenLabs 专属参数）

**注意**：通过代理调用时，提供商专属参数（如 `pronunciation_dictionary_locators`、`voice_settings` 等）必须放在 `extra_body` 字段里。

```bash showLineNumbers title="用 curl 发送高级 TTS 请求"
curl http://localhost:4000/v1/audio/speech \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "elevenlabs-tts",
    "input": "Testing ElevenLabs speech via the LiteLLM proxy.",
    "voice": "alloy",
    "response_format": "pcm",
    "extra_body": {
      "pronunciation_dictionary_locators": [
          {"pronunciation_dictionary_id": "dict_123", "version_id": "v1"}
      ],
      "voice_settings": {
        "speed": 1.1,
        "stability": 0.5,
        "similarity_boost": 0.75
      }
    }
  }' \
  --output speech.mp3
```

```python showLineNumbers title="用 OpenAI SDK 发送高级 TTS"
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:4000",
    api_key="your-litellm-api-key"
)

response = client.audio.speech.create(
    model="elevenlabs-tts",
    input="Testing ElevenLabs speech via the LiteLLM proxy.",
    voice="alloy",
    response_format="pcm",
    extra_body={
        "pronunciation_dictionary_locators": [
               {"pronunciation_dictionary_id": "dict_123", "version_id": "v1"}
        ],
        "voice_settings": {
            "speed": 1.1,
            "stability": 0.5,
            "similarity_boost": 0.75
        }
    }
)

# Save audio
with open("speech.mp3", "wb") as f:
    f.write(response.content)
```
