---
title: "Azure AI Search Vector Store"
---

了解如何在 n8n 中使用 Azure AI Search Vector Store 节点。参考技术文档，把 Azure AI Search Vector Store 节点集成到你的工作流中。

Azure AI Search（前身为 Azure Cognitive Search）是一项带向量搜索能力的云搜索服务，适用于 RAG 和语义搜索应用。用此节点把向量嵌入连同内容和元数据一起存储、检索和查询。

本页列出 Azure AI Search Vector Store 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Azure AI Search 凭据文档](/integrations/builtin/credentials/azureaisearch/)。
:::

:::note
**子节点中的参数解析**

用表达式处理多个条目时，子节点的行为与其他节点不同。

大多数节点（包括根节点）可以接收任意数量的条目作为输入，处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次对每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个 name。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 总是解析为第一个 name。
:::

## 前置条件 <a id="prerequisites"></a>

使用此节点之前，你需要：

1. 一个 [Azure 订阅](https://azure.microsoft.com)
2. 一个 [Azure AI Search 服务](https://learn.microsoft.com/azure/search/search-create-service-portal)
3. 已配置的 API key 身份验证（写操作用 admin key，只读用 query key）

   设置说明参见[凭据文档](/integrations/builtin/credentials/azureaisearch/)。

### 索引配置 <a id="index-configuration"></a>

索引不存在时节点会自动创建。自动创建时，节点会配置：

* 根据你的嵌入模型维度设置合适的向量字段
* 采用 HNSW 算法、cosine 度量的高效相似度搜索
* 用于过滤和检索的内容与元数据字段

你也可以在 Azure Portal 中预先创建索引以获得自定义配置。schema 示例：

```json
{
  "name": "n8n-vectorstore",
  "fields": [
    {
      "name": "id",
      "type": "Edm.String",
      "key": true,
      "filterable": true
    },
    {
      "name": "content",
      "type": "Edm.String",
      "searchable": true
    },
    {
      "name": "content_vector",
      "type": "Collection(Edm.Single)",
      "searchable": true,
      "vectorSearchDimensions": 1536,
      "vectorSearchProfileName": "n8n-vector-profile"
    },
    {
      "name": "metadata",
      "type": "Edm.String",
      "filterable": true
    }
  ],
  "vectorSearch": {
    "profiles": [
      {
        "name": "n8n-vector-profile",
        "algorithm": "n8n-vector-algorithm"
      }
    ],
    "algorithms": [
      {
        "name": "n8n-vector-algorithm",
        "kind": "hnsw",
        "hnswParameters": {
          "metric": "cosine",
          "m": 4,
          "efConstruction": 400,
          "efSearch": 500
        }
      }
    ]
  }
}
```

:::note
**向量维度**

`vectorSearchDimensions` 的值必须与你的嵌入模型输出一致。
:::

## 节点使用模式 <a id="node-usage-patterns"></a>

### 作为普通节点插入和检索文档 <a id="use-as-a-regular-node-to-insert-and-retrieve-documents"></a>

在工作流中直接使用节点即可插入或检索文档，无需智能体。示例模式参见[这个模板](https://n8n.io/workflows/2621-ai-agent-to-chat-with-files-in-supabase-storage/)（用的是 Supabase，但模式完全相同）。

### 作为工具直接连接到 AI 智能体 <a id="connect-directly-to-an-ai-agent-as-a-tool"></a>

连到[智能体（AI agent）](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的工具连接点，把向量存储当作可搜索的知识库使用：

AI agent（工具连接点）→ Azure AI Search Vector Store 节点

### 用检索器获取文档 <a id="use-a-retriever-to-fetch-documents"></a>

与 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 和 [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/) 搭配，用于检索增强生成：

Question and Answer Chain（Retriever）→ Vector Store Retriever（Vector Store）→ Azure AI Search Vector Store

参见[这个示例工作流](https://n8n.io/workflows/1960-ask-questions-about-a-pdf-using-ai/)。

### 使用 Vector Store Question Answer Tool <a id="use-the-vector-store-question-answer-tool"></a>

用 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 来汇总结果并回答问题：

AI agent（工具）→ Vector Store Question Answer Tool（Vector Store）→ Azure AI Search Vector Store

参见[这个示例](https://n8n.io/workflows/2465-building-your-first-whatsapp-chatbot/)。

## 节点参数 <a id="node-parameters"></a>

此向量存储节点有五种模式：**Get Many**、**Insert Documents**、**Retrieve Documents (As Vector Store for Chain/Tool)**、**Retrieve Documents (As Tool for AI Agent)** 和 **Update Documents**。所选模式决定了你能用节点执行哪些操作，以及有哪些输入和输出可用。

**Get Many**

在此模式下，你可以提供一段提示词来从向量数据库检索多个文档。提示词会被嵌入并用于相似度搜索。节点返回与提示词最相似的文档及其相似度得分。如果你想要检索一组相似文档并把它们作为补充上下文传给智能体，这个模式很有用。

**Insert Documents**

使用 Insert Documents 模式把新文档写入你的向量数据库。

**Retrieve Documents (As Vector Store for Chain/Tool)**

将 Retrieve Documents (As Vector Store for Chain/Tool) 模式与向量存储检索器搭配，从向量数据库检索文档并提供给连接到链的检索器。在此模式下，必须把节点连接到一个检索器节点或根节点。

**Retrieve Documents (As Tool for AI Agent)**

使用 Retrieve Documents (As Tool for AI Agent) 模式，在回答查询时把向量存储当作工具资源。构建响应时，当向量存储的名称和描述与问题细节匹配，智能体就会使用该向量存储。

**Update Documents**

使用 Update Documents 模式按 ID 更新向量数据库中的文档。在 **ID** 中填写要更新的嵌入条目 ID。

### Rerank Results <a id="rerank-results"></a>

启用重排序。如果启用此选项，必须给向量存储连接一个重排序节点，例如 [Reranker Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-rerankercohere/)。该节点会随后对查询结果重新排序。此选项可用于 `Get Many`、`Retrieve Documents (As Vector Store for Chain/Tool)` 和 `Retrieve Documents (As Tool for AI Agent)` 模式。

:::note
**Azure AI Search 的语义重排序**

当你在 **Semantic Hybrid** 查询模式下使用语义配置时，Azure AI Search 提供内置的[语义重排序](https://learn.microsoft.com/azure/search/semantic-search-overview)。使用方法：

1. 在 Options 中把 **Query Mode** 设为 **Semantic Hybrid**
2. 把 **Semantic Configuration** 设为你的配置名（未指定时默认为 `semantic-search-config`）

内置语义重排序器用机器学习模型来提升相关性。你可以在语义重排序之后再串联一个重排序节点做进一步精排。

[语义重排序](https://learn.microsoft.com/azure/search/semantic-search-overview)只在你的索引定义了语义配置时可用。
:::

### Get Many 参数 <a id="get-many-parameters"></a>

* **Endpoint**：你的 Azure AI Search 端点（格式：`https://your-service.search.windows.net`）
* **Index Name**：要查询的索引
* **Limit**：返回文档的最大数量（默认：4）

### Insert Documents 参数 <a id="insert-documents-parameters"></a>

* **Endpoint**：你的 Azure AI Search 端点
* **Index Name**：要使用的索引（不存在时自动创建）
* **Batch Size**：每批上传到 Azure AI Search 的文档数。请根据文档大小和你的服务层级限制调整。它只控制上传的分批——嵌入生成的分批在嵌入节点中配置。

### Update Documents 参数 <a id="update-documents-parameters"></a>

* **Endpoint**：你的 Azure AI Search 端点
* **Index Name**：要更新的索引

### Retrieve Documents 参数（As Vector Store for Chain/Tool） <a id="retrieve-documents-parameters-as-vector-store-for-chaintool"></a>

* **Endpoint**：你的 Azure AI Search 端点
* **Index Name**：要查询的索引

### Retrieve Documents (As Tool for AI Agent) 参数 <a id="retrieve-documents-as-tool-for-ai-agent-parameters"></a>

* **Name**：展示给 LLM 的工具名称
* **Description**：向 LLM 解释这个工具做什么。描述要具体，帮助 LLM 判断何时使用这个工具。
* **Endpoint**：你的 Azure AI Search 端点
* **Index Name**：要查询的索引
* **Limit**：检索结果的最大数量（例如设为 `10` 即取最匹配的十条）

## 节点选项 <a id="node-options"></a>

### Options <a id="options"></a>

* **Filter**：[OData 过滤表达式](https://learn.microsoft.com/azure/search/search-query-odata-filter)，按文档字段或元数据过滤结果。过滤示例见下文。
* **Query Mode**：要使用的搜索策略：
  * **Vector**：仅使用嵌入的相似度搜索
  * **Keyword**：使用 BM25 排序的全文搜索
  * **Hybrid**（默认）：结合向量搜索和关键词搜索，用倒数排序融合（RRF）合并结果
  * **Semantic Hybrid**：混合搜索加[语义重排序](https://learn.microsoft.com/azure/search/semantic-search-overview)，提升相关性
* **Semantic Configuration**：用于[语义排序](https://learn.microsoft.com/azure/search/semantic-search-overview)的语义配置名称。未指定时默认为 `semantic-search-config`。只有当你预先创建了带自定义语义配置名的索引时才需要填写。

:::note
**查询模式选择**

语义相似度用 **Vector**，精确词匹配用 **Keyword**，均衡结果用 **Hybrid**，已在索引中配置了语义搜索并追求最高相关性时用 **Semantic Hybrid**。
:::

### OData 过滤示例 <a id="odata-filter-examples"></a>

Azure AI Search 使用 [OData 语法](https://learn.microsoft.com/azure/search/search-query-odata-filter)进行过滤。元数据字段用 `metadata/fieldName` 格式访问。

**按文档 ID 过滤**：

```
id eq '3da6491a-f930-4a4e-9471-c05dcd450ba0'
```

**按元数据字段过滤**：

```
metadata/source eq 'user-guide'
```

**复杂 AND 过滤**：

```
metadata/category eq 'technology' and metadata/author eq 'John'
```

**复杂 OR 过滤**：

```
metadata/source eq 'user-guide' or metadata/rating ge 4
```

**数值比较**：

```
metadata/rating ge 4 and metadata/rating lt 10
```

**带 NOT 的字符串匹配**：

```
metadata/category eq 'technology' and metadata/title ne 'Deprecated'
```

**支持的 OData 运算符**：

* 比较：`eq`、`ne`、`gt`、`ge`、`lt`、`le`
* 逻辑：`and`、`or`、`not`
* 字符串函数：`startswith()`、`endswith()`、`contains()`
* 集合函数：`any()`、`all()`

:::note
**过滤格式**

过滤器对所有查询模式（Vector、Keyword、Hybrid、Semantic Hybrid）和所有操作模式（retrieve、load、retrieve-as-tool）都有效。
:::

## Azure AI Search 的特有功能 <a id="azure-ai-search-specific-features"></a>

### 带 RRF 的混合搜索 <a id="hybrid-search-with-rrf"></a>

Azure AI Search 的混合搜索使用倒数排序融合来合并向量结果与关键词结果，准确性优于任何单一方法。

### [语义排序](https://learn.microsoft.com/azure/search/semantic-search-overview) <a id="semantic-rankinghttpslearnmicrosoftcomazuresearchsemantic-search-overview"></a>

Semantic Hybrid 模式用机器学习模型基于对查询的语义理解对结果重新排序。这要求你的索引中有语义配置。

### OData 过滤器 <a id="odata-filters"></a>

在向量搜索执行前，用 OData 语法按文档字段或元数据过滤。当你只需要来自特定来源或带特定属性的结果时，这能提升性能和精度。

### HNSW 算法 <a id="hnsw-algorithm"></a>

Azure AI Search 使用分层可导航小世界（HNSW）图做近似最近邻搜索，在大规模场景下检索速度快，并可在精度与速度之间权衡配置。

## 故障排查 <a id="troubleshooting"></a>

### 索引问题 <a id="index-issues"></a>

**找不到索引**：核对索引名是否正确（区分大小写）并确认它存在于你的 Azure AI Search 服务中。如果用的是自动创建，检查索引是否创建成功。

**向量维度不匹配**：确保你的嵌入模型维度与索引向量字段的维度一致。检查索引 schema，确认 `vectorSearchDimensions` 的设置。

**文档插入失败**：

* 确认写权限（需要 admin API key）
* 检查文档字段是否与索引 schema 匹配
* 确保文档提供了必填字段
* 大文档集出现超时时，检查批量大小设置

### 过滤问题 <a id="filter-issues"></a>

**过滤器不生效**：

* 确认 OData 语法正确
* 确保元数据字段使用 `metadata/` 前缀：`metadata/source eq 'value'`
* 检查被过滤的字段是否在索引 schema 中标记为 `filterable`
* 先用简单过滤器测试（`id eq 'value'`），再试复杂表达式

**无效的 OData 语法**：

* 字符串值用单引号：`metadata/source eq 'value'`
* 使用正确的运算符：`eq`、`ne`、`gt`、`ge`、`lt`、`le`、`and`、`or`、`not`
* 语法细节参见 [OData 过滤文档](https://learn.microsoft.com/azure/search/search-query-odata-filter)

### 连接问题 <a id="connection-issues"></a>

**无法连接**：

* 核对端点 URL 格式：`https://your-service.search.windows.net`
* 确认你的 Azure AI Search 服务正在运行且可访问
* 检查网络安全组、防火墙规则和私有端点配置
* 如果使用私有端点，Azure 托管的 n8n 需要确认虚拟网络对等连接或服务端点配置

### 身份验证问题 <a id="authentication-issues"></a>

包括 API key 错误在内的身份验证故障排查，参见[凭据文档的故障排查部分](/integrations/builtin/credentials/azureaisearch/#troubleshooting)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Azure AI Search Vector Store 节点文档的集成模板](https://n8n.io/integrations/azure-ai-search-vector-store)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

* [Azure AI Search Vector Search 文档](https://learn.microsoft.com/azure/search/vector-search-overview)
* [Azure AI Search REST API 参考](https://learn.microsoft.com/rest/api/searchservice/)
* [Azure AI Search 的 OData 过滤语法](https://learn.microsoft.com/azure/search/search-query-odata-filter)

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

### Self-hosted AI Starter Kit <a id="self-hosted-ai-starter-kit"></a>

刚接触 AI 并且在用自托管 n8n？试试 n8n 的 [self-hosted AI Starter Kit](/deploy/host-n8n/deploy-with-the-ai-starter-kit/)，用 Ollama、Qdrant 和 PostgreSQL 搭建一个概念验证或演示环境。
