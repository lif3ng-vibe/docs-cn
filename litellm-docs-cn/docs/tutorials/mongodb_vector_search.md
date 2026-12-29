# 在 MongoDB 中与示例文档对话（BETA）

创建三份虚构的政策文档，把它们索引进 MongoDB Atlas，在 LiteLLM 管理界面（Admin UI）中测试语义搜索，并把检索结果用于一次对话补全。下文的示例文本是专门为本教程撰写的，并不描述任何真实公司的政策。

:::warning[BETA]
MongoDB 向量存储目前是 LiteLLM 的 **BETA** 功能。该集成只搜索已存在的 MongoDB 索引。本教程先用 MongoDB Python 驱动准备好文档，再把索引注册给 LiteLLM。一般的配置方法与限制请见[集成指南](../providers/mongodb_vector_stores.md)。
:::

## 开始之前

你需要：

- 一个支持 Vector Search 且有余量再建一个搜索索引的 Atlas 集群，一个允许创建并读取演示集合的数据库用户，以及创建索引的权限。
- 一条连接字符串，并且你的准备脚本和 MongoDB sidecar 都能访问该集群。
- 一个运行中的 LiteLLM 代理，已安装 `litellm[proxy]`，配置了用于保存注册信息的数据库，并且能访问管理界面。
- 一把 OpenAI API 密钥，用于本例中的嵌入与对话模型。只要文档嵌入与查询嵌入使用相同的模型和维度，也可以改用其他提供商。

## 把模型添加到 LiteLLM

在 LiteLLM 管理界面的 **Models** 下，用你的 OpenAI API 密钥添加下列部署，或复用代理上已有的等效部署：

| 用途 | 提供商 | 提供商模型 | 代理上的名称 |
|---|---|---|---|
| 嵌入文档与搜索查询 | OpenAI | `text-embedding-3-small` | `text-embedding-3-small` |
| 生成对话回答 | OpenAI | `{{openai_small}}` | `{{openai_small}}` |

如果使用配置文件，LiteLLM 模型标识是 `openai/text-embedding-3-small` 和 `openai/{{openai_small}}`。请在嵌入部署上设置 `model_info.mode: embedding`，这样管理界面才会把它识别为嵌入模型。本例使用嵌入模型的默认 **1536 维**。

## 准备示例文档

在一个独立的准备环境中安装依赖。PyMongo 用于准备示例数据，它并不是 LiteLLM 代理或 SDK 的依赖：

```bash
python -m venv .venv-mongodb-setup
source .venv-mongodb-setup/bin/activate
pip install openai pymongo
```

把 `MONGODB_CONNECTION_STRING` 设为集群的完整 URI，把 `LITELLM_API_KEY` 设为一把有权访问嵌入模型的 LiteLLM 密钥。如果你的代理使用其他地址，请设置 `LITELLM_BASE_URL`：

```bash
export MONGODB_CONNECTION_STRING='mongodb+srv://<database-user>:<password>@<cluster-hostname>/'
export LITELLM_API_KEY='<litellm-api-key>'
export LITELLM_BASE_URL='http://localhost:4000/v1'
```

请使用数据库用户的凭据，它与你的 Atlas 网站登录是分开的。用户名和密码中的特殊字符需要做百分号编码。

把下面的内容保存为 `prepare_documents.py`，并用 `python prepare_documents.py` 运行。它会通过代理的 embeddings API 嵌入原始示例文本，再用 PyMongo 插入文档。如果演示集合已存在，脚本会中止，因此不会覆盖现有数据。

```python title="prepare_documents.py"
import os

from openai import OpenAI
from pymongo import MongoClient

samples = [
    {
        "_id": "projector-booking",
        "text": "For this fictional demo, projectors may be reserved for 45 minutes. Include reservation code DEMO-7321 with every projector booking.",
    },
    {
        "_id": "desk-reservation",
        "text": "For this fictional demo, standing desks can be reserved for two hours. Cancel a desk reservation at least 15 minutes before it starts.",
    },
    {
        "_id": "visitor-badges",
        "text": "For this fictional demo, visitors collect badges at the welcome desk. Return each badge before leaving the building.",
    },
]

with MongoClient(os.environ["MONGODB_CONNECTION_STRING"]) as mongo:
    database = mongo["litellm_docs_demo"]
    if "policies" in database.list_collection_names():
        raise RuntimeError("Demo collection already exists. Use a fresh database for this tutorial.")

    with OpenAI(
        base_url=os.environ.get("LITELLM_BASE_URL", "http://localhost:4000/v1"),
        api_key=os.environ["LITELLM_API_KEY"],
    ) as client:
        embeddings = client.embeddings.create(
            model="text-embedding-3-small",
            input=[document["text"] for document in samples],
        )

    for item in embeddings.data:
        samples[item.index]["embedding"] = item.embedding

    collection = database.create_collection("policies")
    collection.insert_many(samples)
    print("Inserted three sample documents into litellm_docs_demo.policies.")
```

文档插入由准备脚本完成，不在 LiteLLM 的向量存储 API 之内。LiteLLM 的 MongoDB 集成不支持 `/rag/ingest` 或向量存储文件上传。

## 准备 Atlas 索引

在 Atlas 中，于 `litellm_docs_demo.policies` 上创建一个名为 `litellm_demo_policy_idx` 的 **Vector Search** 索引，使用以下定义：

```json title="Vector Search index definition"
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 1536,
      "similarity": "cosine"
    }
  ]
}
```

等到索引进入 **READY** 状态并且可以查询之后再继续。如果你改动了数据库名、集合名或索引名，请在后续步骤中统一使用改动后的值。

## 部署 MongoDB sidecar

Docker、Compose 或 Kubernetes 的部署方法请遵循 [sidecar 部署指南](../providers/mongodb_vector_stores.md#部署-sidecar)。把 sidecar 的 `MONGODB_CONNECTION_STRING` 设为准备脚本所用的 URI，并把 `MONGODB_SIDECAR_API_KEY` 设为与 LiteLLM 共享的强密钥。URI 与所有 MongoDB TLS 文件都只留在 sidecar 里。

对于运行在 Docker 宿主机上的代理，Sidecar URL 使用 `http://127.0.0.1:8080`。Compose 示例与 LiteLLM 共享网络命名空间，因此同样使用这个回环地址。远程 sidecar 必须使用 HTTPS。注册索引之前，请确认 sidecar 的 `/health/readiness` 端点返回 HTTP 200。

## 在管理界面中注册索引

打开 **Tools > Vector Stores > Manage Vector Stores > + Add Vector Store**，然后填写：

| 界面字段 | 值 |
|---|---|
| Provider | MongoDB (BETA) |
| Vector Store Name | `MongoDB Demo Policies` |
| Vector Store ID | `litellm_demo_policy_idx` |
| Sidecar URL | 你的 LiteLLM 代理可达的 sidecar 地址。 |
| Sidecar API Key | sidecar 的 `MONGODB_SIDECAR_API_KEY` 值。 |
| Database | `litellm_docs_demo` |
| Collection | `policies` |
| Embedding Model | `text-embedding-3-small` |
| Vector Field Name | `embedding` |
| Text Field | `text` |
| Candidates Considered | 留空。 |

点击 **Create**。如果这个索引已经在你的代理上注册过，请选中已有的注册项再进行下一步。保持查询嵌入模型与准备脚本所用模型一致；对话模型可以单独更换。

## 测试搜索 {#test-search}

在 **Test Vector Store** 中选择 **MongoDB Demo Policies**，然后运行：

```text
How long can I book a projector, and which reservation code should I use?
```

找到 ID 为 `projector-booking` 的文档。它的文本应当包含 **45 minutes** 和 **DEMO-7321**。展开该结果可以查看检索到的原文。相似度分数可能会有波动。

你也可以通过 API 执行同样的搜索。使用一把有权访问该向量存储的 LiteLLM 密钥；如果你的代理使用其他地址，请替换 `http://localhost:4000`：

```bash
curl -X POST 'http://localhost:4000/v1/vector_stores/litellm_demo_policy_idx/search' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "query": "How long can I book a projector, and which reservation code should I use?",
    "max_num_results": 3
  }'
```

这一步会把连接、查询嵌入、索引和返回文本一起验证。想评估相关性，就用一个与示例文档相关的问题。

## 在对话补全中使用这些文档

如果这是运行中的代理上注册的第一个向量存储，请先等代理完成数据库同步，或重启代理，再测试对话。参见[首次注册说明](../providers/mongodb_vector_stores.md#连接你的索引)。

使用一把同时有权访问该向量存储与对话模型的 LiteLLM 密钥：

```bash
curl -X POST 'http://localhost:4000/v1/chat/completions' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "{{openai_small}}",
    "messages": [
      {
        "role": "system",
        "content": "Use the provided demo policies to answer the question. If there is no relevant context, say you do not know."
      },
      {
        "role": "user",
        "content": "How long can I book a projector, and which reservation code should I use?"
      }
    ],
    "tools": [
      {
        "type": "file_search",
        "vector_store_ids": ["litellm_demo_policy_idx"]
      }
    ]
  }'
```

验证响应的两个部分：

- `choices[0].message.content` 回答了 **45 minutes** 和 **DEMO-7321**。
- `choices[0].message.provider_specific_fields.search_results` 包含 `projector-booking` 文档及其文本。

只有一次成功的对话响应并不能证明检索生效了。请查看源结果，确认上下文确实来自 MongoDB。[通用对话指南](../providers/mongodb_vector_stores.md#在对话补全中使用-mongodb)里有一个会打印这些结果的 Python 示例。

换成你自己的集合时，请按照 [MongoDB 集成指南](../providers/mongodb_vector_stores.md#连接你的索引)替换数据库名、集合名、索引名、字段名和嵌入模型。
