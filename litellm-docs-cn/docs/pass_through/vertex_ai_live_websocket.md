# Vertex AI Live API WebSocket 透传

LiteLLM 现已支持 Vertex AI Live API 的 WebSocket 透传，可与 Gemini 模型进行实时双向通信。

## 概览

Vertex AI Live API WebSocket 透传让你可以：

- 经由 LiteLLM 代理连接 Vertex AI Live API
- 使用既有的 Vertex AI 认证方式
- 双向透传所有 WebSocket 消息
- 支持文本、音频、视频与多模态交互
- 自动追踪所有用量类型的成本

## 配置

### 环境变量

为 Vertex AI 认证设置以下环境变量：

```bash
# Required
DEFAULT_VERTEXAI_PROJECT=your-project-id
DEFAULT_VERTEXAI_LOCATION=us-central1

# Optional - use one of these for authentication
DEFAULT_GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
# OR run: gcloud auth application-default login
```

### 配置文件

也可以在 `config.yaml` 中配置：

```yaml
default_vertex_config:
  vertex_project: "your-project-id"
  vertex_location: "us-central1"
  vertex_credentials: "os.environ/GOOGLE_APPLICATION_CREDENTIALS"
```

`default_vertex_config` 是一个顶层键，不是 `litellm_settings` 的子项。

## 用法

### WebSocket 端点

- `ws://your-proxy-host/vertex_ai/live`

### 查询参数

- `vertex_project`（可选）：Google Cloud 项目 ID（可在 config 中设置）
- `vertex_location`（可选）：Vertex AI 区域（可在 config 中设置，默认：us-central1）
- `model`（可选）：模型名称，用于确定全局模型对应的 Vertex 区域

### 连接示例

```javascript
// If vertex_project and vertex_location are set in config, you can connect without query params
const ws = new WebSocket('ws://localhost:4000/vertex_ai/live');

// Or specify them explicitly
const ws = new WebSocket('ws://localhost:4000/vertex_ai/live?vertex_project=your-project-id&vertex_location=us-central1');
```

## 成本追踪

WebSocket 透传会按照 [Vertex AI 定价](https://cloud.google.com/vertex-ai/generative-ai/pricing#model-optimizer-pricing)自动追踪所有用量类型的成本：

### 支持的成本追踪

- **文本**：按模型不同采用按字符或按 Token 计价
- **音频**：音频输入/输出按秒计价
- **视频**：视频输入按秒计价
- **图像**：图像输入按张计价

### 成本计算

成本的计算方式与 LiteLLM 中其他 Vertex AI 模型一致：

- Gemini 模型使用 `cost_per_character`
- 合作伙伴模型（Claude、Llama 等）使用 `cost_per_token`
- 适用时包含音频、视频与图像成本

### 成本日志

成本会自动记录到：

- LiteLLM 代理日志
- 数据库（如已配置）
- 花费追踪系统
- 管理仪表板

日志输出示例：

```
Vertex AI Live WebSocket session cost: $0.001234 (input: $0.000800, output: $0.000434) tokens: 150, characters: 1200, duration: 45.2s
```

## API 参考

### Setup 消息

先发送这条消息来初始化会话：

```json
{
  "setup": {
    "model": "projects/your-project-id/locations/us-central1/publishers/google/models/gemini-2.0-flash-live-preview-04-09",
    "generation_config": {
      "response_modalities": ["TEXT"]
    }
  }
}
```

### 文本输入

```json
{
  "client_content": {
    "turns": [
      {
        "role": "user",
        "parts": [{"text": "Hello! How are you?"}]
      }
    ],
    "turn_complete": true
  }
}
```

### 音频输入

```json
{
  "realtime_input": {
    "media_chunks": [
      {
        "data": "base64-encoded-audio-data",
        "mime_type": "audio/pcm"
      }
    ]
  }
}
```

## 支持的功能

### 响应模态

- **TEXT**：文本响应
- **AUDIO**：带语音合成的音频响应

### 工具

- **函数调用**：定义并使用自定义函数
- **代码执行**：执行 Python 代码
- **Google 搜索**：搜索网页
- **语音活动检测**：检测用户何时在说话

### 高级功能

- **音频转写**：转写输入与输出音频
- **主动音频**：模型只在与用户相关时响应
- **情感对话**：理解情绪表达

## 示例

### Python 客户端

```python
import asyncio
import json
import websockets

async def chat_with_gemini():
    uri = "ws://localhost:4000/vertex_ai/live?vertex_project=your-project-id"
    
    async with websockets.connect(uri) as websocket:
        # Setup
        setup = {
            "setup": {
                "model": "projects/your-project-id/locations/us-central1/publishers/google/models/gemini-2.0-flash-live-preview-04-09",
                "generation_config": {"response_modalities": ["TEXT"]}
            }
        }
        await websocket.send(json.dumps(setup))
        
        # Wait for setup response
        response = await websocket.recv()
        print(f"Setup: {response}")
        
        # Send message
        message = {
            "client_content": {
                "turns": [{"role": "user", "parts": [{"text": "Hello!"}]}],
                "turn_complete": True
            }
        }
        await websocket.send(json.dumps(message))
        
        # Receive response
        async for response in websocket:
            print(f"Response: {response}")
            # Check if turn is complete
            data = json.loads(response)
            if data.get("serverContent", {}).get("turnComplete"):
                break

asyncio.run(chat_with_gemini())
```

### JavaScript 客户端

```javascript
const ws = new WebSocket('ws://localhost:4000/vertex_ai/live?vertex_project=your-project-id');

ws.onopen = function() {
    // Send setup
    const setup = {
        setup: {
            model: "projects/your-project-id/locations/us-central1/publishers/google/models/gemini-2.0-flash-live-preview-04-09",
            generation_config: { response_modalities: ["TEXT"] }
        }
    };
    ws.send(JSON.stringify(setup));
};

ws.onmessage = function(event) {
    const data = JSON.parse(event.data);
    console.log('Received:', data);
    
    // Check if setup is complete
    if (data.setupComplete) {
        // Send a message
        const message = {
            client_content: {
                turns: [{ role: "user", parts: [{ text: "Hello!" }] }],
                turn_complete: true
            }
        };
        ws.send(JSON.stringify(message));
    }
};
```

## 错误处理

如果代理无法解析 Vertex AI 凭据或项目 ID（没有启用 `use_in_pass_through` 的 Vertex 模型、没有 `default_vertex_config`，也没有 `DEFAULT_VERTEXAI_*` 环境变量），它会先接受连接，然后以代码 `1011` 和以下原因关闭连接：

```
Vertex AI auth failed: set a use_in_pass_through vertex model, default_vertex_config, or DEFAULT_VERTEXAI_* env
```

## 认证

WebSocket 透传使用与其他 LiteLLM 端点相同的认证方式：

1. **API 密钥**：传入 `Authorization: Bearer your-api-key` 请求头
2. **Vertex AI 凭据**：设置环境变量或配置文件

## 限制

- 需要一个启用了 Vertex AI API 的有效 Google Cloud 项目
- WebSocket 连接无法在服务器重启后保持
- 速率限制受你的 Google Cloud 配额约束

## 故障排查

### 常见问题

1. **认证报错**：确认 Vertex AI 凭据已正确配置
2. **找不到项目**：确认项目 ID 存在且已启用 Vertex AI
3. **连接被拒绝**：确认 LiteLLM 代理服务器正在运行

### 调试模式

开启调试日志以查看详细的连接信息：

```bash
export LITELLM_LOG=DEBUG
```

## 相关文档

- [Vertex AI Live API 参考](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/multimodal-live)
- [LiteLLM 代理配置](/docs/proxy/configs)
- [Vertex AI 透传端点](./vertex_ai.md)
