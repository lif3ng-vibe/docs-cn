---
title: "AI Agent Tool"
---


了解如何在 n8n 中使用 AI Agent Tool 节点。参考技术文档，把 AI Agent Tool 节点集成到你的工作流中。

AI Agent Tool 节点让工作流中的根级智能体（AI agent）[^1]能够把其他智能体作为工具来调用，从而简化多智能体的编排。

[主智能体](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/)可以监督 AI Agent Tool 节点并把工作委派给它们，这些节点各自专精于不同的任务和知识领域。这样你就能在单个工作流中使用多个智能体，而不必承担子工作流所需的那种上下文和变量管理的复杂度。你还可以把 AI Agent Tool 节点嵌套成多层，以应对更复杂的多层用例。

本页列出 AI Agent Tool 节点的节点参数，并提供更多资源的链接。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

使用以下参数配置 AI Agent Tool 节点：

* **Description**：向 LLM 描述该智能体的用途和职责范围。一段优质、具体的描述能让父级智能体知道何时把任务委派给该智能体处理。
* **Prompt (User Message)**：发送给 LLM 的提示词，说明要执行什么操作、要返回什么信息。
* **Require Specific Output Format**：是否要求节点采用特定的输出格式。开启后，n8n 会提示你连接[主智能体页面](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/#require-specific-output-format)中介绍的输出解析器之一。
* **Enable Fallback Model**：是否启用回退模型。启用后，n8n 会提示你连接一个备用聊天模型，以便在主模型失败或不可用时使用。

## 节点选项 <a id="node-options"></a>

使用以下选项细化 AI Agent Tool 节点的行为：

* **System Message**：在对话开始前发送给智能体的消息。
* **Max Iterations**：模型在停止前为生成响应而运行的最大次数。
* **Return Intermediate Steps**：是否在最终输出中包含智能体执行的中间步骤。
* **Automatically Passthrough Binary Images**：是否将二进制图像自动以图像类型消息的形式传给智能体。
* **Batch Processing**：是否启用以下用于速率限制的批处理选项：
  * **Batch Size**：并行处理的条目数。这有助于应对速率限制，但可能影响日志输出的顺序。
  * **Delay Between Batches**：每批之间等待的毫秒数。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 AI Agent Tool 节点文档集成模板](https://n8n.io/integrations/ai-agent-tool)或[搜索全部模板](https://n8n.io/workflows/)

## 使用 `$fromAI()` 动态设置工具参数 <a id="dynamic-parameters-for-tools-with-dollarfromai"></a>

要了解如何为应用节点工具动态填充参数，参见[让 AI 用 `$fromAI()` 指定工具参数](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。

[^1]: AI 智能体是一种人工智能系统，能够响应请求、做出决策并为用户执行实际任务。它们使用大语言模型（LLM）来解读用户输入，并决定如何利用手头可得的信息和资源以最佳方式处理请求。
