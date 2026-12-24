---
title: "Qdrant Vector Store"
---


了解如何在 n8n 中使用 Qdrant Vector Store 节点。参考技术文档，把 Qdrant Vector Store 节点集成到你的工作流中。

用 Qdrant 节点把你的 Qdrant 集合（collection）当作[向量存储](#user-content-fn-1)[^1]来交互。你可以把文档插入向量数据库、从向量数据库获取文档、检索文档并提供给连接到链[^2]的检索器，或者把它直接连接到智能体[^3]用作工具[^4]。

本页列出 Qdrant 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Qdrant 凭据](/integrations/builtin/credentials/qdrant/)文档。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点使用模式 <a id="node-usage-patterns"></a>

你可以按以下模式使用 Qdrant Vector Store 节点。

### 作为常规节点插入和检索文档 <a id="use-as-a-regular-node-to-insert-and-retrieve-documents"></a>

你可以把 Qdrant Vector Store 当作常规节点来插入或获取文档。这种模式把 Qdrant Vector Store 放在常规连线流程中，不使用智能体。

你可以在[这个模板](https://n8n.io/workflows/2440-building-rag-chatbot-for-movie-recommendations-with-qdrant-and-open-ai/)的第一部分看到示例。

### 作为工具直接连接到 AI 智能体 <a id="connect-directly-to-an-ai-agent-as-a-tool"></a>

你可以把 Qdrant Vector Store 节点直接连接到 [AI 智能体](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的工具连接口，让向量存储在回答查询时充当资源。

此时连线方式为：AI 智能体（工具连接口）-> Qdrant Vector Store 节点。

### 使用检索器获取文档 <a id="use-a-retriever-to-fetch-documents"></a>

你可以把 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 节点与 Qdrant Vector Store 节点搭配使用，从 Qdrant Vector Store 节点获取文档。这通常与 [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/) 节点一起使用，从向量存储中获取与给定聊天输入匹配的文档。

一个[连线流程示例](https://n8n.io/workflows/2183-ai-crew-to-automate-fundamental-stock-analysis-qanda-workflow/)是：Question and Answer Chain（检索器连接口）-> Vector Store Retriever（向量存储连接口）-> Qdrant Vector Store。

### 使用 Vector Store Question Answer Tool 回答问题 <a id="use-the-vector-store-question-answer-tool-to-answer-questions"></a>

另一种模式使用 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 来汇总结果并回答来自 Qdrant Vector Store 节点的问题。这种模式不是把 Qdrant Vector Store 直接作为工具连接，而是使用一个专门为汇总向量存储数据而设计的工具。

此时[连线流程](https://n8n.io/workflows/2464-scale-deal-flow-with-a-pitch-deck-ai-vision-chatbot-and-qdrant-vector-store/)如下：AI 智能体（工具连接口）-> Vector Store Question Answer Tool（向量存储连接口）-> Qdrant Vector Store。

## 节点参数 <a id="node-parameters"></a>

这个向量存储节点有四种模式：**Get Many**、**Insert Documents**、**Retrieve Documents (As Vector Store for Chain/Tool)** 和 **Retrieve Documents (As Tool for AI Agent)**。你选择的模式决定了可以用节点执行的操作，以及可用的输入和输出。

### 重排结果 <a id="rerank-results"></a>

启用重排。如果启用此选项，你必须把一个重排节点（例如 [Reranker Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-rerankercohere/)）连接到向量存储。该节点随后会为查询重排结果。你可以在 `Get Many`、`Retrieve Documents (As Vector Store for Chain/Tool)` 和 `Retrieve Documents (As Tool for AI Agent)` 模式下使用此选项。

### Get Many 参数 <a id="get-many-parameters"></a>

* **Qdrant collection name**：输入要使用的 Qdrant 集合名称。
* **Prompt**：输入搜索查询。
* **Limit**：输入要从向量存储检索多少条结果。例如，设为 `10` 可获得最好的十条结果。

此操作模式包含一个**节点选项**，即 [Metadata Filter](#metadata-filter)。

### Insert Documents 参数 <a id="insert-documents-parameters"></a>

* **Qdrant collection name**：输入要使用的 Qdrant 集合名称。

此操作模式包含一个**节点选项**：

* **Collection Config**：输入创建 Qdrant 集合配置的 JSON 选项。更多信息参见 Qdrant 的 [Collections](https://qdrant.tech/documentation/concepts/collections/) 文档。

### Retrieve Documents (As Vector Store for Chain/Tool) 参数 <a id="retrieve-documents-as-vector-store-for-chaintool-parameters"></a>

* **Qdrant Collection**：输入要使用的 Qdrant 集合名称。

此操作模式包含一个**节点选项**，即 [Metadata Filter](#metadata-filter)。

### Retrieve Documents (As Tool for AI Agent) 参数 <a id="retrieve-documents-as-tool-for-ai-agent-parameters"></a>

* **Name**：向量存储的名称。
* **Description**：向 LLM 解释这个工具做什么。一条好的、具体的描述能让 LLM 更稳定地产出预期结果。
* **Qdrant Collection**：输入要使用的 Qdrant 集合名称。
* **Limit**：输入要从向量存储检索多少条结果。例如，设为 `10` 可获得最好的十条结果。

## 节点选项 <a id="node-options"></a>

### Metadata Filter <a id="metadata-filter"></a>

在 **Get Many** 模式下可用。搜索数据时，用它按与文档关联的元数据进行匹配。

这是一个 `AND` 查询。如果你指定了多个元数据过滤字段，则所有字段都必须匹配。

插入数据时，元数据通过文档加载器设置。加载文档的更多信息参见 [Default Data Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentdefaultdataloader/)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Qdrant Vector Store 节点文档集成模板](https://n8n.io/integrations/qdrant-vector-store)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Qdrant 文档](https://docs.langchain.com/oss/javascript/integrations/vectorstores/qdrant)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

### Self-hosted AI Starter Kit <a id="self-hosted-ai-starter-kit"></a>

刚接触 AI，又想用自托管的 n8n？试试 n8n 的 [self-hosted AI Starter Kit](/deploy/host-n8n/deploy-with-the-ai-starter-kit/)，借助 Ollama、Qdrant 和 PostgreSQL 搭建一个概念验证或演示用的试验场。

[^1]: 向量存储（vector store），即向量数据库，存储信息的数学表示。配合嵌入（embedding）和检索器使用，可创建一个 AI 在回答问题时能访问的数据库。

[^2]: AI 链让你可以按一系列对组件的调用来与大语言模型（LLM）及其他资源交互。n8n 中的 AI 链不使用持久化记忆，因此无法用它们引用之前的上下文（请改用 AI 智能体）。

[^3]: AI 智能体是能够响应请求、做出决策并为用户执行实际任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并根据自己掌握的信息和资源，决定如何最佳地处理请求。

[^4]: 在 AI 语境中，工具是 AI 在响应请求时可以查用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定的、聚焦的任务。
