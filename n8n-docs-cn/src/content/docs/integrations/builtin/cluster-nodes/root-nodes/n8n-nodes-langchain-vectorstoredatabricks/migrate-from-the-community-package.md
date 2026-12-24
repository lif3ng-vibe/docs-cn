---
title: "Migrate from the community package"
---

把工作流从 n8n-nodes-databricks 社区包迁移到内置的 Databricks 节点：节点对照、字段差异和行为变化。

内置 Databricks 节点取代了 [n8n-nodes-databricks](https://www.npmjs.com/package/n8n-nodes-databricks) 社区包。本页把每个社区节点对应到其内置等价节点，列出移动过的字段，并说明可以预期的行为变化。

社区节点与内置节点的节点类型不同，因此无法就地转换节点。对于工作流中的每个社区节点，做法是：添加内置节点、迁移设置、重新连线，然后删除社区节点。

内置 AI 节点需要带服务主体或用户登录的 [Databricks OAuth2 凭据](/integrations/builtin/credentials/databricks/#supported-authentication-methods)。社区包的主机加个人访问令牌（personal access token）凭据在 AI 节点上没有内置等价物；只有内置的 [Databricks](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/) 和 [Databricks Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-databrickstrigger/) 节点接受个人访问令牌。

## 节点对照

| 社区节点                 | 内置节点                                                                                                                                    | 变化内容                                                                                                                                                                                                                                                                                                                               |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Databricks              | [Databricks](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/)                                             | 资源相同。内置节点增加了 Job 操作和一个 [Databricks Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-databrickstrigger/) 节点。                                                                                                                                                                     |
| Databricks Chat Model   | [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/)         | **Model** 改为选择 Unity AI Gateway 模型服务 `catalog.schema.service`，而不是 serving endpoint。**Conversation ID** 和 **Return Trace** 选项不再存在。                                                                                                                                                                              |
| Embeddings Databricks   | [Embeddings Databricks](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsdatabricks/)     | **Serving Endpoint** 变为 **Model**，即支持嵌入的模型服务列表。                                                                                                                                                                                                                                                                      |
| Databricks Vector Store | [Databricks Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/) | **Index Name** 变为 **Index**，是一个下拉列表或完整的 `catalog.schema.index` 名称。**Text Column** 变为 **Content Column**，从索引的列中选取。**Metadata Columns** 改为多选，而不是逗号分隔列表。**Score Threshold** 已移除，请改用 **Limit**。新增：**Search Mode** 和 **Metadata Filter**。 |
| Databricks AI Agent     | [Databricks AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-databricksaiagent/)         | **Enable MLflow Tracking** 变为 **Export Traces to MLflow**。默认实验路径 `/Shared/n8n-workflows-<workflow-id>` 保持不变，新增的 **Experiment** 字段让你可以选择一个现有实验。智能体上的凭据只在导出时需要。                                                                                                                 |

## Vector Store 节点上的字段差异

| 社区字段                                     | 内置字段                    | 说明                                                                                                                                                                                     |
| ------------------------------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Index Name**（文本）                       | **Index**                   | 选择 **From List**，或在 **Name** 中输入完整名称。在 **Insert Documents** 模式下，列表只显示 Direct Access 索引。                                                                          |
| **Text Column**（默认 `text`）              | **Content Column**          | 从索引的列中选取。在托管索引上留空即可使用嵌入源列。                                                                                                                                      |
| **Metadata Columns**（逗号分隔文本）        | **Metadata Columns** 选项   | 一个多选控件。留空则返回除主键、内容列和向量列之外的每一列。                                                                                                                              |
| **Score Threshold**（默认 `0.8`）           | 无                          | 请改用 **Limit**。原因参见 [No score threshold](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/#no-score-threshold)。 |
| 无                                          | **Search Mode** 选项        | **Vector** 或 **Hybrid**。                                                                                                                                                                |
| 无                                          | **Metadata Filter** 选项    | 一个以 `filters_json` 发送的 JSON 过滤器。                                                                                                                                                |

## 需要预期的行为变化

* **托管索引上的搜索可以正常工作。** 社区节点总是发送 `query_vector`，因此凡是在由 Databricks 计算嵌入的 Delta Sync 索引上的搜索都会失败。内置节点会按索引要求发送 `query_text` 或 `query_vector`。参见 [Index types and embeddings](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/#index-types-and-embeddings)。
* **不再有结果被阈值丢弃。** 社区节点的 **Score Threshold** 默认为 `0.8`，会把相似度得分远低于该值的索引上的所有结果都丢弃。内置节点返回得分最高的 **Limit** 条结果。
* **混合搜索和元数据过滤** 在所有搜索模式下都可用，包括智能体把索引当作工具使用的场景。
* **插入操作会在请求前做校验。** 如果是 Delta Sync 索引或选错了 **Content Column**，会返回一条指出问题的错误消息，而不是原始的 API 报错。
* **智能体不会偏离。** 内置 Databricks AI Agent 运行 AI Agent 节点自身的代码而不是某个分支版本，因此它拥有相同的选项，也能获得相同的修复。
* **追踪数据仍落在同一个实验里**，你在现有工作流中替换智能体节点时也是如此，因为默认实验路径包含工作流 ID。

## 相关资源

* [Databricks Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/)
* [Embeddings Databricks](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsdatabricks/)
* [Databricks AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-databricksaiagent/)
* [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/)
* [Databricks 凭据](/integrations/builtin/credentials/databricks/)
