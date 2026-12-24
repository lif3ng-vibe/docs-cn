---
title: "Contextual Compression Retriever"
---


了解如何在 n8n 中使用 Contextual Compression Retriever 节点。参考技术文档，把 Contextual Compression Retriever 节点集成到你的工作流中。

Contextual Compression Retriever 节点通过考虑查询中的上下文，改进[向量存储](#user-content-fn-1)[^1]文档相似度搜索所返回的答案。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Contextual Compression Retriever 节点文档集成模板](https://n8n.io/integrations/contextual-compression-retriever)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 向量存储（vector store，也称向量数据库）以数学形式存储信息。将它与嵌入和检索器配合使用，就能创建一个 AI 在回答问题时可以访问的数据库。
