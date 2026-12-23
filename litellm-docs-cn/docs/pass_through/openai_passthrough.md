# OpenAI 透传

用于直接访问 OpenAI API 的透传端点

## 概览

| 功能 | 支持情况 | 说明 | 
|-------|-------|-------|
| 成本追踪 | ✅ | 对话补全、嵌入、图像生成、图像编辑以及 Responses API。其他端点会被记录日志但不计成本 |
| 日志 | ✅ | 适用于所有集成 |
| 流式 | ✅ | 完全支持 |

## 可用端点

### `/openai_passthrough` - 推荐
专用的透传端点，保证请求直达 OpenAI，不会产生冲突。

**适用场景：**
- OpenAI Responses API（`/v1/responses`）
- 任何需要确保透传的端点
- 当 `/openai` 路由与 LiteLLM 的原生实现发生冲突时

### `/openai` - 旧版
标准的透传端点，可能与 LiteLLM 的原生实现冲突。

**注意：** 像 `/openai/v1/responses` 这类端点会被路由到 LiteLLM 的原生实现，而不是 OpenAI。

## WebSocket 端点默认关闭

两个前缀都可以把 WebSocket 连接（例如 `/openai_passthrough/v1/realtime` 与 `/openai/v1/responses`）中继到 OpenAI。该中继会原样转发帧而不读取内容，因此它无法检查会话请求的是哪个模型，并且是以代理自己的 OpenAI 凭证来提供服务的。正因如此，除非代理管理员显式开启，否则该功能处于关闭状态：

```yaml
general_settings:
  enable_openai_websocket_passthrough: true
```

关闭时，WebSocket 客户端会收到一个指明该设置名称的 `error` 事件，连接随后以代码 `1008` 关闭。即便开启，只要某项模型限制适用于该请求，它也会以同样方式被拒绝——无论这条限制落在密钥、密钥所属团队、调用方的团队成员身份、内部用户还是项目上。该设置也可以随 `store_model_in_db: true` 存入数据库，通过 `POST /config/field/update` 写入，每个代理实例会在下一次配置重载时读到它；YAML 里设置的值优先于存储的值。如果你只是需要对 `model_list` 中的模型使用 Realtime API，请改用代理自带的 `/v1/realtime` 路由，它无需显式开启，并且会执行密钥的模型访问控制

## 什么时候使用？

- 对 90% 的使用场景来说，你都应该使用 [LiteLLM 原生 OpenAI 集成](https://docs.litellm.ai/docs/providers/openai)（`/chat/completions`、`/embeddings`、`/completions`、`/images`、`/batches` 等）
- 只有当要调用 LiteLLM 尚未完整支持的较冷门或较新的 OpenAI 端点（如 `/assistants`、`/threads`、`/vector_stores`、`/responses`）时，才使用 `/openai_passthrough`

只需把 `https://api.openai.com` 替换为 `LITELLM_PROXY_BASE_URL/openai_passthrough`

## 用法示例

前置要求：
在你的环境变量中设置 `OPENAI_API_KEY`。

### 嵌入

透传嵌入调用产生的花费会被追踪并归到调用密钥名下，与原生 `/embeddings` 路由一样

```bash
curl http://0.0.0.0:4000/openai_passthrough/v1/embeddings \
  -H "Authorization: Bearer sk-anything" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "text-embedding-3-small",
    "input": "hello world"
  }'
```

### Assistants API

#### 创建 OpenAI 客户端

请确保做到以下几点：
- 把 `base_url` 指向你的 `LITELLM_PROXY_BASE_URL/openai_passthrough`
- 把 `api_key` 设为你的 `LITELLM_API_KEY`

```python
import openai

client = openai.OpenAI(
    base_url="http://0.0.0.0:4000/openai_passthrough",  # <your-proxy-url>/openai_passthrough
    api_key="sk-anything"  # <your-proxy-api-key>
)
```

#### 创建一个 Assistant

```python
# Create an assistant
assistant = client.beta.assistants.create(
    name="Math Tutor",
    instructions="You are a math tutor. Help solve equations.",
    model="{{openai_large}}",
)
```

#### 创建一个 Thread
```python
# Create a thread
thread = client.beta.threads.create()
```

#### 向 Thread 添加一条消息
```python
# Add a message
message = client.beta.threads.messages.create(
    thread_id=thread.id,
    role="user",
    content="Solve 3x + 11 = 14",
)
```

#### 运行 Assistant
```python
# Create a run to get the assistant's response
run = client.beta.threads.runs.create(
    thread_id=thread.id,
    assistant_id=assistant.id,
)

# Check run status
run_status = client.beta.threads.runs.retrieve(
    thread_id=thread.id,
    run_id=run.id
)
```

#### 获取消息
```python
# List messages after the run completes
messages = client.beta.threads.messages.list(
    thread_id=thread.id
)
```

#### 删除 Assistant

```python
# Delete the assistant when done
client.beta.assistants.delete(assistant.id)
```
