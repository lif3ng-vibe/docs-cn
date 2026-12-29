---
title: "Think Tool"
---


了解如何在 n8n 中使用 Think Tool 节点。参考技术文档，把 Think Tool 节点集成到你的工作流中。

Think Tool 节点是一个工具（tool）[^1]，它会引导智能体（AI agent）[^2]在回答前先做一番思考。本质上，它让智能体在给出答案前通过自言自语来反思问题。对于需要深思才能作答的复杂查询，这一点尤其有用。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Think Tool 节点文档集成模板](https://n8n.io/integrations/think-tool)或[搜索全部模板](https://n8n.io/workflows/)

### 提示词示例 <a id="prompting-example"></a>

举个例子，假设你问智能体：

> *Jack 正在看 Anne。Anne 正在看 George。Jack 已婚，George 未婚，而我们不知道 Anne 是否已婚。是否有一个已婚的人正在看一个未婚的人？*

智能体会用该工具进行如下思考：

> *我们有以下信息：1. Jack 正在看 Anne。2. Anne 正在看 George。3. Jack 已婚。4. George 未婚。5. 我们不知道 Anne 是否已婚。*

> *我们需要判断是否有一个已婚的人正在看一个未婚的人。分两种情况考虑 Anne：*

> *情况一：Anne 已婚。*

> * *如果 Anne 已婚，那么她（已婚）正在看 George（未婚）。此时，一个已婚的人（Anne）正在看一个未婚的人（George）。*

> *情况二：Anne 未婚。*

> * *如果 Anne 未婚，那么 Jack（已婚）正在看 Anne（未婚）。此时，一个已婚的人（Jack）正在看一个未婚的人（Anne）。*

> *在两种情况下，我们都发现有一个已婚的人正在看一个未婚的人。因此，问题的答案是肯定的。*

然后再给出答案：

> *是的，有一个已婚的人正在看一个未婚的人。在关于 Anne 婚姻状况的两种可能情形中，我们都发现有一个已婚的人（Jack 或 Anne）正在看一个未婚的人（George 或 Anne）。*

## 相关资源 <a id="related-resources"></a>

更多关于 LangChain 中工具的信息，参见 [LangChain 的工具文档](https://langchain-ai.github.io/langgraphjs/how-tos/tool-calling/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 在 AI 场景中，工具是 AI 在响应请求时可以借助的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定的聚焦任务。

[^2]: AI 智能体是一种人工智能系统，能够响应请求、做出决策并为用户执行实际任务。它们使用大语言模型（LLM）来解读用户输入，并决定如何利用手头可得的信息和资源以最佳方式处理请求。
