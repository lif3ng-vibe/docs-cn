---
title: "Chat Memory Manager"
---


了解如何在 n8n 中使用 Chat Memory Manager 节点。参考技术文档，把 Chat Memory Manager 节点集成到你的工作流中。

Chat Memory Manager 节点在工作流中管理聊天消息记忆[^1]。用此节点在内存型[向量存储](#user-content-fn-2)[^2]中加载、插入和删除聊天消息。

以下情况适合使用此节点：

* 无法直接添加记忆节点。
* 需要做比记忆节点更复杂的记忆管理。例如，你可以添加此节点检查 Agent 节点响应占用的记忆大小，并在需要时缩减它。
* 想向 AI 注入看起来像用户消息的消息，为 AI 提供更多上下文。

本页列出 Chat Memory Manager 节点支持的操作，并提供更多资源的链接。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Operation Mode**：在 **Get Many Messages**、**Insert Messages** 和 **Delete Messages** 操作之间选择。
* **Insert Mode**：在 **Insert Messages** 模式下可用。可选：
  * **Insert Messages**：在现有消息旁边插入消息。
  * **Override All Messages**：替换当前记忆。
* **Delete Mode**：在 **Delete Messages** 模式下可用。可选：
  * **Last N**：删除最后 N 条消息。
  * **All Messages**：删除记忆中的消息。
* **Chat Messages**：在 **Insert Messages** 模式下可用。定义要插入记忆的聊天消息，包括：
  * **Type Name or ID**：设置消息类型。可选：
    * **AI**：用于来自 AI 的消息。
    * **System**：添加一条包含 AI 指令的消息。
    * **User**：用于来自用户的消息。在其他 AI 工具和指南中，这种消息类型有时被称为 'human' 消息。
  * **Message**：输入消息内容。
  * **Hide Message in Chat**：选择 n8n 是否在聊天 UI 中向用户显示这条消息（关闭时显示，开启时不显示）。
* **Messages Count**：在选择 **Last N** 时的 **Delete Messages** 模式下可用。输入要删除的最近消息条数。
* **Simplify Output**：在 **Get Many Messages** 模式下可用。开启后可简化输出，只保留发送方（AI、用户或 system）和文本。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Chat Memory Manager 节点文档集成模板](https://n8n.io/integrations/chat-memory-manager)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Memory 文档](https://langchain-ai.github.io/langgraphjs/concepts/memory/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 在 AI 语境中，记忆让 AI 工具能在多次交互之间保持消息上下文。这样你就可以与智能体持续对话，而无需在每条消息中都附带上文。在 n8n 中，AI 智能体节点可以使用记忆，但 AI 链不能。

[^2]: 向量存储（vector store）也叫向量数据库，存储信息的数学表示。将它与嵌入和检索器结合使用，可以创建一个 AI 在回答问题时可以访问的数据库。
