---
title: "MongoDB Atlas Vector Store"
---

了解如何在 n8n 中使用 MongoDB Atlas Vector Store 节点。参考技术文档，把 MongoDB Atlas Vector Store 节点集成到你的工作流中。

MongoDB Atlas Vector Search 是 MongoDB Atlas 的一项功能，让用户可以存储和查询向量嵌入。用此节点与 MongoDB Atlas collection 中的 Vector Search 索引交互。你可以插入文档、检索文档，并在链中使用向量存储，或把它作为智能体的工具。

本页列出 MongoDB Atlas Vector Store 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [MongoDB 凭据文档](/integrations/builtin/credentials/mongodb/)。
:::

:::note
**子节点中的参数解析**

用表达式处理多个条目时，子节点的行为与其他节点不同。

大多数节点（包括根节点）可以接收任意数量的条目作为输入，处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次对每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个 name。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 总是解析为第一个 name。
:::

## 前置条件 <a id="prerequisites"></a>

使用此节点前，先在你的 MongoDB Atlas collection 中创建一个 [Vector Search 索引](https://www.mongodb.com/docs/atlas/atlas-vector-search/vector-search-type/)。创建步骤如下：

1. 登录 [MongoDB Atlas 控制台](https://cloud.mongodb.com/)。
2. 选择你的组织和项目。
3. 找到 "Search & Vector Search" 部分。
4. 选择你的集群并点击 "Go to search"。
5. 点击 "Create Search Index"。
6. 选择 "Vector Search" 模式，使用可视化或 JSON 编辑器。例如：

   ```json
   {
     "fields": [
       {
         "type": "vector",
         "path": "<field-name>",
         "numDimensions": 1536, // any other value
         "similarity": "<similarity-function>"
       }
     ]
   }
   ```
7. 根据你的嵌入模型调整 "dimensions" 值（例如 OpenAI 的 `text-embedding-small-3` 用 `1536`）。
8. 为索引命名并创建。

配置节点时需要用到以下值，请务必记下来：

* Collection 名称
* 向量索引名称
* 存放嵌入和元数据的字段名

## 节点使用模式 <a id="node-usage-patterns"></a>

你可以按以下模式使用 MongoDB Atlas Vector Store 节点：

### 作为普通节点插入和检索文档 <a id="use-as-a-regular-node-to-insert-and-retrieve-documents"></a>

你可以把 MongoDB Atlas Vector Store 当作普通节点来插入或获取文档。这种模式把 MongoDB Atlas Vector Store 放在常规连线流程中，不使用智能体。

[这个模板](https://n8n.io/workflows/2621-ai-agent-to-chat-with-files-in-supabase-storage/)的场景 1 展示了这种用法（该模板用的是 Supabase Vector Store，但模式相同）。

### 作为工具直接连接到 AI 智能体 <a id="connect-directly-to-an-ai-agent-as-a-tool"></a>

你可以把 MongoDB Atlas Vector Store 节点直接连到[智能体（AI agent）](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的工具连接点上，在回答查询时把向量存储当作资源使用。

此时连线方式为：AI agent（工具连接点）-> MongoDB Atlas Vector Store 节点。

### 用检索器获取文档 <a id="use-a-retriever-to-fetch-documents"></a>

你可以把 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 节点与 MongoDB Atlas Vector Store 节点搭配，从 MongoDB Atlas Vector Store 节点获取文档。这种用法常与 [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/) 节点一起，从向量存储中获取与聊天输入匹配的文档。

[连线流程示例](https://n8n.io/workflows/1960-ask-questions-about-a-pdf-using-ai/)（链接示例用的是 Pinecone，但模式相同）如下：Question and Answer Chain（Retriever 连接点）-> Vector Store Retriever（Vector Store 连接点）-> MongoDB Atlas Vector Store。

### 用 Vector Store Question Answer Tool 回答问题 <a id="use-the-vector-store-question-answer-tool-to-answer-questions"></a>

另一种模式是用 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 来汇总 MongoDB Atlas Vector Store 节点的结果并回答问题。这种模式不是把 MongoDB Atlas Vector Store 直接当作工具连接，而是使用一个专门为汇总向量存储数据而设计的工具。

此时的[连线流程](https://n8n.io/workflows/2465-building-your-first-whatsapp-chatbot/)（链接示例用的是 In-Memory Vector Store，但模式相同）如下：AI agent（工具连接点）-> Vector Store Question Answer Tool（Vector Store 连接点）-> In-Memory Vector Store。

## 节点参数 <a id="node-parameters"></a>

此向量存储节点有四种模式：**Get Many**、**Insert Documents**、**Retrieve Documents (As Vector Store for Chain/Tool)** 和 **Retrieve Documents (As Tool for AI Agent)**。所选模式决定了你能用节点执行哪些操作，以及有哪些输入和输出可用。

### Rerank Results <a id="rerank-results"></a>

启用重排序。如果启用此选项，必须给向量存储连接一个重排序节点，例如 [Reranker Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-rerankercohere/)。该节点会随后对查询结果重新排序。此选项可用于 `Get Many`、`Retrieve Documents (As Vector Store for Chain/Tool)` 和 `Retrieve Documents (As Tool for AI Agent)` 模式。

### Get Many 参数 <a id="get-many-parameters"></a>

* **Mongo Collection**：输入要使用的 MongoDB collection 名称。
* **Vector Index Name**：输入 MongoDB Atlas collection 中 Vector Search 索引的名称。
* **Embedding Field**：输入文档中存放向量嵌入的字段名。
* **Metadata Field**：输入文档中存放文本元数据的字段名。

### Insert Documents 参数 <a id="insert-documents-parameters"></a>

* **Mongo Collection**：输入要使用的 MongoDB collection 名称。
* **Vector Index Name**：输入 MongoDB Atlas collection 中 Vector Search 索引的名称。
* **Embedding Field**：输入文档中存放向量嵌入的字段名。
* **Metadata Field**：输入文档中存放文本元数据的字段名。

### Retrieve Documents 参数（As Vector Store for Chain/Tool） <a id="retrieve-documents-parameters-as-vector-store-for-chaintool"></a>

* **Mongo Collection**：输入要使用的 MongoDB collection 名称。
* **Vector Index Name**：输入 MongoDB Atlas collection 中 Vector Search 索引的名称。
* **Embedding Field**：输入文档中存放向量嵌入的字段名。
* **Metadata Field**：输入文档中存放文本元数据的字段名。

### Retrieve Documents (As Tool for AI Agent) 参数 <a id="retrieve-documents-as-tool-for-ai-agent-parameters"></a>

* **Name**：向量存储的名称。
* **Description**：向 LLM 解释这个工具做什么。一段具体、贴切的描述能让 LLM 更稳定地产生预期结果。
* **Mongo Collection**：输入要使用的 MongoDB collection 名称。
* **Vector Index Name**：输入 MongoDB Atlas collection 中 Vector Search 索引的名称。
* **Limit**：输入要从向量存储检索的结果数量。例如设为 `10` 即取最好的十条结果。

## 节点选项 <a id="node-options"></a>

### Options <a id="options"></a>

* **Metadata Filter**：按元数据过滤结果。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 MongoDB Atlas Vector Store 节点文档的集成模板](https://n8n.io/integrations/mongodb-atlas-vector-store)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

参见：

* [LangChain 的 MongoDB Atlas Vector Search 文档](https://docs.langchain.com/oss/javascript/integrations/vectorstores/mongodb_atlas)，更多关于该服务的信息。
* [MongoDB Atlas Vector Search 文档](https://www.mongodb.com/docs/atlas/atlas-vector-search/)，更多关于 MongoDB Atlas Vector Search 的信息。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

### Self-hosted AI Starter Kit <a id="self-hosted-ai-starter-kit"></a>

刚接触 AI 并且在用自托管 n8n？试试 n8n 的 [self-hosted AI Starter Kit](/deploy/host-n8n/deploy-with-the-ai-starter-kit/)，用 Ollama、Qdrant 和 PostgreSQL 搭建一个概念验证或演示环境。
