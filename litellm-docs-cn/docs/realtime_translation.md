---
title: 使用 gpt-realtime-translate 的实时翻译 API
sidebar_label: /realtime/translations
description: 通过一个 LiteLLM 代理，经 WebSocket 或 WebRTC 使用 OpenAI gpt-realtime-translate 与 Azure OpenAI 进行实时语音到语音翻译，支持虚拟密钥、预算，并按每秒音频计费。
keywords:
  [
    realtime translation,
    live translation API,
    speech to speech translation,
    speech translation API,
    gpt-realtime-translate,
    OpenAI realtime translation,
    Azure OpenAI realtime translation,
    WebRTC translation,
    live captions,
  ]
faq:
  - question: gpt-realtime-translate 是什么？
    answer: gpt-realtime-translate 是 OpenAI 的实时语音翻译模型。它接收连续的音频流，稍作延迟后以音频和文本两种形式返回译文。可在 OpenAI 与 Azure OpenAI 上使用。
  - question: 实时翻译要花多少钱？
    answer: 截至 2026 年 11 月，gpt-realtime-translate 的价格为每秒输入音频 0.000567 美元，约合每分钟 0.034 美元、每小时 2.04 美元，OpenAI 与 Azure 上相同。LiteLLM 会把这笔成本计入密钥、团队与用户的花费。
  - question: 能在 Azure OpenAI 上使用 gpt-realtime-translate 吗？
    answer: 可以。把 model 设为 azure/gpt-realtime-translate，并配上你的 api_base 与 api_key。如果部署名不同，请在 model_info 中加上 base_model azure/gpt-realtime-translate。
  - question: 实时翻译该用 WebSocket 还是 WebRTC？
    answer: 音频在你的服务器手上（例如文件、电话、媒体服务器）时用 WebSocket；音频来自浏览器或移动应用的麦克风时用 WebRTC，因为浏览器拿不到你的 LiteLLM 密钥。
  - question: 实时翻译与 Realtime API 有何不同？
    answer: /v1/realtime 上的 Realtime API 是对话，模型会回答每个问题；/v1/realtime/translations 上的实时翻译则是同声传译，没有回合、提示词或工具。
  - question: 实时翻译能配合防护栏使用吗？
    answer: 不能。防护栏读不到翻译后的音频。当 pre_call、post_call 或 realtime_input_transcription 防护栏作用于翻译会话时，LiteLLM 会终止它。如果防护栏的 default_on 为 true，请在创建密钥时把 disable_global_guardrails 设为 true 以允许其使用翻译。该设置是企业版功能。
  - question: 为什么音频停止后我的翻译会话就关闭了？
    answer: Azure 在约 10 秒收不到输入后会关闭翻译会话。音频结束时请发送 session.close。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import RealtimeTranslationFlow from '@site/src/components/RealtimeTranslationFlow';

# 实时翻译

<SinceVersion v="1.110.0" />

实时翻译能在说话人讲话的同时把语音从一种语言转换为另一种语言。应用在说话人讲话时发送音频，模型 `gpt-realtime-translate` 稍作延迟后以音频和文本两种形式返回译文。LiteLLM 在 `/v1/realtime/translations` 上为 OpenAI、Azure 与 `azure_ai` 提供该能力。

## 它是什么

翻译会话就像一位同声传译。你只需设置一次目标语言，然后持续发送音频流，模型会以目标语言返回同样的话。会话没有回合、提示词、工具，也没有 `response.create` 事件。

实时翻译适用于实时字幕、实时配音、跨语言通话与会议，以及面向多国用户的语音应用。如果不追求实时、只是处理录制好的文件，[`/audio/transcriptions`](/docs/audio_transcription) 与 [`/audio/speech`](/docs/text_to_speech) 更省钱。

## 工作方式

选择一个步骤，或让图示自动播放。

<RealtimeTranslationFlow />

会话开始时，LiteLLM 校验你的 LiteLLM 密钥并选择一份部署。会话期间，LiteLLM 把每个事件原样转发给对端。会话结束时，LiteLLM 把成本计入密钥、团队与用户的花费。

## 配置代理

以下两个步骤只需做一次。本页所有使用场景都基于这套配置。

### 1. 把模型加入你的配置

<Tabs>
<TabItem value="openai" label="OpenAI">

```yaml
model_list:
  - model_name: translation
    litellm_params:
      model: openai/gpt-realtime-translate
      api_key: os.environ/OPENAI_API_KEY
```

</TabItem>
<TabItem value="azure" label="Azure">

```yaml
model_list:
  - model_name: translation
    litellm_params:
      model: azure/gpt-realtime-translate
      api_base: os.environ/AZURE_API_BASE
      api_key: os.environ/AZURE_API_KEY
```

如果你的 Azure 部署名不同，请设置 `model: azure/<deployment-name>`，并在 `model_info` 中加上 `base_model: azure/gpt-realtime-translate`。LiteLLM 随后会使用正确的价格与协议。

</TabItem>
</Tabs>

客户端通过 `?model=` 查询参数传 `model_name`。如果客户端没有传 `model`，LiteLLM 会使用 `model_name` 为 `gpt-realtime-translate` 的模型。

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

## 选择你的使用场景

| 你想做什么 | 连接方式 | 前往 |
| --- | --- | --- |
| 翻译录制好的音频文件，或试用该模型 | WebSocket，来自脚本 | [翻译音频文件](#translate-an-audio-file) |
| 翻译服务器收到的实时音频，例如电话或媒体流 | WebSocket，来自你的服务器 | [在服务器应用中翻译实时音频](#translate-live-audio-in-a-server-app) |
| 翻译浏览器或移动应用中的麦克风音频 | WebRTC，来自设备 | [在浏览器或移动应用中翻译麦克风音频](#translate-microphone-audio-in-a-browser-or-mobile-app) |

## 翻译音频文件

适合试用模型或翻译录制好的文件。使用 LiteLLM 仓库中的脚本 [`cookbook/gpt_realtime_translate.py`](https://github.com/BerriAI/litellm/blob/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/gpt_realtime_translate.py)。该脚本按录制语速把 WAV 文件经代理发送，译文文本随到随显，并把翻译后的语音写入 `translated.wav`。

```bash
pip install websockets
export LITELLM_API_KEY=sk-<your-litellm-api-key>   # a LiteLLM virtual key
curl -sO https://raw.githubusercontent.com/BerriAI/litellm/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/gpt_realtime_translate.py

python gpt_realtime_translate.py speech.wav \
  --base-url http://localhost:4000 \
  --model translation \
  --target-language fr
```

输入必须是 24 kHz 单声道 16 位 PCM WAV 文件。把其他音频文件转成该格式可用 `ffmpeg`：

```bash
ffmpeg -i input.mp3 -ac 1 -ar 24000 -sample_fmt s16 speech.wav
```

## 在服务器应用中翻译实时音频

适用于音频由你的服务器接收的场景，例如来自电话、媒体服务器或直播流。LiteLLM 密钥保存在你的服务器上。任何 WebSocket 客户端都可以。下面的 Python 示例使用 [`websockets`](https://websockets.readthedocs.io/) 库，展示了完整协议：

```python
import asyncio
import base64
import json
import os

import websockets

URL = "ws://localhost:4000/v1/realtime/translations?model=translation"
CHUNK = 4800  # 100 ms of 24 kHz mono PCM16


async def translate(pcm: bytes, language: str = "fr") -> None:
    headers = {"Authorization": f"Bearer {os.environ['LITELLM_API_KEY']}"}
    async with websockets.connect(URL, additional_headers=headers) as ws:
        # 1. 设置目标语言并等待会话确认
        await ws.send(json.dumps({
            "type": "session.update",
            "session": {"audio": {"output": {"language": language}}},
        }))
        while json.loads(await ws.recv())["type"] != "session.updated":
            pass

        async def send_audio() -> None:
            # 2. 以实时速度发送音频，然后关闭会话
            for i in range(0, len(pcm), CHUNK):
                chunk = pcm[i : i + CHUNK]
                await ws.send(json.dumps({
                    "type": "session.input_audio_buffer.append",
                    "audio": base64.b64encode(chunk).decode(),
                }))
                await asyncio.sleep(len(chunk) / 48_000)
            await ws.send(json.dumps({"type": "session.close"}))

        sender = asyncio.create_task(send_audio())
        # 3. 持续读取翻译文本（和音频）直到会话关闭
        async for raw in ws:
            event = json.loads(raw)
            if event["type"] == "session.output_transcript.delta":
                print(event["delta"], end="", flush=True)
            elif event["type"] == "session.output_audio.delta":
                pass  # base64 PCM16：播放或写入文件
            elif event["type"] in ("session.closed", "error"):
                print("\n", event)
                break
        await sender
```

不带 `/v1` 的路由 `/realtime/translations` 同样可用。代理启用 TLS 时请用 `wss://`。

## 在浏览器或移动应用中翻译麦克风音频

当音频来自浏览器或移动应用的麦克风时请使用 WebRTC。浏览器不会拿到你的 LiteLLM 密钥，音频直接在浏览器与提供商之间传输。流程与 [realtime WebRTC](/docs/proxy/realtime_webrtc) 相同，只是走翻译路由。

**第 1 步。**在你的服务器上，用 LiteLLM 密钥获取一个短期令牌，并在同一请求中设置目标语言：

```bash
curl -X POST http://localhost:4000/v1/realtime/translations/client_secrets \
  -H "Authorization: Bearer sk-<your-litellm-api-key>" \
  -H "Content-Type: application/json" \
  -d '{"model": "translation", "session": {"audio": {"output": {"language": "fr"}}}}'
```

响应中的 `value` 就是令牌，只有 LiteLLM 能解密它。

**第 2 步。**在浏览器中，携带该令牌发送 SDP offer：

```javascript
const pc = new RTCPeerConnection();
const player = document.createElement("audio");
player.autoplay = true;
pc.ontrack = (e) => (player.srcObject = e.streams[0]); // translated speech
const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
pc.addTrack(mic.getTracks()[0]);

const offer = await pc.createOffer();
await pc.setLocalDescription(offer);
const res = await fetch("http://localhost:4000/v1/realtime/translations/calls", {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/sdp" },
  body: offer.sdp,
});
await pc.setRemoteDescription({ type: "answer", sdp: await res.text() });
```

来自 `/v1/realtime/translations/client_secrets` 的令牌只能用于 `/v1/realtime/translations/calls`。向 `/v1/realtime/client_secrets` 发送 `"type": "translation"` 时，LiteLLM 返回 400。

## 参考

本节给出路由、事件、计费规则与防护栏规则。

### 路由

| 路由 | 方法 | 作用 |
| --- | --- | --- |
| `/v1/realtime/translations?model=<model_name>` | WebSocket | 使用 LiteLLM 密钥的翻译会话 |
| `/v1/realtime/translations/client_secrets` | POST | 获取 WebRTC 用的短期令牌 |
| `/v1/realtime/translations/calls` | POST | 把 WebRTC SDP offer 转换为 SDP answer |

三个路由不带 `/v1` 前缀同样可用。

### 事件

| 来源 | 事件 | 作用 |
| --- | --- | --- |
| 你的应用 | `session.update` | 在 `session.audio.output.language` 中设置目标语言 |
| 你的应用 | `session.input_audio_buffer.append` | 发送一块 base64 PCM16 音频 |
| 你的应用 | `session.close` | 结束会话并请求最终用量 |
| 模型 | `session.created`、`session.updated` | 确认会话及其设置 |
| 模型 | `session.output_audio.delta` | 一块翻译后的语音，base64 PCM16 |
| 模型 | `session.output_transcript.delta` | 一段译文文本 |
| 模型 | `session.input_transcript.delta` | 一段说话人语言的文本 |
| 模型 | `session.closed` | 会话已结束。包含 `usage` |
| 模型 | `error` | 发生失败。会话可能关闭 |

LiteLLM 不会改动这些事件。全部字段见 OpenAI 的[实时翻译指南](https://developers.openai.com/api/docs/guides/realtime-translation)。

### 花费追踪

LiteLLM 按模型的 `input_cost_per_second` 对每秒输入音频计费。截至 2026 年 11 月，`gpt-realtime-translate` 在 OpenAI 与 Azure 上约每分钟 0.034 美元。价格与限额见 models.litellm.ai 的 [gpt-realtime-translate price and limits](https://models.litellm.ai/models/gpt-realtime-translate)。成本会计入花费日志以及密钥、团队与用户的花费，预算与其他调用一样生效。

秒数取自 `session.closed` 中的 `usage.input_seconds`。提供商没有发送该值时，LiteLLM 会统计你的客户端发送的音频秒数。因此请务必发送 `session.close` 并等待 `session.closed`。只收到 error 事件的会话（例如模型未知）会记为失败，LiteLLM 不对其计费。

WebRTC 上音频不经过代理。代理用自己的连接加入每个呼叫，并按从加入到呼叫结束的秒数计费。代理无法加入的呼叫返回 `503` 且不会开始。重连与 `meter_webrtc_calls` 设置见[计费与限制](/docs/proxy/realtime_webrtc#billing-and-limits)。

想使用别的价格，请在部署上设置 `input_cost_per_second`：

```yaml
model_list:
  - model_name: translation
    litellm_params:
      model: openai/gpt-realtime-translate
      api_key: os.environ/OPENAI_API_KEY
      input_cost_per_second: 0.0005
```

### 防护栏

防护栏读不到翻译后的音频。因此当 `pre_call`、`post_call` 或 `realtime_input_transcription` 防护栏作用于翻译会话时，LiteLLM 会终止它：WebSocket 以代码 1008 关闭，WebRTC 路由返回 400。

这些模式中 `default_on: true` 的防护栏会禁止代理上所有密钥使用翻译。要让某个密钥使用翻译，请在创建该密钥或其团队时设置 `disable_global_guardrails: true`。该设置是[企业版](/docs/enterprise)功能，且只关闭 `default_on` 防护栏。密钥或团队显式挂载的防护栏、或请求中点名的防护栏仍会阻止翻译。`during_call` 模式的防护栏，以及配置了 [`stream_scope: non_streaming`](/docs/proxy/guardrails/quick_start#run-on-streaming-or-non-streaming-requests-only-with-stream_scope) 的 `post_call` 防护栏，不会阻止翻译。

其他 realtime 会话上的防护栏见 [realtime 防护栏](/docs/proxy/guardrails/realtime_guardrails)。

## 故障排查

| 问题 | 原因 | 解决办法 |
| --- | --- | --- |
| 音频停止约 10 秒后会话关闭 | Azure 在收不到输入时会关闭翻译会话 | 音频结束时发送 `session.close`。cookbook 脚本会补 1.5 秒静音，让模型把最后一句说完。 |
| 握手以 403 失败 | 密钥缺失、无效、超出预算，或无权使用该模型 | 把密钥的 `models` 与配置中的 `model_name` 对一下 |
| WebSocket 立即以 1008 关闭 | 会话命中了防护栏 | 见[防护栏](#guardrails) |
| 报错说提供商不受支持 | 翻译仅支持 OpenAI 与 Azure，`azure_ai` 仅限 WebSocket | 改用这些提供商上的部署 |
| 翻译不清晰，或没有声音 | 音频不是 24 kHz 单声道 PCM16 | 发送前先转换采样率与格式 |

## FAQ

{/* Keep these answers the same as the faq list in the front matter. */}

### gpt-realtime-translate 是什么？

`gpt-realtime-translate` 是 OpenAI 的实时语音翻译模型。它接收连续的音频流，稍作延迟后以音频和文本两种形式返回译文。可在 OpenAI 与 Azure OpenAI 上使用。

### 实时翻译要花多少钱？

截至 2026 年 11 月，`gpt-realtime-translate` 的价格为每秒输入音频 0.000567 美元，约合每分钟 0.034 美元、每小时 2.04 美元，OpenAI 与 Azure 上相同。LiteLLM 会把这笔成本计入密钥、团队与用户的花费。

### 能在 Azure OpenAI 上使用 gpt-realtime-translate 吗？

可以。把 `model` 设为 `azure/gpt-realtime-translate`，并配上你的 `api_base` 与 `api_key`。如果部署名不同，请在 `model_info` 中加上 `base_model` `azure/gpt-realtime-translate`。

### 实时翻译该用 WebSocket 还是 WebRTC？

音频在你的服务器手上（例如文件、电话、媒体服务器）时用 WebSocket；音频来自浏览器或移动应用的麦克风时用 WebRTC，因为浏览器拿不到你的 LiteLLM 密钥。

### 实时翻译与 Realtime API 有何不同？

`/v1/realtime` 上的 Realtime API 是对话，模型会回答每个问题；`/v1/realtime/translations` 上的实时翻译则是同声传译，没有回合、提示词或工具。

### 实时翻译能配合防护栏使用吗？

不能。防护栏读不到翻译后的音频。当 `pre_call`、`post_call` 或 `realtime_input_transcription` 防护栏作用于翻译会话时，LiteLLM 会终止它。如果防护栏的 `default_on` 为 `true`，请在创建密钥时把 `disable_global_guardrails` 设为 `true` 以允许其使用翻译。该设置是企业版功能。

### 为什么音频停止后我的翻译会话就关闭了？

Azure 在约 10 秒收不到输入后会关闭翻译会话。音频结束时请发送 `session.close`。
