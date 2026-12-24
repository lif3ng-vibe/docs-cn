---
title: "Wolfram|Alpha tool"
---


了解如何在 n8n 中使用 Wolfram|Alpha tool 节点。参考技术文档，把 Wolfram|Alpha tool 节点集成到你的工作流中。

用 Wolfram|Alpha tool 节点把你的智能体（AI agent）[^1]和链（chain）[^2]连接到 Wolfram|Alpha 的计算智能引擎。

:::note
**凭据**

此节点的身份验证信息参见 [Wolfram|Alpha 凭据文档](/integrations/builtin/credentials/wolframalpha/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Wolfram|Alpha tool 节点文档集成模板](https://n8n.io/integrations/wolframoralpha)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Wolfram|Alpha 的文档](https://products.wolframalpha.com/api)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: AI 智能体是一种人工智能系统，能够响应请求、做出决策并为用户执行实际任务。它们使用大语言模型（LLM）来解读用户输入，并决定如何利用手头可得的信息和资源以最佳方式处理请求。

[^2]: AI 链让你能够通过一串组件调用与大语言模型（LLM）及其他资源交互。n8n 中的 AI 链不使用持久化记忆，因此不能用它来引用先前的上下文（如需此功能请使用 AI 智能体）。
