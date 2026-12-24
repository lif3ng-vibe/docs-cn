---
title: "Simple Memory"
---


了解如何在 n8n 中使用 Simple Memory 节点。参考技术文档，把 Simple Memory 节点集成到你的工作流中。

用 Simple Memory 节点在工作流中持久化[^1]聊天历史。

本页列出 Simple Memory 节点支持的操作，并提供更多资源的链接。

:::caution
**在队列模式下运行 n8n 时不要使用此节点**

如果你的 n8n 实例使用[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)，此节点在已激活的生产工作流中无法工作。这是因为 n8n 无法保证对 Simple Memory 的每次调用都落到同一个 worker 上。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

配置以下参数来设置节点：

* **Session Key**：输入用于在工作流数据中存储记忆的键。
* **Context Window Length**：输入作为上下文考虑的先前交互轮数。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-langchain.memorybufferwindow 集成模板](https://n8n.io/integrations/window-buffer-memory)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的短期记忆文档](https://docs.langchain.com/oss/javascript/langchain/short-term-memory)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 常见问题 <a id="common-issues"></a>

常见问题及建议的解决方法，参见[常见问题](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorybufferwindow/common-issues/)。

[^1]: 在 AI 语境中，记忆让 AI 工具能在多次交互之间保持消息上下文。这样你就可以与智能体持续对话，而无需在每条消息中都附带上文。在 n8n 中，AI 智能体节点可以使用记忆，但 AI 链不能。
