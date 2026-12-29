---
title: "Oracle Database Vector Store"
---

了解如何在 n8n 中使用 Oracle Database Vector Store 节点。参考技术文档，把 Oracle Database Vector Store 节点集成到你的工作流中。

用 Oracle Database Vector Store 节点把 Oracle Database 当作向量存储[^1]来交互。你可以向向量表插入文档、从向量表获取文档、检索文档并提供给连接到链[^2]的检索器，或者作为工具[^4]直接连接到智能体[^3]。

本页列出 Oracle Database Vector Store 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Oracle Database 凭据文档](/integrations/builtin/credentials/oracledb/)。
:::

:::note
**Oracle Database 的向量支持**

你的 Oracle Database 实例必须支持 Oracle AI Vector Search 才能执行向量存储操作。更多细节参见 [Oracle AI Vector Search 指南](https://docs.oracle.com/pls/topic/lookup?ctx=en/database/oracle/oracle-database/26/arpls\&id=VECSE-GUID-29B9E7E1-5A99-4D95-8614-58CA07D29957)。
:::

:::note
**子节点中的参数解析**

用表达式处理多个条目时，子节点的行为与其他节点不同。

大多数节点（包括根节点）可以接收任意数量的条目作为输入，处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次对每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个 name。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 总是解析为第一个 name。
:::

## 节点使用模式

你可以按以下模式使用 Oracle Database Vector Store 节点。

### 作为普通节点插入和检索文档

你可以把 Oracle Database Vector Store 当作普通节点来插入或获取文档。这种模式把 Oracle Database Vector Store 放在常规连线流程中，不使用智能体。

[这个模板](https://n8n.io/workflows/2621-ai-agent-to-chat-with-files-in-supabase-storage/)的场景 1 展示了这种用法（该模板用的是 Supabase Vector Store，但模式相同）。

### 作为工具直接连接到 AI 智能体

你可以把 Oracle Database Vector Store 节点直接连到[智能体（AI agent）](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的工具连接点上，在回答查询时把向量存储当作资源使用。

此时连线方式为：AI agent（工具连接点）-> Oracle Database Vector Store 节点。

### 用检索器获取文档

你可以把 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 节点与 Oracle Database Vector Store 节点搭配，从 Oracle Database Vector Store 节点获取文档。这种用法常与 [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/) 节点一起，从向量存储中获取与聊天输入匹配的文档。

[连线流程示例](https://n8n.io/workflows/1960-ask-questions-about-a-pdf-using-ai/)（链接示例用的是 Pinecone，但模式相同）如下：Question and Answer Chain（Retriever 连接点）-> Vector Store Retriever（Vector Store 连接点）-> Oracle Database Vector Store。

### 用 Vector Store Question Answer Tool 回答问题

另一种模式是用 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 来汇总 Oracle Database Vector Store 节点的结果并回答问题。这种模式不是把 Oracle Database Vector Store 直接当作工具连接，而是使用一个专门为汇总向量存储数据而设计的工具。

此时的[连线流程](https://n8n.io/workflows/2465-building-your-first-whatsapp-chatbot/)（链接示例用的是 Simple Vector Store，但模式相同）如下：AI agent（工具连接点）-> Vector Store Question Answer Tool（Vector Store 连接点）-> Oracle Database Vector Store。

## 节点参数

此向量存储节点有四种模式：**Get Many**、**Insert Documents**、**Retrieve Documents (As Vector Store for Chain/Tool)** 和 **Retrieve Documents (As Tool for AI Agent)**。所选模式决定了你能用节点执行哪些操作，以及有哪些输入和输出可用。

### Rerank Results

启用重排序。如果启用此选项，必须给向量存储连接一个重排序节点，例如 [Reranker Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-rerankercohere/)。该节点会随后对查询结果重新排序。此选项可用于 `Get Many`、`Retrieve Documents (As Vector Store for Chain/Tool)` 和 `Retrieve Documents (As Tool for AI Agent)` 模式。

### Get Many 参数

* **Table Name**：输入要查询的表名。如果该表不存在，节点会创建它。
* **Prompt**：输入你的搜索查询。
* **Limit**：输入一个数字，设定要从向量存储检索的结果数量。例如设为 `10` 即取最好的十条结果。

### Insert Documents 参数

* **Table Name**：输入用于存放向量的表名。如果该表不存在，节点会创建它。

### Retrieve Documents 参数（As Vector Store for Chain/Tool）

* **Table Name**：输入要查询的表名。

### Retrieve Documents (As Tool for AI Agent) 参数

* **Name**：向量存储的名称。
* **Description**：向 LLM 解释这个工具做什么。一段具体、贴切的描述能让 LLM 更稳定地产生预期结果。
* **Table Name**：输入要查询的 Oracle Database 向量表。
* **Limit**：输入要从向量存储检索的结果数量。例如设为 `10` 即取最好的十条结果。

## 节点选项

### Distance Strategy

在 **Get Many** 和 **Retrieve Documents** 模式下可用。这是计算两个向量之间距离的方法。可选：

* **Cosine**
* **Inner Product**
* **Euclidean**
* **Manhattan**
* **Euclidean Squared**
* **Hamming**

### Metadata Filter

在 **Get Many**、**Retrieve Documents (As Vector Store for Chain/Tool)** 和 **Retrieve Documents (As Tool for AI Agent)** 模式下可用。搜索数据时，用它来匹配与文档关联的元数据。

如果你通过 UI 指定了多个元数据过滤字段，则所有字段都必须匹配。它的效果如同一个 `AND` 查询。

对于高级过滤，Oracle Database Vector Store 会把元数据过滤器透传给 Oracle AI Vector Search。它支持更丰富的过滤对象，包括数组、嵌套过滤器、`$gte` 之类的比较运算符、`$nin` 之类的排除运算符，以及 `$and` 之类的逻辑运算符。

插入数据时，元数据由文档加载器设置。加载文档的更多信息参见 [Default Data Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentdefaultdataloader/)。

## 模板与示例

[浏览 Oracle Database Vector Store 节点文档的集成模板](https://n8n.io/integrations/oracle-database-vector-store)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源

更多关于 Oracle Database 中向量搜索的信息，参见 [Oracle AI Vector Search 文档](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 向量存储（vector store），即向量数据库，存储信息的数学表示。配合嵌入（embedding）和检索器使用，可创建一个 AI 在回答问题时能访问的数据库。

[^2]: AI 链让你通过一串组件调用与大语言模型（LLM）及其他资源交互。n8n 中的 AI 链不使用持久记忆，因此不能引用先前的上下文（这类需求请用 AI 智能体）。

[^3]: AI 智能体是能够响应用户请求、做出决策并执行现实任务的人工智能系统。它们使用大语言模型（LLM）解读用户输入，并根据手头的信息和资源决定如何最好地处理请求。

[^4]: 在 AI 语境中，工具是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定、聚焦的任务。
