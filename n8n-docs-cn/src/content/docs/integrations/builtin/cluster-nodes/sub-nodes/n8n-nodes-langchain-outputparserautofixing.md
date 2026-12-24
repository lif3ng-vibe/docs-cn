---
title: "Auto-fixing Output Parser"
---


了解如何在 n8n 中使用 Auto-fixing Output Parser 节点。参考技术文档，把 Auto-fixing Output Parser 节点集成到你的工作流中。

Auto-fixing Output Parser 节点会包装另一个输出解析器。如果第一个解析器失败了，它会调用另一个 LLM 来修复其中的错误。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Auto-fixing Output Parser 节点文档集成模板](https://n8n.io/integrations/auto-fixing-output-parser)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的结构化输出文档](https://docs.langchain.com/oss/javascript/langchain/structured-output)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
