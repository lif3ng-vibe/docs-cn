---
title: "Simple Vector Store"
---

了解如何在 n8n 中使用 Simple Vector Store 节点。参考技术文档，把 Simple Vector Store 节点集成到你的工作流中。

用 Simple Vector Store 节点把嵌入（embedding）[^1]存进 n8n 的应用内存，并能随时取回。

本页列出 Simple Vector Store 节点的节点参数，并提供更多资源的链接。

:::note
**子节点中的参数解析**

用表达式处理多个条目时，子节点的行为与其他节点不同。

大多数节点（包括根节点）可以接收任意数量的条目作为输入，处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次对每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个 name。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 总是解析为第一个 name。
:::

:::note
**此节点不同于 AI 记忆节点**

这里描述的简单向量存储不同于 [Simple Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorybufferwindow/) 等 AI 记忆节点。

此节点在应用内存里创建一个[向量数据库](#user-content-fn-2)[^2]。
:::

## 数据安全限制 <a id="data-safety-limitations"></a>

使用 Simple Vector Store 节点之前，请先了解它的限制和工作方式。

:::caution
n8n 建议只把 Simple Vector Store 用于开发用途。
:::

### 向量存储数据不会持久保存 <a id="vector-store-data-isnt-persistent"></a>

此节点只把数据存在内存里。n8n 重启时所有数据都会丢失，在内存不足时也可能被清除。

### 所有实例用户都能访问向量存储数据 <a id="all-instance-users-can-access-vector-store-data"></a>

Simple Vector Store 节点的记忆键是全局的，不按工作流划分作用域。

这意味着实例的所有用户都可以通过添加一个 Simple Vector Store 节点并选择该记忆键来访问向量存储数据，与原始工作流设置的访问控制无关。用 Simple Vector Store 节点导入数据时，请小心不要暴露敏感信息。

## 节点使用模式 <a id="node-usage-patterns"></a>

你可以按以下模式使用 Simple Vector Store 节点。

### 作为普通节点插入和检索文档 <a id="use-as-a-regular-node-to-insert-and-retrieve-documents"></a>

你可以把 Simple Vector Store 当作普通节点来插入或获取文档。这种模式把 Simple Vector Store 放在常规连线流程中，不使用智能体。

[这个模板](https://n8n.io/workflows/2465-building-your-first-whatsapp-chatbot/)的第 2 步展示了这种用法。

### 作为工具直接连接到 AI 智能体 <a id="connect-directly-to-an-ai-agent-as-a-tool"></a>

你可以把 Simple Vector Store 节点直接连到[智能体（AI agent）](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的工具[^3]连接点上，在回答查询时把向量存储当作资源使用。

此时连线方式为：AI agent（工具连接点）-> Simple Vector Store 节点。

### 用检索器获取文档 <a id="use-a-retriever-to-fetch-documents"></a>

你可以把 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 节点与 Simple Vector Store 节点搭配，从 Simple Vector Store 节点获取文档。这种用法常与 [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/) 节点一起，从向量存储中获取与聊天输入匹配的文档。

[连线流程示例](https://n8n.io/workflows/1960-ask-questions-about-a-pdf-using-ai/)（链接示例用的是 Pinecone，但模式相同）如下：Question and Answer Chain（Retriever 连接点）-> Vector Store Retriever（Vector Store 连接点）-> Simple Vector Store。

### 用 Vector Store Question Answer Tool 回答问题 <a id="use-the-vector-store-question-answer-tool-to-answer-questions"></a>

另一种模式是用 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 来汇总 Simple Vector Store 节点的结果并回答问题。这种模式不是把 Simple Vector Store 直接当作工具连接，而是使用一个专门为汇总向量存储数据而设计的工具。

此时的[连线流程](https://n8n.io/workflows/2465-building-your-first-whatsapp-chatbot/)如下：AI agent（工具连接点）-> Vector Store Question Answer Tool（Vector Store 连接点）-> Simple Vector Store。

## 内存管理 <a id="memory-management"></a>

Simple Vector Store 实现了内存管理，以防止内存占用过高：

* 内存压力增大时自动清理旧的向量存储
* 移除超过可配置时长未被访问的非活跃存储

### 配置选项 <a id="configuration-options"></a>

你可以用这些环境变量控制内存使用：

| 变量                          | 类型   | 默认值 | 说明                                                                                 |
| ----------------------------- | ------ | ------- | ------------------------------------------------------------------------------------ |
| `N8N_VECTOR_STORE_MAX_MEMORY` | Number | -1      | 所有向量存储合计允许占用的最大内存（MB），设 -1 表示不限制。                          |
| `N8N_VECTOR_STORE_TTL_HOURS`  | Number | -1      | 存储不活跃多少小时后被移除，设 -1 表示禁用 TTL。                                     |

在 n8n Cloud 上，这些值分别预设为 100MB（约 8,000 份文档，取决于文档大小和元数据）和 7 天。自托管实例的两个值默认都是 -1（无内存上限，也不做基于时间的清理）。

## 节点参数 <a id="node-parameters"></a>

此向量存储节点有四种模式：**Get Many**、**Insert Documents**、**Retrieve Documents (As Vector Store for Chain/Tool)** 和 **Retrieve Documents (As Tool for AI Agent)**。所选模式决定了你能用节点执行哪些操作，以及有哪些输入和输出可用。

### Rerank Results <a id="rerank-results"></a>

启用重排序。如果启用此选项，必须给向量存储连接一个重排序节点，例如 [Reranker Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-rerankercohere/)。该节点会随后对查询结果重新排序。此选项可用于 `Get Many`、`Retrieve Documents (As Vector Store for Chain/Tool)` 和 `Retrieve Documents (As Tool for AI Agent)` 模式。

### Get Many 参数 <a id="get-many-parameters"></a>

* **Memory Key**：选择或创建一个键，包含你要查询的向量记忆。
* **Prompt**：输入搜索查询。
* **Limit**：输入要从向量存储检索的结果数量。例如设为 `10` 即取最好的十条结果。

### Insert Documents 参数 <a id="insert-documents-parameters"></a>

* **Memory Key**：选择或创建一个键，作为你要存放的向量记忆。
* **Clear Store**：用此参数控制是否在插入数据前（打开时）先清空此工作流在该记忆键下的向量存储。

### Retrieve Documents (As Vector Store for Chain/Tool) 参数 <a id="retrieve-documents-as-vector-store-for-chaintool-parameters"></a>

* **Memory Key**：选择或创建一个键，包含你要查询的向量记忆。

### Retrieve Documents (As Tool for AI Agent) 参数 <a id="retrieve-documents-as-tool-for-ai-agent-parameters"></a>

* **Name**：向量存储的名称。
* **Description**：向 LLM 解释这个工具做什么。一段具体、贴切的描述能让 LLM 更稳定地产生预期结果。
* **Memory Key**：选择或创建一个键，包含你要查询的向量记忆。
* **Limit**：输入要从向量存储检索的结果数量。例如设为 `10` 即取最好的十条结果。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Simple Vector Store 节点文档的集成模板](https://n8n.io/integrations/in-memory-vector-store)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Memory Vector Store 文档](https://docs.langchain.com/oss/javascript/integrations/vectorstores/memory)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 嵌入（embedding）是用向量表示数据的数值形式。AI 通过把值映射到多个维度来解读复杂数据和关系。向量数据库（向量存储）就是为存储和访问嵌入而设计的数据库。

[^2]: 向量存储（vector store），即向量数据库，存储信息的数学表示。配合嵌入和检索器使用，可创建一个 AI 在回答问题时能访问的数据库。

[^3]: 在 AI 语境中，工具是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定、聚焦的任务。
