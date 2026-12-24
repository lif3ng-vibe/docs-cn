---
title: "Vector Store Question Answer Tool"
---


了解如何在 n8n 中使用 Vector Store Question Answer Tool 节点。参考技术文档，把 Vector Store Question Answer Tool 节点集成到你的工作流中。

Vector Store Question Answer 节点是一个工具（tool）[^1]，能让智能体（AI agent）[^2]基于[向量存储](#user-content-fn-3)[^3]中的分块来汇总结果并回答问题。

本页列出 Vector Store Question Answer 节点的节点参数，并提供更多资源的链接。

:::note
**示例与模板**

帮助你上手的使用示例和模板，参见 n8n 的 [Vector Store Question Answer Tool 集成](https://n8n.io/integrations/vector-store-tool/)页面。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

### Description of Data <a id="description-of-data"></a>

输入对向量存储中数据的描述。

### Limit <a id="limit"></a>

要返回的最大结果数。

## n8n 如何生成工具描述 <a id="how-n8n-populates-the-tool-description"></a>

n8n 会用节点名称（点击名称即可编辑）和 **Description of Data** 参数，按以下格式为使用该工具的 AI 智能体生成工具描述：

> 当你需要回答有关 \[节点名称] 的问题时，这个工具很有用。只要你需要有关 \[Description of Data] 的信息，就应始终使用它。输入应是一个完整的问题。

节点名称中的空格会在工具描述中转换为下划线。

:::caution
**避免在节点名称中使用特殊字符**

在节点名称中使用特殊字符会导致智能体运行时报错，例如：

```
Error in sub-node 'OpenAI Chat Model'

Invalid 'tools[0].function.name': string does not match pattern. Expected a string that matches the pattern '^[a-zA-Z0-9_-]+$'.
```

<img src="/img/Jyb3IucG5n-name-characters-error.png" alt="工具名称包含特殊字符时显示的错误信息" data-size="original">

节点名称中只应使用字母数字字符、空格、连字符和下划线。
:::

## 相关资源 <a id="related-resources"></a>

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/vector-store-tool/)。

更多关于 LangChain 中工具的信息，参见 [LangChain 的工具文档](https://langchain-ai.github.io/langgraphjs/how-tos/tool-calling/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 在 AI 场景中，工具是 AI 在响应请求时可以借助的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定的聚焦任务。

[^2]: AI 智能体是一种人工智能系统，能够响应请求、做出决策并为用户执行实际任务。它们使用大语言模型（LLM）来解读用户输入，并决定如何利用手头可得的信息和资源以最佳方式处理请求。

[^3]: 向量存储（vector store，也称向量数据库）以数学形式存储信息。将它与嵌入和检索器配合使用，就能创建一个 AI 在回答问题时可以访问的数据库。
