---
title: "Call n8n Workflow Tool"
---


了解如何在 n8n 中使用 Call n8n Workflow Tool 节点。参考技术文档，把 Call n8n Workflow Tool 节点集成到你的工作流中。

Call n8n Workflow Tool 节点是一个工具（tool）[^1]，能让智能体（AI agent）[^2]运行另一个 n8n 工作流并获取其输出数据。

本页列出 Call n8n Workflow Tool 节点的节点参数，并提供更多资源的链接。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

### Description <a id="description"></a>

输入一段描述。这能让智能体知道何时使用该工具。例如：

> 调用此工具可获取一个随机颜色。输入应为字符串，包含需要排除的颜色名称，以逗号分隔。

### Source <a id="source"></a>

告诉 n8n 要调用哪个工作流。你可以选择以下两种方式之一：

* **Database**：从列表中选择工作流，或输入工作流 ID。
* **Define Below**：粘贴一份完整的[工作流 JSON](/build/manage-workflows/export-and-import/)。

:::caution
当工作流来源使用 **Database** 且在生产环境（而非手动/聊天测试面板）运行智能体时，子工作流必须已发布。否则工具调用会失败并报错 `Workflow is not active and cannot be executed`。错误文本会作为工具结果返回给智能体。在较长的智能体响应中，这很容易被忽略。如果智能体反馈无法获取数据，请检查子工作流是否已发布，以及其执行列表中是否有运行记录。
:::

### Workflow Inputs <a id="workflow-inputs"></a>

当工作流来源使用 **Database** 时，选定一个子工作流（并在该子工作流中定义好 **Workflow Input Schema**）之后，就可以定义 **Workflow Inputs**。

点击 **Refresh** 按钮，从子工作流拉取输入字段。

你可以任意组合以下方式来定义工作流输入值：

* 提供固定值
* 用表达式引用当前工作流中的数据
* 点击字段右侧的 AI 按钮，[让 AI 模型指定该参数](/build/integrate-ai/ai-examples/use-ai-for-parameters/)
* 在表达式中使用 [`$fromAI()` 函数](/build/integrate-ai/ai-examples/use-ai-for-parameters/#use-the-dollarfromai-function)来控制模型填充数据的方式，并把 AI 生成的输入与其他自定义输入混合使用

要引用当前工作流中的数据，请先把字段切换到 Expressions 模式，再从输入面板把字段拖到目标字段上。

要开始使用 `$fromAI()` 函数，请点击字段右侧的"Let the model define this parameter"按钮；之后再点击弹框上的 **X**，即可恢复为用户自定义值。该字段会变成一个预填充了 `$fromAI()` 表达式的表达式字段。在此基础上，你可以自定义该表达式来添加其他静态或动态内容，或调整 `$fromAI()` 函数的参数。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Call n8n Workflow Tool 节点文档集成模板](https://n8n.io/integrations/workflow-tool)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于 LangChain 中工具的信息，参见 [LangChain 的工具文档](https://langchain-ai.github.io/langgraphjs/how-tos/tool-calling/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 在 AI 场景中，工具是 AI 在响应请求时可以借助的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定的聚焦任务。

[^2]: AI 智能体是一种人工智能系统，能够响应请求、做出决策并为用户执行实际任务。它们使用大语言模型（LLM）来解读用户输入，并决定如何利用手头可得的信息和资源以最佳方式处理请求。
