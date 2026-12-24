---
title: "Databricks Vector Store"
---

了解如何在 n8n 中使用 Databricks Vector Store 节点：搜索和填充 Databricks Vector Search 索引，并把它们连接到 AI 智能体和链。

用 Databricks Vector Store 节点在你的工作流中操作 [Databricks Vector Search](https://docs.databricks.com/aws/en/generative-ai/vector-search) 索引。你可以在索引上运行相似度搜索、向 Direct Access 索引插入文档、把索引交给连接到链[^1]的检索器，或者作为工具[^3]连接到 AI 智能体[^2]。索引存放在 Unity Catalog 中，因此节点只能看到凭据身份有权访问的数据。

本页内容包括前置条件、节点支持的索引类型、节点参数与选项，以及一个完整示例。如果你来自 `n8n-nodes-databricks` 社区包，参见 [Migrate from the community package](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/migrate-from-the-community-package/)。

:::note
**凭据**

身份验证的设置指引参见 [Databricks 凭据](/integrations/builtin/credentials/databricks/)。节点只接受 **Databricks OAuth2 API** 凭据，带服务主体或用户登录。它不接受个人访问令牌。
:::

:::note
**子节点中的参数解析**

用表达式处理多个条目时，子节点的行为与其他节点不同。

大多数节点（包括根节点）可以接收任意数量的条目作为输入，处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次对每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个 name。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 总是解析为第一个 name。
:::

## 前置条件

* 一个带 Vector Search 端点的 Databricks 工作区，端点上至少有一个索引。参见 Databricks 文档中的 [Create and query a vector search index](https://docs.databricks.com/aws/en/vector-search/create-query-vector-search)。
* n8n 中有一个 [Databricks OAuth2 凭据](/integrations/builtin/credentials/databricks/#supported-authentication-methods)，带服务主体或用户登录。
* 一个连接到节点 **Embedding** 输入的 [Embeddings Databricks](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsdatabricks/) 节点。每种操作模式都需要这个输入，即使索引由 Databricks 自己计算嵌入也不例外。参见 [Index types and embeddings](#index-types-and-embeddings)。
* 凭据所认证的身份需要这些权限：
  * 对持有索引的 catalog 拥有 **USE CATALOG**，对 schema 拥有 **USE SCHEMA**。
  * 对索引拥有 **SELECT**。**Insert Documents** 还需要对索引的 **MODIFY**。
  * 对全列同步的 Delta Sync 索引的源表拥有 **SELECT**，节点才能在 **Content Column** 和 **Metadata Columns** 中列出各列。缺少它时，**Metadata Columns** 会保持为空，**Content Column** 只提供嵌入源列，返回的文档也只带内容。
  * 对 Embeddings Databricks 节点所用嵌入模型服务所在的 catalog 和 schema 拥有 **USE CATALOG** 和 **USE SCHEMA**，并对服务拥有 **EXECUTE**。Databricks 默认向所有用户授予 `system.ai` 服务的 **EXECUTE** 权限。
  * 如果使用 **Metadata Filter**，还需要对承载索引的 Vector Search 端点拥有读权限。节点每次执行会读取一次端点类型，检查过滤器是否适用。工作区用户默认拥有该权限。

服务主体必须是拥有 **Workspace access** 权限的工作区成员。只存在于账户级别的服务主体会在工作区令牌端点处报错 `invalid_client`，看起来像是 client secret 错误。完整权限清单参见 [Required Databricks privileges](/integrations/builtin/credentials/databricks/#required-databricks-privileges)。

## 索引类型与嵌入 <a id="index-types-and-embeddings"></a>

Databricks 索引的两个属性决定了节点能对它做什么：行如何进入索引，以及由谁计算嵌入。节点每次执行会读取一次索引描述，并据此自动适配。你不需要选择查询模式。

### Delta Sync 和 Direct Access 索引

| 索引类型       | 行的来源                                             | Insert Documents                                                                                                                                                                   |
| ------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Delta Sync    | 一张由 Databricks 保持与索引同步的 Delta 表               | 不支持。请改为向源表添加行。节点会在写入前报错失败：`Index <name> syncs from its source table. Use a Direct Access index to insert documents`。                                    |
| Direct Access | 你通过 Vector Search API 写入的行                          | 支持。在 **Insert Documents** 模式下，**Index** 列表只显示 Direct Access 索引。                                                                                                    |

三种搜索模式对两种索引类型都可用。**Insert Documents** 只支持 Direct Access 索引。

### 托管与自管嵌入

| 嵌入方式                                                                              | 由谁嵌入文本                                       | 节点发送的内容                           | Embeddings Databricks 节点                       |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------ | --------------------------------------------------- |
| 托管：带 Databricks 嵌入模型的 Delta Sync 索引                                       | Databricks，从索引的嵌入源列计算                     | 以 `query_text` 发送搜索文本             | 已连接，但从不被调用                               |
| 自管：Direct Access 索引，或自带向量列的 Delta Sync 索引                              | 所连接的 Embeddings Databricks 节点                  | 以 `query_vector` 发送嵌入后的搜索文本   | 每次搜索和每个插入文档都会被调用                   |

由上表可以推出 Embeddings Databricks 节点的使用规则：

* 所有模式下都要给 Vector Store 节点连接一个 Embeddings Databricks 节点。没有它节点会拒绝运行，报错 `A Embedding sub-node must be connected and enabled`。
* 在托管索引上，Embeddings 节点不会被调用。Databricks 自己嵌入查询。
* 在自管索引上，Embeddings 节点负责嵌入查询和插入的文档，因此请选择与生成索引向量时相同的模型和维度。模型不一致时，搜索会报错 `query vector dimension <n> does not match index vector dimension <m>`，插入会报错 `Databricks rejected the upsert into <index>. Failed primary keys: ...`。

## 设置节点

1. 把节点添加到工作流。若为 **Retrieve Documents (As Tool for AI Agent)**，请改为在 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 或 [Databricks AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-databricksaiagent/) 节点的 **Tool** 连接点上点击 **+**。若为 **Retrieve Documents (As Vector Store for Chain/Tool)**，则是在 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 或 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 节点的 **Vector Store** 连接点上点击 **+**。
2. 在 **Credential to connect with** 下选择或创建一个 Databricks OAuth2 凭据。
3. 设置 **Operation Mode**。各模式的字段说明参见[节点参数](#节点参数)。
4. 在 **Index** 中选择索引：
   * **From List**：节点会列出凭据可见的每个 Vector Search 端点上的所有索引，描述为 `DELTA_SYNC - <endpoint>` 或 `DIRECT_ACCESS - <endpoint>`。可输入名称过滤。在 **Insert Documents** 模式下，列表只显示 Direct Access 索引。
   * **Name**：输入完整的 Unity Catalog 名称 `catalog.schema.index`。节点会拒绝其他形式：编辑器中报错 `Use the full name: catalog.schema.index`；当表达式在运行时生成索引名时则报 `Invalid Databricks index "<name>": use catalog.schema.index`。
5. 在 **Content Column** 中选择要作为文档文本（`pageContent`）的列。列表显示索引的列（不含主键和向量列）。在托管索引上，嵌入源列排在最前并标记为 `Embedding source column`，你可以把该字段留空以直接使用它。在自管索引上，必须选一个列：留空会报错 `Index <name> uses self-managed embeddings. Select a content column`。
6. 在 **Embedding** 连接点上点击 **+**，添加一个 [Embeddings Databricks](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsdatabricks/) 节点。
7. 填写所选操作模式的字段，以及需要的[选项](#节点选项)。

## 节点使用模式

你可以按以下模式使用 Databricks Vector Store 节点。

### 作为普通节点插入和检索文档

你可以把 Databricks Vector Store 节点当作普通节点来插入或获取文档。这种模式把节点放在常规连线流程中，不使用智能体：用 **Insert Documents** 从文档加载器装载一个 Direct Access 索引，用 **Get Many** 从提示词发起搜索，并在工作流后续节点中处理结果。

### 作为工具直接连接到 AI 智能体

你可以把 Databricks Vector Store 节点直接连到 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 或 [Databricks AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-databricksaiagent/) 节点的工具连接点上，在回答问题时把索引当作知识来源。智能体会自行编写搜索查询，工具返回匹配的文档。

此时连线方式为：AI agent（工具连接点）-> Databricks Vector Store 节点。参见[示例：用 AI 智能体回答 Databricks 索引的问题](#example-answer-questions-from-a-databricks-index-with-an-ai-agent)。

### 用检索器获取文档

你可以把 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 节点与 Databricks Vector Store 节点搭配，从索引获取文档。这种用法常与 [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/) 节点一起，从向量存储中获取与聊天输入匹配的文档。

连线流程为：Question and Answer Chain（Retriever 连接点）-> Vector Store Retriever（Vector Store 连接点）-> Databricks Vector Store。

### 用 Vector Store Question Answer Tool 回答问题

另一种模式是用 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 来汇总 Databricks Vector Store 节点的结果并回答问题。这种模式不是把 Databricks Vector Store 直接当作工具连接，而是使用一个专门为汇总向量存储数据而设计的工具。

此时的连线流程如下：AI agent（工具连接点）-> Vector Store Question Answer Tool（Vector Store 连接点）-> Databricks Vector Store。

## 节点参数

此向量存储节点有四种模式：**Get Many**、**Insert Documents**、**Retrieve Documents (As Vector Store for Chain/Tool)** 和 **Retrieve Documents (As Tool for AI Agent)**。所选模式决定了你能用节点执行哪些操作，以及有哪些输入和输出可用。

节点不提供 **Update Documents** 模式。每种模式都要用到[设置节点](#设置节点)中描述的 **Index** 和 **Content Column** 字段，再加上下文的字段。

### Rerank Results

启用重排序。如果启用此选项，必须给向量存储连接一个重排序节点，例如 [Reranker Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-rerankercohere/)。该节点会随后对查询结果重新排序。此选项可用于 `Get Many`、`Retrieve Documents (As Vector Store for Chain/Tool)` 和 `Retrieve Documents (As Tool for AI Agent)` 模式。

### Get Many 参数

* **Prompt**：输入搜索文本。在托管索引上，节点以 `query_text` 发送它。在自管索引上，Embeddings Databricks 节点会先把它嵌入。
* **Limit**：输入要返回的结果数量。默认 `4`。这是控制结果数量的唯一手段：参见 [No score threshold](#no-score-threshold)。
* **Include Metadata**：是否在输出中包含文档元数据。默认开启。

每个输出条目包含文档及其得分，形如 `{ "document": { "pageContent": "...", "metadata": { ... } }, "score": 0.73 }`。得分不能跨索引或跨搜索模式比较。

### Insert Documents 参数

* **Index**：一个 Direct Access 索引。列表只显示这类索引。按名称输入的 Delta Sync 索引会在任何写入之前报错失败。
* **Content Column**：接收文档文本的列。该列必须存在于索引中，且不能是主键或向量列。节点会在写入前报告错误选择，例如 `Column id is the primary key of <index>. Select another Content Column` 或 `Index <name> has no column <column>. Select a Content Column from: text, source`。
* **Embedding Batch Size**：节点向 Embeddings Databricks 节点发起一次请求时嵌入的文档数。默认 `200`。

给 **Document** 输入连接一个文档加载器，例如 [Default Data Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentdefaultdataloader/)。节点用所连接的 Embeddings Databricks 节点嵌入文档，并为每个文档写入一行。它会输出已插入的文档。行在几秒内即可被搜索到。

节点如何填充行：

* 主键会得到一个随机 UUID。内置文档加载器不会设置文档 ID，因此同一插入运行两次会把文档重复添加而不是更新。请在上游去重，或在 Databricks 中删除旧行。文档自带 `id` 时（例如来自 [LangChain Code](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-code/) 节点），会以该键写入并覆盖已有的行。
* 与索引列匹配的加载器元数据键会写入对应列。节点会丢弃没有对应列的键，也会丢弃命名主键、内容列或向量列的键。被丢弃的键不会给出警告，但输出条目中仍然显示它们。
* 取消执行会中止插入。节点已写入的行会留在索引中。

### Retrieve Documents (As Vector Store for Chain/Tool) 参数

除 **Index** 和 **Content Column** 外，此模式没有自己的字段。获取多少文档由所连接的检索器或工具控制：在 [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 或 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 节点上设置 **Limit**。在这里设置的[节点选项](#节点选项)会应用于这些节点运行的每次搜索。

### Retrieve Documents (As Tool for AI Agent) 参数

* **Description**：向智能体解释索引里有什么、何时搜索它。具体、贴切的描述（例如 `Company handbook. Use it for any question about internal policies and processes.`）能让工具调用更可靠。智能体在节点名称下看到这个工具。
* **Limit**：输入每次工具调用返回的文档数。默认 `4`。
* **Include Metadata**：是否在工具结果中包含文档元数据。默认开启。

## 节点选项

这些选项适用于三种搜索模式：**Get Many**、**Retrieve Documents (As Vector Store for Chain/Tool)** 和 **Retrieve Documents (As Tool for AI Agent)**。

### Metadata Columns

要在文档元数据中返回的列。默认情况下，节点返回索引中除主键、内容列和向量列之外的每一列。选择一个子集可以让智能体读取的数据更小。列表不提供主键和向量列。

### Search Mode

* **Vector**（默认）：纯按语义相似度排序结果。以 `query_type` `ANN` 发送。
* **Hybrid**：在搜索文本上叠加关键词匹配，包含精确词（如产品编号）的文档会排到前面。以 `query_type` `HYBRID` 发送。在自管索引上，节点会同时发送向量和文本。混合搜索每次查询最多返回 200 条结果。

### Metadata Filter

一个 JSON 对象，把结果限定在满足索引列条件的行上。节点以 `filters_json` 发送它。同一对象内的键以 AND 组合。键写列名，除等值比较外还要带运算符：

| 条件                              | Metadata Filter                           |
| --------------------------------- | ----------------------------------------- |
| 等于某值                          | `{"source": "handbook"}`                  |
| 不等于                            | `{"source NOT": "draft"}`                 |
| 比较（`<`、`<=`、`>`、`>=`）      | `{"year >=": 2025}`                       |
| 单列范围                          | `{"price >=": 30000, "price <=": 55000}`  |
| 多个值中的任意一个                | `{"source": ["handbook", "faq"]}`         |
| 词元匹配（不支持 `%` 通配符）     | `{"title LIKE": "pricing"}`               |
| 多列（AND）                       | `{"source": "handbook", "year >=": 2025}` |

需要了解的事项：

* 过滤器只在 **Standard** Vector Search 端点上可用。Storage Optimized 端点期望的是 SQL 过滤字符串，节点目前不支持。设置了过滤器时，节点每次执行会读取一次端点类型，端点不是 Standard 时会在查询前报错：`Index <name> runs on endpoint <endpoint> of type STORAGE_OPTIMIZED. The Metadata Filter works on STANDARD endpoints only.` 不带过滤器的查询对所有端点类型都可用。
* 严格的过滤器可能返回少于 **Limit** 的行。Databricks 先取最近的候选，再进行过滤，所以需要更多匹配时请调高 **Limit**。
* 匹配不到任何内容的过滤器会返回零个条目且不报错。格式错误的 JSON 会在任何请求之前失败，并给出指出 **Metadata Filter** 字段的校验错误。
* 不支持 `BETWEEN`、`LIKE` 中的通配符，以及对 JSON 列内嵌套值的数值比较。完整语法参见 [Databricks filtering guide](https://docs.databricks.com/aws/en/ai-search/filtering-guide)。

## 已知限制

* **始终需要嵌入输入**：每种模式都需要一个 Embeddings Databricks 节点，包括托管索引——尽管 Databricks 自己嵌入查询、节点从不被调用。
* **Insert Documents 仅限 Direct Access 索引**：Delta Sync 索引对节点是只读的。插入时会拒绝把主键或向量列作为 **Content Column**。
* **插入的行得到随机键**，除非文档自带 `id`。内置文档加载器不会设置 ID，因此重跑会复制行而不是更新。
* **Metadata Filter 仅限 Standard 端点**：Storage Optimized 端点接受的是节点尚不支持的 SQL 过滤字符串。在这类端点上带过滤的查询会在运行前失败。
* **混合搜索每次查询最多返回 200 条结果**。
* **严格的过滤器可能返回少于 Limit 的行**，因为 Databricks 在取最近候选之后才过滤。
* **按 token 计费的速率限制**：一次嵌入大批文档可能触发嵌入模型服务的工作区速率限制。如何规避参见 Embeddings Databricks 页面的 [Rate limits](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsdatabricks/#rate-limits)。

### No score threshold <a id="no-score-threshold"></a>

节点有意不提供分数阈值字段。Vector 和 Hybrid 搜索的评分尺度不同：自管索引上的相似度得分可能在 `0.003` 左右，而 Hybrid 搜索会把精确关键词匹配排在 `1.0`。单一阈值不可能同时适用于两者，而错误的阈值会毫无痕迹地丢掉所有结果。用 **Limit** 控制结果数量；如果确实需要针对特定索引的阈值，可以在后续节点中按 `score` 字段过滤。

## 示例：用 AI 智能体回答 Databricks 索引的问题 <a id="example-answer-questions-from-a-databricks-index-with-an-ai-agent"></a>

这个工作流从一个存放在 Delta Sync 索引（由 Databricks 计算嵌入）中的公司手册回答聊天问题。请把其中的索引和模型名称替换为你自己的。

1. 在 Databricks 中，基于手册表创建一个 Delta Sync 索引，例如 `main.docs.handbook_index`，用一个 `content` 列作为嵌入源，并用一个 `source` 列记录文档来源。参见 [Create and query a vector search index](https://docs.databricks.com/aws/en/vector-search/create-query-vector-search)。
2. 添加一个 [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/) 节点。
3. 在其后添加一个 [Databricks AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-databricksaiagent/) 节点。不带追踪导出的 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点同样可用。在 **Options** 中设置一条 **System Message**，例如 `Answer questions about the company handbook with the handbook tool. Say so when the handbook doesn't cover a question.`
4. 在智能体的 **Chat Model** 连接点上点击 **+**，添加一个 [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/) 节点。选择你的 Databricks 凭据和一个支持聊天的模型服务，例如 `system.ai.meta-llama-3-3-70b-instruct`。
5. 在 **Memory** 连接点上点击 **+**，添加一个 [Simple Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorybufferwindow/) 节点，让后续提问保留上下文。
6. 在 **Tool** 连接点上点击 **+**，添加一个 **Databricks Vector Store** 节点。把节点命名为 `handbook`。将 **Operation Mode** 设为 **Retrieve Documents (As Tool for AI Agent)**，在 **Index** 中选择 `main.docs.handbook_index`，把 **Content Column** 留空以便节点使用嵌入源列，并把 **Description** 设为 `Company handbook. Use it for any question about internal policies and processes.` **Limit** 保持 `4`。
7. 在向量存储的 **Embedding** 连接点上点击 **+**，添加一个使用相同凭据和嵌入模型服务（例如 `system.ai.gte-large-en`）的 [Embeddings Databricks](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsdatabricks/) 节点。该索引是托管的，因此 Databricks 会嵌入查询、这个节点不会被调用，但节点仍需要这条连接。
8. 可选：在智能体节点中选择 Databricks 凭据并开启 **Export Traces to MLflow**，以便在 [MLflow Tracing](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-databricksaiagent/#what-the-node-exports) 中查看每次运行，包括手册搜索。
9. 打开聊天，提一个手册能回答的问题。执行结果会显示一次对 `handbook` 工具的调用，带智能体的搜索查询和它返回的文档。

要改用自管索引，请在向量存储节点上设置 **Content Column**，并在 Embeddings Databricks 节点中选择生成索引向量的那个模型。要把智能体限制在索引的一部分上，可以在向量存储节点的选项中添加一个 **Metadata Filter**，例如 `{"source": "handbook"}`。

## 相关资源

* [Migrate from the community package](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/migrate-from-the-community-package/)
* [Databricks 凭据](/integrations/builtin/credentials/databricks/)
* [Embeddings Databricks](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsdatabricks/)
* [Databricks AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-databricksaiagent/)
* [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/)
* [Databricks 节点](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/)，用于 Vector Search 索引操作，例如创建和列出索引
* [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/) 和 [Vector Store Question Answer Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/)
* Databricks 文档中的 [Databricks Vector Search](https://docs.databricks.com/aws/en/generative-ai/vector-search)、[Query index API](https://docs.databricks.com/api/workspace/vectorsearchindexes/queryindex) 和 [filtering guide](https://docs.databricks.com/aws/en/ai-search/filtering-guide)

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

### Self-hosted AI Starter Kit <a id="self-hosted-ai-starter-kit"></a>

刚接触 AI 并且在用自托管 n8n？试试 n8n 的 [self-hosted AI Starter Kit](/deploy/host-n8n/deploy-with-the-ai-starter-kit/)，用 Ollama、Qdrant 和 PostgreSQL 搭建一个概念验证或演示环境。

## 常见问题

### A Embedding sub-node must be connected and enabled

节点的 **Embedding** 输入上没有 Embeddings Databricks 节点。每种模式下都要连接一个，即使在从不被调用的托管索引上也是如此。

### Index uses self-managed embeddings

错误 `Index <name> uses self-managed embeddings. Select a content column` 表示索引自带向量，节点无法推断哪一列存放文本。请在 **Content Column** 中选择该列。

### Index syncs from its source table

**Insert Documents** 面向的是一个 Delta Sync 索引，节点报告 `Index <name> syncs from its source table. Use a Direct Access index to insert documents`。Databricks 会从源表填充 Delta Sync 索引，所以请改为向源表添加行，或插入到一个 Direct Access 索引。

### Insufficient permissions for UC entity

`Databricks Vector Search request failed (403): Insufficient permissions for UC entity <index>` 表示凭据身份缺少对索引的 **SELECT**，插入时则缺少 **MODIFY**。请在 Unity Catalog 中授予该权限，同时授予 **USE CATALOG** 和 **USE SCHEMA**。

### Unity Catalog entity doesn't exist

`Databricks Vector Search request failed (404): Unity Catalog entity <name> does not exist` 表示 **Index** 名称与凭据身份可见的任何索引都不匹配。检查三段式名称，或改用 **From List** 选择索引。

### Query vector dimension doesn't match the index

错误 `query vector dimension <n> does not match index vector dimension <m>` 表示 Embeddings Databricks 节点使用的模型与索引的维度不同。请选择生成索引向量的那个模型。插入时同样的不匹配会表现为 `Databricks rejected the upsert into <index>. Failed primary keys: ...`，并且节点什么都不会写入。

### Failed to retrieve Databricks access token

凭据无法从工作区获取令牌。使用服务主体时，`invalid_client` 表示该主体没有被分配到工作区：请把它添加为拥有 **Workspace access** 权限的工作区成员。如果错误描述显示的是 HTML，说明凭据的 **Host** 不是 Databricks 工作区 URL。

### Host must use HTTPS

节点报错 `Databricks host must use https`，因为凭据的 **Host** 不是 `https://` URL，例如以 `http://` 开头或没有协议头。每个请求都携带令牌，因此节点拒绝明文 HTTP。请输入带 `https://` 的完整工作区 URL。

### 插入时达到速率限制

嵌入模型服务拒绝了某个批次，报错 `REQUEST_LIMIT_EXCEEDED`。触发限制的那个分块没有被写入，但此前写入的分块仍留在索引中，所以重试前请先检查索引。参见 Embeddings Databricks 页面的 [Rate limits](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsdatabricks/#rate-limits)。

### The Metadata Filter works on STANDARD endpoints only

设置了 **Metadata Filter**，而索引运行在 Storage Optimized 端点上——这类端点接受的是节点尚不支持的 SQL 过滤字符串。移除过滤器，或把索引迁到 Standard 端点。如果消息以 `Could not read the type of the endpoint` 开头，说明凭据身份无法读取 Vector Search 端点：授予它对端点的读权限，或移除过滤器。

[^1]: AI 链让你通过一串组件调用与大语言模型（LLM）及其他资源交互。n8n 中的 AI 链不使用持久记忆，因此不能引用先前的上下文（这类需求请用 AI 智能体）。

[^2]: AI 智能体是能够响应用户请求、做出决策并执行现实任务的人工智能系统。它们使用大语言模型（LLM）解读用户输入，并根据手头的信息和资源决定如何最好地处理请求。

[^3]: 在 AI 语境中，工具是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定、聚焦的任务。
