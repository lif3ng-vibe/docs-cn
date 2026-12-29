---
title: "Pinecone Vector Store"
---


了解如何在 n8n 中使用 Pinecone Vector Store 节点。参考技术文档，把 Pinecone Vector Store 节点集成到你的工作流中。

用 Pinecone 节点把你的 Pinecone 数据库当作[向量存储](#user-content-fn-1)[^1]来交互。你可以把文档插入向量数据库、从向量数据库获取文档、检索文档并提供给连接到链[^2]的检索器，或者作为工具[^4]直接连接到智能体[^3]。你还可以按 ID 更新向量数据库中的条目。

本页列出 Pinecone 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Pinecone 凭据](/integrations/builtin/credentials/pinecone/)文档。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点使用模式 <a id="node-usage-patterns"></a>

你可以按以下模式使用 Pinecone Vector Store 节点。

### 作为常规节点插入、更新和检索文档 <a id="use-as-a-regular-node-to-insert-update-and-retrieve-documents"></a>

你可以把 Pinecone Vector Store 当作常规节点来插入、更新或获取文档。这种模式把 Pinecone Vector Store 放在常规连线流程中，不使用智能体。

你可以在[这个模板](https://n8n.io/workflows/2165-chat-with-pdf-docs-using-ai-quoting-sources/)的场景 1 中看到示例。

### 作为工具直接连接到 AI 智能体 <a id="connect-directly-to-an-ai-agent-as-a-tool"></a>

你可以把 Pinecone Vector Store 节点直接连接到 [AI 智能体](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的工具连接口，让向量存储在回答查询时充当资源。

此时连线方式为：AI 智能体（工具连接口）-> Pinecone Vector Store 节点。

### 使用检索器获取文档 <a id="use-a-retriever-to-fetch-documents"></a>

你可以把 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 节点与 Pinecone Vector Store 节点搭配使用，从 Pinecone Vector Store 节点获取文档。这通常与 [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/) 节点一起使用，从向量存储中获取与给定聊天输入匹配的文档。

一个[连线流程示例](https://n8n.io/workflows/1960-ask-questions-about-a-pdf-using-ai/)是：Question and Answer Chain（检索器连接口）-> Vector Store Retriever（向量存储连接口）-> Pinecone Vector Store。

### 使用 Vector Store Question Answer Tool 回答问题 <a id="use-the-vector-store-question-answer-tool-to-answer-questions"></a>

另一种模式使用 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 来汇总结果并回答来自 Pinecone Vector Store 节点的问题。这种模式不是把 Pinecone Vector Store 直接作为工具连接，而是使用一个专门为汇总向量存储数据而设计的工具。

此时[连线流程](https://n8n.io/workflows/2705-chat-with-github-api-documentation-rag-powered-chatbot-with-pinecone-and-openai/)如下：AI 智能体（工具连接口）-> Vector Store Question Answer Tool（向量存储连接口）-> Pinecone Vector Store。

## 节点参数 <a id="node-parameters"></a>

### 操作模式 <a id="operation-mode"></a>

这个向量存储节点有五种模式：**Get Many**、**Insert Documents**、**Retrieve Documents (As Vector Store for Chain/Tool)**、**Retrieve Documents (As Tool for AI Agent)** 和 **Update Documents**。你选择的模式决定了可以用节点执行的操作，以及可用的输入和输出。

**Get Many**

在此模式下，你可以提供一段提示词，从向量数据库检索多个文档。提示词会被嵌入并用于相似度搜索。节点会返回与提示词最相似的文档及其相似度得分。如果你想把一组相似文档作为额外上下文传给智能体，这个模式很有用。

**Insert Documents**

用 Insert Documents 模式向向量数据库插入新文档。

**Retrieve Documents (As Vector Store for Chain/Tool)**

用 Retrieve Documents (As Vector Store for Chain/Tool) 模式配合向量存储检索器，从向量数据库检索文档并提供给连接到链的检索器。在此模式下，你必须把节点连接到一个检索器节点或根节点。

**Retrieve Documents (As Tool for AI Agent)**

用 Retrieve Documents (As Tool for AI Agent) 模式，让向量存储在回答查询时充当工具资源。在组织回答时，当向量存储的名称和描述与问题详情匹配，智能体就会使用该向量存储。

**Update Documents**

用 Update Documents 模式按 ID 更新向量数据库中的文档。在 **ID** 中填入要更新的嵌入条目的 ID。

### 重排结果 <a id="rerank-results"></a>

启用重排。如果启用此选项，你必须把一个重排节点（例如 [Reranker Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-rerankercohere/)）连接到向量存储。该节点随后会为查询重排结果。你可以在 `Get Many`、`Retrieve Documents (As Vector Store for Chain/Tool)` 和 `Retrieve Documents (As Tool for AI Agent)` 模式下使用此选项。

### Get Many 参数 <a id="get-many-parameters"></a>

* **Pinecone Index**：选择或输入要使用的 Pinecone Index。
* **Prompt**：输入你的搜索查询。
* **Limit**：输入要从向量存储检索多少条结果。例如，设为 `10` 可获得最好的十条结果。

### Insert Documents 参数 <a id="insert-documents-parameters"></a>

* **Pinecone Index**：选择或输入要使用的 Pinecone Index。

### Retrieve Documents (As Vector Store for Chain/Tool) 参数 <a id="retrieve-documents-as-vector-store-for-chaintool-parameters"></a>

* **Pinecone Index**：选择或输入要使用的 Pinecone Index。

### Retrieve Documents (As Tool for AI Agent) 参数 <a id="retrieve-documents-as-tool-for-ai-agent-parameters"></a>

* **Name**：向量存储的名称。
* **Description**：向 LLM 解释这个工具做什么。一条好的、具体的描述能让 LLM 更稳定地产出预期结果。
* **Pinecone Index**：选择或输入要使用的 Pinecone Index。
* **Limit**：输入要从向量存储检索多少条结果。例如，设为 `10` 可获得最好的十条结果。

### **Update Documents** 的参数 <a id="parameters-for-update-documents"></a>

* ID

## 节点选项 <a id="node-options"></a>

### Pinecone Namespace <a id="pinecone-namespace"></a>

在索引内部划分数据存储位置的另一种隔离方式。

### Metadata Filter <a id="metadata-filter"></a>

在 **Get Many** 模式下可用。搜索数据时，用它按与文档关联的元数据进行匹配。

这是一个 `AND` 查询。如果你指定了多个元数据过滤字段，则所有字段都必须匹配。

插入数据时，元数据通过文档加载器设置。加载文档的更多信息参见 [Default Data Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentdefaultdataloader/)。

### Clear Namespace <a id="clear-namespace"></a>

在 **Insert Documents** 模式下可用。插入新数据之前，先清空该命名空间中的所有数据。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Pinecone Vector Store 节点文档集成模板](https://n8n.io/integrations/pinecone-vector-store)或[搜索全部模板](https://n8n.io/workflows/)

## FAQ

### 如何把文档从 n8n 存入 Pinecone？

把 Pinecone Vector Store 当作[常规节点](#use-as-a-regular-node-to-insert-update-and-retrieve-documents)使用 **Insert Documents** 操作，并选择你的 **Pinecone Index**。节点会把文档作为向量存入 Pinecone，之后你就能检索它们。

### 如何为一个查询检索最相关的文档？

在 **Prompt** 字段中输入你的搜索内容，并设置 **Limit** 来控制返回多少条结果，例如设为 `10` 以获得最匹配的十条。参见 [Get Many 参数](#get-many-parameters)。要把结果送入摘要链，请配合 Question and Answer Chain 节点使用[检索器](#use-a-retriever-to-fetch-documents)。

### 如何把向量存储作为工具连接到 AI 智能体？

把 Pinecone Vector Store 节点连接到 AI 智能体的工具连接口，这样智能体在回答时就能查询该存储。参见[作为工具直接连接到 AI 智能体](#connect-directly-to-an-ai-agent-as-a-tool)。如果不想返回原始文档而是想汇总结果，请使用 [Vector Store Question Answer Tool](#use-the-vector-store-question-answer-tool-to-answer-questions)。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Pinecone 文档](https://docs.langchain.com/oss/javascript/integrations/vectorstores/pinecone)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

### 查找你的 Pinecone 索引和命名空间 <a id="find-your-pinecone-index-and-namespace"></a>

你的 Pinecone 索引和命名空间可在你的 Pinecone 账户中找到。

![Pinecone 控制台中某个项目的索引名称和命名空间位置](/img/BhY2UucG5n-pinecone-index-namespace.png)

[^1]: 向量存储（vector store），即向量数据库，存储信息的数学表示。配合嵌入（embedding）和检索器使用，可创建一个 AI 在回答问题时能访问的数据库。

[^2]: AI 链让你可以按一系列对组件的调用来与大语言模型（LLM）及其他资源交互。n8n 中的 AI 链不使用持久化记忆，因此无法用它们引用之前的上下文（请改用 AI 智能体）。

[^3]: AI 智能体是能够响应请求、做出决策并为用户执行实际任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并根据自己掌握的信息和资源，决定如何最佳地处理请求。

[^4]: 在 AI 语境中，工具是 AI 在响应请求时可以查用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定的、聚焦的任务。
