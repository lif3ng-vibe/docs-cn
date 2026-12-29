---
title: "Postgres Chat Memory"
---


了解如何在 n8n 中使用 Postgres Chat Memory 节点。参考技术文档，把 Postgres Chat Memory 节点集成到你的工作流中。

用 Postgres Chat Memory 节点将 Postgres 用作记忆（memory）[^1] 服务器，以存储聊天历史。

本页列出 Postgres Chat Memory 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

此节点的身份验证信息参见 [Postgres 凭据文档](/integrations/builtin/credentials/postgres/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Session Key**：输入用于在工作流数据中存储记忆的键。
* **Table Name**：输入用于存储聊天历史的表名。如果表不存在，系统会自动创建。
* **Context Window Length**：输入作为上下文考虑的先前交互轮数。

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 单一记忆实例 <a id="single-memory-instance"></a>

如果你在工作流中添加了不止一个 Postgres Chat Memory 节点，默认情况下所有节点访问的是同一个记忆实例。执行会覆盖现有记忆内容的破坏性操作时要小心，例如 [Chat Memory Manager](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorymanager/) 节点中的 override all messages 操作。如果你在工作流中需要多个记忆实例，请在不同的记忆节点中设置不同的会话 ID。

[^1]: 在 AI 场景中，记忆让 AI 工具能够跨多次交互保留消息上下文。这样你就能与智能体持续对话，而不必在每条消息中都附上此前的上下文。在 n8n 中，AI 智能体节点可以使用记忆，但 AI 链不能。
