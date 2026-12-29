# Vertex AI Search 数据存储（透传）

通过 LiteLLM 调用 Vertex AI Discovery Engine Search API，使用 Google 原生的请求与响应结构。

提供商文档：https://cloud.google.com/generative-ai-app-builder/docs/reference/rest/v1/projects.locations.dataStores.servingConfigs/search

:::tip[想用统一 API？]
本页面介绍的是经由代理访问的原始 Google API。如果你想通过兼容 OpenAI 的 `POST /v1/vector_stores/{id}/search` 端点查询数据存储，或者想在 `/chat/completions` 中把它用于 RAG，请把它注册为[托管向量存储](../vector_stores/managed_vector_stores.md)（提供商 `vertex_ai/search_api`）。
:::

## 你能得到什么

- 完整的 Discovery Engine API 面，保持原样。
- 在代理上配置一次凭证，处处可用。
- 如果 URL 中的数据存储 ID 已注册为[托管向量存储](../vector_stores/managed_vector_stores.md)，LiteLLM 会自动从注册信息中解析出它的项目与凭证。

## 快速上手

**第 1 步：设置凭证**

```bash
export DEFAULT_VERTEXAI_PROJECT="your-project-id"
export DEFAULT_VERTEXAI_LOCATION="us-central1"
export DEFAULT_GOOGLE_APPLICATION_CREDENTIALS="/path/to/credentials.json"
```

**第 2 步：启动代理**

```bash
litellm
```

**第 3 步：搜索你的数据存储**

```bash
curl -X POST \
  "http://localhost:4000/vertex_ai/discovery/v1/projects/my-project/locations/global/collections/default_collection/dataStores/my-datastore/servingConfigs/default_config:search" \
  -H "Content-Type: application/json" \
  -H "x-litellm-api-key: Bearer $LITELLM_API_KEY" \
  -d '{
    "query": "How do I authenticate?",
    "pageSize": 10
  }'
```

## 端点

`{PROXY_BASE_URL}/vertex_ai/discovery/{endpoint:path}`

路由到 `https://discoveryengine.googleapis.com`

## 示例

### 带过滤条件的搜索

```bash
curl -X POST \
  "http://localhost:4000/vertex_ai/discovery/v1/projects/my-project/locations/global/collections/default_collection/dataStores/my-datastore/servingConfigs/default_config:search" \
  -H "Content-Type: application/json" \
  -H "x-litellm-api-key: Bearer $LITELLM_API_KEY" \
  -d '{
    "query": "tutorials",
    "pageSize": 20,
    "filter": "category = \"beginner\"",
    "spellCorrectionSpec": {"mode": "AUTO"}
  }'
```

### Python

```python
import requests

url = "http://localhost:4000/vertex_ai/discovery/v1/projects/my-project/locations/global/collections/default_collection/dataStores/my-datastore/servingConfigs/default_config:search"

response = requests.post(url, 
    headers={
        "Content-Type": "application/json",
        "x-litellm-api-key": "Bearer sk-<your-litellm-api-key>"
    },
    json={"query": "pricing", "pageSize": 10}
)

for result in response.json().get("results", []):
    data = result["document"]["derivedStructData"]
    print(f"{data['title']}: {data['link']}")
```

## 搜索回退

[在 YAML 中配置的向量存储回退](../completion/knowledgebase.md#define-vector-store-fallbacks)同样支持原生数据存储的 `:search` 请求。回退目标必须是 `vertex_ai/search_api` 数据存储；引擎（engine）路由与写入请求不会回退。
