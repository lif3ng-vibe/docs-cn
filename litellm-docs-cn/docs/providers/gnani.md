---
title: "使用 LiteLLM 调用 Gnani 语音转文字"
sidebar_label: "Gnani"
description: "使用 litellm.transcription()、兼容 OpenAI 的 /audio/transcriptions 端点，或通过 LiteLLM AI 网关的 /v1/realtime WebSocket 实时调用 Gnani Prisma v3.0 与 v2.5 转写音频。"
---

# Gnani

<SinceVersion v="1.112.0" />

LiteLLM 支持 Gnani 的 Prisma REST 语音转文字（speech-to-text）API，单条录音最长 30 秒；代理还会通过兼容 OpenAI 的 `/v1/realtime` WebSocket 把实时音频流式传给 Gnani（[见下文](#实时转写)）。

| 属性 | 详情 |
|-------|-------|
| 说明 | Gnani 的 Prisma 模型可转写印度语系与英语语音，包括混合语言音频。 |
| LiteLLM 上的提供商路由 | `gnani/` |
| 支持的模型 | `gnani/prisma-v3.0`、`gnani/prisma-v2.5`、`gnani/timbre-v3.0`、`gnani/timbre-v2.5` |
| 提供商文档 | [Gnani REST 参考 ↗](https://docs.gnani.ai/api/STT/speech-to-text) |
| 支持的 OpenAI 端点 | `/audio/transcriptions`、`/audio/speech` <SinceVersion v="1.114.0" />、`/realtime`（仅转写，代理） |

Gnani 接受 WAV、MP3、OGG、FLAC、AAC 和 M4A。上传时请保留正确的扩展名，因为 Gnani 会根据文件名选择解码器。对于内存中的压缩音频，传入形如 `("clip.mp3", audio_bytes)` 的元组。

把 `GNANI_API_KEY` 设为你的 Gnani 密钥，或直接传 `api_key`。要使用其他提供商主机，设置 `GNANI_API_BASE` 或传 `api_base`。LiteLLM 会在其后拼接 `/stt/v3`，默认主机为 `https://api.vachana.ai`。

## 快速上手

```python
import asyncio
import os
from pathlib import Path

import litellm

os.environ["GNANI_API_KEY"] = ""

audio = Path("lecture.wav")
result = litellm.transcription(model="gnani/prisma-v3.0", file=audio)
print(result.text)

result_v25 = litellm.transcription(model="gnani/prisma-v2.5", file=audio, language="hi")
print(result_v25.text)


async def transcribe():
    result = await litellm.atranscription(
        model="gnani/prisma-v3.0",
        file=audio,
        language="hi,en",
        format="codemix",
        keyterms=["fractions"],
    )
    print(result.text)


asyncio.run(transcribe())
```

## LiteLLM 代理用法

把下面的内容保存为 `config.yaml`，设置 `GNANI_API_KEY` 与 `LITELLM_MASTER_KEY`，然后用 `litellm --config config.yaml` 启动代理。

```yaml
model_list:
  - model_name: gnani-prisma-v3
    litellm_params:
      model: gnani/prisma-v3.0
      api_key: os.environ/GNANI_API_KEY
    model_info:
      mode: audio_transcription
  - model_name: gnani-prisma-v2-5
    litellm_params:
      model: gnani/prisma-v2.5
      api_key: os.environ/GNANI_API_KEY
      language: hi
    model_info:
      mode: audio_transcription

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

Prisma v2.5 只接受恰好一种语言，因此要在它的部署上设置 `language`。请求未传 `language` 时会使用该值，代理的 `/health` 检查调用模型时也需要它。

用 curl 发送一条录音。

```bash
curl http://localhost:4000/v1/audio/transcriptions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -F model=gnani-prisma-v3 \
  -F file=@lecture.wav
```

也可以使用 OpenAI SDK。multipart 客户端会把数组作为 JSON 字符串发送。

```python
import os
from pathlib import Path

from openai import OpenAI

client = OpenAI(base_url="http://localhost:4000/v1", api_key=os.environ["LITELLM_MASTER_KEY"])
result = client.audio.transcriptions.create(
    model="gnani-prisma-v3",
    file=Path("lecture.wav"),
    extra_body={"format": "codemix", "keyterms": '["fractions"]'},
)
print(result.text)
```

## 参数与响应

在 v3.0 上，可省略 `language` 以自动检测，或提供一至四个逗号分隔的语言提示，如 `en`、`hi-IN`、`hi,en`。在 v2.5 上，必须传入恰好一种语言，如 `hi` 或 `en-IN`。Gnani 自己的 `language_code` 字段同样有效，且优先级高于 `language`。OpenAI 的 `languages` 列表也能用，`languages=["hi", "en"]` 会发送 `hi-IN,en-IN`。它的优先级高于 `language`（包括部署上设置的默认 `language`），而 `language_code` 又高于这两者。LiteLLM 会为两位语言码补上印度地区后缀，`hi` 会变成 `hi-IN`，并会修正地区码的大小写，`hi-in` 会变成 `hi-IN`。其他 `gnani/` 模型名（例如更新的 Prisma 版本）按 v3.0 的参数处理。

两个模型都返回带 `text` 字段的 JSON。当 Gnani 报告了这些信息时，响应还会包含 `language`（检测到的语言代码）、`request_id`，以及 `truncated`——当 Gnani 只转写了音频的一部分时它为 `true`。静音片段也可能成功返回空字符串。

两个模型都接受 `format=transcribe`（常规数字格式）与 `format=verbatim`（口语读法形式）。Prisma v3.0 还接受 `codemix`（混合文字）与 `transliterate`（拉丁文字）。省略 `format` 则使用提供商默认值。OpenAI 独立的 `response_format` 只接受 `json`。

Prisma v3.0 接受最多 200 个 `keyterms`、最长 1,600 字符的 `topic`、`previous_text`（它只使用最后 600 个字符），以及一至四个 `speaker_names`。在 v3.0 上，除非你同时传了 `previous_text`，否则 LiteLLM 会把 OpenAI 的 `prompt` 作为 `previous_text` 发送。在 v2.5 上做词语增强（word boosting）时，传 `bias_list=["Prisma"]` 与 `bias_score=1.5`。除非你同时传了对应字段，OpenAI 的 `keywords` 列表在 v3.0 上会变成 `keyterms`，在 v2.5 上会变成 `bias_list`。在 v2.5 上，如果你省略 `bias_score`，LiteLLM 会补上 Gnani 推荐的 1.0，因为没有分数 Gnani 不会做任何增强。v2.5 只增强由字母组成的单个词，因此 `HDFC Bank` 或 `COVID-19` 这类关键词在那里会收到 400，设置 `drop_params` 则会改为丢弃关键词。短语请使用 v3.0。在 v3.0 上，你显式传入的 `bias_list` 优先于 `keywords`，因为 Gnani 对 `keyterms` 的处理优先于 `bias_list`。在 v2.5 上想让数字以目标文字呈现，使用 `format="transcribe"` 和 `itn_native_numerals=True`。参见 [Prisma v3.0 模型指南](https://docs.gnani.ai/api/STT/models/prisma-v3)与 [Prisma v2.5 模型指南](https://docs.gnani.ai/api/STT/models/prisma-v2-5)。

两个模型都支持查找替换。传 `enable_substitution=True` 与最多十条规则的 `substitution_map`，例如 `[{"patterns": ["maths"], "replacement": "mathematics"}]`。Gnani 会校验音频与上下文限制，LiteLLM 把它的报错返回给调用方。LiteLLM 会把自己不认识的其他选项（例如 Gnani 以后新增的选项）作为表单字段发给 Gnani。开启缓存后，只有当 `litellm_settings` 下设置了 `enable_caching_on_provider_specific_optional_params: true` 时，`format`、`language_code`、`keyterms` 这类 Gnani 自有选项才会进入缓存键；同一音频以不同选项发送时请设置它。

要追踪某个请求，可在 SDK 调用或部署的 `litellm_params` 中通过 `extra_headers` 设置 `X-API-Request-ID`。LiteLLM 会把 `extra_headers` 作为 HTTP 请求头发给 Gnani，Gnani 会把这个 id 作为 `request_id` 返回。LiteLLM 总是把所配置的密钥作为 `X-API-Key-ID` 发送，并会丢弃 `extra_headers` 里任何大小写形式的 `X-API-Key-ID`。数字或布尔值（例如 YAML 中的 `1`）会按文本发送。

```yaml
model_list:
  - model_name: gnani-prisma-v3
    litellm_params:
      model: gnani/prisma-v3.0
      api_key: os.environ/GNANI_API_KEY
      extra_headers:
        X-API-Request-ID: support-desk-7
    model_info:
      mode: audio_transcription
```

之后对 `gnani-prisma-v3` 的转写请求会在 `text` 旁边返回 `"request_id": "support-desk-7"`。

## 限制

这些限制适用于 REST 转写。Prisma REST 没有词级时间戳、没有说话人分离（diarisation）、也不支持流式。实时音频请使用[实时转写](#实时转写)。OpenAI 的 `temperature`、`timestamp_granularities`、`chunking_strategy`、`include`、`known_speaker_names`、`known_speaker_references` 与 `stream=True` 在这里都没有对应能力，v2.5 上的 `prompt` 也没有，因此 LiteLLM 会对它们返回 400。对相关模型不接受的 Gnani 选项（例如 v2.5 上的 `topic`）同样会返回 400。想让它们被丢弃而不是报错，可以在 SDK 里传 `drop_params=True`，或在代理的 `litellm_settings` 下设置 `drop_params: true`。

Gnani 限制一个账号同时运行的请求数，并用 429 应答并发超出的请求。测试所用账号一次只能跑一个请求，同一账号下的密钥共享该限额。代理默认对 429 重试两次，测试中这已覆盖三个并发请求。要承载更多并发流量，可调高 `router_settings` 下的 `num_retries`。SDK 函数 `litellm.transcription` 与 `litellm.atranscription` 不会重试，因此发送并发请求的 SDK 代码应在设置了 `num_retries` 的 `litellm.Router` 上调用 `atranscription`。

```python
import asyncio
import os

import litellm

router = litellm.Router(
    model_list=[
        {
            "model_name": "gnani-prisma-v3",
            "litellm_params": {"model": "gnani/prisma-v3.0", "api_key": os.environ["GNANI_API_KEY"]},
        }
    ],
    num_retries=4,
)


async def main() -> None:
    results = await asyncio.gather(
        *(router.atranscription(model="gnani-prisma-v3", file=open("lecture.wav", "rb")) for _ in range(3))
    )
    print([result.text for result in results])


asyncio.run(main())
```

LiteLLM 模型成本映射中没有 Gnani 公布的每秒价格，因此在你在部署的 `litellm_params` 里把合同价设为 `input_cost_per_second` 之前，花费会显示为零。LiteLLM 会用它乘以上传录音的时长，时长通过 `soundfile` 包读取。`pip install 'litellm[proxy]'` 已包含该包，而单纯 `pip install litellm` 不包含，因此要在 SDK 场景统计花费需安装 `soundfile`。LiteLLM 无法读取 AAC、M4A 上传内容以及封装 FLAC 音频的 OGG 文件的时长，这些请求仍按零计费。花费为零时，密钥与团队预算都不会限制 Gnani 流量。

```yaml
model_list:
  - model_name: gnani-prisma-v3
    litellm_params:
      model: gnani/prisma-v3.0
      api_key: os.environ/GNANI_API_KEY
      input_cost_per_second: 0.0001
    model_info:
      mode: audio_transcription
```

## 实时转写

<SinceVersion v="1.113.0" />

代理通过其兼容 OpenAI 的 `/v1/realtime` WebSocket 为实时音频提供 Prisma v3.0 与 v2.5。客户端使用 OpenAI Realtime 转写协议。LiteLLM 接收音频并转发给 Gnani 的流式 API。VAD（voice activity detection，语音活动检测）由 Gnani 完成，用于判断每句话在哪里结束，因此每句话都会得到自己的最终转写。

### 1. 把模型加入配置

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: gnani-prisma
    litellm_params:
      model: gnani/prisma-v3.0
      api_key: os.environ/GNANI_API_KEY
      input_cost_per_second: 0.0001

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

`api_key` 缺省回落到 `GNANI_API_KEY`。`api_base` 先回落到 `GNANI_API_BASE`，再回落到 `https://api.vachana.ai`。它必须是 `https://` 或 `wss://` URL（LiteLLM 会把密钥放进 WebSocket 握手）。LiteLLM 通过 `wss://` 连接，并在路径后拼接 `/stt/v3/stream`。Gnani 连接选项（例如 `format`、`x-idle-timeout-sec`）设置在部署的 `extra_headers` 里。

成本映射中没有 Gnani 价格，因此要把合同价设为 `input_cost_per_second`，才能追踪花费并执行密钥与团队预算。

```bash showLineNumbers title="Start LiteLLM Proxy"
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 2. 转写一段录音

通过查询串中的 `intent=transcription` 连接。本例读取一个 24kHz 单声道 PCM16 WAV 文件，并输出它的第一条最终转写。

```python
import asyncio
import base64
import os
import wave

from openai import AsyncOpenAI


async def transcribe(path):
    async with AsyncOpenAI(base_url="http://localhost:4000/v1", api_key=os.environ["LITELLM_API_KEY"]) as client:
        async with client.realtime.connect(model="gnani-prisma", extra_query={"intent": "transcription"}) as ws:
            await ws.session.update(session={
                "type": "transcription",
                "audio": {"input": {"transcription": {"model": "gnani-prisma", "language": "en"}}},
            })
            with wave.open(path, "rb") as audio:
                assert (audio.getframerate(), audio.getnchannels(), audio.getsampwidth()) == (24000, 1, 2)
                while chunk := audio.readframes(768):
                    await ws.input_audio_buffer.append(audio=base64.b64encode(chunk).decode())
            await ws.input_audio_buffer.commit()
            async for event in ws:
                if event.type == "error":
                    raise RuntimeError(event.error.message)
                if event.type == "conversation.item.input_audio_transcription.completed":
                    print(event.transcript)
                    return


asyncio.run(transcribe("speech.wav"))
```

### 3. 配置会话

| 字段 | 规则 |
| --- | --- |
| `format` | `type` 必须是单声道的 `audio/pcm`。`rate` 必须是 `8000`、`16000`、`24000`、`44100` 或 `48000`，省略表示 24 kHz。LiteLLM 会把音频重采样为 Gnani 期望的 16 kHz。 |
| `transcription.language` | 一种语言，如 `hi` 或 `en-IN`；Prisma v3.0 上也可以用 `indic-auto` 自动检测语言，这是默认值。Prisma v2.5 在首次追加音频之前需要一种显式语言。逗号分隔的列表会被拒绝。 |
| `turn_detection` | 省略或 `{"type": "server_vad"}`。Gnani 的服务器端 VAD 设置固定，因此 `threshold`、`prefix_padding_ms`、`silence_duration_ms`、其他轮次检测类型以及 `turn_detection: null` 都会被拒绝。 |
| `transcription.prompt` | 会被拒绝。 |

在部署上设置 [`drop_params`](/docs/completion/drop_params) 后，LiteLLM 会丢弃被拒绝的设置，并保留 Gnani 的服务器端 VAD。被拒绝的 `session.update` 会返回一个 `error` 事件，会话保持打开，客户端可以发送修正后的更新。

### 4. 推流音频

`input_audio_buffer.append` 携带会话采样率的 base64 单声道 PCM16（每次追加最多 4 秒音频）。Gnani 要求音频按实时到达，因此 LiteLLM 按实时转发。音频一到就发送每次追加（发送快于实时的录音，仍要花费自身时长才能到达 Gnani）。

`input_audio_buffer.commit` 会立即终止当前这句话。如果自上一条转写以来没有语音（即在 Gnani 已自行终止该语句之后提交，或只在静音期间提交），这次 commit 不会产生任何回复，因此之后不要再等待 `input_audio_buffer.committed`。所有其他客户端事件（包括 `input_audio_buffer.clear` 与 `response.create`）都会导致一个 `error` 事件，会话保持打开。

### 5. 读取转写结果

| 事件 | 字段 | 时机 |
| --- | --- | --- |
| `session.created` | `session.type: transcription` | Gnani 接受了连接 |
| `session.updated` | 生效的设置，`session.id` 不变 | Gnani 接受了你的 `session.update` |
| `input_audio_buffer.speech_started` | `item_id` | Gnani 检测到语音 |
| `input_audio_buffer.speech_stopped` | `item_id` | 紧接在该语句的转写之前 |
| `input_audio_buffer.committed` | `item_id`、`previous_item_id` | 紧接在该语句的转写之前 |
| `conversation.item.input_audio_transcription.completed` | `item_id`、`transcript`、`usage: {"type": "duration", "seconds": 4.032}`，以及 Gnani 报告时的 `detected_language_code` | 每句话的最终转写 |
| `error` | `error.message` | Gnani 或 LiteLLM 拒绝了某个事件 |

四个语句事件的 `item_id` 相同。`usage.seconds` 是这句话的时长，语句之间的静音会在下一条转写时一并计费，或在会话关闭时结算。

### 会话限制

Gnani 会在 15 分钟后，或在 60 秒未检测到语音后关闭会话。要修改空闲上限，在部署的 `extra_headers` 里设置 `x-idle-timeout-sec`（5 到 900）。LiteLLM 不会自动重新打开已关闭的会话，你需要新建一个会话，并从最后一句完成的转写继续。

```yaml
model_list:
  - model_name: gnani-prisma
    litellm_params:
      model: gnani/prisma-v3.0
      api_key: os.environ/GNANI_API_KEY
      input_cost_per_second: 0.0001
      extra_headers:
        x-idle-timeout-sec: "300"
```

`gnani-prisma` 上的会话在没有语音的情况下最多保持 5 分钟。

在 Python 3.13 及以上版本，重采样器需要 `audioop-lts` 包，`pip install 'litellm[proxy]'` 会安装它。{/* keep-python-version */}

## 文本转语音（Timbre）

<SinceVersion v="1.114.0" />

LiteLLM 通过 `litellm.speech()`、`litellm.aspeech()` 以及代理的 `/v1/audio/speech` 端点支持 Gnani 的 Timbre 文本转语音模型（`gnani/timbre-v3.0` 与 `gnani/timbre-v2.5`），使用同一个 `GNANI_API_KEY`（以及可选的 `GNANI_API_BASE`）。

```python
import os
import litellm

os.environ["GNANI_API_KEY"] = "your-gnani-api-key"

response = litellm.speech(
    model="gnani/timbre-v3.0",
    voice="Shivani",
    input="Hello from LiteLLM.",
    response_format="mp3",
)
response.stream_to_file("speech.mp3")
```

要在代理上暴露 Timbre，配置一个 `mode: audio_speech` 的部署：

```yaml
model_list:
  - model_name: gnani-timbre-v3
    litellm_params:
      model: gnani/timbre-v3.0
      api_key: os.environ/GNANI_API_KEY
    model_info:
      mode: audio_speech
```

OpenAI 的 `response_format` 取值 `mp3`（默认）、`wav`、`pcm`（24 kHz 线性 PCM，以 `audio/pcm` 返回）与 `opus`（OGG 容器）会映射到 Gnani 的 `audio_config`。`alloy` 等 OpenAI 音色名也会映射到所选 Timbre 模型上的一个默认音色，你也可以直接传 Gnani 音色名。Gnani 特有的 `language` 或 `audio_config` 覆盖项通过 `extra_body` 传入（Python 中也可用关键字参数）。超出模型支持范围的速度值（`timbre-v3.0` 上为 0.8 到 1.2）会抛出 `400`，除非设置了 `drop_params`。
