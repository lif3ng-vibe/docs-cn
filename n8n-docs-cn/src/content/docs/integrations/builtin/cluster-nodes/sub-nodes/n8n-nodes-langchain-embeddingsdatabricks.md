---
title: "Embeddings Databricks"
---


了解如何在 n8n 中使用 Embeddings Databricks 节点。用 Databricks 模型服务生成嵌入，并把该节点与 Databricks Vector Store 节点搭配使用。

用 Embeddings Databricks 节点，借助你的 Databricks 工作区提供的嵌入模型为文本生成嵌入（embedding）[^1]。该节点查询 [Unity AI Gateway 模型服务](https://docs.databricks.com/aws/en/ai-gateway/model-services)，与 [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/) 节点使用的是同一个网关。它的主要职责是与 [Databricks Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/) 节点搭配——后者在任何操作模式下都需要一个嵌入连接。

本页介绍 Embeddings Databricks 节点的前置条件、设置步骤、配对规则、节点参数和已知问题。

:::note
**凭据**

身份验证的设置指引参见 [Databricks 凭据](/integrations/builtin/credentials/databricks/)。该节点只接受 **Databricks OAuth2 API** 凭据，且需使用服务主体或用户登录。不接受个人访问令牌。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 前置条件

* 一个启用了 Unity AI Gateway 的 Databricks 工作区。
* n8n 中的一个 [Databricks OAuth2 凭据](/integrations/builtin/credentials/databricks/#supported-authentication-methods)，使用服务主体或用户登录。
* 凭据所用的身份需要对承载模型服务的目录和架构（schema）拥有 **USE CATALOG** 和 **USE SCHEMA** 权限，并对模型服务拥有 **EXECUTE** 权限。Databricks 默认把 `system.ai` 模型服务的 **EXECUTE** 权限授予所有工作区用户。参见 [Databricks 所需权限](/integrations/builtin/credentials/databricks/#required-databricks-privileges)。

## 设置节点

1. 向工作流添加一个 [Databricks Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/) 节点，或其他接受嵌入子节点的节点。
2. 选择节点 **Embedding** 连接口上的 **+**，然后选择 **Embeddings Databricks**。
3. 在 **Credential to connect with** 下，选择一个已有的 Databricks OAuth2 凭据或创建新凭据。
4. 在 **Model** 中打开列表并挑选一个模型服务。n8n 会加载该凭据可访问且支持嵌入的模型服务，并排除聊天模型。输入文字可过滤列表。要使用未列出的服务，切换到 **ID** 并输入其完整名称，例如 `system.ai.gte-large-en`。

## 把节点与 Databricks 索引配对

选哪个模型取决于 Databricks Vector Store 节点所用的索引：

* **托管索引**（带 Databricks 嵌入模型的 Delta Sync 索引）：Databricks 会用索引自带的模型自行嵌入查询。Embeddings Databricks 节点必须连接，但不会被调用，因此任何模型服务都可以。
* **自管索引**（Direct Access 索引，或自带向量列的 Delta Sync 索引）：Embeddings Databricks 节点会嵌入每一条搜索查询，在 Direct Access 索引上还会嵌入每一条插入的文档。请选择构建索引时使用的模型和维度。用 `databricks-gte-large-en`（1024 维）构建的索引需要 `system.ai.gte-large-en` 模型服务。换用其他模型，搜索时会报 `query vector dimension <n> does not match index vector dimension <m>`，插入时会报 `Databricks rejected the upsert into <index>. Failed primary keys: ...`。

向量存储节点如何决定发送哪种查询形式，参见 Databricks Vector Store 页面上的[索引类型与嵌入](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/#index-types-and-embeddings)。

该节点是标准的嵌入子节点，因此也能与 n8n 中的其他向量存储节点搭配，例如 [Simple Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoreinmemory/)。

## 节点参数

* **Model**：生成嵌入的 Unity AI Gateway 模型服务，命名为 `catalog.schema.service`。
  * **From List**：从该凭据可访问且支持嵌入的模型服务中选择。
  * **ID**：直接输入模型服务的完整名称。适用于支持嵌入但未标明支持嵌入的服务。

## 节点选项

* **Batch Size**：单个请求可发送的最大文档数。默认 `512`，上限 `2048`。调低之前先阅读[速率限制](#rate-limits)。
* **Strip New Lines**：是否在嵌入前移除输入文本中的换行符。默认开启。
* **Timeout**：请求可占用的最长时间（毫秒）。默认 `360000`（六分钟）。超时的请求会以 `Request timed out.` 失败。
* **Max Retries**：失败请求的重试次数。默认 `2`。

## 速率限制 <a id="rate-limits"></a>

按 token 计费的模型服务按工作区限流。Databricks Vector Store 节点插入文档时，会按其 **Embedding Batch Size**（默认 `200`）分块嵌入，每个块再按本节点的 **Batch Size** 拆分为并行发出的请求。过小的 **Batch Size** 会把一个块拆成大量同时发出的请求，可能超出模型服务的工作区限额。节点会以退避（backoff）方式重试被拒绝的请求，直到 **Max Retries** 次数用尽，之后插入会以 `Databricks rate limit reached for <service>: REQUEST_LIMIT_EXCEEDED: Exceeded workspace QPS rate limit` 失败。命中限额的块不会被写入，但此前已嵌入并写入的块仍会留在索引中，因此重试前请检查索引。

要避免此问题，可让 **Batch Size** 保持默认值，使一个块只发出一个请求；保持较低的并发插入量；或为模型使用[预置吞吐量（provisioned throughput）](https://docs.databricks.com/aws/en/machine-learning/foundation-model-apis/deploy-prov-throughput-foundation-model-apis)端点。

## 相关资源

* [Databricks Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/)
* [Databricks AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-databricksaiagent/)
* [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/)
* [Databricks 凭据](/integrations/builtin/credentials/databricks/)
* Databricks 文档中的 [Unity AI Gateway 模型服务](https://docs.databricks.com/aws/en/ai-gateway/model-services)
* 从社区包迁移：参见[从 n8n-nodes-databricks 社区包迁移](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/migrate-from-the-community-package/)

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 常见问题

### 没有可用的模型服务

模型列表为空，节点报告 `No model services found`。工作区未启用 Unity AI Gateway，或凭据的身份无法访问任何模型服务。检查工作区设置，然后至少为一个模型服务授予 **USE CATALOG**、**USE SCHEMA** 和 **EXECUTE** 权限。

### 没有支持嵌入的模型服务

凭据能看到模型服务，但没有任何一个标明支持嵌入。把 **Model** 切换到 **ID**，直接输入服务名称。纯聊天服务在本节点中不可用。

### 找不到模型服务

节点以 `The resource you are requesting could not be found` 失败，错误描述中会指明缺失的服务。**Model** 名称在工作区中不存在。检查三段式名称，或改用 **From List** 选择服务。

### 查询向量维度与索引不匹配

模型与 Databricks Vector Store 节点搜索的索引不匹配。参见[把节点与 Databricks 索引配对](#把节点与-databricks-索引配对)。

### 达到速率限制

执行以 `Databricks rate limit reached for <service>` 和 429 状态失败。参见[速率限制](#rate-limits)。

### 主机必须使用 HTTPS

节点以 `Databricks host must use https` 失败，因为凭据的 **Host** 不是 `https://` URL，例如以 `http://` 开头或没有协议前缀。每个请求都携带令牌，因此节点拒绝明文 HTTP。请输入带 `https://` 的完整工作区 URL。

### 连接错误

节点报告 `Connection error.`，没有 Databricks 消息。凭据的 **Host** 没有指向 Databricks 工作区，或你的 n8n 实例无法访问该工作区。检查主机 URL 和网络路径。

[^1]: 嵌入（embedding）是用向量表示数据的数值形式。AI 通过把值映射到多个维度来解读复杂数据和关系。向量数据库（向量存储）就是为存储和访问嵌入而设计的数据库。
