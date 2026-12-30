---
title: 基于 WebRTC 的实时语音
sidebar_label: /realtime - WebRTC 支持
description: 通过 LiteLLM 代理以 WebRTC 将浏览器或移动应用连接到 OpenAI 和 Azure Realtime 模型，使用短时效令牌，让提供商密钥和 LiteLLM 密钥只留在服务端。
keywords:
  [
    WebRTC,
    Realtime API,
    client secrets,
    browser voice agent,
    LiteLLM proxy,
    OpenAI,
    Azure,
  ]
---

{/* keep-version-note */}

使用 WebRTC 可以把浏览器或移动应用中的麦克风连接到 Realtime 模型。你的应用先向 LiteLLM 代理申请一个短时效令牌，浏览器再用该令牌发起通话。提供商密钥永远不会到达浏览器，音频在浏览器与 OpenAI 或 Azure 之间直接流动，不经过代理。

如果服务端已经持有 LiteLLM 密钥，请改用 [WebSocket 路由](/docs/realtime)。对于 `gpt-realtime-translate`，请使用[翻译路由](https://docs.litellm.ai/docs/realtime_translation#translate-microphone-audio-in-a-browser-or-mobile-app)。对于 `gpt-live-1`，请使用 [GPT-Live](https://docs.litellm.ai/docs/live_sessions#start-a-session-from-a-browser-over-webrtc)。这份[语音总览](https://docs.litellm.ai/docs/voice)对各种路由做了对比。

:::info WebRTC 通话会计费

LiteLLM 在签发令牌时和通话开始时会分别检查虚拟密钥、其预算及其模型访问权限。随后代理会用自己与提供商的连接加入通话，读取提供商上报的用量，为这次通话写入花费日志，并把成本计入密钥、团队和用户。参见[计费与限制](https://docs.litellm.ai/docs/proxy/realtime_webrtc#billing-and-limits)。防护栏不会接触音频。

:::

## 工作原理

代理处理两个 HTTP 请求。通话开始时，代理还会针对该通话另行打开一条通向提供商的 WebSocket 连接，它只监听用量，绝不会向通话中发送任何内容。

```
Browser                  LiteLLM Proxy              OpenAI/Azure
  |                           |                          |
  |-- POST client_secrets --->|-- POST client_secrets -->|
  |<-- encrypted token -------|<-- ek_... ---------------|
  |-- POST calls [SDP+token] ->|-- POST calls ----------->|
  |<-- SDP answer ------------|<-- SDP answer -----------|
  |                           |== usage, WebSocket =====>|
  |===== audio, browser to provider =====================>|
```

LiteLLM 返回的令牌是提供商的临时密钥（ephemeral key），它与 LiteLLM 选定的部署一起加密。只有代理能解读它，并且它只在代理的 `/v1/realtime/calls` 路由上有效。

## 开始之前

你需要一个正在运行的 LiteLLM 代理、一个 LiteLLM 虚拟密钥，以及一个 Realtime 模型的 OpenAI 或 Azure 部署。采集麦克风的页面必须通过 HTTPS 或 `localhost` 提供，因为浏览器在其他情况下会阻止麦克风访问。

## 1. 将模型加入配置

```yaml
model_list:
  - model_name: gpt-realtime
    litellm_params:
      model: openai/gpt-realtime-2.1
      api_key: os.environ/OPENAI_API_KEY
    model_info:
      mode: realtime
```

对于 Azure，设置 `model: azure/gpt-realtime-2.1`，并带上你的资源的 `api_key` 和 `api_base`，若资源需要的话还要设置 `api_version`。

```bash
litellm --config /path/to/config.yaml
```

## 2. 在你的服务端获取令牌

从后端调用 `POST /v1/realtime/client_secrets`，携带 LiteLLM 密钥和配置中的 `model_name`。不要从浏览器调用它，否则会把 LiteLLM 密钥暴露在客户端代码里。

```bash
curl -X POST http://localhost:4000/v1/realtime/client_secrets \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "gpt-realtime"}'
```

响应中的令牌在 `value` 字段，过期时间在 `expires_at` 字段。把 `value` 传给浏览器。令牌 10 分钟后过期，因此请在每次通话前再申请。

## 3. 在浏览器中发起通话

创建一个 `RTCPeerConnection`，添加麦克风轨道和一个名为 `oai-events` 的数据通道，然后把 SDP offer 发送到 `POST /v1/realtime/calls`。用步骤 2 的令牌认证，并设置 `Content-Type: application/sdp`。不要发送 `model`，因为令牌已经携带了路由信息。

```javascript
// token: the `value` your backend got from /v1/realtime/client_secrets
const pc = new RTCPeerConnection();
const audio = document.createElement("audio");
audio.autoplay = true;
pc.ontrack = (e) => (audio.srcObject = e.streams[0]);

const ms = await navigator.mediaDevices.getUserMedia({ audio: true });
pc.addTrack(ms.getTracks()[0]);
const dc = pc.createDataChannel("oai-events");

const offer = await pc.createOffer();
await pc.setLocalDescription(offer);

const sdpRes = await fetch("http://localhost:4000/v1/realtime/calls", {
  method: "POST",
  headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/sdp" },
  body: offer.sdp,
});
await pc.setRemoteDescription({ type: "answer", sdp: await sdpRes.text() });

dc.onopen = () =>
  dc.send(JSON.stringify({ type: "session.update", session: { type: "realtime", instructions: "..." } }));
dc.onmessage = (e) => console.log(JSON.parse(e.data).type);
```

在数据通道上发送 `session.update` 等客户端事件，并从中读取服务端事件。

## 4. 验证是否正常工作

`/v1/realtime/calls` 返回 `201`，响应体是 SDP answer。执行 `setRemoteDescription` 之后，数据通道打开，控制台会打印每个服务端事件的类型。说一句话，你就能听到模型的回应，并在它说完时看到 `response.done`。

如果 `/v1/realtime/calls` 返回 `401` 和 `Invalid or expired token`，说明请求用的是 LiteLLM 密钥或来自另一个代理的令牌，此时应发送 `client_secrets` 返回的 `value`。如果返回 `401` 和 `Token has expired`，说明令牌已超过 10 分钟，请在创建 offer 之前重新申请一个。

如果 `client_secrets` 返回 `401` 或 `403`，说明 LiteLLM 密钥无效、超出预算，或无权使用该模型。

如果通话已建立但听不到声音，请检查页面是否获得麦克风权限、`pc.ontrack` 是否把流挂到了带 `autoplay` 的音频元素上，以及你的网络是否放行到提供商的 WebRTC 流量。

如果 `/v1/realtime/calls` 返回 `503`，说明代理无法加入通话进行计费，因此没有下发 SDP answer。常见原因是密钥已达速率限制或超出预算，或者网络只允许代理通过 HTTPS 而不允许通过 WebSocket 访问提供商。

在 Azure 上，任一路由返回 `404` 或版本错误，通常说明 `litellm_params` 中的 `api_base` 或 `api_version` 与资源不匹配。

## 计费与限制

代理根据提供商在代理自有连接上发送的用量事件为通话计费。通话结束后，日志页面会为这次通话显示一行记录，包含其 Token 数和成本，密钥的花费也随之增加。

一次通话会占用密钥速率限制中的四次请求：申请令牌、发起通话、代理加入，以及通话结束后的再一次加入尝试（代理正是借此得知通话已结束）。通话进行期间还会占用密钥的一个并行请求槽位。如果 `rpm_limit` 和 `max_parallel_requests` 是按每次通话一个请求来估的，请调大这些值。

`/v1/realtime/calls` 会先等待代理的连接建立再应答，最长 10 秒。代理无法加入的通话会得到 `503` 且不会开始，因此不会出现未被计费的通话。

如果通话仍在进行时代理的连接断开，代理会重新加入并继续为通话的剩余部分计费。连接断开期间结束的回复不会被计费，通话中途代理重启则停止为该通话的剩余部分计费。预算只在通话开始时检查，通话过程中不再检查。

若要在没有代理连接的情况下发起 WebRTC 通话，请把 `meter_webrtc_calls` 设为 `false`。此时通话会像 LiteLLM 对其计费之前那样直接开始：没有花费日志、密钥上没有成本，也不会出现 `503`。

```yaml
general_settings:
  meter_webrtc_calls: false
```

代理也会加入 `/v1/realtime/translations/calls` 上的翻译通话。提供商不会为翻译通话上报用量，因此 LiteLLM 按照其连接加入通话的时刻到通话结束的时刻之间的秒数，乘以模型的 `input_cost_per_second` 来计费。
