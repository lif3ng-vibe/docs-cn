---
title: "Embeddings Oracle Database"
---


了解如何在 n8n 中使用 Embeddings Oracle Database 节点。参考技术文档，把 Embeddings Oracle Database 节点集成到你的工作流中。

用 Embeddings Oracle Database 节点，借助存储在 Oracle Database 中的 ONNX 模型生成嵌入（embedding）[^1]。该节点适用于执行语义搜索、相似度匹配、检索增强生成（RAG）或任何需要文本向量表示的工作流。

本页列出 Embeddings Oracle Database 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Oracle Database 凭据](/integrations/builtin/credentials/oracledb/)文档。
:::

:::note
**ONNX 模型**

你的 Oracle Database 实例必须支持 Oracle AI Vector Search 和 ONNX 模型执行能力。

使用该节点前，先把一个或多个 ONNX 嵌入模型导入 Oracle Database。只有已导入的模型可供选择。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数

* **Model**：选择用于生成嵌入的 ONNX 模型。可从你的 Oracle Database 实例中可用的模型列表里选择，或手动指定模型 ID。所选模型决定了嵌入的维度和受支持的输入类型。

节点会从所配置的 Oracle Database 连接的 `USER_MINING_MODELS` 视图中加载可用模型。只显示当前数据库用户可访问的模型。

## 模板与示例

[浏览 Embeddings Oracle Database 节点文档集成模板](https://n8n.io/integrations/embeddings-oracle-database)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源

把 ONNX 模型导入 Oracle Database 的更多信息，参见 [Oracle 的 ONNX 模型导入文档](https://docs.oracle.com/en/database/oracle/oracle-database/26/vecse/import-onnx-models-oracle-ai-database-end-end-example.html)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 嵌入（embedding）是用向量表示数据的数值形式。AI 通过把值映射到多个维度来解读复杂数据和关系。向量数据库（向量存储）就是为存储和访问嵌入而设计的数据库。
