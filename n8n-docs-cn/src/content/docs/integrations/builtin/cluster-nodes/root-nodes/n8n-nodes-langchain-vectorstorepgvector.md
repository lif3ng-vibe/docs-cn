---
title: "PGVector Vector Store"
---

了解如何在 n8n 中使用 PGVector Vector Store 节点。参考技术文档，把 PGVector Vector Store 节点集成到你的工作流中。

PGVector 是 PostgreSQL 的一个扩展。用此节点与 PostgreSQL 数据库中的 PGVector 表交互。你可以向向量表插入文档、从向量表获取文档、检索文档并提供给连接到链[^1]的检索器，或者作为工具[^3]直接连接到智能体[^2]。

本页列出 PGVector 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Postgres 凭据文档](/integrations/builtin/credentials/postgres/)。
:::

:::note
**子节点中的参数解析**

用表达式处理多个条目时，子节点的行为与其他节点不同。

大多数节点（包括根节点）可以接收任意数量的条目作为输入，处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次对每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个 name。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 总是解析为第一个 name。
:::

## 节点使用模式 <a id="node-usage-patterns"></a>

你可以按以下模式使用 PGVector Vector Store 节点。

### 作为普通节点插入和检索文档 <a id="use-as-a-regular-node-to-insert-and-retrieve-documents"></a>

你可以把 PGVector Vector Store 当作普通节点来插入或获取文档。这种模式把 PGVector Vector Store 放在常规连线流程中，不使用智能体。

[这个模板](https://n8n.io/workflows/2621-ai-agent-to-chat-with-files-in-supabase-storage/)的场景 1 展示了这种用法（该模板用的是 Supabase Vector Store，但模式相同）。

### 作为工具直接连接到 AI 智能体 <a id="connect-directly-to-an-ai-agent-as-a-tool"></a>

你可以把 PGVector Vector Store 节点直接连到[智能体（AI agent）](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的工具连接点上，在回答查询时把向量存储当作资源使用。

此时连线方式为：AI agent（工具连接点）-> PGVector Vector Store 节点。

### 用检索器获取文档 <a id="use-a-retriever-to-fetch-documents"></a>

你可以把 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 节点与 PGVector Vector Store 节点搭配，从 PGVector Vector Store 节点获取文档。这种用法常与 [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/) 节点一起，从向量存储中获取与聊天输入匹配的文档。

[连线流程示例](https://n8n.io/workflows/1960-ask-questions-about-a-pdf-using-ai/)（链接示例用的是 Pinecone，但模式相同）如下：Question and Answer Chain（Retriever 连接点）-> Vector Store Retriever（Vector Store 连接点）-> PGVector Vector Store。

### 用 Vector Store Question Answer Tool 回答问题 <a id="use-the-vector-store-question-answer-tool-to-answer-questions"></a>

另一种模式是用 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 来汇总 PGVector Vector Store 节点的结果并回答问题。这种模式不是把 PGVector Vector Store 直接当作工具连接，而是使用一个专门为汇总向量存储数据而设计的工具。

此时的[连线流程](https://n8n.io/workflows/2465-building-your-first-whatsapp-chatbot/)（链接示例用的是 Simple Vector Store，但模式相同）如下：AI agent（工具连接点）-> Vector Store Question Answer Tool（Vector Store 连接点）-> Simple Vector Store。

## 节点参数 <a id="node-parameters"></a>

此向量存储节点有四种模式：**Get Many**、**Insert Documents**、**Retrieve Documents (As Vector Store for Chain/Tool)** 和 **Retrieve Documents (As Tool for AI Agent)**。所选模式决定了你能用节点执行哪些操作，以及有哪些输入和输出可用。

### Rerank Results <a id="rerank-results"></a>

启用重排序。如果启用此选项，必须给向量存储连接一个重排序节点，例如 [Reranker Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-rerankercohere/)。该节点会随后对查询结果重新排序。此选项可用于 `Get Many`、`Retrieve Documents (As Vector Store for Chain/Tool)` 和 `Retrieve Documents (As Tool for AI Agent)` 模式。

### Get Many 参数 <a id="get-many-parameters"></a>

* **Table name**：输入要查询的表名。
* **Prompt**：输入你的搜索查询。
* **Limit**：输入一个数字，设定要从向量存储检索的结果数量。例如设为 `10` 即取最好的十条结果。

### Insert Documents 参数 <a id="insert-documents-parameters"></a>

* **Table name**：输入要查询的表名。

### Retrieve Documents 参数（As Vector Store for Chain/Tool） <a id="retrieve-documents-parameters-as-vector-store-for-chaintool"></a>

* **Table name**：输入要查询的表名。

### Retrieve Documents (As Tool for AI Agent) 参数 <a id="retrieve-documents-as-tool-for-ai-agent-parameters"></a>

* **Name**：向量存储的名称。
* **Description**：向 LLM 解释这个工具做什么。一段具体、贴切的描述能让 LLM 更稳定地产生预期结果。
* **Table Name**：输入要使用的 PGVector 表。
* **Limit**：输入要从向量存储检索的结果数量。例如设为 `10` 即取最好的十条结果。

## 节点选项 <a id="node-options"></a>

### Collection <a id="collection"></a>

一种在 PGVector 中分隔数据集的方式。它会创建一个独立的表和列，用于记录每个向量属于哪个 collection。

* **Use Collection**：选择是否使用 collection：使用（打开）或不使用（关闭）。
* **Collection Name**：输入你想使用的 collection 名称。
* **Collection Table Name**：输入用于存放 collection 信息的表名。

### Column Names <a id="column-names"></a>

以下选项用于指定存放向量及其对应信息的列名：

* **ID Column Name**
* **Vector Column Name**
* **Content Column Name**
* **Metadata Column Name**

### Metadata Filter <a id="metadata-filter"></a>

在 **Get Many** 模式下可用。搜索数据时，用它来匹配与文档关联的元数据。

这是一个 `AND` 查询。如果指定了多个元数据过滤字段，则所有字段都必须匹配。

插入数据时，元数据由文档加载器设置。加载文档的更多信息参见 [Default Data Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentdefaultdataloader/)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 PGVector Vector Store 节点文档的集成模板](https://n8n.io/integrations/postgres-pgvector-store)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 PGVector 文档](https://docs.langchain.com/oss/javascript/integrations/vectorstores/pgvector)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

### Self-hosted AI Starter Kit <a id="self-hosted-ai-starter-kit"></a>

刚接触 AI 并且在用自托管 n8n？试试 n8n 的 [self-hosted AI Starter Kit](/deploy/host-n8n/deploy-with-the-ai-starter-kit/)，用 Ollama、Qdrant 和 PostgreSQL 搭建一个概念验证或演示环境。

[^1]: AI 链让你通过一串组件调用与大语言模型（LLM）及其他资源交互。n8n 中的 AI 链不使用持久记忆，因此不能引用先前的上下文（这类需求请用 AI 智能体）。

[^2]: AI 智能体是能够响应用户请求、做出决策并执行现实任务的人工智能系统。它们使用大语言模型（LLM）解读用户输入，并根据手头的信息和资源决定如何最好地处理请求。

[^3]: 在 AI 语境中，工具是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定、聚焦的任务。
