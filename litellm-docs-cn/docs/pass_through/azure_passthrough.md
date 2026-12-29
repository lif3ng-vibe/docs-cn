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
- 只有当要调用 LiteLLM 尚未完整支持的较新或较少见的 Azure OpenAI 端点（如 `/vector_stores`）时，才使用这个透传
- Azure OpenAI 已退役 Assistants API，LiteLLM 也移除了自己的 `/assistants` 与 `/threads` 路由。请改用 [Responses API](/docs/response_api) 或 [Azure AI Foundry Agents](/docs/providers/azure_ai_agents)

只需把你的 Azure 端点（例如 `https://<your-resource-name>.openai.azure.com`）替换为 `LITELLM_PROXY_BASE_URL/azure`

## 用法示例

### Vector Stores API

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

#### 创建一个向量存储

```python
vector_store = client.vector_stores.create(name="Support FAQ")
```

#### 列出向量存储

```python
vector_stores = client.vector_stores.list()
```

#### 删除向量存储

```python
client.vector_stores.delete(vector_store.id)
```
