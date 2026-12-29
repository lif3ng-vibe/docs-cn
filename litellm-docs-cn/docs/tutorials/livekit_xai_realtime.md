import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# LiveKit xAI 实时语音智能体

通过 LiteLLM 代理使用 LiveKit 的 xAI Grok Voice Agent 插件，构建低延迟语音 AI 智能体。

LiveKit Agents 框架提供了一套构建实时语音与视频 AI 应用的工具。经由 LiteLLM 代理路由，你可以统一接入多家实时语音提供商，并获得成本追踪、速率限制等能力。

## 快速上手

### 1. 安装依赖

```bash
uv add livekit-agents[xai]
```

### 2. 启动 LiteLLM 代理

创建一个包含你的 xAI 实时模型的配置文件：

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: grok-voice-agent
    litellm_params:
      model: xai/grok-voice-latest
      api_key: os.environ/XAI_API_KEY
    model_info:
      mode: realtime

litellm_settings:
  drop_params: True

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY  # Change this to a secure key
```

启动代理：

```bash
litellm --config config.yaml --port 4000
```

### 3. 配置 LiveKit xAI 插件

把 LiveKit 的 xAI 插件指向你的 LiteLLM 代理：

```python
from livekit.plugins import xai

# Configure xAI to use LiteLLM proxy
model = xai.realtime.RealtimeModel(
    voice="ara",                      # Voice option
    api_key="sk-<your-litellm-master-key>",               # Your LiteLLM proxy master key
    base_url="http://localhost:4000", # LiteLLM proxy URL
)
```

## 完整示例

下面是一个完整可运行的示例：

<Tabs>
<TabItem value="python" label="Python 客户端">

```python
#!/usr/bin/env python3
"""
Simple xAI realtime voice agent through LiteLLM proxy.
"""
import asyncio
import json
import websockets

PROXY_URL = "ws://localhost:4000/v1/realtime"
API_KEY = "sk-<your-litellm-api-key>"
MODEL = "grok-voice-agent"

async def run_voice_agent():
    """Connect to xAI realtime API through LiteLLM proxy"""
    url = f"{PROXY_URL}?model={MODEL}"
    headers = {"Authorization": f"Bearer {API_KEY}"}
    
    async with websockets.connect(url, extra_headers=headers) as ws:
        # Wait for initial connection event
        initial = json.loads(await ws.recv())
        print(f"✅ Connected: {initial['type']}")
        
        # Send user message
        await ws.send(json.dumps({
            "type": "conversation.item.create",
            "item": {
                "type": "message",
                "role": "user",
                "content": [{
                    "type": "input_text",
                    "text": "Hello! Tell me a joke."
                }]
            }
        }))
        
        # Request response
        await ws.send(json.dumps({
            "type": "response.create",
            "response": {"modalities": ["text", "audio"]}
        }))
        
        # Collect response
        transcript = []
        async for message in ws:
            event = json.loads(message)
            
            # Capture text response
            if event['type'] == 'response.output_audio_transcript.delta':
                transcript.append(event['delta'])
                print(event['delta'], end='', flush=True)
            
            # Done when response completes
            elif event['type'] == 'response.done':
                break
        
        print(f"\n\n✅ Full response: {''.join(transcript)}")

if __name__ == "__main__":
    asyncio.run(run_voice_agent())
```

</TabItem>

<TabItem value="livekit" label="LiveKit Agent">

```python
from livekit.agents import Agent, AgentSession, WorkerOptions, cli
from livekit.plugins import xai

class VoiceAgent(Agent):
    def __init__(self):
        super().__init__(
            instructions="You are a helpful voice assistant.",
            llm=xai.realtime.RealtimeModel(
                voice="ara",
                api_key="sk-<your-litellm-api-key>",
                base_url="http://localhost:4000",
            ),
        )

if __name__ == "__main__":
    cli.run_app(
        WorkerOptions(
            agent_factory=VoiceAgent,
        )
    )
```

</TabItem>
</Tabs>

## 运行示例

1. **启动 LiteLLM 代理**（如果尚未启动）：
   ```bash
   litellm --config config.yaml --port 4000
   ```

2. **运行示例**：
   ```bash
   python your_script.py
   ```

## 预期输出

```
✅ Connected: session.created
Hello! Here's a joke for you: Why don't scientists trust atoms? 
Because they make up everything!

✅ Full response: Hello! Here's a joke for you: Why don't scientists trust atoms? Because they make up everything!
```


## 完整可运行示例

**[LiveKit Agent SDK Cookbook](https://github.com/BerriAI/litellm/tree/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/livekit_agent_sdk)**


## 了解更多

- [xAI 实时 API](/docs/providers/xai_realtime)
- [LiveKit xAI 插件](https://docs.livekit.io/agents/models/realtime/plugins/xai/)
- [LiteLLM 实时 API](/docs/realtime)

