---
title: 使用 gpt-live-1 的 GPT-Live API
sidebar_label: /live/sessions
description: 通过 LiteLLM 代理在 /v1/live/sessions 上运行 OpenAI 与 Azure 的 gpt-live-1 GPT-Live 语音会话，支持虚拟密钥、模型访问、预算，并按音频秒数计费。
keywords:
  [
    GPT-Live,
    gpt-live-1,
    OpenAI Live API,
    live sessions,
    voice agent,
    speech to speech,
    WebSocket voice API,
  ]
---

# GPT-Live（`/v1/live/sessions`）

GPT-Live 是 OpenAI 的全双工语音 API。它的模型（例如 `gpt-live-1`）可以在同一个会话中同时听与说。它与 [Realtime API](/docs/realtime) 是不同的协议，因此 `/v1/realtime` 客户端无法使用 GPT-Live 模型。

## 我需要哪条语音路由

这些模型名看起来很像，但每个家族都有自己的路由。

| 模型 | 用途 | 代理上的路由 | 文档 |
| --- | --- | --- | --- |
| `gpt-live-1` | 全双工语音对话 | `WS /v1/live/sessions`，或 [WebRTC](#start-a-session-from-a-browser-over-webrtc) | [GPT-Live](/docs/live_sessions) |
| `gpt-realtime` 及其他 Realtime 模型 | 按回合进行、支持工具的语音或文本对话 | `WS /v1/realtime`，或 [WebRTC](/docs/proxy/realtime_webrtc) | [Realtime](/docs/realtime) |
| `gpt-live-transcribe` | 实时语音转文本 | `WS /v1/realtime?intent=transcription` | [实时转写](/docs/realtime#live-transcription-with-gpt-live-transcribe) |
| `gpt-realtime-translate` | 实时语音翻译 | `WS /v1/realtime/translations` | [实时翻译](/docs/realtime_translation) |

`gpt-live-transcribe` 名字里带 "live"，但它不是 GPT-Live 模型，而是运行在 Realtime 路由上。

<SinceVersion v="1.107.0" /> LiteLLM 在 `/v1/live/sessions` 上提供 GPT-Live 模型，最早出现在 `v1.107.0-rc.1`。OpenAI 会以 `invalid_model` 拒绝在 `/v1/realtime` 上使用 Live 模型，所以请改用下面的路由。

## 把模型加入配置

```yaml
model_list:
  - model_name: gpt-live-1
    litellm_params:
      model: openai/gpt-live-1
      api_key: os.environ/OPENAI_API_KEY
```

Azure 上则把部署指向你的 Azure 资源：

```yaml
model_list:
  - model_name: azure-gpt-live-1
    litellm_params:
      model: azure/gpt-live-1
      api_key: os.environ/AZURE_API_KEY
      api_base: os.environ/AZURE_API_BASE
```

<SinceVersion v="1.112.0" /> LiteLLM 支持 Azure 的 GPT-Live 部署。更早的版本会以一个 `error` 事件回复 Azure 部署，内容为 `OpenAI Live sessions require the openai provider`。LiteLLM 把 `api_key` 放在 `api-key` 请求头中发送；部署没有配置密钥时，会以 bearer token 的形式发送 Microsoft Entra 令牌，来源是 `azure_ad_token` 或你为其他 Azure 模型已在使用的 Entra 设置。

Live 会话支持 `openai` 与 `azure` 提供商。使用其他提供商部署的会话会收到 `error` 事件，并以代码 1011 关闭。OpenAI 上 LiteLLM 连接 `api_base` 主机上的 `/v1/live/sessions`；Azure 上则连接 `/openai/v1/live/sessions`。它会丢弃 `api_base` 中的路径部分，因此带路径前缀的 `api_base` 无法使用。

## 连接

用 LiteLLM 虚拟密钥向代理上的 `/v1/live/sessions` 打开 WebSocket。`/live/sessions` 与 `/openai/v1/live/sessions` 也可以。第一条消息必须是 `session.start`，其中的 `session.model` 取你配置中的 `model_name`。LiteLLM 从该消息中取模型并忽略 `?model=` 查询参数，然后替换成部署的模型，连接到 OpenAI 的 `/v1/live/sessions`，此后把每个事件双向原样透传。

把 `base_url` 指向代理后，OpenAI Python SDK 会替你完成以上全部工作。`client.live` 需要 `openai` 3.12.0 及以上版本，请用 `pip install -U "openai[realtime]>=3.12.0"` 安装或升级：

```python
import asyncio
import os

from openai import AsyncOpenAI

client = AsyncOpenAI(base_url="http://0.0.0.0:4000/v1", api_key=os.environ["LITELLM_API_KEY"])


async def main() -> None:
    async with client.live.connect() as connection:
        await connection.send({"type": "session.start", "session": {"model": "gpt-live-1"}})
        async for event in connection:
            print(event.type)
            if event.type == "session.started":
                await connection.send({"type": "session.close"})
            if event.type in ("session.closed", "error"):
                break


asyncio.run(main())
```

发送音频前请先等待 `session.started`。音频以 base64 分块放进 `session.input_audio.append` 事件发送，模型的音频则从 `session.output_audio.delta` 事件读取。完整事件列表见 OpenAI 的 [GPT-Live 指南](https://developers.openai.com/api/docs/guides/live)与 [WebSocket 指南](https://developers.openai.com/api/docs/guides/voice-websockets?api=live)。

## 从浏览器通过 WebRTC 发起会话

当音频来自浏览器或移动应用的麦克风时请使用 WebRTC。你的服务器用 LiteLLM 密钥把浏览器的 SDP offer 发给代理，之后音频在浏览器与 OpenAI 或 Azure 之间流动，不经过代理。

```bash
curl -X POST https://litellm-domain/v1/live/sessions \
  -H "Authorization: Bearer $LITELLM_KEY" \
  -H "Content-Type: application/json" \
  -d '{"session": {"model": "gpt-live-1"}, "transport": {"type": "webrtc", "sdp": "<SDP offer from the browser>"}}'
```

代理返回 `201`，SDP answer 放在 `transport.sdp`，并带一个 `session.id`。把这个 answer 传给浏览器里的 `setRemoteDescription`。`transport.type` 不是 `webrtc` 时返回 `400`。

`session.id` 是一个只有代理能解读的令牌。你的服务器可以用它加入会话，接收每个会话事件并发送 `session.close` 等事件：

```
wss://litellm-domain/v1/live/sessions/{session.id}/attach
```

连接时请使用创建该会话的 LiteLLM 密钥。用其他密钥连接，套接字会以代码 1008 与 `Unknown session` 关闭。

LiteLLM 对 WebRTC 会话的计费方式与 WebSocket 相同。代理会用自己的连接加入每个会话，读取提供商上报的秒数；无法加入的会话返回 `503` 且不会启动。[WebRTC 指南](/docs/proxy/realtime_webrtc#billing-and-limits)介绍的速率限制、重连与 `meter_webrtc_calls` 设置在这里同样适用。

## 认证与错误

WebSocket 打开时 LiteLLM 会校验虚拟密钥。密钥依次从 `Authorization: Bearer <key>` 请求头、`api-key` 请求头读取，最后是 `openai-insecure-api-key.<key>` WebSocket 子协议（面向无法设置请求头的客户端）。从浏览器发送的密钥任何使用该页面的人都能读到，因此请只给该密钥页面所需的模型与预算。密钥缺失或无效，或密钥超出总预算（`max_budget`）时返回 HTTP 403，WebSocket 永远不会打开。

`session.start` 之后，LiteLLM 运行需要模型的检查，例如该密钥是否可以调用 `session.model`，以及按模型预算（`model_max_budget`）。检查失败时，LiteLLM 发送一个带下列代码之一的 `error` 事件，并以代码 1008 关闭会话：

| 代码 | 原因 |
| --- | --- |
| `model_not_allowed` | 该密钥无权调用该模型 |
| `session_not_allowed` | 其他检查失败，例如按模型预算已用尽 |
| `invalid_session_start` | 第一条消息不是 `session.start` |

30 秒内没有收到第一条消息时，LiteLLM 也会发送 `invalid_session_start`。如果密钥可以调用该模型，但配置里没有 `model_name` 与之匹配，LiteLLM 会发送类型为 `server_error` 的 `error` 事件，并以代码 1011 关闭会话。

密钥的速率限制（如 `rpm_limit`）同样在 `session.start` 之后检查。超出限制的会话会收到一个类型为 `guardrail_error` 的 `error` 事件，消息以 `429` 开头，会话以代码 1011 关闭。没有 Redis 时，每个代理 worker 独立计数，因此多 worker 的代理放行的会话可能超过限制。

## 花费追踪

要结束会话，发送 `session.close` 并等待携带最终 `usage` 的 `session.closed`。LiteLLM 按 OpenAI 上报的 `usage.seconds`、以模型的 `input_cost_per_second` 计费。若你在 `litellm_params` 中为部署设置了 `input_cost_per_second`，则用部署自己的值，否则用模型成本映射的值。例如一个 6 秒音频的会话花费为 6 乘 `input_cost_per_second`。如果客户端没发 `session.close` 就断开套接字，LiteLLM 会自己向 OpenAI 发送 `session.close`，并仍按 OpenAI `session.closed` 中的 `usage.seconds` 计费。当会话结束时没有收到 OpenAI 的 `session.closed`（例如与 OpenAI 的连接断开，或客户端断开后 5 秒内 OpenAI 没有发送），LiteLLM 会按最后一次上报的 `usage.seconds` 与会话保持打开的时长中较大者计费。

当会话把工作交给 Responses 模型时，OpenAI 会发送 `response.event` 事件，LiteLLM 按该模型的 Token 价格累加每个已完成响应的 Token。模型成本映射中缺失的模型，其 Token 按 0 美元计。LiteLLM 只累加 Token 成本，因此网页搜索等工具的费用不在计费范围内。

全部成本会记入该会话的花费日志和密钥的花费，因此密钥预算的生效方式与 `/v1/realtime` 相同。LiteLLM 在会话开始时检查预算、在会话结束时累加成本，因此单个长会话可能花费超出预算；此后该密钥或该模型上的后续会话会被拒绝。

## 限制

防护栏不在 Live 会话上运行。如果会话配置了 `pre_call`、`post_call` 或 `realtime_input_transcription` 防护栏，LiteLLM 会发送一个内容为 `Guardrails are not supported on OpenAI Live sessions` 的 `error` 事件，并以代码 1011 关闭会话。密钥上的防护栏与 `default_on: true` 的防护栏都适用，因此处于上述模式之一的 `default_on` 防护栏会关闭代理上的每个 Live 会话。不要指望密钥或团队的[选择退出](/docs/proxy/guardrails/realtime_guardrails#turn-off-global-guardrails-for-a-key-or-team)能让 Live 会话启动。目前在这条 WebSocket 路由上退出确实生效，但 WebRTC 上不生效——无论密钥或团队是否退出，会话都会被拒绝。其他模式（如 `during_call`）的防护栏与 `guardrails` 查询参数不会关闭会话，会话将在没有它们的情况下运行。

LiteLLM 会在 WebSocket 路由以及通过 `POST /v1/live/sessions` 创建的 WebRTC 会话上检查并计费 Live 会话。`/v1/live/sessions/{session_id}/` 下的呼叫控制路由（如 `hangup` 与 `accept`）在代理上没有 Live 路由。`/openai/v1/live/sessions` 上的 [OpenAI 透传](/docs/pass_through/openai_passthrough)会把请求作为普通透传调用转发给 OpenAI，LiteLLM 不会把它们当作 Live 会话计费，因此这类使用永远不会计入密钥花费或预算。代理管理员可以把密钥的 `allowed_routes` 设为 `["/v1/live/sessions"]`，从而把密钥限制在 Live 路由上。
