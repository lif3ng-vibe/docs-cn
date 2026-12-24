---
title: "Redis Vector Store"
---


了解如何在 n8n 中使用 Redis Vector Store 节点。参考技术文档，把 Redis Vector Store 节点集成到你的工作流中。

用 Redis Vector Store 节点把你的 Redis 数据库当作[向量存储](#user-content-fn-1)[^1]来交互。你可以把文档插入向量数据库、从向量数据库获取文档、用连接到链[^2]的检索器检索文档，或者把它直接连接到智能体[^3]用作工具[^4]。

本页列出 Redis Vector Store 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Redis 凭据](/integrations/builtin/credentials/redis/)文档。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

:::note
**功能可用性**

Redis 查询过滤器和 **Metadata Schema** 选项从 Redis Vector Store 节点的节点版本 1.4 起可用。更早的节点版本参见 [Metadata Filter](#metadata-filter)。

现有的 Redis Vector Store 节点保持其节点版本不变，索引也继续可用。要使用节点版本 1.4，请添加一个新的 Redis Vector Store 节点并搭配新索引，然后重新导入你的文档。不要把节点版本 1.4 的节点指向由更早版本创建的索引——那样元数据会缺失，过滤器会返回错误结果。
:::

## 前置条件 <a id="prerequisites"></a>

使用该节点前，你需要一个启用了 [Redis Query Engine](https://redis.io/docs/latest/develop/ai/search-and-query/?utm_source=n8n\&utm_medium=docs) 的 Redis 数据库。可以选用以下任意一种：

* **Redis Open Source (v8.0 and later)**：默认包含 Redis Query Engine
* [**Redis Cloud**](https://cloud.redis.io/?utm_source=n8n\&utm_medium=docs)：全托管服务
* [**Redis Software**](https://redis.io/software/?utm_source=n8n\&utm_medium=docs)：自管部署

:::note
**如果你还没有索引，n8n 会自动创建一个新索引。**

提前自建索引只在你需要自定义索引 schema 或复用已有索引时才有必要。否则，你可以跳过这一步，让节点根据你指定的选项为你创建一个新索引。
:::

## 节点使用模式 <a id="node-usage-patterns"></a>

你可以按以下模式使用 Redis Vector Store 节点：

### 作为常规节点插入和检索文档 <a id="use-as-a-regular-node-to-insert-and-retrieve-documents"></a>

你可以把 Redis Vector Store 当作常规节点来插入或获取文档。这种模式把 Redis Vector Store 放在常规连线流程中，不使用智能体。

你可以在[这个模板](https://n8n.io/workflows/10887-reduce-llm-costs-with-semantic-caching-using-redis-vector-store-and-huggingface/)中看到示例：语义缓存存储在 Redis 中，并在工作流开始处用 Redis Vector Store 节点检索。

### 作为工具直接连接到 AI 智能体 <a id="connect-directly-to-an-ai-agent-as-a-tool"></a>

你可以把 Redis Vector Store 节点直接连接到 [AI 智能体](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)的工具[^4]连接口，让向量存储在回答查询时充当资源。

此时连线方式为：AI 智能体（工具连接口）-> Redis Vector Store 节点。

### 使用检索器获取文档 <a id="use-a-retriever-to-fetch-documents"></a>

你可以把 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 节点与 Redis Vector Store 节点搭配使用，从 Redis Vector Store 节点获取文档。这通常与 [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/) 节点一起使用，从向量存储中获取与给定聊天输入匹配的文档。

一个[连线流程示例](https://n8n.io/workflows/1960-ask-questions-about-a-pdf-using-ai/)（链接示例使用 Pinecone，但模式相同）是：Question and Answer Chain（检索器连接口）-> Vector Store Retriever（向量存储连接口）-> Redis Vector Store。

### 使用 Vector Store Question Answer Tool 回答问题 <a id="use-the-vector-store-question-answer-tool-to-answer-questions"></a>

另一种模式使用 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 来汇总结果并回答来自 Redis Vector Store 节点的问题。这种模式不是把 Redis Vector Store 直接作为工具连接，而是使用一个专门为汇总向量存储数据而设计的工具。

这个[模板](https://n8n.io/workflows/10837-chat-with-github-issues-using-openai-and-redis-vector-search/)展示了如何把 Vector Store Question Answer Tool 与 Redis Vector Store 节点搭配使用。此时连线流程如下：AI 智能体（工具连接口）-> Vector Store Question Answer Tool（向量存储连接口）-> Redis Vector Store。

## 节点参数 <a id="node-parameters"></a>

这个向量存储节点有四种模式：**Get Many**、**Insert Documents**、**Retrieve Documents (As Vector Store for Chain/Tool)** 和 **Retrieve Documents (As Tool for AI Agent)**。你选择的模式决定了可以用节点执行的操作，以及可用的输入和输出。

### 重排结果 <a id="rerank-results"></a>

启用重排。如果启用此选项，你必须把一个重排节点（例如 [Reranker Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-rerankercohere/)）连接到向量存储。该节点随后会为查询重排结果。你可以在 `Get Many`、`Retrieve Documents (As Vector Store for Chain/Tool)` 和 `Retrieve Documents (As Tool for AI Agent)` 模式下使用此选项。

### Get Many 参数 <a id="get-many-parameters"></a>

* **Redis Index**：输入要使用的 Redis 向量搜索索引名称。也可以从列表中选择一个已有的索引。
* **Prompt**：输入搜索查询。
* **Limit**：输入要从向量存储检索多少条结果。例如，设为 `10` 可获得最好的十条结果。

此操作模式包含 [Metadata Filter](#metadata-filter) **节点选项**。从节点版本 1.4 起，它还包含 [Metadata Schema](#metadata-schema) **节点选项**。

### Insert Documents 参数 <a id="insert-documents-parameters"></a>

* **Redis Index**：输入要使用的 Redis 向量搜索索引名称。也可以从列表中选择一个已有的索引。

从节点版本 1.4 起，此操作模式包含 [Metadata Schema](#metadata-schema) **节点选项**。

### Retrieve Documents (As Vector Store for Chain/Tool) 参数 <a id="retrieve-documents-as-vector-store-for-chaintool-parameters"></a>

* **Redis Index**：输入要使用的 Redis 向量搜索索引名称。也可以从列表中选择一个已有的索引。

此操作模式包含 [Metadata Filter](#metadata-filter) **节点选项**。从节点版本 1.4 起，它还包含 [Metadata Schema](#metadata-schema) **节点选项**。

### Retrieve Documents (As Tool for AI Agent) 参数 <a id="retrieve-documents-as-tool-for-ai-agent-parameters"></a>

* **Name**：向量存储的名称。
* **Description**：向 LLM 解释这个工具做什么。一条好的、具体的描述能让 LLM 更稳定地产出预期结果。
* **Redis Index**：输入要使用的 Redis 向量搜索索引名称。也可以从列表中选择一个已有的索引。
* **Limit**：输入要从向量存储检索多少条结果。例如，设为 `10` 可获得最好的十条结果。

此操作模式包含 [Metadata Filter](#metadata-filter) **节点选项**。从节点版本 1.4 起，它还包含 [Metadata Schema](#metadata-schema) **节点选项**。

### Include Metadata <a id="include-metadata"></a>

是否包含文档元数据。

可在 [Get Many](#get-many-parameters) 和 [Retrieve Documents (As Tool for AI Agent)](#retrieve-documents-as-tool-for-ai-agent-parameters) 模式下使用。

## 节点选项 <a id="node-options"></a>

### Metadata Filter <a id="metadata-filter"></a>

**Metadata Filter** 选项把结果限制在元数据匹配过滤器的文档范围内。它适用于 [Get Many](#get-many-parameters)、[Retrieve Documents (As Vector Store for Chain/Tool)](#retrieve-documents-as-vector-store-for-chaintool-parameters) 和 [Retrieve Documents (As Tool for AI Agent)](#retrieve-documents-as-tool-for-ai-agent-parameters) 操作模式。过滤器语法取决于节点版本。

插入数据时，元数据由文档加载器设置。加载文档的更多信息参见 [Default Data Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentdefaultdataloader/)。

#### 节点版本 1.4 中的 Redis 查询过滤器

从节点版本 1.4 起，**Metadata Filter** 接收一个 Redis 查询表达式。你可以按 tag、numeric、text 和 geo 字段过滤，并用 AND 和 OR 逻辑组合条件。过滤器只对索引中以匹配类型存储的字段生效。字段类型的设置参见 [Metadata Schema](#metadata-schema)。

| 过滤类型 | 示例 | 匹配的文档 |
| ------------- | ---------------------------------------- | ---------------------------------------- |
| Tag | `@category:{electronics}` | `category` 为 `electronics` |
| 多个 tag | `@category:{electronics\|books}` | `category` 为 `electronics` 或 `books` |
| 数值范围 | `@price:[0 100]` | `price` 在 0 到 100 之间 |
| 组合 | `@category:{electronics} @price:[0 100]` | 两个条件都匹配 |
| Text | `@description:laptop` | `description` 包含单词 `laptop` |

完整语法参见 [LangChain 的 Redis Vector Store 高级特性文档](https://docs.langchain.com/oss/javascript/integrations/vectorstores/redis#advanced-features)和 [Redis Query Engine 文档](https://redis.io/docs/latest/develop/ai/search-and-query/query/)。

#### 节点版本 1.3 及更早的逗号分隔过滤器

在节点版本 1.3 及更早版本中，**Metadata Filter** 接收一个以逗号分隔的词列表，例如 `Item1,Item2,Item3`。节点执行 `OR` 查询，只要至少一个词匹配，文档即匹配。

### Metadata Schema

**Metadata Schema** 选项为索引中的每个元数据字段设置类型。从节点版本 1.4 起可用于 [Insert Documents](#insert-documents-parameters)、[Get Many](#get-many-parameters)、[Retrieve Documents (As Vector Store for Chain/Tool)](#retrieve-documents-as-vector-store-for-chaintool-parameters) 和 [Retrieve Documents (As Tool for AI Agent)](#retrieve-documents-as-tool-for-ai-agent-parameters) 操作模式。

输入一个 JSON 数组，每个元数据字段对应一个对象。每个对象都需要 `name` 和 `type`，还可以包含一个 `options` 对象：

```json
[
	{"name": "category", "type": "tag"},
	{"name": "price", "type": "numeric", "options": {"sortable": true}},
	{"name": "description", "type": "text"},
	{"name": "location", "type": "geo"}
]
```

如果 JSON 无效，或某个字段缺少名称、类型未知，节点会报错停止，索引保持不变。

| 类型 | 用途 | 过滤器示例 |
| --------- | -------------------------------------------------------------------- | ------------------------------- |
| `tag` | 对分类、标签和状态值做精确匹配 | `@category:{electronics}` |
| `text` | 对描述和内容做全文搜索 | `@description:laptop` |
| `numeric` | 价格、分数和日期的范围（日期存为 Unix 时间戳） | `@price:[0 100]` |
| `geo` | 位置，以 `"<longitude>,<latitude>"` 形式存储 | `@location:[-73.98 40.75 5 km]` |

| 选项 | 适用的字段类型 | 说明 |
| --------------- | ----------------- | ---------------------------------------------------------------------------------- |
| `sortable` | `numeric`、`text` | 允许 Redis 按该字段对结果排序。默认：`false`。 |
| `separator` | `tag` | 在一个值中分隔多个 tag 的字符。默认：`,`。 |
| `caseSensitive` | `tag` | 匹配 tag 时区分大小写。默认：`false`。 |
| `weight` | `text` | Redis 给文本匹配打分时该字段的权重。默认：`1.0`。 |
| `noStem` | `text` | 关闭词干提取，使 `laptops` 不匹配 `laptop`。默认：`false`。 |
| `noindex` | 所有类型 | 存储字段但不建索引，因此无法对它过滤。默认：`false`。 |

如果 **Metadata Schema** 留空，节点会根据你插入的全部文档为每个字段推断类型：

| 元数据值 | 推断的类型 |
| ---------------------------------------------- | ------------- |
| 数字或日期 | `numeric` |
| 数组 | `tag` |
| `"<longitude>,<latitude>"` 形式的字符串 | `geo` |
| 其他任意字符串 | `text` |

普通字符串字段会被推断为 `text`，因此 `@category:{electronics}` 这类 tag 过滤器匹配不到它。要在字符串字段上使用 tag 过滤器，请在 **Metadata Schema** 中把该字段声明为 `tag`。

更多细节参见 [LangChain 的 Redis Vector Store 文档](https://docs.langchain.com/oss/javascript/integrations/vectorstores/redis#advanced-features)。

### Redis 配置选项 <a id="redis-configuration-options"></a>

适用于所有操作模式：

* **Metadata Key**：输入 Redis 哈希中元数据字段的键（默认：`metadata`）。
* **Key Prefix**：输入存储文档的键前缀（默认：`doc:`）。
* **Content Key**：输入 Redis 哈希中内容字段的键（默认：`content`）。
* **Embedding Key**：输入 Redis 哈希中嵌入字段的键（默认：`embedding`）。

### 插入选项 <a id="insert-options"></a>

适用于 [Insert Documents](#insert-documents-parameters) 操作模式：

* **Overwrite Documents**：选择是否覆盖已有文档（开启为覆盖，关闭为不覆盖）。同时会删除索引。
* **Time-to-Live**：输入文档的存活时间（秒）。不会使索引过期。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Redis Vector Store 节点文档集成模板](https://n8n.io/integrations/redis-vector-store)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

参见：

* [Redis Vector Search 文档](https://redis.io/docs/latest/develop/ai/search-and-query/vectors/)：了解 Redis 向量能力的更多信息。
* [RediSearch 文档](https://redis.io/docs/latest/develop/ai/search-and-query/query/)：详细的查询语法与过滤器表达式。
* [LangChain 的 Redis Vector Store 文档](https://docs.langchain.com/oss/javascript/integrations/vectorstores/redis)：了解该服务的更多信息，包括[高级过滤与自定义 schema 特性](https://docs.langchain.com/oss/javascript/integrations/vectorstores/redis#advanced-features)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

### Self-hosted AI Starter Kit <a id="self-hosted-ai-starter-kit"></a>

刚接触 AI，又想用自托管的 n8n？试试 n8n 的 [self-hosted AI Starter Kit](/deploy/host-n8n/deploy-with-the-ai-starter-kit/)，借助 Ollama、Qdrant 和 PostgreSQL 搭建一个概念验证或演示用的试验场。

[^1]: 向量存储（vector store），即向量数据库，存储信息的数学表示。配合嵌入（embedding）和检索器使用，可创建一个 AI 在回答问题时能访问的数据库。

[^2]: AI 链让你可以按一系列对组件的调用来与大语言模型（LLM）及其他资源交互。n8n 中的 AI 链不使用持久化记忆，因此无法用它们引用之前的上下文（请改用 AI 智能体）。

[^3]: AI 智能体是能够响应请求、做出决策并为用户执行实际任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并根据自己掌握的信息和资源，决定如何最佳地处理请求。

[^4]: 在 AI 语境中，工具是 AI 在响应请求时可以查用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定的、聚焦的任务。
