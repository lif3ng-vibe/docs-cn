---
title: "Custom Code Tool"
---


了解如何在 n8n 中使用 Custom Code Tool 节点。参考技术文档，把 Custom Code Tool 节点集成到你的工作流中。

用 Custom Code Tool 节点编写智能体（AI agent）[^1]可以运行的代码。

本页列出 Custom Code Tool 节点的节点参数，并提供更多资源的链接。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

### Description <a id="description"></a>

为你的自定义代码写一段描述。这能让智能体知道何时使用该工具。例如：

> 调用此工具可获取一个随机颜色。输入应为字符串，包含需要排除的颜色名称，以逗号分隔。

### Language <a id="language"></a>

可以使用 JavaScript 或 Python。

### JavaScript / Python 输入框 <a id="javascript-python-box"></a>

在这里编写代码。

你可以用 `query` 访问工具输入。例如，取输入字符串并将其转为小写：

```js
let myString = query;
return myString.toLowerCase();
```

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Custom Code Tool 节点文档集成模板](https://n8n.io/integrations/code-tool)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于 LangChain 中工具的信息，参见 [LangChain 的工具文档](https://langchain-ai.github.io/langgraphjs/how-tos/tool-calling/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: AI 智能体是一种人工智能系统，能够响应请求、做出决策并为用户执行实际任务。它们使用大语言模型（LLM）来解读用户输入，并决定如何利用手头可得的信息和资源以最佳方式处理请求。
