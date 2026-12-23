import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Deepgram 实时（`/listen`）WebSocket 透传

通过 LiteLLM 代理把实时音频流式发送到 Deepgram 的实时语音转文字 API（`wss://api.deepgram.com/v1/listen`）。代理用一把 LiteLLM 虚拟密钥认证调用方，在服务端注入 Deepgram 凭证，双向原样转发音频与转写帧，并在套接字关闭时把该会话的音频时长记录为花费

| 功能 | 支持情况 | 说明 |
|-------|-------|-------|
| 成本追踪 | ✅ | 在套接字关闭时按 `Metadata.duration` 帧计费，乘以声道数，使用 `deepgram/streaming/<model>` 的每秒单价 |
| 日志 | ✅ | 适用于所有集成，每个 WebSocket 会话写一条 SpendLogs 记录 |
| 流式 | ✅ | 中间与最终的 `Results` 帧按 Deepgram 发出的原样转发 |
| 防护栏 | ❌ | 音频帧是不透明的字节；不会对它们运行任何请求或响应防护栏 |

## 端点

`ws://<proxy>/deepgram/v1/listen` 及其别名 `ws://<proxy>/deepgram/listen`。两者都会中继到 `<DEEPGRAM_API_BASE>/listen`（默认 `wss://api.deepgram.com/v1/listen`）

## 配置

Deepgram 凭证可以放在两处之一。代理会先检查已配置的透传部署，再回退到 `DEEPGRAM_API_KEY` 环境变量

<Tabs>
<TabItem value="env" label="环境变量">

```bash
export DEEPGRAM_API_KEY="your-deepgram-key"
export LITELLM_MASTER_KEY="${LITELLM_MASTER_KEY:-sk-$(openssl rand -hex 16)}"
litellm --config config.yaml --port 4000
```

</TabItem>
<TabItem value="config" label="config.yaml / 管理界面">

添加一个带 `use_in_pass_through: true` 的 Deepgram 部署。当你从管理界面添加 Deepgram 模型时，同一个开关就是 Advanced Settings 下的 "Use in pass through routes"，因此凭证可以直接在仪表板上管理，无需任何额外配置

```yaml
model_list:
  - model_name: nova-3
    litellm_params:
      model: deepgram/nova-3
      api_key: os.environ/DEEPGRAM_API_KEY
      use_in_pass_through: true

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

</TabItem>
</Tabs>

`DEEPGRAM_API_BASE`（可选）用于覆盖上游 base URL，例如自托管或特定区域的 Deepgram 部署。`https://` 与 `http://` 的 base 会分别被转换成 `wss://` 与 `ws://`。base URL 只从服务端读取；客户端无法决定代理的 Deepgram 密钥被发往哪个目的地

## 认证

WebSocket 握手接受与其他 WebSocket 路由相同的 LiteLLM 密钥机制：`Authorization: Bearer <litellm-key>` 请求头、`api-key: <litellm-key>` 请求头，或为无法设置请求头的浏览器准备的 `Sec-WebSocket-Protocol: openai-insecure-api-key.<litellm-key>` 子协议。密钥无效时握手会被拒绝；代理上没有配置 Deepgram 凭证时，套接字会以代码 `1011` 关闭

## 查询参数

`?` 之后的内容会原样转发给 Deepgram（`encoding`、`sample_rate`、`channels`、`language`、`interim_results`、`smart_format`、`punctuate` 等，见 [Deepgram listen 参考](https://developers.deepgram.com/reference/speech-to-text-api/listen-streaming)）。如果 `model` 缺失或为空，代理会追加 `model=nova-3`

## 用法

<Tabs>
<TabItem value="python" label="Python（websockets）">

```python
import asyncio
import json
import os

import websockets

PROXY_URL = "ws://localhost:4000/deepgram/v1/listen?model=nova-3&encoding=linear16&sample_rate=16000&interim_results=true"
LITELLM_KEY = os.environ["LITELLM_API_KEY"]


async def main() -> None:
    async with websockets.connect(
        PROXY_URL,
        additional_headers={"Authorization": f"Bearer {LITELLM_KEY}"},
    ) as ws:

        async def send_audio() -> None:
            with open("audio.raw", "rb") as f:  # 16 kHz, 16-bit, mono PCM
                while chunk := f.read(8000):
                    await ws.send(chunk)
                    await asyncio.sleep(0.25)
            await ws.send(json.dumps({"type": "CloseStream"}))

        async def read_frames() -> None:
            async for frame in ws:
                data = json.loads(frame)
                if data.get("type") == "Results":
                    alt = data["channel"]["alternatives"][0]
                    label = "final" if data.get("is_final") else "interim"
                    print(f"[{label}] {alt['transcript']}")
                elif data.get("type") == "Metadata":
                    print(f"[metadata] duration={data['duration']}s")

        await asyncio.gather(send_audio(), read_frames())


asyncio.run(main())
```

</TabItem>
<TabItem value="websocat" label="websocat">

```bash
websocat -b \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  "ws://localhost:4000/deepgram/v1/listen?model=nova-3&encoding=linear16&sample_rate=16000" \
  < audio.raw
```

</TabItem>
<TabItem value="browser" label="浏览器">

```javascript
const ws = new WebSocket(
  "ws://localhost:4000/deepgram/v1/listen?model=nova-3&encoding=linear16&sample_rate=16000",
  ["openai-insecure-api-key.sk-<your-virtual-key>"],
);
ws.onmessage = (event) => console.log(JSON.parse(event.data));
// send Int16 PCM chunks with ws.send(arrayBuffer)
```

</TabItem>
</Tabs>

## 哪些会转发，哪些不会

客户端到 Deepgram：二进制帧（音频）按二进制发送，文本帧（`KeepAlive`、`Finalize`、`CloseStream` 控制消息）按文本发送，查询字符串原样传递。调用方的 `Authorization`、`api-key` 及其他请求头不会被转发；代理向上游只发送 `Authorization: Token <DEEPGRAM_API_KEY>`

Deepgram 到客户端：每一帧都按接收顺序逐字节转发，包括中间 `Results`、最终 `Results`、`UtteranceEnd`、`SpeechStarted` 以及收尾的 `Metadata` 帧。代理不会重塑、合并或过滤转写内容。当 Deepgram 以非正常代码关闭连接时（例如无效请求的 `1008`），该代码与原因会传递给客户端

## 成本追踪

套接字关闭时，代理读取最后一个 `Metadata` 帧的 `duration`（Deepgram 处理的音频秒数），并乘以 [`model_prices_and_context_window.json`](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json) 中 `deepgram/streaming/<model>` 条目的 `input_cost_per_second`（当 `language=multi` 时为 `deepgram/streaming/<model>-multilingual`）。绝不会用预录制的 `deepgram/<model>` 条目顶替。如果 Deepgram 从未发送 `Metadata`（例如客户端断开了连接），代理会回退到 `Results` 帧中出现过的最远的 `start + duration`。Deepgram 对它处理的每个声道都计费，因此带 `multichannel=true&channels=2` 的立体声会话成本是其真实时长的两倍。代理会把时长乘以 `Metadata.channels` 中的声道数，回退到 `Results` 帧中见过的最大 `channel_index`，再回退到 `channels` 查询参数，最后默认为 1。这笔花费会以 `call_type: pass_through_endpoint` 写入 SpendLogs，并像其他路由一样归到调用密钥、团队与用户名下

```bash
curl -s "http://localhost:4000/spend/logs?api_key=$LITELLM_API_KEY" -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

## 已知限制

成本在套接字关闭时一次性结算，因此仍在进行中的会话还没有花费记录，预算也只在连接建立时检查。音频帧不会被检查，所以请求与响应防护栏对本路由不生效。中间结果是原样转发的；中间转写与最终转写之间没有任何服务端去重。Deepgram 的 `/listen` 不上报 Token 数，因此 SpendLogs 以音频时长作为用量指标，`prompt_tokens` 与 `completion_tokens` 保持为 0。成本表中没有精确 `deepgram/streaming/<model>` 条目的模型会在任何内容被转发之前被拒绝：套接字以代码 1008 与原因 `No streaming price for 'deepgram/streaming/<model>': add it to the model cost map to enable it` 关闭，所以请先在模型成本表中添加该条目再使用该模型。Deepgram 的 `callback` 与 `callback_method` 查询参数会被拒绝并以关闭代码 1008 结束会话，因为回调投递会把转写帧发到你的 URL，而不是沿着这个套接字下行，那会让会话脱离计量
