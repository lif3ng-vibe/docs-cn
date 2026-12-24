---
title: "Structured Output Parser"
---


了解如何在 n8n 中使用 Structured Output Parser 节点。参考技术文档，把 Structured Output Parser 节点集成到你的工作流中。

用 Structured Output Parser 节点基于 JSON Schema 返回字段。

本页列出 Structured Output Parser 节点的节点参数，并提供更多资源的链接。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Schema Type**：定义输出结构和校验规则。提供 schema 有两种方式：

1. **Generate from JSON Example**：输入一个示例 JSON 对象来自动生成 schema。节点会使用该对象的属性类型和属性名，忽略实际值。从 JSON 示例生成 schema 时，n8n 会把每个字段都视为必填。
2. **Define using JSON Schema**：手动输入 JSON schema。如需帮助，可阅读 JSON Schema 的[指南与示例](https://json-schema.org/learn/miscellaneous-examples)来创建有效的 JSON schema。请注意，我们不支持 JSON schema 中的引用（即 `$ref`）。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-langchain.outputparserstructured 集成模板](https://n8n.io/integrations/structured-output-parser)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的结构化输出文档](https://docs.langchain.com/oss/javascript/langchain/structured-output)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 常见问题 <a id="common-issues"></a>

常见疑问或问题及建议解决方法参见[常见问题](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparserstructured/common-issues/)。
