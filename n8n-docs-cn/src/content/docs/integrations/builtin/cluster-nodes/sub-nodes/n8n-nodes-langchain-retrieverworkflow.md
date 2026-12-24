---
title: "Workflow Retriever"
---


了解如何在 n8n 中使用 Workflow Retriever 节点。参考技术文档，把 Workflow Retriever 节点集成到你的工作流中。

用 Workflow Retriever 节点从 n8n 工作流中检索数据，供 Retrieval QA Chain 或其他检索器节点使用。

本页列出 Workflow Retriever 节点的节点参数，并提供更多资源的链接。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

### Source <a id="source"></a>

告诉 n8n 要调用哪个工作流。你可以选择以下两种方式之一：

* **Database**，然后输入工作流 ID。
* **Parameter**，然后粘贴一份完整的[工作流 JSON](/build/manage-workflows/export-and-import/)。

### Workflow values <a id="workflow-values"></a>

设置要传给所调用工作流的值。

这些值会出现在所调用工作流的触发器节点的输出数据中。你可以在该工作流的表达式中访问这些值。例如，如果你有：

* 一个 **Name** 为 `myCustomValue` 的 **Workflow Values**
* 一个以 Execute Sub-workflow Trigger 节点作为触发器的工作流

访问 `myCustomValue` 值的表达式为 `{{ $('Execute Sub-workflow Trigger').item.json.myCustomValue }}`。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Workflow Retriever 节点文档集成模板](https://n8n.io/integrations/workflow-retriever)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的检索器文档](https://docs.langchain.com/oss/javascript/integrations/retrievers)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
