import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import SinceVersion from '@site/src/components/SinceVersion';

# /vector_stores/search - 搜索向量存储

根据查询和文件属性过滤器，在向量存储（vector store）中搜索相关的内容块（chunk）。这非常适合检索增强生成（RAG）场景。

## 概览

| 功能 | 支持情况 | 说明 |
|---------|-----------|-------|
| 成本追踪 | ✅ | 按每次搜索操作追踪 |
| 日志 | ✅ | 适用于所有集成方式 |
| 终端用户追踪 | ✅ | |
| 支持的 LLM 提供商 | **OpenAI, Azure OpenAI, Bedrock, Vertex RAG Engine, Azure AI, Milvus, Valkey, Amazon OpenSearch, Gemini** | 各提供商均完整支持向量存储 API |

如需通过 HTTP 执行**检索、列出、更新与删除**操作（包括 `custom_llm_provider` / `model` 路由），参见[创建向量存储](./create.md#代理上的向量存储管理与路由)。

## 用法

### LiteLLM Python SDK

<Tabs>
<TabItem value="basic" label="基本用法">

#### 非流式示例
```python showLineNumbers title="Search Vector Store - Basic"
import litellm

response = await litellm.vector_stores.asearch(
    vector_store_id="vs_abc123",
    query="What is the capital of France?"
)
print(response)
```

#### 同步示例
```python showLineNumbers title="Search Vector Store - Sync"
import litellm

response = litellm.vector_stores.search(
    vector_store_id="vs_abc123",
    query="What is the capital of France?"
)
print(response)
```

</TabItem>

<TabItem value="advanced" label="高级配置">

#### 使用过滤器与排序选项
```python showLineNumbers title="Search Vector Store - Advanced"
import litellm

response = await litellm.vector_stores.asearch(
    vector_store_id="vs_abc123",
    query="What is the capital of France?",
    filters={
        "file_ids": ["file-abc123", "file-def456"]
    },
    max_num_results=5,
    ranking_options={
        "score_threshold": 0.7
    },
    rewrite_query=True
)
print(response)
```

</TabItem>

<TabItem value="multiple-queries" label="多个查询">

#### 使用多个查询进行搜索
```python showLineNumbers title="Search Vector Store - Multiple Queries"
import litellm

response = await litellm.vector_stores.asearch(
    vector_store_id="vs_abc123",
    query=[
        "What is the capital of France?",
        "What is the population of Paris?"
    ],
    max_num_results=10
)
print(response)
```

</TabItem>

<TabItem value="openai-provider" label="OpenAI 提供商">

#### 显式指定 OpenAI 提供商
```python showLineNumbers title="Search Vector Store - OpenAI Provider"
import litellm
import os

# Set API key
os.environ["OPENAI_API_KEY"] = "your-openai-api-key"

response = await litellm.vector_stores.asearch(
    vector_store_id="vs_abc123",
    query="What is the capital of France?",
    custom_llm_provider="openai"
)
print(response)
```

</TabItem>

<TabItem value="azure-ai-provider" label="Azure AI 提供商">

#### 使用 Azure AI Search
```python showLineNumbers title="Search Vector Store - Azure AI Provider"
import litellm
import os

# Set credentials
os.environ["AZURE_SEARCH_API_KEY"] = "your-search-api-key"

response = await litellm.vector_stores.asearch(
    vector_store_id="my-vector-index",
    query="What is the capital of France?",
    custom_llm_provider="azure_ai",
    azure_search_service_name="your-search-service",
    litellm_embedding_model="azure/text-embedding-3-large",
    litellm_embedding_config={
        "api_base": "your-embedding-endpoint",
        "api_key": "your-embedding-api-key",
    },
    api_key=os.getenv("AZURE_SEARCH_API_KEY"),
)
print(response)
```

[查看完整的 Azure AI 向量存储文档](../providers/azure_ai_vector_stores.md)

</TabItem>

<TabItem value="milvus-provider" label="Milvus 提供商">

#### 使用 Milvus
```python showLineNumbers title="Search Vector Store - Milvus Provider"
import litellm
import os

# Set credentials
os.environ["MILVUS_API_KEY"] = "your-milvus-api-key"
os.environ["MILVUS_API_BASE"] = "https://your-milvus-instance.milvus.io"

response = await litellm.vector_stores.asearch(
    vector_store_id="my-collection-name",
    query="What is the capital of France?",
    custom_llm_provider="milvus",
    litellm_embedding_model="azure/text-embedding-3-large",
    litellm_embedding_config={
        "api_base": "your-embedding-endpoint",
        "api_key": "your-embedding-api-key",
    },
    milvus_text_field="book_intro",
    api_key=os.getenv("MILVUS_API_KEY"),
)
print(response)
```

[查看完整的 Milvus 向量存储文档](../providers/milvus_vector_stores.md)

</TabItem>

<TabItem value="mongodb-provider" label="MongoDB 提供商（BETA）">

#### 使用 MongoDB（BETA）

在 Atlas 或自托管部署上搜索现有的 MongoDB Vector Search 索引。先安装 `litellm[mongodb]`，再设置 `MONGODB_CONNECTION_STRING` 与嵌入提供商的凭据。将占位符替换为你的索引名称、集合字段，以及用于嵌入文档的模型。

```python showLineNumbers title="Search Vector Store - MongoDB Provider (BETA)"
import os

import litellm

response = await litellm.vector_stores.asearch(
    vector_store_id="<index-name>",  # Exact MongoDB Vector Search index name
    query="<question-about-your-documents>",
    custom_llm_provider="mongodb",
    mongodb_connection_string=os.environ["MONGODB_CONNECTION_STRING"],
    mongodb_database="<database-name>",
    mongodb_collection="<collection-name>",
    mongodb_text_field="<text-field>",
    mongodb_embedding_field="<vector-field>",
    litellm_embedding_model="<provider>/<embedding-model>",
    max_num_results=3,
)
print(response)
```

嵌入模型必须与存储向量时使用的模型一致。该 BETA 集成仅支持搜索，不支持创建索引、数据写入、过滤器、排序选项和查询改写。

[MongoDB 设置与参考](../providers/mongodb_vector_stores.md) · [示例文档演示](../tutorials/mongodb_vector_search.md)

</TabItem>

<TabItem value="valkey-provider" label="Valkey 提供商">

#### 使用 Valkey
```python showLineNumbers title="Search Vector Store - Valkey Provider"
import litellm

response = await litellm.vector_stores.asearch(
    vector_store_id="my-search-index",  # name of the FT index in Valkey
    query="What is the capital of France?",
    custom_llm_provider="valkey",
    valkey_host="my-valkey.example.com",
    valkey_port=6379,
    litellm_embedding_model="openai/text-embedding-3-small",
    max_num_results=3,
)
print(response)
```

[查看完整的 Valkey 向量存储文档](../providers/valkey_vector_stores.md)

</TabItem>

<TabItem value="opensearch-provider" label="Amazon OpenSearch 提供商">

#### 使用 Amazon OpenSearch
```python showLineNumbers title="Search Vector Store - Amazon OpenSearch Provider"
import litellm

response = await litellm.vector_stores.asearch(
    vector_store_id="support-docs",  # name of the k-NN index in OpenSearch
    query="What is the capital of France?",
    custom_llm_provider="opensearch",
    api_base="https://abc123.us-east-1.aoss.amazonaws.com",
    litellm_embedding_model="openai/text-embedding-3-small",
    max_num_results=3,
)
print(response)
```

LiteLLM 会用 AWS SigV4 签名该请求，使用 `aws_*` 参数或默认的 AWS 凭证链。

[查看完整的 Amazon OpenSearch 向量存储文档](../providers/opensearch_vector_stores.md)

</TabItem>

<TabItem value="gemini-provider" label="Gemini 提供商">

#### 使用 Gemini File Search
```python showLineNumbers title="Search Vector Store - Gemini Provider"
import litellm
import os

# Set credentials
os.environ["GEMINI_API_KEY"] = "your-gemini-api-key"

response = await litellm.vector_stores.asearch(
    vector_store_id="fileSearchStores/your-store-id",
    query="What is the capital of France?",
    custom_llm_provider="gemini",
    max_num_results=5
)
print(response)
```

**使用元数据过滤器**：
```python showLineNumbers title="Search with Metadata Filter"
response = await litellm.vector_stores.asearch(
    vector_store_id="fileSearchStores/your-store-id",
    query="What is LiteLLM?",
    custom_llm_provider="gemini",
    filters={"author": "John Doe", "category": "documentation"},
    max_num_results=5
)
print(response)
```

[查看完整的 Gemini File Search 文档](../providers/gemini_file_search.md)

</TabItem>
</Tabs>

### LiteLLM 代理服务器

<Tabs>
<TabItem value="proxy-setup" label="设置与使用">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

general_settings:
  # Vector store settings can be added here if needed
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 用 OpenAI SDK 测试！

```python showLineNumbers title="OpenAI SDK via LiteLLM Proxy"
from openai import OpenAI

# Point OpenAI SDK to LiteLLM proxy
client = OpenAI(
    base_url="http://0.0.0.0:4000",
    api_key="sk-<your-litellm-api-key>",  # Your LiteLLM API key
)

search_results = client.beta.vector_stores.search(
    vector_store_id="vs_abc123",
    query="What is the capital of France?",
    max_num_results=5
)
print(search_results)
```

</TabItem>

<TabItem value="curl-proxy" label="curl">

```bash showLineNumbers title="Search Vector Store via curl"
curl -L -X POST 'http://0.0.0.0:4000/v1/vector_stores/vs_abc123/search' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "query": "What is the capital of France?",
  "filters": {
    "file_ids": ["file-abc123", "file-def456"]
  },
  "max_num_results": 5,
  "ranking_options": {
    "score_threshold": 0.7
  },
  "rewrite_query": true
}'
```

</TabItem>

<TabItem value="vertex-search-proxy" label="Vertex AI Search">

将数据存储或搜索应用注册为[托管向量存储](./managed_vector_stores.md)，provider 设为 `vertex_ai/search_api`。Discovery Engine 原生的搜索字段放在 `extra_body` 中。

使用基于版面分块（layout-based chunking）的数据存储时，默认返回整篇文档的摘要片段。请改为请求分块结果，让每条命中都带上对应的段落：

```bash showLineNumbers title="Search a chunked data store"
curl -L -X POST 'http://0.0.0.0:4000/v1/vector_stores/my-datastore_1234567890/search' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "query": "annual pass refund window",
  "max_num_results": 5,
  "extra_body": {
    "contentSearchSpec": {"searchResultMode": "CHUNKS"}
  }
}'
```

每条结果的 `content[0].text` 是分块文本，`file_id` 和 `filename` 对应源文档的 URI 与标题，`attributes` 则携带 `document_id`、`chunk_id`、`pageSpan`，以及数据存储提供的文档 `structData`（如果有的话）。

企业版（Enterprise-tier）搜索应用可以改为返回抽取式片段或答案，其优先级高于 `content[0].text` 中的摘要片段（先片段，后答案）：

```bash showLineNumbers title="Search with extractive content"
curl -L -X POST 'http://0.0.0.0:4000/v1/vector_stores/my-search-app/search' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "query": "how does billing work",
  "extra_body": {
    "contentSearchSpec": {
      "extractiveContentSpec": {"maxExtractiveSegmentCount": 1, "maxExtractiveAnswerCount": 1}
    }
  }
}'
```

结构化数据存储会把每条记录放在 `attributes.structData` 下返回。

对 Google 的搜索默认走 HTTP/2 <SinceVersion v="1.109.0" />。要继续使用 HTTP/1.1，请在 `litellm_settings` 下设置 `http2: false`。参见 [Vertex AI Search 向量存储](../proxy/server_tuning.md#vertex-ai-search-vector-stores)。

</TabItem>
</Tabs>

## 按图片搜索

<SinceVersion v="1.111.0" />

用 `query_image` 代替 `query`，即可用图片搜索存储。目前只有 Bedrock Knowledge Bases 支持这一能力。在 1.108.x LTS 线上，它从 `v1.108.7` 及之后的补丁开始提供。AWS 的[多模态知识库指南](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-multimodal-test-and-query.html)只在 Amazon Nova Multimodal Embeddings 上支持图片查询，使用纯文本嵌入模型的知识库会返回 400。

`query_image` 是一个包含三个字段的 base64 图片对象。

| 字段 | 取值 |
|-------|-------|
| `type` | `"base64"` |
| `media_type` | `"image/jpeg"`、`"image/png"`、`"image/gif"` 或 `"image/webp"`，必须与图片字节一致，因为 LiteLLM 会把它作为图片格式发给 Bedrock |
| `data` | base64 编码的图片（不带 `data:image/...;base64,` 前缀）。Bedrock 接受最大 5 MiB 的图片（编码前 5,242,880 字节）。 |

`query` 可以省略，或传空字符串。`query` 里带文本同时又带 `query_image` 的请求会返回 400，因为 Bedrock 要么按文本搜、要么按图片搜，绝不会两者同时使用。

<Tabs>
<TabItem value="image-curl" label="curl">

在 `config.yaml` 中注册这个知识库。

```yaml
vector_store_registry:
  - vector_store_name: product-photos
    litellm_params:
      vector_store_id: YOUR_KNOWLEDGE_BASE_ID
      custom_llm_provider: bedrock
      aws_region_name: us-east-1
```

然后用一张 JPEG 搜索它。请求体放进文件里即可——照片的 base64 太长，没法直接放在 curl 命令行上。

```bash showLineNumbers title="Search by image via curl"
{
  printf '{"query_image": {"type": "base64", "media_type": "image/jpeg", "data": "'
  base64 < red-circle.jpg | tr -d '\n'
  printf '"}, "max_num_results": 2}'
} > search.json

curl -L -X POST 'http://0.0.0.0:4000/v1/vector_stores/YOUR_KNOWLEDGE_BASE_ID/search' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d @search.json
```

</TabItem>

<TabItem value="image-openai-sdk" label="OpenAI SDK">

OpenAI SDK 要求必须传 `query`，因此传一个空字符串，并把 `query_image` 放进 `extra_body`。

```python showLineNumbers title="Search by image via the OpenAI SDK"
import base64
import os

from openai import OpenAI

client = OpenAI(base_url="http://0.0.0.0:4000/v1", api_key=os.environ["LITELLM_API_KEY"])

with open("red-circle.jpg", "rb") as f:
    image_b64 = base64.b64encode(f.read()).decode()

results = client.vector_stores.search(
    vector_store_id="YOUR_KNOWLEDGE_BASE_ID",
    query="",
    max_num_results=2,
    extra_body={"query_image": {"type": "base64", "media_type": "image/jpeg", "data": image_b64}},
)
for hit in results.data:
    print(hit.score, hit.filename, [item.type for item in hit.content])
```

</TabItem>

<TabItem value="image-sdk" label="LiteLLM Python SDK">

```python showLineNumbers title="Search by image via the LiteLLM SDK"
import base64

import litellm

with open("red-circle.jpg", "rb") as f:
    image_b64 = base64.b64encode(f.read()).decode()

response = litellm.vector_stores.search(
    vector_store_id="YOUR_KNOWLEDGE_BASE_ID",
    custom_llm_provider="bedrock",
    aws_region_name="us-east-1",
    query_image={"type": "base64", "media_type": "image/jpeg", "data": image_b64},
    max_num_results=2,
)
for hit in response["data"]:
    print(hit["score"], hit["filename"], [item["type"] for item in hit["content"]])
```

</TabItem>
</Tabs>

图片搜索会把每个命中的图片作为 `image` 内容项返回，`search_query` 为空字符串。命中的文本块也会作为 `text` 项出现在同一个列表里。图片命中的 `media_type` 是知识库中该文件的类型（可能与你搜索所用图片的类型不同）。

```json title="Response (image data shortened, bucket names and ids replaced)"
{
  "object": "vector_store.search_results.page",
  "search_query": "",
  "data": [
    {
      "score": 0.9898688793182373,
      "content": [
        {
          "type": "image",
          "source": {"type": "base64", "media_type": "image/jpeg", "data": "/9j/4AAQSkZJRgABAQAAAQAB..."}
        }
      ],
      "file_id": "s3://your-bucket/red-circle.jpg",
      "filename": "red-circle.jpg",
      "attributes": {
        "x-amz-bedrock-kb-source-file-mime-type": "image/jpeg",
        "x-amz-bedrock-kb-source-file-modality": "IMAGE",
        "x-amz-bedrock-kb-chunk-id": "<chunk id>",
        "x-amz-bedrock-kb-byte-content-source": "s3://your-media-bucket/aws/bedrock/knowledge_bases/<knowledge base id>/<data source id>/<file id>.png",
        "x-amz-bedrock-kb-data-source-id": "<data source id>"
      }
    },
    {
      "score": 0.7539834380149841,
      "content": [
        {
          "type": "image",
          "source": {"type": "base64", "media_type": "image/jpeg", "data": "/9j/4AAQSkZJRgABAQAAAQAB..."}
        }
      ],
      "file_id": "s3://your-bucket/blue-square.jpg",
      "filename": "blue-square.jpg",
      "attributes": {
        "x-amz-bedrock-kb-source-file-mime-type": "image/jpeg",
        "x-amz-bedrock-kb-source-file-modality": "IMAGE",
        "x-amz-bedrock-kb-chunk-id": "<chunk id>",
        "x-amz-bedrock-kb-byte-content-source": "s3://your-media-bucket/aws/bedrock/knowledge_bases/<knowledge base id>/<data source id>/<file id>.png",
        "x-amz-bedrock-kb-data-source-id": "<data source id>"
      }
    }
  ]
}
```

每条命中的 `file_id` 与 `filename` 标识其源文件 <SinceVersion v="1.114.0" />，在 1.108.x LTS 线上则从 `v1.108.22` 开始。在更早的版本上，如果命中的元数据没有 `x-amz-bedrock-kb-source-uri`，`filename` 会被设为 `bedrock-kb-document-<data source id>`，`file_id` 会被设为 `bedrock-kb-<chunk id>`。在这些版本上，上面的示例可能为每张图片打印相同的 `filename`。

在同一个知识库上做文本搜索只会返回 `text`。Bedrock 仍在以图片为参照对文本排序，而 LiteLLM 会把图片丢弃，因此文本搜索得到的结果可能少于 `max_num_results`。无论哪种搜索，LiteLLM 都只返回 `text` 和 `image`，知识库中的音频、视频与表格行命中都会以同样方式被丢弃。

### 报错与 `drop_params`

下表各行针对的是 Bedrock Knowledge Base（第三行除外）。在其他任何存储上，带 `query_image` 的请求会先命中第三行的情况。[drop_params](../completion/drop_params.md) 会把其中两类报错转换成一次直接省略不支持部分的搜索。开启方式：代理配置的 `litellm_settings` 下设 `drop_params: true`，SDK 中设 `litellm.drop_params = True`，或在单个请求上设 `"drop_params": true`。

| 请求 | 默认行为 | 开启 `drop_params` 后 |
|---------|---------|--------------------|
| `query` 带文本且带 `query_image` | 400 `Send either query or query_image, not both` | 同样的 400 |
| 顶层或 `extra_body` 中出现裸的 Bedrock `retrievalQuery` 或 `retrieval_query` | 400 `bedrock vector stores do not take retrievalQuery` | LiteLLM 丢弃它，改用 `query` 或 `query_image` 搜索 |
| 在非 Bedrock Knowledge Base 的存储上使用 `query_image` | 400 `<provider> vector stores do not support query_image` | LiteLLM 丢弃图片，用 `query` 做文本搜索；没有 `query` 时返回 400 |
| `media_type` 不在上述四种之内，或 `data` 不是 base64 | 400 `Invalid query_image` | 同样的 400 |
| `media_type` 与图片字节不匹配 | Bedrock 的 400 `Invalid input or configuration provided` | 同样的 400 |
| 图片超过 5 MiB | Bedrock 的 400 `Member must have length less than or equal to 5242880` | 同样的 400 |
| 在使用纯文本嵌入模型的知识库上用 `query_image` | Bedrock 的 400 `Image input is only supported for multimodal embedding models` | 同样的 400 |
| `query` 与 `query_image` 都没有 | 400 | 同样的 400 |

通过 [`fallbacks`](#fallbacks) 注册的知识库目前不会执行 `retrievalQuery` 检查（已知缺口）。LiteLLM 会直接忽略那里的裸 `retrievalQuery` 或 `retrieval_query`，就像它们不存在一样，继续用 `query` 或 `query_image` 搜索。在那里，JSON 请求体中的 `extra_body` 键会返回 400 `'extra_body' is owned by the vector store registration`（无论是否开启 `drop_params`），因此请把 `query_image` 放在顶层。OpenAI SDK 的 `extra_body=` 参数仍然可用，因为 SDK 会把这些字段放到请求的顶层。

LiteLLM 会对它尝试的每个存储做图片搜索，因此对会收到图片搜索的存储，只能给它同样支持图片的回退目标。使用纯文本嵌入模型的 Bedrock 备份会返回 Bedrock 的 400 `Image input is only supported for multimodal embedding models`，其他提供商的备份则返回 400 `<provider> vector stores do not support query_image`。

## 回退机制 {#fallbacks}

代理为 `POST /v1/vector_stores/{id}/search` 支持[以 YAML 配置的向量存储回退](../completion/knowledgebase.md#define-vector-store-fallbacks)，并带有冷却（cooldown）与实际服务存储的响应头。主存储与回退目标都必须在配置中注册；通过 API/管理界面创建的数据库存储尚不支持回退路由。

## 设置向量存储

要搜索提供商上已存在的存储，需先将其注册到 LiteLLM，方式有 `config.yaml`、`POST /vector_store/new` 或管理界面（Admin UI）；参见[托管向量存储](./managed_vector_stores.md)。各提供商的具体配置参见[向量存储配置指南](../completion/knowledgebase.md)：

- 提供商专属配置（Bedrock、OpenAI、Azure、Vertex AI、PG Vector）
- Python SDK 与代理的配置示例
- 认证与凭据管理

## 在对话补全中使用向量存储

在对话补全请求中传入 `vector_store_ids`，即可自动检索相关上下文。实现细节参见[在对话补全中使用向量存储](../completion/knowledgebase.md#2-使用-vector_store_ids-参数发起请求)。
