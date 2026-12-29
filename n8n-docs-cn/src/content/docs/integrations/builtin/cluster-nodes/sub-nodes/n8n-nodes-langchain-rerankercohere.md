---
title: "Reranker Cohere"
---


了解如何在 n8n 中使用 Reranker Cohere 节点。参考技术文档，把 Cohere 重排序集成到你的工作流中。

Reranker Cohere 节点可以对[向量存储](#user-content-fn-2)[^2]返回的结果块进行重排序（rerank）[^1]。你可以把该节点连接到向量存储。

重排序器会把针对给定查询从向量存储中检索到的文档列表按相关性从高到低重新排列。

本页列出 Reranker Cohere 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

此节点的身份验证信息参见 [Cohere 凭据文档](/integrations/builtin/credentials/cohere/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

### Model <a id="model"></a>

选择要使用的重排序模型。可用模型的更多信息参见 [Cohere 的模型文档](https://docs.cohere.com/docs/models#rerank)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Reranker Cohere 集成模板](https://n8n.io/integrations/reranker-cohere)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 重排序（reranking）是一种通过调整候选文档列表的顺序来提升搜索结果相关性的技术。检索增强生成（RAG）等应用会使用重排序，把最相关的信息优先用于生成或下游任务。

[^2]: 向量存储（vector store，也称向量数据库）以数学形式存储信息。将它与嵌入和检索器配合使用，就能创建一个 AI 在回答问题时可以访问的数据库。
