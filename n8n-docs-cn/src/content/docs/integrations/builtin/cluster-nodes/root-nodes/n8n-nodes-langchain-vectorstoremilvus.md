---
title: "Milvus Vector Store"
---

了解如何在 n8n 中使用 Milvus Vector Store 节点。参考技术文档，把 Milvus Vector Store 节点集成到你的工作流中。

用 Milvus 节点把你的 Milvus 数据库当作[向量存储](#user-content-fn-1)[^1]来交互。你可以向向量数据库插入文档、从向量数据库获取文档、检索文档并提供给连接到链[^2]的检索器，或者作为工具[^4]直接连接到智能体[^3]。

本页列出 Milvus 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Milvus 凭据文档](/integrations/builtin/credentials/milvus/)。
:::

:::note
**子节点中的参数解析**

用表达式处理多个条目时，子节点的行为与其他节点不同。

大多数节点（包括根节点）可以接收任意数量的条目作为输入，处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次对每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个 name。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 总是解析为第一个 name。
:::

## 节点使用模式 <a id="node-usage-patterns"></a>

你可以按以下模式使用 Milvus Vector Store 节点。

### 作为普通节点插入和检索文档 <a id="use-as-a-regular-node-to-insert-and-retrieve-documents"></a>

你可以把 Milvus Vector Store 当作普通节点来插入或获取文档。这种模式把 Milvus Vector Store 放在常规连线流程中，不使用智能体。

如何搭建一个把文档存入 Milvus 并检索出来以支持带引用的聊天回答的系统，参见这个[示例模板](https://n8n.io/workflows/3573-create-a-rag-system-with-paul-essays-milvus-and-openai-for-cited-answers/)。

### 作为工具直接连接到 AI 智能体 <a id="connect-directly-to-an-ai-agent-as-a-tool"></a>

你可以把 Milvus Vector Store 节点直接连到[智能体（AI agent）](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的工具连接点上，在回答查询时把向量存储当作资源使用。

此时连线方式为：AI agent（工具连接点）-> Milvus Vector Store 节点。参见这个[示例模板](https://n8n.io/workflows/3576-paul-graham-essay-search-and-chat-with-milvus-vector-database/)，其中数据被嵌入并索引到 Milvus，AI Agent 把向量存储当作知识工具来问答。

### 用检索器获取文档 <a id="use-a-retriever-to-fetch-documents"></a>

你可以把 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 节点与 Milvus Vector Store 节点搭配，从 Milvus Vector Store 节点获取文档。这种用法常与 [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/) 节点一起，从向量存储中获取与聊天输入匹配的文档。

典型的节点连线流程如下：Question and Answer Chain（Retriever 连接点）-> Vector Store Retriever（Vector Store 连接点）-> Milvus Vector Store。

如何把外部数据导入 Milvus 并搭建基于聊天的语义问答系统，参见这个[工作流示例](https://n8n.io/workflows/3574-create-a-paul-graham-essay-qanda-system-with-openai-and-milvus-vector-database/)。

### 用 Vector Store Question Answer Tool 回答问题 <a id="use-the-vector-store-question-answer-tool-to-answer-questions"></a>

另一种模式是用 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 来汇总 Milvus Vector Store 节点的结果并回答问题。这种模式不是把 Milvus Vector Store 直接当作工具连接，而是使用一个专门为汇总向量存储数据而设计的工具。

连线流程如下：AI agent（工具连接点）-> Vector Store Question Answer Tool（Vector Store 连接点）-> Milvus Vector Store。

## 节点参数 <a id="node-parameters"></a>

此向量存储节点有四种模式：**Get Many**、**Insert Documents**、**Retrieve Documents (As Vector Store for Chain/Tool)** 和 **Retrieve Documents (As Tool for AI Agent)**。所选模式决定了你能用节点执行哪些操作，以及有哪些输入和输出可用。

### Rerank Results <a id="rerank-results"></a>

启用重排序。如果启用此选项，必须给向量存储连接一个重排序节点，例如 [Reranker Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-rerankercohere/)。该节点会随后对查询结果重新排序。此选项可用于 `Get Many`、`Retrieve Documents (As Vector Store for Chain/Tool)` 和 `Retrieve Documents (As Tool for AI Agent)` 模式。

### Get Many 参数 <a id="get-many-parameters"></a>

* **Milvus Collection**：选择或输入要使用的 Milvus Collection。
* **Prompt**：输入你的搜索查询。
* **Limit**：输入要从向量存储检索的结果数量。例如设为 `10` 即取最好的十条结果。

### Insert Documents 参数 <a id="insert-documents-parameters"></a>

* **Milvus Collection**：选择或输入要使用的 Milvus Collection。
* **Clear Collection**：指定是否在插入新文档前清空该 collection。

### Retrieve Documents (As Vector Store for Chain/Tool) 参数 <a id="retrieve-documents-as-vector-store-for-chaintool-parameters"></a>

* **Milvus collection**：选择或输入要使用的 Milvus Collection。

### Retrieve Documents (As Tool for AI Agent) 参数 <a id="retrieve-documents-as-tool-for-ai-agent-parameters"></a>

* **Name**：向量存储的名称。
* **Description**：向 LLM 解释这个工具做什么。一段具体、贴切的描述能让 LLM 更稳定地产生预期结果。
* **Milvus Collection**：选择或输入要使用的 Milvus Collection。
* **Limit**：输入要从向量存储检索的结果数量。例如设为 `10` 即取最好的十条结果。

## 节点选项 <a id="node-options"></a>

### Metadata Filter <a id="metadata-filter"></a>

在 **Get Many** 模式下可用。搜索数据时，用它来匹配与文档关联的元数据。

这是一个 `AND` 查询。如果指定了多个元数据过滤字段，则所有字段都必须匹配。

插入数据时，元数据由文档加载器设置。加载文档的更多信息参见 [Default Data Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentdefaultdataloader/)。

### Clear Collection <a id="clear-collection"></a>

在 **Insert Documents** 模式下可用。在插入新数据前删除 collection 中的所有数据。

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 向量存储（vector store），即向量数据库，存储信息的数学表示。配合嵌入（embedding）和检索器使用，可创建一个 AI 在回答问题时能访问的数据库。

[^2]: AI 链让你通过一串组件调用与大语言模型（LLM）及其他资源交互。n8n 中的 AI 链不使用持久记忆，因此不能引用先前的上下文（这类需求请用 AI 智能体）。

[^3]: AI 智能体是能够响应用户请求、做出决策并执行现实任务的人工智能系统。它们使用大语言模型（LLM）解读用户输入，并根据手头的信息和资源决定如何最好地处理请求。

[^4]: 在 AI 语境中，工具是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定、聚焦的任务。
