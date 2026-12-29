---
title: 语音与实时音频
sidebar_label: 语音（实时）
description: 通过 LiteLLM 代理运行实时语音智能体、实时转写与实时语音翻译，支持虚拟密钥、预算与花费追踪。涵盖 GPT-Live、Realtime API、gpt-live-transcribe 与 gpt-realtime-translate。
keywords:
  [
    voice,
    realtime voice,
    voice agent,
    speech to speech,
    GPT-Live,
    gpt-live-1,
    gpt-realtime,
    gpt-live-transcribe,
    gpt-realtime-translate,
    WebRTC,
    WebSocket,
  ]
---

# 语音与实时音频

{/* keep-version-note */}

把 LiteLLM 放在你的应用与语音模型之间。应用用 LiteLLM 虚拟密钥连接代理，代理再用提供商密钥连接提供商。这样你就有了统一的地方来控制语音会话的模型访问、预算与花费。

本页帮你为模型挑选路由、跑通第一个会话，并为每项任务找到对应页面。

## 选择路由

语音模型分为四个家族。每个家族在代理上有自己的路由，一个家族的模型不能跑在另一个家族的路由上。

| 你想做什么 | 模型 | 代理上的路由 | 提供商 |
| --- | --- | --- | --- |
| [进行带回合和工具的语音对话](/docs/realtime) | `gpt-realtime-2.1` 及其他 Realtime 模型 | `WS /v1/realtime` | OpenAI、Azure、xAI、Gemini、Vertex AI、Bedrock |
| [进行全双工语音对话](/docs/live_sessions) | `gpt-live-1` | `WS /v1/live/sessions` | OpenAI、Azure |
| [把实时语音转成文本](/docs/realtime#live-transcription-with-gpt-live-transcribe) | `gpt-live-transcribe` | `WS /v1/realtime?intent=transcription` | OpenAI、Azure |
| [翻译实时语音](/docs/realtime_translation) | `gpt-realtime-translate` | `WS /v1/realtime/translations` | OpenAI、Azure |

每项任务都链接到它的配置指南。

`gpt-live-transcribe` 名字里带 "live"，但它运行在 Realtime 路由上。`gpt-live-1` 只发往 `/v1/live/sessions`。

不需要实时会话的音频，用 [`/audio/transcriptions`](/docs/audio_transcription) 转写文件，用 [`/audio/speech`](/docs/text_to_speech) 生成语音。

## 选择传输方式

| 你的音频来自 | 用什么 | 原因 |
| --- | --- | --- |
| 你的服务器，例如电话或媒体流 | WebSocket | 你的服务器持有 LiteLLM 密钥并发送音频 |
| 浏览器或移动应用中的麦克风 | [WebRTC](/docs/proxy/realtime_webrtc) | 浏览器拿到的是一个短时令牌，音频直达提供商、不经过代理 |

WebRTC 适用于 OpenAI 与 Azure 上的 Realtime 模型、`gpt-live-transcribe` 与 `gpt-realtime-translate`。`gpt-live-1` 有自己的 [WebRTC 路由](/docs/live_sessions#start-a-session-from-a-browser-over-webrtc)。LiteLLM 会对 WebRTC 呼叫计费并计入预算；翻译 WebRTC 呼叫按呼叫持续的时间计费。

## 跑通第一个会话

这个示例在 OpenAI 上启动一个 Realtime 会话，并把模型回复按文本打印。你需要已安装 LiteLLM 代理，并持有一个 OpenAI API 密钥。

1. 把下面的内容保存为 `config.yaml`：

    ```yaml
    model_list:
      - model_name: gpt-realtime
        litellm_params:
          model: openai/gpt-realtime-2.1
          api_key: os.environ/OPENAI_API_KEY
        model_info:
          mode: realtime

    general_settings:
      master_key: os.environ/LITELLM_MASTER_KEY
    ```

2. 启动代理。`LITELLM_MASTER_KEY` 是你为代理选定的管理员密钥，必须以 `sk-` 开头。

    ```bash
    export OPENAI_API_KEY="<your OpenAI key>"
    export LITELLM_MASTER_KEY="sk-<a long random string>"
    litellm --config config.yaml
    ```

3. 在第二个终端里，把下面的内容保存为 `voice_test.py`：

    ```python
    import asyncio
    import json
    import os

    import websockets

    URL = "ws://0.0.0.0:4000/v1/realtime?model=gpt-realtime"


    async def main() -> None:
        headers = {"Authorization": f"Bearer {os.environ['LITELLM_API_KEY']}"}
        async with websockets.connect(URL, additional_headers=headers) as ws:
            session = {"type": "realtime", "output_modalities": ["text"]}
            await ws.send(json.dumps({"type": "session.update", "session": session}))
            await ws.send(
                json.dumps(
                    {
                        "type": "conversation.item.create",
                        "item": {
                            "type": "message",
                            "role": "user",
                            "content": [{"type": "input_text", "text": "Say hello in five words."}],
                        },
                    }
                )
            )
            await ws.send(json.dumps({"type": "response.create"}))
            async for message in ws:
                event = json.loads(message)
                if event["type"] == "response.output_text.delta":
                    print(event["delta"], end="", flush=True)
                if event["type"] in ("response.done", "error"):
                    print()
                    break


    asyncio.run(main())
    ```

4. 用你的代理密钥运行它：

    ```bash
    pip install websockets
    export LITELLM_API_KEY="$LITELLM_MASTER_KEY"
    python voice_test.py
    ```

脚本会打印模型的一句简短问候，例如 `Hello there, my friend, hello.`

如果 WebSocket 以 HTTP 403 关闭，说明代理拒绝了该密钥。请检查 `LITELLM_API_KEY` 是否与 `LITELLM_MASTER_KEY` 一致，或是一个可以调用 `gpt-realtime` 的虚拟密钥。

要收发音频，请参照 [Realtime 指南](/docs/realtime)；使用浏览器麦克风，请参照 [WebRTC 指南](/docs/proxy/realtime_webrtc)。

## 代理为语音会话做了什么

代理在打开会话之前会校验虚拟密钥及其模型访问权限，并拒绝超出预算的密钥。会话期间，它按提供商自己的格式把事件传给你的客户端。会话结束时，它把该会话的成本写入花费日志，并计入密钥、团队与用户的花费。

计费方式跟随模型家族。LiteLLM 按提供商上报的 Token 用量对 Realtime 模型计费；对 `gpt-live-1`、`gpt-live-transcribe` 与 `gpt-realtime-translate` 则按每秒音频计费。

你可以在同一个 `model_name` 下配置多个部署，在 OpenAI 与 Azure 之间对 Realtime 会话做负载均衡。

[Realtime 防护栏](/docs/proxy/guardrails/realtime_guardrails)运行在 `/v1/realtime` 会话上。它们不在 GPT-Live 会话或翻译会话上运行；当防护栏作用于这些会话时，LiteLLM 会将其关闭。

## 提供商指南

OpenAI 与 Azure 的配置在 [Realtime](/docs/realtime) 页面上，包括 Azure 的 GA 与 beta 协议。以下提供商有各自的页面：

- [xAI Grok Voice](/docs/providers/xai_realtime)
- [Google AI Studio Gemini Live](/docs/providers/google_ai_studio/realtime)
- [Vertex AI Gemini Live](/docs/providers/vertex_realtime)
- [Vertex AI Chirp 转写](/docs/providers/vertex_transcription#chirp-realtime-transcription)
- [Bedrock Nova Sonic](/docs/providers/bedrock_realtime_with_audio)
- [Meta Muse Voice 转写](/docs/providers/meta#muse-voice-realtime-transcription)
