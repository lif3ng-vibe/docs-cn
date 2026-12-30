---
title: "通过 LiteLLM 使用 Bedrock 实时音频（Nova Sonic）"
sidebar_label: "Bedrock 实时 API"
description: "通过 LiteLLM AI 网关实时 API 与 Amazon Nova Sonic 进行双向语音对话：config.yaml 配置、音色、音频格式与工具调用。"
---

# Bedrock 实时 API

## 概述

Amazon Bedrock 的 Nova Sonic 模型支持语音对话中的实时（real-time）双向音频流式传输。本教程演示如何通过 LiteLLM 代理来使用它。

## 设置

### 1. 配置 LiteLLM 代理

创建一个 `config.yaml` 文件：

```yaml
model_list:
  - model_name: "bedrock-sonic"
    litellm_params:
      model: bedrock/amazon.nova-2-sonic-v1:0
      aws_region_name: us-east-1  # or your preferred region
    model_info:
      mode: realtime

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

`amazon.nova-sonic-v1:0` 已在 Bedrock 上到达生命周期终点，请求它会失败并报 `The provided model identifier is invalid`。请改用 `amazon.nova-2-sonic-v1:0`。

### 2. 启动 LiteLLM 代理

Nova Sonic 需要 AWS 的双向流式 SDK，它包含在 `bedrock-realtime` extra 里。LiteLLM 的 Docker 镜像已经自带。

```bash
pip install 'litellm[proxy,bedrock-realtime]'
export LITELLM_MASTER_KEY=sk-<your-litellm-api-key>
litellm --config config.yaml
```

没有主密钥时代理无法启动。下文脚本中的 `LITELLM_API_KEY` 请使用同一个密钥。

## 基础文本交互

```python
import asyncio
import websockets
import json

LITELLM_API_KEY = "sk-<your-litellm-api-key>"  # Your LiteLLM API key
LITELLM_URL = 'ws://localhost:4000/v1/realtime?model=bedrock-sonic'

async def test_text_conversation():
    async with websockets.connect(
        LITELLM_URL,
        additional_headers={
            "Authorization": f"Bearer {LITELLM_API_KEY}"
        }
    ) as ws:
        # Wait for session.created
        response = await ws.recv()
        print(f"Connected: {json.loads(response)['type']}")

        # Configure session
        session_update = {
            "type": "session.update",
            "session": {
                "instructions": "You are a helpful assistant.",
                "modalities": ["text"],
                "temperature": 0.8
            }
        }
        await ws.send(json.dumps(session_update))

        # Send a message
        message = {
            "type": "conversation.item.create",
            "item": {
                "type": "message",
                "role": "user",
                "content": [{"type": "input_text", "text": "Hello!"}]
            }
        }
        await ws.send(json.dumps(message))

        # Trigger response
        await ws.send(json.dumps({"type": "response.create"}))

        # Listen for response
        while True:
            response = await ws.recv()
            event = json.loads(response)

            if event['type'] == 'response.text.delta':
                print(event['delta'], end='', flush=True)
            elif event['type'] == 'response.done':
                print("\nComplete")
                break

if __name__ == "__main__":
    asyncio.run(test_text_conversation())
```

## 语音对话的音频流式传输

Nova Sonic 生成回答音频的速度远快于播放速度，常常会领先几十秒。播放音频期间请持续读取 websocket：把收到的音频放进队列，用一个单独的线程来播放。如果在接收循环里直接播放每个分块，客户端就会停止读取 socket、错过代理的 keepalive ping，从而在长回答时被断开——要么报 `1011 (internal error) keepalive ping timeout`，要么（当代理断开连接时客户端恰好阻塞在写音频上）报 `ConnectionClosedError: no close frame received or sent`。

```python
import asyncio
import base64
import json
import queue
import threading

import pyaudio
import websockets

LITELLM_API_KEY = "sk-<your-litellm-api-key>"
LITELLM_URL = 'ws://localhost:4000/v1/realtime?model=bedrock-sonic'

# Audio configuration
INPUT_RATE = 16000   # Nova Sonic expects 16kHz input
OUTPUT_RATE = 24000  # Nova Sonic outputs 24kHz
CHUNK = 1024

def play_audio(output_stream, playback_queue):
    """Play received audio on its own thread so the websocket keeps being read"""
    while True:
        audio_bytes = playback_queue.get()
        if audio_bytes is None:
            return
        output_stream.write(audio_bytes)

async def audio_conversation():
    # Initialize PyAudio
    p = pyaudio.PyAudio()

    # Input stream (microphone)
    input_stream = p.open(
        format=pyaudio.paInt16,
        channels=1,
        rate=INPUT_RATE,
        input=True,
        frames_per_buffer=CHUNK
    )

    # Output stream (speakers)
    output_stream = p.open(
        format=pyaudio.paInt16,
        channels=1,
        rate=OUTPUT_RATE,
        output=True,
        frames_per_buffer=CHUNK
    )

    playback_queue = queue.Queue()
    threading.Thread(target=play_audio, args=(output_stream, playback_queue), daemon=True).start()

    async with websockets.connect(
        LITELLM_URL,
        additional_headers={"Authorization": f"Bearer {LITELLM_API_KEY}"}
    ) as ws:
        # Wait for session.created
        await ws.recv()
        print("Connected")

        # Configure session with audio
        session_update = {
            "type": "session.update",
            "session": {
                "instructions": "You are a friendly voice assistant.",
                "modalities": ["text", "audio"],
                "voice": "matthew",
                "input_audio_format": "pcm16",
                "output_audio_format": "pcm16"
            }
        }
        await ws.send(json.dumps(session_update))
        print("🎤 Speak into your microphone...")

        async def send_audio():
            """Capture and send audio from microphone"""
            while True:
                audio_data = await asyncio.to_thread(input_stream.read, CHUNK, exception_on_overflow=False)
                audio_b64 = base64.b64encode(audio_data).decode('utf-8')
                await ws.send(json.dumps({
                    "type": "input_audio_buffer.append",
                    "audio": audio_b64
                }))

        async def receive_events():
            """Queue audio for playback and print text as it arrives"""
            async for message in ws:
                event = json.loads(message)

                if event['type'] == 'response.audio.delta':
                    audio_b64 = event.get('delta', '')
                    if audio_b64:
                        playback_queue.put(base64.b64decode(audio_b64))

                elif event['type'] == 'response.text.delta':
                    print(event['delta'], end='', flush=True)

                elif event['type'] == 'response.done':
                    print("\nResponse complete")

                elif event['type'] == 'error':
                    print(f"\nError: {event['error'].get('message')}")

        try:
            # Run both tasks concurrently
            await asyncio.gather(send_audio(), receive_events())
        except websockets.ConnectionClosedError as e:
            print(f"\nSession closed (code {e.rcvd.code if e.rcvd else 'none'})")
        finally:
            playback_queue.put(None)

if __name__ == "__main__":
    try:
        asyncio.run(audio_conversation())
    except KeyboardInterrupt:
        print("\n\nGoodbye!")
```

## 使用工具与函数调用

<SinceVersion v="1.108.0" />

更早的版本从不发送 `response.function_call_arguments.done` 事件，因此模型不会调用工具就直接作答。

客户端发送工具结果之后，Nova Sonic 会在一个新的响应中作答，所以请保持监听，不要在结束工具调用那一轮的 `response.done` 处停止。

```python
import asyncio
import websockets
import json

LITELLM_API_KEY = "sk-<your-litellm-api-key>"
LITELLM_URL = 'ws://localhost:4000/v1/realtime?model=bedrock-sonic'

# Define tools
TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "Get current weather for a location",
            "parameters": {
                "type": "object",
                "properties": {
                    "location": {
                        "type": "string",
                        "description": "City name"
                    }
                },
                "required": ["location"]
            }
        }
    }
]

def get_weather(location: str) -> dict:
    """Simulated weather function"""
    return {
        "location": location,
        "temperature": 72,
        "conditions": "sunny"
    }

async def conversation_with_tools():
    async with websockets.connect(
        LITELLM_URL,
        additional_headers={"Authorization": f"Bearer {LITELLM_API_KEY}"}
    ) as ws:
        # Wait for session.created
        await ws.recv()

        # Configure session with tools
        session_update = {
            "type": "session.update",
            "session": {
                "instructions": "You are a helpful assistant with access to tools.",
                "modalities": ["text"],
                "tools": TOOLS
            }
        }
        await ws.send(json.dumps(session_update))

        # Send a message that requires a tool
        message = {
            "type": "conversation.item.create",
            "item": {
                "type": "message",
                "role": "user",
                "content": [{"type": "input_text", "text": "What's the weather in San Francisco?"}]
            }
        }
        await ws.send(json.dumps(message))
        await ws.send(json.dumps({"type": "response.create"}))

        # Handle responses and tool calls
        awaiting_tool_answer = False
        while True:
            response = await ws.recv()
            event = json.loads(response)

            if event['type'] == 'response.text.delta':
                print(event['delta'], end='', flush=True)

            elif event['type'] == 'response.function_call_arguments.done':
                # Execute the tool
                function_name = event['name']
                arguments = json.loads(event['arguments'])

                print(f"\nCalling {function_name}({arguments})")
                result = get_weather(**arguments)

                # Send tool result back
                tool_result = {
                    "type": "conversation.item.create",
                    "item": {
                        "type": "function_call_output",
                        "call_id": event['call_id'],
                        "output": json.dumps(result)
                    }
                }
                await ws.send(json.dumps(tool_result))
                await ws.send(json.dumps({"type": "response.create"}))
                awaiting_tool_answer = True

            elif event['type'] == 'response.done':
                if awaiting_tool_answer:
                    awaiting_tool_answer = False
                    continue
                print("\nComplete")
                break

if __name__ == "__main__":
    asyncio.run(conversation_with_tools())
```

## 配置选项

### 音色选项
可选音色：`matthew`、`joanna`、`ruth`、`stephen`、`gregory`、`amy`

### 音频格式
- **输入**：16kHz PCM16（单声道）
- **输出**：24kHz PCM16（单声道）

### 模态
Nova Sonic 总是同时产生文本与音频，因此无论 `modalities` 设置成什么，LiteLLM 都会同时发送 `response.text.delta` 与 `response.audio.delta` 事件。客户端不需要的事件直接忽略即可。

## 会话限制

Bedrock 会在三种情况下自行结束 Nova Sonic 会话：55 秒内没有任何音频或其他输入；上一条响应结束后约 5 分钟（295 秒）内没有新的语音到来（发送静音并不能维持会话）；或会话达到 8 分钟上限。客户端会收到一个 `error` 事件，随后 websocket 以 1011 关闭。前两种输入超时的情况下，错误携带 Bedrock 的 `ValidationException: ... Timed out waiting for audio bytes or interactive content`；8 分钟上限则携带 Bedrock 的 `ModelTimeoutException`。需要更长对话的客户端应在此时打开新会话。

v1.103.0 之前的 LiteLLM 在这些情况下会以 1000 关闭 websocket 且不发送 error 事件，客户端只会看到没有任何解释的 `ConnectionClosedOK: received 1000 (OK)`。升级后即可看到 Bedrock 给出的原因。

## 依赖要求

```bash
pip install websockets pyaudio
```

## AWS 配置

请确保已配置好 AWS 凭证：

```bash
export AWS_ACCESS_KEY_ID=your_access_key
export AWS_SECRET_ACCESS_KEY=your_secret_key
export AWS_REGION_NAME=us-east-1
```

也可以使用 AWS CLI 进行配置：

```bash
aws configure
```

## 故障排查

### 连接问题
- 确保 LiteLLM 代理运行在正确的端口上
- 检查 AWS 凭证是否已正确配置
- 确认你所在区域可使用该 Bedrock 模型
- `ConnectionClosedError: received 1011 (internal error) keepalive ping timeout`，或在 `BrokenPipeError` 之后出现 `ConnectionClosedError: no close frame received or sent`，说明客户端已连续约 20 秒或更久没有读取 websocket，通常是因为它在接收循环里播放音频。请像上文那样用独立线程从队列播放音频。在客户端上设置 `ping_interval=None` 无济于事，因为 ping 是代理发出的
- 关闭时伴随一条关于超时或模型超时的 `error` 事件，属于 Bedrock 的[会话限制](#会话限制)之一

### 音频问题
- 检查 PyAudio 是否已正确安装
- 检查麦克风和扬声器的权限
- 确认采样率设置正确（输入 16kHz，输出 24kHz）

### 工具调用问题
- 确保工具已在 session.update 中正确定义
- 检查工具结果是否通过正确的 call_id 回传
- 确认在返回工具结果之后发送了 response.create

## 相关资源

- [OpenAI 实时 API 文档](https://platform.openai.com/docs/guides/realtime)
- [Amazon Bedrock Nova Sonic 文档](https://docs.aws.amazon.com/bedrock/latest/userguide/nova-sonic.html)
- [LiteLLM 实时 API 文档](/docs/realtime)
