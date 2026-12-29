---
title: "Weaviate Vector Store"
---


了解如何在 n8n 中使用 Weaviate Vector Store 节点。参考技术文档，把 Weaviate Vector Store 节点集成到你的工作流中。

用 Weaviate 节点把你的 Weaviate 集合（collection）当作[向量存储](#user-content-fn-1)[^1]来交互。你可以向向量数据库插入文档或从中检索文档，也可以检索文档并提供给连接到链[^2]的检索器，或者把这个节点直接连接到智能体[^3]用作工具[^4]。本页列出 Weaviate 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Weaviate 凭据](/integrations/builtin/credentials/weaviate/)文档。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点使用模式 <a id="node-usage-patterns"></a>

你可以按以下模式使用 Weaviate Vector Store 节点。

### 作为常规节点插入和检索文档 <a id="use-as-a-regular-node-to-insert-and-retrieve-documents"></a>

你可以把 Weaviate Vector Store 当作常规节点来插入或获取文档。这种模式把 Weaviate Vector Store 放在常规连线流程中，不使用智能体。

### 作为工具直接连接到 AI 智能体 <a id="connect-directly-to-an-ai-agent-as-a-tool"></a>

你可以把 Weaviate Vector Store 节点直接连接到 [AI 智能体](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的工具连接口，让向量存储在回答查询时充当资源。

此时连线方式为：AI 智能体（工具连接口）-> Weaviate Vector Store 节点。

### 使用检索器获取文档 <a id="use-a-retriever-to-fetch-documents"></a>

你可以把 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 节点与 Weaviate Vector Store 节点搭配使用，从 Weaviate Vector Store 节点获取文档。这通常与 [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/) 节点一起使用，从向量存储中获取与给定聊天输入匹配的文档。

### 使用 Vector Store Question Answer Tool 回答问题 <a id="use-the-vector-store-question-answer-tool-to-answer-questions"></a>

另一种模式使用 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 来汇总结果并回答来自 Weaviate Vector Store 节点的问题。这种模式不是把 Weaviate Vector Store 直接作为工具连接，而是使用一个专门为汇总向量存储数据而设计的工具。

## 节点参数 <a id="node-parameters"></a>

:::note
**多租户**

你可以把同一个集合的数据拆分到相互隔离的租户（tenant）中（例如按不同客户划分）。为此，插入和检索对象时都必须始终提供 [Tenant Name](#tenant-name)。[在 Weaviate 文档中进一步了解多租户](https://docs.weaviate.io/weaviate/manage-collections/multi-tenancy)。
:::

这个向量存储节点有四种模式：**Get Many**、**Insert Documents**、**Retrieve Documents (As Vector Store for Chain/Tool)** 和 **Retrieve Documents (As Tool for AI Agent)**。你选择的模式决定了可以用节点执行的操作，以及可用的输入和输出。

### Get Many 参数 <a id="get-many-parameters"></a>

* **Weaviate Collection**：输入要使用的 Weaviate 集合名称。
* **Prompt**：输入搜索查询。
* **Limit**：输入要从向量存储检索多少条结果。例如，设为 `10` 可获得最好的十条结果。

### Insert Documents 参数 <a id="insert-documents-parameters"></a>

* **Weaviate Collection**：输入要使用的 Weaviate 集合名称。
* **Embedding Batch Size**：单个批次中要嵌入的文档数量。默认为 200 个文档。

### Retrieve Documents (As Vector Store for Chain/Tool) 参数 <a id="retrieve-documents-as-vector-store-for-chaintool-parameters"></a>

* **Weaviate Collection**：输入要使用的 Weaviate 集合名称。

### Retrieve Documents (As Tool for AI Agent) 参数 <a id="retrieve-documents-as-tool-for-ai-agent-parameters"></a>

* **Weaviate Collection**：向量存储的名称。
* **Description**：向 LLM 解释这个工具做什么。一条好的、具体的描述能让 LLM 更稳定地产出预期结果。
* **Weaviate Collection**：输入要使用的 Weaviate 集合名称。
* **Limit**：输入要从向量存储检索多少条结果。例如，设为 `10` 可获得最好的十条结果。

### Include Metadata <a id="include-metadata"></a>

是否包含文档元数据。

可在 [Get Many](#get-many-parameters) 和 [Retrieve Documents (As Tool for AI Agent)](#retrieve-documents-as-tool-for-ai-agent-parameters) 模式下使用。

### 重排结果 <a id="rerank-results"></a>

启用重排。如果启用此选项，你必须把一个重排节点（例如 [Reranker Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-rerankercohere/)）连接到向量存储。该节点随后会为查询重排结果。你可以在 `Get Many`、`Retrieve Documents (As Vector Store for Chain/Tool)` 和 `Retrieve Documents (As Tool for AI Agent)` 模式下使用此选项。

## 节点选项 <a id="node-options"></a>

### Search Filters <a id="search-filters"></a>

适用于 [Get Many](#get-many-parameters)、[Retrieve Documents (As Vector Store for Chain/Tool)](#retrieve-documents-as-vector-store-for-chaintool-parameters) 和 [Retrieve Documents (As Tool for AI Agent)](#retrieve-documents-as-tool-for-ai-agent-parameters) 操作模式。

搜索数据时，用它按与文档关联的元数据进行匹配。运算符和查询结构的更多信息参见 [Weaviate 条件过滤器文档](https://docs.weaviate.io/weaviate/api/graphql/filters)。

你可以把 `AND` 和 `OR` 与不同运算符搭配使用。运算符不区分大小写：

```json
{
  "OR": [
    {
        "path": ["source"],
        "operator": "Equal",
        "valueString": "source1"
    },
    {
        "path": ["source"],
        "operator": "Equal",
        "valueString": "source1"
    }
  ]
}
```

支持的运算符：

| 运算符 | 所需字段 | 说明 |
| ------------------ | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `'equal'` | `valueString` 或 `valueNumber` | 检查属性是否等于给定的字符串或数字。 |
| `'like'` | `valueString` | 检查字符串属性是否匹配某个模式（例如子串匹配）。 |
| `'containsAny'` | `valueTextArray` (string\[]) | 检查属性是否包含给定值中的**任意一个**。 |
| `'containsAll'` | `valueTextArray` (string\[]) | 检查属性是否包含**全部**给定值。 |
| `'greaterThan'` | `valueNumber` | 检查属性值是否大于给定数字。 |
| `'lessThan'` | `valueNumber` | 检查属性值是否小于给定数字。 |
| `'isNull'` | `valueBoolean` (true/false) | 检查属性是否为 null。（[必须在导入数据前启用](https://docs.weaviate.io/weaviate/manage-collections/collection-operations#set-inverted-index-parameters)） |
| `'withinGeoRange'` | `valueGeoCoordinates`（含地理位置数据的对象） | 按与地理坐标的距离过滤。 |

插入数据时，元数据由文档加载器设置。加载文档的更多信息参见 [Default Data Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentdefaultdataloader/)。

### Metadata Keys <a id="metadata-keys"></a>

你可以定义查询时希望 Weaviate 返回哪些元数据键。这能减少网络负载，因为你只会拿到自己定义过的属性。默认返回服务器上的全部属性。

适用于 [Get Many](#get-many-parameters)、[Retrieve Documents (As Vector Store for Chain/Tool)](#retrieve-documents-as-vector-store-for-chaintool-parameters) 和 [Retrieve Documents (As Tool for AI Agent)](#retrieve-documents-as-tool-for-ai-agent-parameters) 操作模式。

### Hybrid: Query Text <a id="hybrid-query-text"></a>

提供一段查询文本，把向量搜索与关键词/文本搜索结合起来。

### Hybrid: Explain Score <a id="hybrid-explain-score"></a>

是否显示混合搜索与向量搜索融合得分的解释。

### Hybrid: Fusion Type <a id="hybrid-fusion-type"></a>

选择组合向量搜索与关键词搜索结果时使用的融合类型。[进一步了解融合算法](https://weaviate.io/learn/knowledgecards/fusion-algorithm)。

选项：

* **Relative Score**：使用相对得分融合
* **Ranked**：使用排名融合

### Hybrid: Auto Cut Limit <a id="hybrid-auto-cut-limit"></a>

通过检测得分中的突变来限制结果分组。[进一步了解 autocut](https://docs.weaviate.io/weaviate/api/graphql/additional-operators#autocut)。

### Hybrid: Alpha <a id="hybrid-alpha"></a>

调整关键词与向量两个分量的相对权重。1.0 = 纯向量，0.0 = 纯关键词。默认为 0.5。[进一步了解 alpha 参数](https://weaviate.io/learn/knowledgecards/alpha-parameter)。

### Hybrid: Query Properties <a id="hybrid-query-properties"></a>

以逗号分隔的属性列表，可附带加权值，纳入查询，例如 "question^2,answer"。[进一步了解如何为属性值设置权重](https://docs.weaviate.io/weaviate/search/hybrid#set-weights-on-property-values)。

### Hybrid: Max Vector Distance <a id="hybrid-max-vector-distance"></a>

设置向量搜索分量允许的最大距离。

### Tenant Name <a id="tenant-name"></a>

要为其存储或检索文档的具体租户。[进一步了解多租户](https://weaviate.io/learn/knowledgecards/multi-tenancy)。

:::note
**必须在创建时启用**

首次导入数据时必须传入租户名称，才能为集合启用多租户。集合创建后无法再启用或禁用多租户。
:::

### Text Key <a id="text-key"></a>

文档中承载被嵌入文本的键。

### Skip Init Checks <a id="skip-init-checks"></a>

实例化客户端时是否[跳过初始化检查](https://docs.weaviate.io/weaviate/client-libraries/typescript/notes-best-practices#initial-connection-checks)。

### Init Timeout <a id="init-timeout"></a>

初始检查期间等待多少秒后[超时](https://docs.weaviate.io/weaviate/client-libraries/typescript/notes-best-practices#timeout-values)。

### Insert Timeout <a id="insert-timeout"></a>

插入期间等待多少秒后[超时](https://docs.weaviate.io/weaviate/client-libraries/typescript/notes-best-practices#timeout-values)。

### Query Timeout <a id="query-timeout"></a>

查询期间等待多少秒后[超时](https://docs.weaviate.io/weaviate/client-libraries/typescript/notes-best-practices#timeout-values)。

### GRPC Proxy <a id="grpc-proxy"></a>

gRPC 请求使用的代理。

### Clear Data <a id="clear-data"></a>

适用于 [Insert Documents](#insert-documents-parameters) 操作模式。

插入新数据之前是否清空集合或租户。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Weaviate Vector Store 节点文档集成模板](https://n8n.io/integrations/weaviate-vector-store)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Weaviate 文档](https://docs.langchain.com/oss/javascript/integrations/vectorstores/weaviate)。

自托管 Weaviate 集群的部署参见 [Weaviate Installation](https://docs.weaviate.io/deploy)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 向量存储（vector store），即向量数据库，存储信息的数学表示。配合嵌入（embedding）和检索器使用，可创建一个 AI 在回答问题时能访问的数据库。

[^2]: AI 链让你可以按一系列对组件的调用来与大语言模型（LLM）及其他资源交互。n8n 中的 AI 链不使用持久化记忆，因此无法用它们引用之前的上下文（请改用 AI 智能体）。

[^3]: AI 智能体是能够响应请求、做出决策并为用户执行实际任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并根据自己掌握的信息和资源，决定如何最佳地处理请求。

[^4]: 在 AI 语境中，工具是 AI 在响应请求时可以查用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定的、聚焦的任务。
