---
title: "Chroma Vector Store"
---

了解如何在 n8n 中使用 Chroma Vector Store 节点。参考技术文档，把 Chroma Vector Store 节点集成到你的工作流中。

用 Chroma 节点把你的 Chroma 数据库当作[向量存储](#user-content-fn-1)[^1]来交互。你可以向向量数据库插入文档、从向量数据库获取文档、检索文档并提供给连接到链[^2]的检索器，或者作为工具[^4]直接连接到智能体[^3]。

本页列出 Chroma 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Chroma 凭据文档](/integrations/builtin/credentials/chroma/)。
:::

## 节点使用模式 <a id="node-usage-patterns"></a>

你可以按以下模式使用 Chroma Vector Store 节点。

### 作为普通节点插入和检索文档 <a id="use-as-a-regular-node-to-insert-and-retrieve-documents"></a>

你可以把 Chroma Vector Store 当作普通节点来插入或获取文档。这种模式把 Chroma Vector Store 放在常规连线流程中，不使用智能体。

### 作为工具直接连接到 AI 智能体 <a id="connect-directly-to-an-ai-agent-as-a-tool"></a>

你可以把 Chroma Vector Store 节点直接连到[智能体（AI agent）](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的工具连接点上，在回答查询时把向量存储当作资源使用。

此时连线方式为：AI agent（工具连接点）-> Chroma Vector Store 节点。

### 用检索器获取文档 <a id="use-a-retriever-to-fetch-documents"></a>

你可以把 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 节点与 Chroma Vector Store 节点搭配，从 Chroma Vector Store 节点获取文档。这种用法常与 [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/) 节点一起，从向量存储中获取与聊天输入匹配的文档。

连线流程示例如下：

Question and Answer Chain（Retriever 连接点）-> Vector Store Retriever（Vector Store 连接点）-> Chroma Vector Store。

### 用 Vector Store Question Answer Tool 回答问题 <a id="use-the-vector-store-question-answer-tool-to-answer-questions"></a>

另一种模式是用 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 来汇总 Chroma Vector Store 节点的结果并回答问题。这种模式不是把 Chroma Vector Store 直接当作工具连接，而是使用一个专门为汇总向量存储数据而设计的工具。

此时的连线流程如下：AI agent（工具连接点）-> Vector Store Question Answer Tool（Vector Store 连接点）-> Chroma Vector Store。

## 节点参数 <a id="node-parameters"></a>

### Operation Mode <a id="operation-mode"></a>

此向量存储节点有四种模式：**Get Many**、**Insert Documents**、**Retrieve Documents (As Vector Store for Chain/Tool)** 和 **Retrieve Documents (As Tool for AI Agent)**。所选模式决定了你能用节点执行哪些操作，以及有哪些输入和输出可用。

#### Get Many <a id="get-many"></a>

在此模式下，你可以提供一段提示词来从向量数据库检索多个文档。提示词会被嵌入并用于相似度搜索。节点返回与提示词最相似的文档及其相似度得分。如果你想要检索一组相似文档并把它们作为补充上下文传给智能体，这个模式很有用。

#### Insert Documents <a id="insert-documents"></a>

使用插入文档模式把新文档写入你的向量数据库。

#### Retrieve Documents (as Vector Store for Chain/Tool) <a id="retrieve-documents-as-vector-store-for-chaintool"></a>

将 Retrieve Documents (As Vector Store for Chain/Tool) 模式与向量存储检索器搭配，从向量数据库检索文档并提供给连接到链的检索器。在此模式下，必须把节点连接到一个检索器节点或根节点。

#### Retrieve Documents (as Tool for AI Agent) <a id="retrieve-documents-as-tool-for-ai-agent"></a>

使用 Retrieve Documents (As Tool for AI Agent) 模式，在回答查询时把向量存储当作工具资源。构建响应时，当向量存储的名称和描述与问题细节匹配，智能体就会使用该向量存储。

### Rerank Results <a id="rerank-results"></a>

启用重排序[^5]。如果启用此选项，必须给向量存储连接一个重排序节点。该节点会随后对查询结果重新排序。此选项可用于 `Get Many`、`Retrieve Documents (As Vector Store for Chain/Tool)` 和 `Retrieve Documents (As Tool for AI Agent)` 模式。

### Get Many 参数 <a id="get-many-parameters"></a>

* **Chroma collection name**：从已获取的 collection 列表中选择你的 collection。
* **Prompt**：输入搜索查询。
* **Limit**：输入要从向量存储检索的结果数量。例如设为 `5` 即取最好的五条结果。

此 Operation Mode 包含一个**节点选项**，即 Metadata Filter。

### Insert Documents 参数 <a id="insert-documents-parameters"></a>

* **Chroma collection name**：从已获取的 collection 列表中选择你的 collection。

### Retrieve Documents (As Vector Store for Chain/Tool) 参数 <a id="retrieve-documents-as-vector-store-for-chaintool-parameters"></a>

* **Chroma collection name**：从已获取的 collection 列表中选择你的 collection。

此 Operation Mode 包含一个**节点选项**，即 Metadata Filter。

### Retrieve Documents (As Tool for AI Agent) 参数 <a id="retrieve-documents-as-tool-for-ai-agent-parameters"></a>

* **Description**：向 LLM 解释这个工具做什么。一段具体、贴切的描述能让 LLM 更稳定地产生预期结果。
* **Chroma collection name**：从已获取的 collection 列表中选择你的 collection。
* **Limit**：输入要从向量存储检索的结果数量。例如设为 `5` 即取最好的五条结果。

## 节点选项 <a id="node-options"></a>

### Metadata Filter <a id="metadata-filter"></a>

在 **Get Many** 模式下可用。搜索数据时，用它来匹配与文档关联的元数据。

这是一个 `AND` 查询。如果指定了多个元数据过滤字段，则所有字段都必须匹配。

插入数据时，元数据由文档加载器设置。加载文档的更多信息参见 [Default Data Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentdefaultdataloader/)。

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 向量存储（vector store），即向量数据库，存储信息的数学表示。配合嵌入（embedding）和检索器使用，可创建一个 AI 在回答问题时能访问的数据库。

[^2]: AI 链让你通过一串组件调用与大语言模型（LLM）及其他资源交互。n8n 中的 AI 链不使用持久记忆，因此不能引用先前的上下文（这类需求请用 AI 智能体）。

[^3]: AI 智能体是能够响应用户请求、做出决策并执行现实任务的人工智能系统。它们使用大语言模型（LLM）解读用户输入，并根据手头的信息和资源决定如何最好地处理请求。

[^4]: 在 AI 语境中，工具是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定、聚焦的任务。

[^5]: 重排序（reranking）是一种优化候选文档顺序、提升搜索结果相关性的技术。检索增强生成（RAG）等应用会用重排序把最相关的信息优先提供给生成或下游任务。
