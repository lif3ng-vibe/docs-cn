---
title: "工具的工作原理"
description: "在 AI 的语境下理解工具。了解 n8n 中工具的独特之处。"
---


在 AI 的语境下理解工具。了解 n8n 中工具的独特之处。

在 AI 中，"工具"有特定含义。工具就像插件（addon），你的 AI 可以借助它们访问额外的上下文或资源。

还有几种别的说法：

> 工具是智能体用来与外界交互的接口（[来源](https://langchain-ai.github.io/langgraphjs/how-tos/tool-calling/)）

> 我们可以把这些工具近似理解为 AI 模型可以调用的函数（[来源](https://www.udemy.com/course/chatgpt-and-langchain-the-complete-developers-masterclass/)）

## n8n 中的 AI 工具 <a id="ai-tools-in-n8n"></a>

n8n 提供了内置节点[^1]和一个 [MCP 服务器](/build/integrate-ai/mcp-servers/)注册表，你可以把它们作为工具连接到你的 [AI 智能体](#user-content-fn-2)[^2]。内置节点包括 [Wikipedia](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolwikipedia/)、[SerpAPI](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolserpapi/) 等热门服务。除此之外，n8n 还提供了三个格外强大的工具：

* [Call n8n Workflow Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolworkflow/)：用它把任意 n8n 工作流加载为工具。
* [Custom Code Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolcode/)：编写你的智能体可以运行的代码。
* [HTTP Request Tool](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)：发起调用，抓取网页或从 API 获取数据。

接下来的三个示例重点展示 Call n8n Workflow Tool：

* [与 Google Sheets 对话](/build/integrate-ai/ai-examples/use-google-sheets-as-a-data-source/)
* [调用 API 获取数据](/build/integrate-ai/ai-examples/call-apis/)
* [设置人工回退](/build/integrate-ai/ai-examples/set-a-human-fallback-for-ai-workflows/)

你还可以学习如何[让 AI 用 `$fromAI()` 函数为工具动态指定参数](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。

## 相关资源

* [理解 AI 组件](/build/integrate-ai/understand-ai-components/)
* [链的作用](/build/integrate-ai/understand-ai-components/what-chains-do/)
* [智能体的作用](/build/integrate-ai/understand-ai-components/what-agents-do/)
* [记忆的工作原理](/build/integrate-ai/understand-ai-components/how-memory-works/)
* [用向量存储和检索数据](/build/integrate-ai/understand-ai-components/store-and-search-data-with-vectors/)
* [检索相关上下文](/build/integrate-ai/understand-ai-components/retrieve-relevant-context/)
* [智能体与链的对比](/build/integrate-ai/understand-ai-components/agents-vs-chains/)

[^1]: n8n 集群节点由一个根节点和一个或多个子节点组成。子节点扩展根节点的功能，提供对特定服务或资源的访问，或提供特定类型的专用处理能力，例如计算器功能。

[^2]: AI 智能体（AI agent）是能够响应请求、做出决策并替用户完成真实任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并利用手头可用的信息和资源决定如何最优地处理请求。

