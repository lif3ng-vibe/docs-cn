---
title: "Recursive Character Text Splitter"
---


了解如何在 n8n 中使用 Recursive Character Text Splitter 节点。参考技术文档，把 Recursive Character Text Splitter 节点集成到你的工作流中。

Recursive Character Text Splitter 节点会递归拆分文档数据，尽可能保持段落、句子乃至单词的完整性。

本页列出 Recursive Character Text Splitter 节点的节点参数，并提供更多资源的链接。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Chunk Size**：输入每个分块（chunk）的字符数。
* **Chunk Overlap**：输入分块之间的重叠量。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Recursive Character Text Splitter 节点文档集成模板](https://n8n.io/integrations/recursive-character-text-splitter)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的文本拆分器文档](https://docs.langchain.com/oss/javascript/integrations/splitters)和 [LangChain 的按字符递归拆分文档](https://reference.langchain.com/javascript/langchain-textsplitters/RecursiveCharacterTextSplitter)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
