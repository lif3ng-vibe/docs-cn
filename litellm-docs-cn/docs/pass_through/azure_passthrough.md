# Azure 透传

面向 `/azure` 的透传端点

## 概览

| 功能 | 支持情况 | 说明 |
|-------|-------|-------|
| 成本追踪 | ✅ | 仅限 v1 API 路径：`/v1/chat/completions`、`/v1/embeddings`、`/v1/images/generations`、`/v1/images/edits`、`/v1/responses`。Deployments 风格的路径（`/openai/deployments/...`）会被记录日志但不计成本 |
| 日志 | ✅ | 适用于所有集成 |
| 流式 | ✅ | 完全支持 |

### 什么时候使用？

- 对大多数使用场景来说，你都应该使用 [LiteLLM 原生 Azure OpenAI 集成](/docs/providers/azure)（`/chat/completions`、`/embeddings`、`/completions`、`/images` 等）
- 只有当要调用 LiteLLM 尚未完整支持的较新或较少见的 Azure OpenAI 端点（如 `/assistants`、`/threads`、`/vector_stores`）时，才使用这个透传

只需把你的 Azure 端点（例如 `https://<your-resource-name>.openai.azure.com`）替换为 `LITELLM_PROXY_BASE_URL/azure`

## 用法示例

### Assistants API

#### 创建 Azure OpenAI 客户端

请确保做到以下几点：
- 把 `azure_endpoint` 指向你的 `LITELLM_PROXY_BASE_URL/azure`
- 把 `api_key` 设为你的 `LITELLM_API_KEY`

```python
import openai

client = openai.AzureOpenAI(
    azure_endpoint="http://0.0.0.0:4000/azure",  # <your-proxy-url>/azure
    api_key="sk-anything",  # <your-proxy-api-key>
    api_version="2024-05-01-preview"  # required Azure API version
)
```

#### 创建一个 Assistant

```python
assistant = client.beta.assistants.create(
    name="Math Tutor",
    instructions="You are a math tutor. Help solve equations.",
    model="{{openai_large}}",
)
```

#### 创建一个 Thread
```python
thread = client.beta.threads.create()
```

#### 向 Thread 添加一条消息
```python
message = client.beta.threads.messages.create(
    thread_id=thread.id,
    role="user",
    content="Solve 3x + 11 = 14",
)
```

#### 运行 Assistant
```python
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
messages = client.beta.threads.messages.list(
    thread_id=thread.id
)
```

#### 删除 Assistant

```python
client.beta.assistants.delete(assistant.id)
```
