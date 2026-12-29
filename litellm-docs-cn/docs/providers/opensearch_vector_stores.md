---
title: "LiteLLM 上的 Amazon OpenSearch 向量存储"
sidebar_label: "Amazon OpenSearch - 向量存储"
description: "通过 LiteLLM 的向量存储 API 检索 Amazon OpenSearch Serverless 集合与 OpenSearch Service 域，支持过滤、混合搜索以及按密钥授权的索引透传。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Amazon OpenSearch - 向量存储

通过 LiteLLM 统一的向量存储 API，检索 [Amazon OpenSearch Serverless](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/serverless.html) 集合和 [Amazon OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html) 域中的 k-NN 索引。任何虚拟密钥（virtual key）随后都能对这个索引执行检索，而无需持有 AWS 凭证，因为 LiteLLM 会用它注册到该存储上的身份、以 AWS SigV4 为每个 OpenSearch 请求签名。

每次搜索会用你注册的模型对查询做嵌入，对索引执行一次 [k-NN 查询](https://docs.opensearch.org/latest/query-dsl/specialized/k-nn/)，并返回与其他所有提供商一致的 OpenAI 形态结果。除了搜索之外，管理员还可以通过 [`/opensearch` 透传](#按密钥授权索引的透传)把索引开放给开发者，按密钥或团队分别设置读写权限。

向量存储搜索自 <SinceVersion v="1.109.0" /> 起可用。[过滤](#过滤)、[混合搜索](#混合搜索)与[透传](#按密钥授权索引的透传)自 <SinceVersion v="1.111.0" /> 起可用。

## 快速上手

你需要三样东西：
1. 一个 OpenSearch Serverless 向量搜索集合或 OpenSearch Service 域，其中已有文档的 k-NN 索引
2. 一个 LiteLLM 可用来签名、且有权限读取该索引的 AWS 身份
3. 一个嵌入模型（即给你的文档做嵌入的那个模型）

## 1. 创建 k-NN 索引

LiteLLM 搜索的是你已有的索引，它不会创建索引或上传文档。每个文档需要一个文本字段（默认为 `text`）和一个 `knn_vector` 字段（默认为 `embedding`），其他顶层字符串、数字或布尔字段会出现在结果的 `attributes` 里。

```json showLineNumbers title="PUT /support-docs"
{
  "settings": {"index": {"knn": true}},
  "mappings": {
    "properties": {
      "embedding": {
        "type": "knn_vector",
        "dimension": 1536,
        "method": {"name": "hnsw", "engine": "faiss", "space_type": "l2"}
      },
      "text": {"type": "text"},
      "filename": {"type": "keyword"},
      "category": {"type": "keyword"},
      "year": {"type": "integer"}
    }
  }
}
```

`dimension` 必须等于你的嵌入模型的维度（`text-embedding-3-small` 为 1536），文档也必须用你在 LiteLLM 中注册的同一个模型嵌入。如果打算使用[过滤](#过滤)，请用 Faiss 引擎（OpenSearch 2.9 或更高）或 Lucene 引擎（OpenSearch 2.4 或更高），因为 nmslib 索引无法在 k-NN 查询内部做过滤。

## 2. 让 LiteLLM 的 AWS 身份能读取索引

LiteLLM 用配置在存储上的 AWS 身份签名请求：访问密钥、要代入的 IAM 角色、命名 profile，或者在这些都没设置时，使用 LiteLLM 所在机器的默认 AWS 凭证链（环境变量、EKS pod identity、IRSA 或实例 profile）。签名的服务来自端点本身，所以 Serverless 集合按 `aoss` 签名，域按 `es` 签名。

<Tabs>
<TabItem value="serverless" label="OpenSearch Serverless">

该身份的 IAM 策略需要 `aoss:APIAccessAll`，并且集合的[数据访问策略](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/serverless-data-access.html)必须授予它索引权限。搜索需要 `aoss:ReadDocument`。[过滤](#过滤)还需要 `aoss:DescribeIndex`，因为 LiteLLM 在执行过滤搜索前会读取索引 mapping。[透传](#按密钥授权索引的透传)的写操作需要 `aoss:WriteDocument`。

```json showLineNumbers title="Data access policy"
[
  {
    "Rules": [
      {
        "ResourceType": "index",
        "Resource": ["index/my-collection/support-docs"],
        "Permission": ["aoss:ReadDocument", "aoss:DescribeIndex"]
      }
    ],
    "Principal": ["arn:aws:iam::123456789012:role/litellm-opensearch"]
  }
]
```

</TabItem>
<TabItem value="domain" label="OpenSearch Service 域">

域的访问策略，或其细粒度访问控制的角色映射，必须允许该身份。搜索发送 `POST /<index>/_search`，所以需要 `es:ESHttpPost`。[过滤](#过滤)还需要 `es:ESHttpGet` 来读取索引 mapping。[透传](#按密钥授权索引的透传)的读操作还需要 `es:ESHttpGet` 和 `es:ESHttpHead`，写操作需要 `es:ESHttpPut` 和 `es:ESHttpDelete`。

```json showLineNumbers title="Domain access policy"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {"AWS": "arn:aws:iam::123456789012:role/litellm-opensearch"},
      "Action": ["es:ESHttpPost", "es:ESHttpGet"],
      "Resource": "arn:aws:es:us-east-1:123456789012:domain/my-domain/support-docs/*"
    }
  ]
}
```

</TabItem>
</Tabs>

## 3. 把索引注册到 LiteLLM

注册这一步是告诉 LiteLLM 索引在哪里、如何为它签名、用哪个模型嵌入查询。它不会在 OpenSearch 中创建任何东西。请先在 **Models** 下添加嵌入模型。

`api_base` 是集合或域端点，路径里不含索引。LiteLLM 接受 AWS 发放的每一种端点形态：

| 端点 | `api_base` 示例 | 签名服务 |
|---|---|---|
| Serverless 集合 | `https://abc123.us-east-1.aoss.amazonaws.com` | `aoss` |
| Serverless 集合，双栈 | `https://abc123.aoss.us-east-1.on.aws` | `aoss` |
| Serverless 集合，FIPS | `https://abc123.us-east-1.aoss-fips.amazonaws.com` | `aoss` |
| 域 | `https://search-my-domain-abc123.us-east-1.es.amazonaws.com` | `es` |
| 域，双栈 | `https://search-my-domain-abc123.aos.us-east-1.on.aws` | `es` |
| VPC 端点或自定义域 | `https://search.example.com` | `es` |

签名区域取自端点。对于不带区域信息的 VPC 端点或自定义域，请设置 `aws_region_name`，否则 LiteLLM 会依次回退到 `AWS_REGION`、`AWS_REGION_NAME`，最后是 `us-west-2`。Serverless 的按账户端点（`https://123456789012.aoss.us-east-1.on.aws`）会返回 400，请改用集合端点。

<Tabs>
<TabItem value="ui" label="管理界面">

打开 **Tools > Vector Stores**，切到 **Manage Vector Stores** 标签页，点 **+ Add Vector Store**，提供商选 **Amazon OpenSearch**。

填入 **Vector Store ID**、**OpenSearch Endpoint**，以及生成索引中向量的 **Embedding Model**。当 OpenSearch 索引名与 Vector Store ID 不同时设置 **Index Name**；当你的文档没有使用 `embedding` 和 `text` 字段时设置 **Vector Field Name** 和 **Text Field**。除非端点是 VPC 端点或自定义域，否则 **AWS Region** 留空。在 **Existing Credentials** 下选择一条已保存的 AWS 凭证，或留空以使用 LiteLLM 运行身份。

创建存储时不会测试连接。端点、索引或权限配置错误会在第一次搜索时才暴露出来，所以请马上在 **Test Vector Store** 标签页跑一次搜索。

</TabItem>
<TabItem value="config" label="config.yaml">

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: text-embedding-3-small
    litellm_params:
      model: openai/text-embedding-3-small
      api_key: os.environ/OPENAI_API_KEY

vector_store_registry:
  - vector_store_name: support-docs
    litellm_params:
      vector_store_id: support-docs
      custom_llm_provider: opensearch
      api_base: https://abc123.us-east-1.aoss.amazonaws.com
      opensearch_index_name: support-docs
      litellm_embedding_model: text-embedding-3-small
      aws_role_name: arn:aws:iam::123456789012:role/litellm-opensearch
      aws_session_name: litellm-opensearch
```

```bash
litellm --config /path/to/config.yaml
```

去掉 `aws_*` 各行，即可用 LiteLLM 的运行身份签名，例如 EKS pod identity。

</TabItem>
<TabItem value="api" label="管理 API">

```bash showLineNumbers title="注册索引"
curl -X POST 'http://localhost:4000/vector_store/new' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "vector_store_id": "support-docs",
    "custom_llm_provider": "opensearch",
    "vector_store_name": "support-docs",
    "litellm_params": {
      "api_base": "https://abc123.us-east-1.aoss.amazonaws.com",
      "opensearch_index_name": "support-docs",
      "litellm_embedding_model": "text-embedding-3-small"
    }
  }'
```

存储会写入 LiteLLM 数据库并立即可搜索，无需重启。管理 API 的其余内容见[托管向量存储](../vector_stores/managed_vector_stores.md)。

</TabItem>
</Tabs>

## 4. 搜索存储

```bash showLineNumbers title="搜索索引"
curl -X POST 'http://localhost:4000/v1/vector_stores/support-docs/search' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"query": "How many days a year am I allowed to work from another country, and which form do I file?", "max_num_results": 3}'
```

```json
{
  "object": "vector_store.search_results.page",
  "search_query": "How many days a year am I allowed to work from another country, and which form do I file?",
  "data": [
    {
      "score": 0.58097684,
      "content": [
        {
          "type": "text",
          "text": "Remote work abroad policy (HR-112, revision 7): Employees may work from a country other than their home country for at most 37 calendar days per year. Requests must be filed in the Wanderdesk form at least 14 days before travel and approved by both the direct manager and the People Ops team. Days spent in transit count toward the limit."
        }
      ],
      "file_id": "1%3A0%3A1bpUh6EBHM3B89oa2RE2",
      "filename": "hr-remote-work-policy.md",
      "attributes": {"filename": "hr-remote-work-policy.md", "category": "hr"}
    },
    {
      "score": 0.42477226,
      "content": [
        {
          "type": "text",
          "text": "Office access policy (FAC-017): The office is open from 07:00 to 21:00 on weekdays. Weekend access requires a badge exception filed 48 hours in advance. Guests must be registered at the front desk kiosk and escorted at all times."
        }
      ],
      "file_id": "1%3A0%3A1rpUh6EBHM3B89oa2RE3",
      "filename": "facilities-office-access.md",
      "attributes": {"filename": "facilities-office-access.md", "category": "facilities"}
    },
    {
      "score": 0.41095334,
      "content": [
        {
          "type": "text",
          "text": "Travel expense policy (FIN-204): Hotel stays are reimbursed up to 240 USD per night in tier-1 cities and 165 USD elsewhere. Receipts must be uploaded to the Ledgerline portal within 30 days of the trip ending, and late receipts are reimbursed only with VP approval."
        }
      ],
      "file_id": "1%3A0%3A17pUh6EBHM3B89oa2RE3",
      "filename": "finance-expense-policy.md",
      "attributes": {"filename": "finance-expense-policy.md", "category": "finance"}
    }
  ]
}
```

`file_id` 是文档的 `_id`，`filename` 是它的 `filename` 字段，`attributes` 承载其余顶层字符串、数字和布尔字段，不含文本与嵌入字段。`score` 就是 OpenSearch 的 `_score`，未做改动，因此数值越大越接近，但其量级取决于索引的 space type。`max_num_results` 默认为 10，取值须在 1 到 50 之间。

从 SDK 调用时，可以内联传入存储设置而不注册存储：

```python showLineNumbers title="从 Python SDK 搜索"
import litellm

response = litellm.vector_stores.search(
    vector_store_id="support-docs",
    query="How many days a year am I allowed to work from another country?",
    custom_llm_provider="opensearch",
    api_base="https://abc123.us-east-1.aoss.amazonaws.com",
    litellm_embedding_model="openai/text-embedding-3-small",
    aws_role_name="arn:aws:iam::123456789012:role/litellm-opensearch",
    max_num_results=3,
)
```

`litellm.vector_stores.asearch` 是对应的异步版本。存储注册之后，任何接受向量存储 ID 的 LiteLLM 功能都能使用它，包括通过 `tools: [{"type": "file_search", "vector_store_ids": ["support-docs"]}]` 在 [`/chat/completions` 中做 RAG](../completion/knowledgebase.md)。

## 过滤

<SinceVersion v="1.111.0" />

搜索支持 OpenAI 的[属性过滤](https://platform.openai.com/docs/api-reference/vector-stores/search#vector_stores_search-filters)。LiteLLM 会把 `eq` 和 `ne` 转成 OpenSearch 的 `term` 查询，`in` 和 `nin` 转成 `terms`，`gt`、`gte`、`lt` 和 `lte` 转成 `range`，`and` 和 `or` 转成 `bool`，然后把结果作为[高效过滤](https://docs.opensearch.org/latest/vector-search/filter-search-knn/efficient-knn-filtering/)放进 k-NN 查询内部，因此过滤后搜索仍能返回 `max_num_results` 条命中。

```bash showLineNumbers title="搜索今年的 HR 文档"
curl -X POST 'http://localhost:4000/v1/vector_stores/support-docs/search' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "query": "How many days a year am I allowed to work from another country, and which form do I file?",
    "max_num_results": 3,
    "filters": {"type": "and", "filters": [
      {"type": "eq", "key": "category", "value": "hr"},
      {"type": "gte", "key": "year", "value": 2026}
    ]}
  }'
```

```json
{
  "object": "vector_store.search_results.page",
  "search_query": "How many days a year am I allowed to work from another country, and which form do I file?",
  "data": [
    {
      "score": 1.6387603,
      "content": [{"type": "text", "text": "Remote work abroad policy (HR-112, revision 7): Employees may work from a country other than their home country for at most 37 calendar days per year. ..."}],
      "file_id": "1%3A0%3AI9ImyaEBTirLA3wtlZjc",
      "filename": "hr-remote-work-policy.md",
      "attributes": {"filename": "hr-remote-work-policy.md", "year": 2026, "category": "hr"}
    }
  ]
}
```

过滤要求值精确匹配，所以每次过滤搜索之前，LiteLLM 会读取索引 mapping（`GET /<index>/_mapping`）来找出能做到精确匹配的字段。字符串过滤需要一个没有 normalizer 的 `keyword` 字段，或文本字段上的 `keyword` 子字段——OpenSearch 的动态映射会把它创建为 `<field>.keyword`，LiteLLM 会替你查询该子字段。纯 text 字段、对字符串字段做数字范围过滤、或 `nested` mapping 里的字段，都会返回 400 并说明原因，因为在这些位置查询会静默漏配或过配。

读取 mapping 在 Serverless 上需要 `aoss:DescribeIndex`，在域上需要 `es:ESHttpGet`。缺权限时，过滤搜索会返回 403 并指明缺少的权限。nmslib 引擎上的索引，或低于 2.4 的 OpenSearch，无法在 k-NN 查询内部过滤，会返回 400。开启 [`drop_params`](../completion/drop_params.md) 后，这两种情况都会去掉过滤重新搜索而不是失败，因此返回的结果不带过滤。

## 混合搜索

<SinceVersion v="1.111.0" />

混合搜索会在 k-NN 查询之外对文本字段再跑一次 BM25 关键词 `match`，并合并两套排序，这样事故编号或产品编码这类精确词即使嵌入不是最近也能排到前面。除非有一个带[归一化处理器的搜索管道](https://docs.opensearch.org/latest/search-plugins/search-pipelines/normalization-processor/)来合并两套分数，否则 OpenSearch 返回的混合分数量级不一致，所以请先创建一个：

```json showLineNumbers title="PUT /_search/pipeline/support-docs-hybrid"
{
  "phase_results_processors": [
    {
      "normalization-processor": {
        "normalization": {"technique": "min_max"},
        "combination": {"technique": "arithmetic_mean", "parameters": {"weights": [0.3, 0.7]}}
      }
    }
  ]
}
```

权重按查询顺序生效：关键词在前，向量在后。然后在存储注册中打开混合搜索，或在管理界面里填写 **Hybrid Search** 和 **Search Pipeline** 字段：

```yaml showLineNumbers title="config.yaml"
vector_store_registry:
  - vector_store_name: support-docs
    litellm_params:
      vector_store_id: support-docs
      custom_llm_provider: opensearch
      api_base: https://abc123.us-east-1.aoss.amazonaws.com
      litellm_embedding_model: text-embedding-3-small
      opensearch_hybrid_search: true
      opensearch_search_pipeline: support-docs-hybrid
```

搜索请求本身无需任何改动。LiteLLM 会把管道作为 `search_pipeline` 查询参数发送，过滤同时作用于关键词查询和向量查询。只有 `opensearch_hybrid_search` 而没有 `opensearch_search_pipeline` 会返回 400，或在 `drop_params` 下退化为普通 k-NN 搜索。存储的 `opensearch_search_pipeline` 也会作用于它的普通 k-NN 搜索，所以你可以不开混合搜索而单独设置一个管道来套用其他搜索处理器。

`opensearch_index_name`、`opensearch_search_pipeline` 和 `opensearch_hybrid_search` 只能来自存储注册。搜索请求或 `/v1/rag/query` 调用里只要设置了其中之一就返回 400，这样持密钥者既无法把搜索指向别的索引，也无法改变排序方式。

## 按密钥授权索引的透传

<SinceVersion v="1.111.0" />

`/opensearch` 透传让开发者用自己的 LiteLLM 密钥直接对索引调用 OpenSearch API，LiteLLM 会检查每个密钥在该索引上能做什么，并用存储的 AWS 身份签名。当应用需要原生 OpenSearch 查询或必须写入文档时用它，例如先往索引里灌数据、再由 LiteLLM 检索的摄取任务。它的工作方式与 [Azure AI Search 透传](./azure_ai/azure_ai_vector_stores_passthrough.md)类似，并且要求代理带数据库。

### 1. 注册索引

按[第 3 步](#3-把索引注册到-litellm)注册存储，然后用 `POST /v1/indexes` 给这个 OpenSearch 索引起一个 LiteLLM 索引名，该接口只有代理管理员能调用。`index_name` 是开发者在路径里使用的名字，`vector_store_index` 是真实的 OpenSearch 索引，`vector_store_name` 是存储名。

```bash showLineNumbers title="注册索引"
curl -X POST 'http://localhost:4000/v1/indexes' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "index_name": "docs",
    "litellm_params": {
      "vector_store_index": "support-docs",
      "vector_store_name": "support-docs"
    }
  }'
```

存储的 `vector_store_name` 必须唯一，否则透传会返回 400，因为它无法判断索引挂在哪个存储上。

### 2. 授权密钥或团队

在密钥或团队上设置 `allowed_vector_store_indexes`。每一项指定一个 LiteLLM 索引及其权限：`read`、`write`，或两者都有。只有代理管理员能设置它，因为它授予索引访问权。

```bash showLineNumbers title="一个只读密钥与一个读写密钥"
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"allowed_vector_store_indexes": [{"index_name": "docs", "index_permissions": ["read"]}]}'

curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"allowed_vector_store_indexes": [{"index_name": "docs", "index_permissions": ["read", "write"]}]}'
```

`/team/new` 和 `/team/update` 接受同样的字段，密钥自身或其所在团队具备权限即可通过。如果存储属于某个团队，密钥还需要能访问该存储本身，就像要搜索它时一样。

### 3. 调用索引

把 OpenSearch API 调用发往 `/opensearch/<index_name>/<api>`，并用 LiteLLM 密钥作为 bearer token。LiteLLM 会替换成真实索引名、完成签名，并原样返回 OpenSearch 的响应，所以响应里的 `_index` 显示的是真实索引。

```bash showLineNumbers title="先搜索，再写入"
curl -X POST 'http://localhost:4000/opensearch/docs/_search' \
  -H "Authorization: Bearer $READ_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"query": {"match": {"text": "refunds"}}, "_source": ["text"]}'

curl -X POST 'http://localhost:4000/opensearch/docs/_doc' \
  -H "Authorization: Bearer $READ_WRITE_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"text": "Exchanges are free within 30 days."}'
```

只读密钥能拿到搜索结果；用同一个只读密钥做上面那次 `_doc` 写入会返回 403，报 `User does not have permission to call vector store endpoint docs. Ask your administrator to add the necessary permissions to your API key/Team.`。[opensearch-py](https://docs.opensearch.org/latest/clients/python-low-level/) 客户端指向透传后用法相同：

```python showLineNumbers title="经 LiteLLM 使用 opensearch-py"
from opensearchpy import OpenSearch, helpers

def client(key: str) -> OpenSearch:
    return OpenSearch(hosts=["http://localhost:4000/opensearch"], headers={"Authorization": f"Bearer {key}"})

writer = client(READ_WRITE_KEY)
writer.index(index="docs", body={"text": "Exchanges are free within 30 days."})
helpers.bulk(writer, [{"_index": "docs", "_source": {"text": "Returns need a receipt."}}], index="docs")

reader = client(READ_KEY)
reader.search(index="docs", body={"query": {"match": {"text": "refunds"}}, "_source": ["text"]})
```

### 搜索回退

对于备用的搜索集群，可在 YAML 中[定义向量存储回退](https://docs.litellm.ai/docs/completion/knowledgebase#define-vector-store-fallbacks)。统一搜索和原生 `GET`/`POST /opensearch/{name}/_search` 都支持回退。原生回退必须使用相同的提供商/API 类型和物理索引名；写入不会故障转移。

### 各权限允许的操作

| 权限 | 方法 | API |
|---|---|---|
| `read` | `GET`, `HEAD` | `/<index>` |
| `read` | `GET`, `POST` | `_search`, `_count`, `_mget` |
| `read` | `GET`, `HEAD` | `_doc/<id>`, `_source/<id>` |
| `read` | `GET`, `POST` | `_explain/<id>` |
| `read` | `GET` | `_mapping` |
| `write` | `POST` | `_doc` |
| `write` | `PUT`, `POST`, `DELETE` | `_doc/<id>` |
| `write` | `PUT`, `POST` | `_create/<id>` |
| `write` | `POST` | `_update/<id>` |
| `write` | `POST`, `PUT` | `_bulk` |
| `write` | `POST` | `_delete_by_query`, `_update_by_query` |

其余所有索引 API——例如创建或删除索引、修改 mapping 或 settings——只对代理管理员开放。

既写又读文档的操作同时需要 `read` 权限，所以只写密钥在 `_delete_by_query`、`_update_by_query`、带 `_source` 或 `script` 的 `_update` 或 bulk 更新、bulk action 元数据里的 `_source`，以及写入请求的 `_source` 查询参数上都会得到 403。

### 透传拒绝的请求

密钥的访问范围仅限 URL 路径中的那个索引，因此凡是可能触及另一个索引的请求，LiteLLM 都返回 400。这包括查询体或 `_mget` 体中任何位置的 `index`、`_index`、`indices`、`indexed_shape`、`wrapper` 和 `search_pipeline`，从而排除了对其他索引的 terms lookup 和 shape 查询；还包括 `pipeline`、`source` 和 `source_content_type` 查询参数。在 `_bulk` 体中，每个 action 必须是 `index`、`create`、`update` 或 `delete`，`_index` 必须与路径中的索引一致，action 元数据里的 `index`、`indices` 和 `pipeline` 会返回 400。

请求体必须是 UTF-8 的 `application/json` 或 `application/x-ndjson`，其他 Content-Type 一律返回 400。

## 配置参考

| 配置项 | 界面标签 | 是否必需 | 填什么 |
|---|---|---|---|
| `vector_store_id` | Vector Store ID | 是 | 客户端用来搜索的 ID。未设置 `opensearch_index_name` 时，它同时也是 OpenSearch 索引名 |
| `api_base` | OpenSearch Endpoint | 是 | 集合或域端点，路径里不含索引。参见[端点表](#3-把索引注册到-litellm) |
| `litellm_embedding_model` | Embedding Model | 是 | 生成索引中向量的模型。换了模型会返回看似合理却错误的结果，换了维度则直接报错 |
| `opensearch_index_name` | Index Name | 否 | 要搜索的 OpenSearch 索引，与 `vector_store_id` 不同时使用 |
| `opensearch_embedding_field` | Vector Field Name | 否 | 默认 `embedding`。查询所针对的 `knn_vector` 字段 |
| `opensearch_text_field` | Text Field | 否 | 默认 `text`。作为每条结果内容返回的字段，也是混合搜索做关键词匹配的字段 |
| `opensearch_search_pipeline` | Search Pipeline | 否 | 每次搜索都要经过的搜索管道。混合搜索必需 |
| `opensearch_hybrid_search` | Hybrid Search | 否 | 设为 `true` 以合并关键词与向量排序。需要 `opensearch_search_pipeline` |
| `aws_region_name` | AWS Region | 否 | 仅用于端点里不含区域的情况，例如 VPC 端点或自定义域 |
| `aws_access_key_id`, `aws_secret_access_key`, `aws_session_token` | Existing Credentials | 否 | 静态 AWS 凭证 |
| `aws_role_name`, `aws_session_name`, `aws_external_id`, `aws_sts_endpoint` | Existing Credentials | 否 | LiteLLM 签名前代入的 IAM 角色 |
| `aws_web_identity_token` | Existing Credentials | 否 | 用于代入 `aws_role_name` 的 web identity token |
| `aws_profile_name` | Existing Credentials | 否 | AWS 配置文件中的命名 profile |

不设置任何 AWS 项时，LiteLLM 使用所在机器的默认 AWS 凭证链。任何其他 `opensearch_*` 配置项都会返回 400。

## 故障排查

**401 且提示需要设置 AWS 凭证**：LiteLLM 没找到可用的 AWS 身份。请在存储上设置访问密钥、`aws_role_name` 或 `aws_profile_name`，或让 LiteLLM 以某个 AWS 身份运行。

**来自 OpenSearch 的 403**：身份签名正确但无权进入。在 Serverless 上，检查集合的数据访问策略是否点名该身份并授予索引上的 `aoss:ReadDocument`；在域上，检查访问策略，若启用细粒度访问控制还要检查角色映射。

**只在过滤搜索时 403**：身份无法读取索引 mapping。在 Serverless 上授予 `aoss:DescribeIndex`，在域上授予 `es:ESHttpGet`，或开启 `drop_params` 以不带过滤搜索。

**400 且提示该存储不支持 `api_key`**：注册时设置了 `api_key`。OpenSearch 存储始终以 SigV4 签名，请去掉它。

**返回结果的文本为空**：命中是真实的，但 `opensearch_text_field` 指向的字段在你的文档里不存在。把它设为真正存放正文内容的那个字段。

**400 且提示过滤无法精确匹配某字段**：该字段被映射为 text 且没有 `keyword` 子字段，或它上面所有 keyword 映射都带 normalizer。添加 `keyword` 子字段并重建索引，或改用其他字段过滤。

## 不支持的功能

OpenSearch 向量存储只支持搜索。`/v1/vector_stores` 上的创建、列举、读取、更新和删除都会返回 400，不会向 OpenSearch 发送任何请求，因此删除存储永远不会动到索引，LiteLLM 也无法向 OpenSearch 上传文件或执行 `/rag/ingest`。请先在 OpenSearch 中创建并加载索引，或通过[透传](#按密钥授权索引的透传)加载。搜索还会对 `ranking_options` 和 `rewrite_query` 返回 400（在 `drop_params` 下会被丢弃），并且始终拒绝 `extra_body`，因为把调用方 JSON 合并进查询会让任何持密钥者执行任意查询。
