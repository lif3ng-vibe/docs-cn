---
title: "MultiQuery Retriever"
---


了解如何在 n8n 中使用 MultiQuery Retriever 节点。参考技术文档，把 MultiQuery Retriever 节点集成到你的工作流中。

MultiQuery Retriever 节点用 LLM 针对给定的用户输入查询，从不同视角生成多个查询，从而将提示词调优的过程自动化。

本页列出 MultiQuery Retriever 节点的节点参数，并提供更多资源的链接。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点选项 <a id="node-options"></a>

* **Query Count**：输入要生成的查询不同版本的数量。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 MultiQuery Retriever 节点文档集成模板](https://n8n.io/integrations/multiquery-retriever)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的检索器文档](https://docs.langchain.com/oss/javascript/integrations/retrievers)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
