---
title: "Wikipedia"
---


了解如何在 n8n 中使用 Wikipedia 节点。参考技术文档，把 Wikipedia 节点集成到你的工作流中。

Wikipedia 节点是一个工具（tool）[^1]，能让智能体（AI agent）[^2]搜索并返回 Wikipedia 中的信息。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Wikipedia 节点文档集成模板](https://n8n.io/integrations/wikipedia)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于 LangChain 中工具的信息，参见 [LangChain 的工具文档](https://langchain-ai.github.io/langgraphjs/how-tos/tool-calling/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 在 AI 场景中，工具是 AI 在响应请求时可以借助的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定的聚焦任务。

[^2]: AI 智能体是一种人工智能系统，能够响应请求、做出决策并为用户执行实际任务。它们使用大语言模型（LLM）来解读用户输入，并决定如何利用手头可得的信息和资源以最佳方式处理请求。
