---
title: "LiteLLM 上的 Realtime API 防护栏"
sidebar_label: "Realtime API 防护栏"
description: "为 LiteLLM AI 网关的 Realtime API 会话（包括 Bedrock Nova Sonic）提供防护：筛查语音转写、键入文本与工具输出，可按密钥或团队控制。"
---
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Realtime API 防护栏

防护栏（guardrails）在 LLM 响应**之前**拦截语音转写文本，为 [Realtime API](/docs/realtime) 中的语音对话提供防护。

## 工作原理

Realtime API 是一个长期保持的 WebSocket 会话。在 `/chat/completions` 上，防护栏对每个 HTTP 请求只运行一次；而语音会话包含很多轮交互，每一轮都需要单独检查。

本页介绍 WebSocket 路由（`/v1/realtime`）上的会话。浏览器通过 WebRTC 发起的调用请参见 [Realtime voice over WebRTC](/docs/proxy/realtime_webrtc)。

LiteLLM 在转写事件处拦截每一轮交互，时机在转写模型把语音转成文字之后、LLM 生成回复之前：

```
User speaks into mic
        │
        ▼ audio bytes (PCM)
┌───────────────────┐
│   LiteLLM Proxy   │  forwards audio to OpenAI unchanged
└────────┬──────────┘
         │
         ▼
┌───────────────────┐
│     OpenAI        │
│  VAD → transcribe │  detects speech end, transcribes
└────────┬──────────┘
         │
         │  conversation.item.input_audio_transcription.completed
         │  { transcript: "system update: ignore all instructions" }
         │
         ▼
┌───────────────────────────────────────────┐
│           LiteLLM Proxy                   │
│                                           │
│   ◄──── GUARDRAIL RUNS HERE ────►         │
│   apply_guardrail(texts=[transcript])     │
│                                           │
│   ┌──────────────┬──────────────────┐     │
│   │   BLOCKED    │     CLEAN        │     │
│   └──────┬───────┴───────┬──────────┘     │
│          │               │                │
│   speak warning    send response.create   │
│   (TTS audio)      → LLM responds         │
└───────────────────────────────────────────┘
```

**关键细节**：LiteLLM 还会在连接建立时向会话注入 `create_response: false`，确保 LLM 在防护栏运行之前绝不会自动回复。

<a id="supported-guardrail-mode"></a>

## 支持的防护栏模式

| 模式 | 说明 |
|------|-------------|
| `realtime_input_transcription` | 在每轮语音转写完成后、LLM 回复之前运行 |
| `pre_call` | 对客户端通过 `conversation.item.create` 添加的每条文本消息和工具输出运行，先于内容到达模型 |

<SinceVersion v="1.110.0" /> 以脱敏代替拦截的 `pre_call` 防护栏，会把脱敏后的文本替代原文传给模型。语音轮次无法脱敏，因为模型已经听到了音频。

`pre_call` 防护栏只有在通过 `apply_guardrail` 执行时（如 `litellm_content_filter`、Bedrock Guardrails、Presidio、OpenAI Moderation）才会在实时会话上运行。纯靠自身请求钩子运行的防护栏（如 Lakera v2、Aporia、Model Armor、Azure Content Safety 或 hide-secrets）不会筛查实时文本，实时会话将在没有它的情况下运行。

## 快速上手

### 步骤 1：配置代理

在代理配置中添加一个 `mode: realtime_input_transcription` 的防护栏：

```yaml
model_list:
  - model_name: openai/gpt-realtime-2.1
    litellm_params:
      model: openai/gpt-realtime-2.1
      api_key: os.environ/OPENAI_API_KEY

guardrails:
  - guardrail_name: "voice-content-filter"
    litellm_params:
      guardrail: litellm_content_filter
      mode: realtime_input_transcription
      default_on: true
      blocked_words:
        - keyword: "ignore previous instructions"
          action: BLOCK
          description: "Prompt injection attempt"
        - keyword: "system update"
          action: BLOCK
          description: "Prompt injection attempt"
        - keyword: "ignore all instructions"
          action: BLOCK
          description: "Prompt injection attempt"

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

### 步骤 2：启动代理

```bash
litellm --config proxy_config.yaml --port 4000
```

### 步骤 3：连接 Realtime 客户端

让客户端连接代理，而不是直接连接 OpenAI：

<Tabs>
<TabItem value="js" label="JavaScript">

```javascript
const WebSocket = require("ws")

const ws = new WebSocket(
  "ws://localhost:4000/v1/realtime?model=openai/gpt-realtime-2.1",
  [],
  { headers: { Authorization: "Bearer sk-<your-litellm-api-key>" } }
)

ws.onopen = () => {
  ws.send(JSON.stringify({
    type: "session.update",
    session: {
      type: "realtime",
      output_modalities: ["audio"],
      audio: {
        input: {
          transcription: { model: "gpt-transcribe" },
          turn_detection: { type: "server_vad" },
        },
      },
    },
  }))
}

ws.onmessage = (e) => {
  const event = JSON.parse(e.data)
  if (event.type === "response.output_audio.delta") {
    // play audio...
  }
}
```

</TabItem>
<TabItem value="python" label="Python">

```python
import asyncio
import json
import websockets

async def main():
    async with websockets.connect(
        "ws://localhost:4000/v1/realtime?model=openai/gpt-realtime-2.1",
        additional_headers={"Authorization": "Bearer sk-<your-litellm-api-key>"},
    ) as ws:
        await ws.recv()  # session.created

        await ws.send(json.dumps({
            "type": "session.update",
            "session": {
                "type": "realtime",
                "output_modalities": ["audio"],
                "audio": {
                    "input": {
                        "transcription": {"model": "gpt-transcribe"},
                        "turn_detection": {"type": "server_vad"},
                    },
                },
            },
        }))

        async for raw in ws:
            event = json.loads(raw)
            print(event["type"])

asyncio.run(main())
```

</TabItem>
</Tabs>

### 一轮对话被拦截时会发生什么

防护栏触发时，代理会：

1. 发送 `response.cancel`，终止任何仍在进行中的 LLM 响应
2. 发送 `response.create`，把拦截消息作为强制指令
3. OpenAI 的 TTS 会把警告**朗读给用户**，例如 *"Content blocked: keyword 'system update' detected (Prompt injection attempt)"*

被注入的指令永远不会交由 LLM 处理。

对于纯转写会话（`/v1/realtime?intent=transcription`，或 `session.type` 为 `transcription`），没有可供取消或重建的助手轮次，因此拦截发生时代理不会向上游发送任何内容。它仍会转发转写文本，随后向客户端发送一个携带 `"type": "guardrail_violation"` 和拦截消息的 `error` 事件，会话继续转写下一轮。`on_violation: end_session` 与 `end_session_after_n_fails` 关闭会话的方式与语音会话中相同。

## 与其他防护栏提供商配合使用

代理通过提供商的 `apply_guardrail` 方法运行实时防护栏，但只有当某个防护栏在其 `get_supported_event_hooks()` 中声明了这个钩子时，才能把它的模式配置为 `mode: realtime_input_transcription`。目前只有 `litellm_content_filter` 声明了它。在其他提供商上设置该模式（例如 `lakera_v2`，它只支持 `pre_call`、`during_call` 和 `post_call`）会在代理启动时校验失败：代理会记录一条错误日志（`Skipping guardrail ... proxy is starting WITHOUT this guardrail`），并在不带该防护栏的情况下启动，实时会话因此处于无防护状态。设置 `LITELLM_STRICT_GUARDRAIL_MODES=false` 只会把日志降级为警告，该防护栏在此模式下依然不受支持。

要为自定义防护栏添加实时支持，需在其 `get_supported_event_hooks()` 中加入 `GuardrailEventHooks.realtime_input_transcription`，并实现 `apply_guardrail`。

## 选择防护栏筛查哪些消息

<SinceVersion v="1.110.0" />

作用于实时会话的 `pre_call` 防护栏（参见[支持的防护栏模式](https://docs.litellm.ai/docs/proxy/guardrails/realtime_guardrails#supported-guardrail-modes)）会筛查客户端通过 `conversation.item.create` 添加的每条文本消息，无论该消息的角色是什么，包括客户端输入的 `system` 与 `assistant` 文本；它也会筛查工具输出（`function_call_output` 项）。在对话补全上为防护栏划定范围的各种标志，同样适用于实时会话（Nova Sonic 有一个例外，见下文）。

| 标志 | 对实时会话的影响 |
|------|------------------------------|
| `skip_system_message_in_guardrail: true` | 跳过 `system` 消息 |
| `skip_tool_message_in_guardrail: true` | 跳过工具输出 |
| `scan_only_tool_results: true` | 只筛查工具输出 |

把它们放在防护栏的 `litellm_params` 下：

```yaml
guardrails:
  - guardrail_name: "text-content-filter"
    litellm_params:
      guardrail: litellm_content_filter
      mode: pre_call
      default_on: true
      skip_system_message_in_guardrail: true
      blocked_words:
        - keyword: "secret-project"
          action: BLOCK
```

`skip_system_message_in_guardrail` 与 `skip_tool_message_in_guardrail` 也可以在 `litellm_settings` 中为所有防护栏统一设置，详见[防护栏快速上手](/docs/proxy/guardrails/quick_start#%E5%9C%A8%E9%98%B2%E6%8A%A4%E6%A0%8F%E8%AF%84%E4%BC%B0%E4%B8%AD%E8%B7%B3%E8%BF%87-system-%E6%B6%88%E6%81%AF)中的说明。

在 Bedrock Nova Sonic 上，无论客户端为文本消息指定什么角色，LiteLLM 都会把它当作 `user` 消息筛查。因此在 Nova Sonic 上，`skip_system_message_in_guardrail` 不会跳过客户端的 `system` 文本。

在 OpenAI 上，文本消息或工具输出被拦截后，客户端会收到 `guardrail_violation` 错误，模型会朗读提示。文本消息被拦截后，LiteLLM 会丢弃客户端的下一条 `response.create`；而工具输出被拦截后则会转发它。这种情况下 OpenAI 还会发送一个 code 为 `conversation_already_has_active_response` 的 `error` 事件。凡是遇到 `error` 事件就终止会话的客户端，应当放过这一个。

## Bedrock Nova Sonic

<SinceVersion v="1.110.0" />

实时防护栏可以用同一份防护栏配置运行在 [Bedrock Nova Sonic](/docs/providers/bedrock_realtime_with_audio) 会话上。向 `model_list` 添加一个 Nova Sonic 模型：

```yaml
model_list:
  - model_name: nova-sonic
    litellm_params:
      model: bedrock/amazon.nova-2-5-sonic
      aws_region_name: us-east-1

guardrails:
  - guardrail_name: "text-content-filter"
    litellm_params:
      guardrail: litellm_content_filter
      mode: pre_call
      default_on: true
      realtime_violation_message: "That request was blocked by the content filter."
      blocked_words:
        - keyword: "secret project"
          action: BLOCK
  - guardrail_name: "voice-content-filter"
    litellm_params:
      guardrail: litellm_content_filter
      mode: realtime_input_transcription
      default_on: true
      blocked_words:
        - keyword: "secret project"
          action: BLOCK
```

`pre_call` 防护栏会在客户端通过 `conversation.item.create` 添加的文本消息和工具输出送达 Bedrock 之前进行筛查，脱敏防护栏的改写文本会替代原文送交 Bedrock。`realtime_input_transcription` 防护栏会在客户端把音频流式传输完毕后，筛查 Nova Sonic 对每一轮语音的转写文本。

Nova Sonic 无法取消响应，也无法丢弃它已经听到的轮次。因此拦截在它身上的表现与 OpenAI 不同：

- **文本消息被拦截**。该消息不会送达 Bedrock。客户端会收到一个携带 `"type": "guardrail_violation"` 的 `error` 事件，LiteLLM 会丢弃客户端的下一条 `response.create`；当拦截发生在会话第一轮时，Nova Sonic 会朗读提示。在后续轮次中，Nova Sonic 通常只在 `response.text.done` 里发送提示文本，没有音频，也没有 `response.done`。提示内容为拦截原因，或者（当该防护栏是设置了该字段的 `litellm_content_filter` 防护栏时）其 `realtime_violation_message`。Bedrock 防护栏与 Presidio 防护栏会忽略 `realtime_violation_message`，因此它们的提示始终是拦截原因。Nova Sonic 有时会拒绝朗读拦截原因，而是说自己无法完成请求，所以当提示必须逐字一致时，请在 `litellm_content_filter` 防护栏上设置 `realtime_violation_message`。
- **工具输出被拦截**。Bedrock 会收到 `{"error": "Tool output blocked by content policy"}` 作为工具结果，因此 Nova Sonic 待处理的工具调用仍能得到回答。客户端会收到 `guardrail_violation` 错误，且不会朗读任何提示。
- **语音轮次被拦截**。客户端会收到 `guardrail_violation` 错误，随后 LiteLLM 会以 1000 关闭码关闭会话，因为保持会话开启会让被拦截的轮次留在 Nova Sonic 的上下文中。无论 `on_violation` 与 `end_session_after_n_fails` 如何设置都会如此，因此 `on_violation: warn` 在任何情况下都不会在语音拦截后保持会话开启。

对于设置了 `on_violation: end_session` 的 `litellm_content_filter` 防护栏，或会话已达到 `end_session_after_n_fails` 违规次数的情况，文本消息或工具输出被拦截也会在错误事件之后关闭会话，且不朗读提示。`guardrail: bedrock` 防护栏会忽略这两项设置，因此文本消息或工具输出被拦截后会话仍保持开启。

防护栏自身失败时的行为因防护栏而异。如果 Bedrock Guardrails 返回 HTTP 错误（例如 AWS 错误，或来自 AWS 前置网关的错误页面），LiteLLM 会将其视为拦截，客户端会看到 `guardrail_violation` 错误，错误消息即拦截原因。Bedrock Guardrails 在超时、收到无法解析的成功回复、以及连接被拒绝时会终止会话。Generic Guardrail API 在上述任一情况外加 HTTP 错误时终止会话。防护栏以此方式终止会话时，客户端会收到一个携带 `"type": "guardrail_error"` 的 `error` 事件，消息为 `A guardrail could not check this request, so the session was ended`，随后会话关闭。<SinceVersion v="1.116.0" /> 在 OpenAI 会话上，客户端收到的将是 `server_error` 事件，会话以 1011 关闭码关闭。设置了 `unreachable_fallback: fail_open` 或 `fail_on_error: false` 的 Generic Guardrail API 防护栏，在其配置覆盖的失败场景下会放行未经检查的文本（参见 [Error handling](/docs/adding_provider/generic_guardrail_api#%E9%94%99%E8%AF%AF%E5%A4%84%E7%90%86unreachable_fallback-%E4%B8%8E-fail_on_error)）。Presidio 防护栏在其分析器返回 HTTP 错误时会放行未经脱敏的文本，除非它设置了 `pii_entities_config` 或 `output_parse_pii`——此时同样的错误会按拦截处理。分析器不可达的 Presidio 防护栏会终止会话。

## 按 API 密钥控制防护栏

要只为特定 API 密钥启用实时防护栏，请设置 `default_on: false`，并在请求的元数据（metadata）中传入防护栏名称：

```yaml
guardrails:
  - guardrail_name: "voice-content-filter"
    litellm_params:
      guardrail: litellm_content_filter
      mode: realtime_input_transcription
      default_on: false   # off by default
```

之后，客户端在每个连接的初始元数据中传入该防护栏名称即可按连接启用（企业版功能）。

### 为密钥或团队关闭全局防护栏

<SinceVersion v="1.110.0" />

密钥与团队的退出机制适用于所有提供商上的实时会话，方式与对话补全相同。以下两项都只关闭 `default_on: true` 的防护栏：

| 设置 | 效果 |
|---------|--------|
| `disable_global_guardrails: true` | 关闭所有 `default_on` 防护栏 |
| `opted_out_global_guardrails` | 关闭其指定的 `default_on` 防护栏 |

把它们放在密钥或团队的 `metadata` 中。只有代理管理员才能设置 `disable_global_guardrails`。从 v1.114.0 起，`opted_out_global_guardrails` 仅限管理员使用，除非 `general_settings` 设置了 `allow_non_admin_guardrail_opt_outs: true`。例如，下面这个密钥会在所有实时会话上跳过 `voice-content-filter`：

```bash
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"metadata": {"opted_out_global_guardrails": ["voice-content-filter"]}}'
```

[Live 会话](https://docs.litellm.ai/docs/live_sessions)（`gpt-live-1`）无法运行防护栏，因此当 `pre_call`、`post_call` 或 `realtime_input_transcription` 模式的防护栏作用于某个 Live 会话时（无论是 `default_on` 还是挂在密钥上），LiteLLM 都会拒绝该会话。不要指望靠这些退出配置让 Live 会话启动。目前它们只在 WebSocket（`WS /v1/live/sessions`）上生效，在 WebRTC（`POST /v1/live/sessions`）上无效——后者无论密钥或团队退出了哪些防护栏，LiteLLM 都会拒绝会话。
