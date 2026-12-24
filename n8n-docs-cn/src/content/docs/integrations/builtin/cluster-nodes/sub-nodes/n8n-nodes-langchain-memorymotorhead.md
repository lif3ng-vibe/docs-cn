---
title: "Motorhead"
---


了解如何在 n8n 中使用 Motorhead 节点。参考技术文档，把 Motorhead 节点集成到你的工作流中。

:::caution
**功能可用性**

Motorhead 项目已不再维护。Motorhead 节点自 n8n 2.8.0 起已弃用。更多信息参见[已弃用与版本化节点](/integrations/builtin/deprecated-nodes/)。
:::

用 Motorhead 节点把 Motorhead 当作记忆[^1]服务器使用。

本页列出 Motorhead 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Motorhead 凭据文档](/integrations/builtin/credentials/motorhead/)。
:::

## 节点参数 <a id="node-parameters"></a>

* **Session ID**：输入用于在工作流数据中存储记忆的 ID。

## 节点参考 <a id="node-reference"></a>

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Motorhead 节点文档集成模板](https://n8n.io/integrations/motorhead)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 单一记忆实例 <a id="single-memory-instance"></a>

如果你在工作流中添加了不止一个 Motorhead 节点，默认情况下所有节点访问的是同一个记忆实例。执行会覆盖现有记忆内容的破坏性操作时要小心，例如 [Chat Memory Manager](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorymanager/) 节点中的 override all messages 操作。如果你在工作流中需要多个记忆实例，请在不同的记忆节点中设置不同的会话 ID。

[^1]: 在 AI 语境中，记忆让 AI 工具能在多次交互之间保持消息上下文。这样你就可以与智能体持续对话，而无需在每条消息中都附带上文。在 n8n 中，AI 智能体节点可以使用记忆，但 AI 链不能。
