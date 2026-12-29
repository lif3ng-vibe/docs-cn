import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# /realtime

用它在 Azure、OpenAI、xAI 等提供商之间实现负载均衡（load balancing）。

支持的提供商：
- OpenAI
- Azure
- xAI（[查看完整文档](/docs/providers/xai_realtime)）
- Google AI Studio (Gemini)
- Vertex AI
- Vertex AI Chirp，仅支持语音转写（[查看完整文档](/docs/providers/vertex_transcription#chirp-实时转写)）
- Bedrock
- Meta Muse Voice，仅支持语音转写（[查看完整文档](/docs/providers/meta#muse-voice-实时转写)）
- ElevenLabs Scribe v2 Realtime 和 Scribe v3 Live，仅支持语音转写（[查看完整文档](/docs/providers/elevenlabs#实时转写scribe-v2-realtime)） <SinceVersion v="1.113.0" />
- Gnani Prisma，仅支持语音转写（[查看完整文档](/docs/providers/gnani#实时转写)） <SinceVersion v="1.113.0" />
- OpenAI Live 模型（如 `gpt-live-1`），走独立的 `/v1/live/sessions` 路由（[查看完整文档](https://docs.litellm.ai/docs/live_sessions)）
- 在 OpenAI 和 Azure 上用 `gpt-live-transcribe` 进行实时转写（[见下文](#使用-gpt-live-transcribe-进行实时转写)）
- 在 OpenAI 和 Azure 上用 `gpt-realtime-translate` 进行实时语音翻译，走独立的 `/v1/realtime/translations` 路由（[查看完整文档](https://docs.litellm.ai/docs/realtime_translation)）

## 代理用法

### 在配置中添加模型


<Tabs>
<TabItem value="openai" label="OpenAI">

```yaml
model_list:
  - model_name: openai-gpt-realtime
    litellm_params:
      model: openai/gpt-realtime-2.1
      api_key: os.environ/OPENAI_API_KEY
    model_info:
      mode: realtime
```
</TabItem>
<TabItem value="openai+azure" label="OpenAI + Azure">

```yaml
model_list:
  - model_name: azure-gpt-realtime
    litellm_params:
      model: azure/gpt-realtime-2.1
      api_key: os.environ/AZURE_API_KEY
      api_base: os.environ/AZURE_API_BASE
    model_info:
      mode: realtime

  - model_name: openai-gpt-realtime
    litellm_params:
      model: openai/gpt-realtime-2.1
      api_key: os.environ/OPENAI_API_KEY
```

</TabItem>
<TabItem value="xai" label="xAI Grok Voice Agent">

```yaml
model_list:
  - model_name: grok-voice-agent
    litellm_params:
      model: xai/grok-voice-latest
      api_key: os.environ/XAI_API_KEY
    model_info:
      mode: realtime
```

**[查看 xAI Realtime 完整文档 →](/docs/providers/xai_realtime)**

</TabItem>
</Tabs>

### 启动代理

```bash
litellm --config /path/to/config.yaml 

# RUNNING on http://0.0.0.0:4000
```

### 测试

用 node 运行这个脚本：`node test.js`

```js
// test.js
const WebSocket = require("ws");

const url = "ws://0.0.0.0:4000/v1/realtime?model=openai-gpt-realtime";
// const url = "wss://my-azure-endpoint.openai.azure.com/openai/v1/realtime?model=gpt-realtime-2.1";
const ws = new WebSocket(url, {
    headers: {
        "api-key": `sk-<your-litellm-api-key>`,
    },
});

ws.on("open", function open() {
    console.log("Connected to server.");
    ws.send(JSON.stringify({
        type: "response.create",
        response: {
            output_modalities: ["text"],
            instructions: "Please assist the user.",
        }
    }));
});

ws.on("message", function incoming(message) {
    console.log(JSON.parse(message.toString()));
});

ws.on("error", function handleError(error) {
    console.error("Error: ", error);
});
```

## OpenAI Live 会话（`gpt-live-1`）

`gpt-live-1` 这类 GPT-Live 模型不运行在 `/v1/realtime` 上。它们有自己独立的路由 `/v1/live/sessions`，也有自己的页面，见 [GPT-Live](https://docs.litellm.ai/docs/live_sessions)。

## 使用 `gpt-live-transcribe` 进行实时转写

`gpt-live-transcribe` 会在音频到达的同时把它转成文字。它在 Realtime 路由上以转写会话的形式运行，支持 OpenAI 和 Azure。它不是 GPT-Live 模型，因此不使用 `/v1/live/sessions`。

```yaml
model_list:
  - model_name: gpt-live-transcribe
    litellm_params:
      model: openai/gpt-live-transcribe
      api_key: os.environ/OPENAI_API_KEY
  - model_name: azure-live-transcribe
    litellm_params:
      model: azure/gpt-live-transcribe
      api_key: os.environ/AZURE_API_KEY
      api_base: os.environ/AZURE_API_BASE
```

连接 `/v1/realtime` 时要在查询字符串里带上 `intent=transcription`。不带的话 LiteLLM 会开一个对话会话，提供商会对转写模型的握手请求直接拒绝。

```python
import asyncio
import base64
import json
import os

import websockets

URL = "ws://0.0.0.0:4000/v1/realtime?model=gpt-live-transcribe&intent=transcription"


async def main() -> None:
    headers = {"Authorization": f"Bearer {os.environ['LITELLM_API_KEY']}"}
    async with websockets.connect(URL, additional_headers=headers) as ws:
        await ws.send(
            json.dumps(
                {
                    "type": "session.update",
                    "session": {
                        "type": "transcription",
                        "audio": {
                            "input": {
                                "format": {"type": "audio/pcm", "rate": 24000},
                                "transcription": {"model": "gpt-live-transcribe"},
                            }
                        },
                    },
                }
            )
        )
        with open("speech.pcm", "rb") as f:
            pcm = f.read()
        for start in range(0, len(pcm), 4800):
            chunk = base64.b64encode(pcm[start : start + 4800]).decode()
            await ws.send(json.dumps({"type": "input_audio_buffer.append", "audio": chunk}))
        await ws.send(json.dumps({"type": "input_audio_buffer.commit"}))

        async for message in ws:
            event = json.loads(message)
            if event["type"] == "conversation.item.input_audio_transcription.delta":
                print(event["delta"], end="", flush=True)
            if event["type"] in ("conversation.item.input_audio_transcription.completed", "error"):
                break


asyncio.run(main())
```

`speech.pcm` 是 24 kHz 的 16 位单声道 PCM。文字通过 `conversation.item.input_audio_transcription.delta` 事件到达，`completed` 事件则携带完整转写文本。

如果是在浏览器里使用，先用 `POST /v1/realtime/client_secrets` 创建一个 `session.type` 为 `transcription` 的短时令牌，然后参考 [WebRTC 指南](/docs/proxy/realtime_webrtc)。`gpt-live-transcribe` 不能用于 `/v1/audio/transcriptions`，那是面向 `gpt-4o-transcribe` 这类模型的文件上传端点。

## Azure GA 与 beta 实时协议对比

Azure 提供两种实时上游。GA 端点（`/openai/v1/realtime?model=<deployment>`）使用 GA 事件格式（`session.type`、`output_modalities`、嵌套的 `audio`），而较旧的 beta 端点（`/openai/realtime?api-version=2024-10-01-preview&deployment=<deployment>`）使用 beta 事件格式（`modalities`、`voice`、扁平的音频格式）。如果把 GA 格式的 `session.update` 发给 beta 端点，会以 `Unknown parameter: 'session.type'` 报错。

LiteLLM 会根据客户端连接选择上游。发送 `OpenAI-Beta: realtime=v1` 请求头的客户端（即 openai SDK 的 `client.beta.realtime.connect`）会被桥接到 beta 端点；不带这个请求头的客户端（即 openai SDK 的 `client.realtime.connect`，以及大多数语音 Agent 框架）会被桥接到 GA 端点。转写会话（`intent=transcription`）始终走 GA。

<SinceVersion v="1.110.0" /> Azure 只在 GA 上提供 `gpt-realtime-2.1` 这类模型时，这些模型也走 GA，LiteLLM 会把 beta 客户端的事件桥接到 GA 端点。LiteLLM 通过 `model` 中的部署名识别这些模型；如果部署用了自定义名称，则通过 `base_model` 识别。像 `azure/my-realtime-prod` 这样实际运行 `gpt-realtime-2.1` 的部署，需要在 `litellm_params` 里加 `base_model: azure/gpt-realtime-2.1` 或 `realtime_protocol: GA`。两者都没有时，LiteLLM 会把 beta 客户端发往 beta 端点，Azure 会以 `realtime_beta_access_required` 关闭会话。

```python
import os

from openai import AsyncOpenAI

client = AsyncOpenAI(base_url="http://0.0.0.0:4000", api_key=os.environ["LITELLM_API_KEY"])

async with client.realtime.connect(model="azure-gpt-realtime") as connection:
    await connection.session.update(
        session={"type": "realtime", "output_modalities": ["audio"], "instructions": "Please assist the user."}
    )
    async for event in connection:
        print(event.type)
        if event.type == "session.updated":
            break
```

要想固定使用某一种协议、不管客户端发的是什么，可以在部署上设置 `realtime_protocol`，或者在代理的环境中设置 `LITELLM_AZURE_REALTIME_PROTOCOL`。部署上的设置优先于环境变量，两者又都优先于客户端请求头。实时健康检查（`mode: realtime` 部署上的 `/health`，以及 Admin UI 管理界面里的 Test Connect）读不到客户端请求头，所以除非上述配置固定了协议，否则它探测的是 GA 端点。

```yaml
model_list:
  - model_name: azure-gpt-realtime
    litellm_params:
      model: azure/gpt-realtime-2.1
      api_key: os.environ/AZURE_API_KEY
      api_base: os.environ/AZURE_API_BASE
      realtime_protocol: GA
```

```bash
export LITELLM_AZURE_REALTIME_PROTOCOL=GA
```

`beta` 是另一个可选值。Azure 会以 `realtime_beta_access_required` 关闭 beta 端点上的 `gpt-realtime-2.1` 会话，所以不要为它固定 `beta`。

## 防护栏

你可以将 [LiteLLM 防护栏](https://docs.litellm.ai/docs/proxy/guardrails/quick_start)应用到实时会话上。

### 在密钥或团队上设置防护栏

最省事的生产环境做法：把防护栏绑定到虚拟密钥（virtual key）或团队上，防护栏会始终自动生效，客户端无需任何改动。

参见 [虚拟密钥 → 防护栏](https://docs.litellm.ai/docs/proxy/virtual_keys#guardrails) 和 [团队 → 防护栏](https://docs.litellm.ai/docs/proxy/team_budgets)。

### 动态传入防护栏（便于测试）

打开 WebSocket 时，通过查询参数传入 `guardrails`。
适合在不改动密钥/团队配置的情况下测试防护栏。

```js
// node test.js
const WebSocket = require("ws");

const guardrails = ["your-guardrail-name"]; // comma-separated list
const url = `ws://0.0.0.0:4000/v1/realtime?model=openai-gpt-realtime&guardrails=${guardrails.join(",")}`;

const ws = new WebSocket(url, {
    headers: {
        "Authorization": "Bearer sk-<your-litellm-api-key>",
    },
});

ws.on("open", function open() {
    console.log("Connected — guardrails active:", guardrails);
});

ws.on("message", function incoming(message) {
    const data = JSON.parse(message);
    if (data.type === "error") {
        console.error(data.error.type, data.error.message);
    }
});

ws.on("close", function close(code, reason) {
    console.log("Closed:", code, reason.toString());
});
```

也可以用 Python：

```python
import asyncio
import websockets

async def main():
    url = "ws://0.0.0.0:4000/v1/realtime?model=openai-gpt-realtime&guardrails=your-guardrail-name"
    async with websockets.connect(
        url,
        additional_headers={"Authorization": "Bearer sk-<your-litellm-api-key>"},
    ) as ws:
        print("Connected — guardrail active")
        async for msg in ws:
            import json
            data = json.loads(msg)
            if data["type"] == "error":
                print(data["error"]["type"], data["error"]["message"])

asyncio.run(main())
```

当防护栏拦截一条消息或一轮语音对话时，代理会通过 WebSocket 发送一个 `error` 事件：

```json
{
    "type": "error",
    "error": {
        "type": "guardrail_violation",
        "message": "<block reason>",
        "code": "content_policy_violation"
    }
}
```

在 OpenAI 上，被拦截后会话会保持打开。`litellm_content_filter` 防护栏可以改为关闭会话（通过 `on_violation: end_session` 或 `end_session_after_n_fails`），但 Bedrock 防护栏会忽略这两项设置。拦截在 Bedrock Nova Sonic 上会产生什么效果、以及防护栏自身出错时会发生什么，见 [Realtime API 防护栏](/docs/proxy/guardrails/realtime_guardrails)。

## 日志记录

为了防止请求被丢弃，LiteLLM 默认只记录以下事件类型：

- `session.created`
- `response.create`
- `response.done`

你可以在配置中设置 `logged_real_time_event_types` 参数来覆盖这个默认行为。例如：

```yaml
litellm_settings:
  logged_real_time_event_types: "*" # Log all events
  ## OR ## 
  logged_real_time_event_types: ["session.created", "response.create", "response.done"] # Log only these event types
```

### 回答中途挂断

如果客户端在 OpenAI 或 Azure 实时会话的回答仍在流式输出时关闭连接，提供商仍会为已生成的内容收费。LiteLLM 会取消尚未完成的回答，等待提供商上报用量，然后带着这些 token 数量及其成本记录这次会话（这部分成本也会计入密钥的 `tpm_limit`）。 <SinceVersion v="1.116.0" />

等待时长由 [`REALTIME_OPEN_RESPONSE_USAGE_WAIT_SECONDS`](./proxy/config_settings#environment-variables---reference) 控制，默认为 5 秒。`max_parallel_requests` 的槽位在客户端挂断后立即释放，因此应用可以立刻重连，而旧会话仍在等待。如果提供商在等待期内没有上报用量，会话会不带用量被记录，代理会为该会话记录一条警告。

当 LiteLLM 在回答仍在流式输出时自行终止会话（例如无法把客户端消息转发给提供商，或在中继提供商事件时出错），同样适用这段等待。客户端会立刻收到一个 `error` 事件和一个 `1011` 关闭帧，被截断的回答会在提供商上报用量或等待超时后计费。
