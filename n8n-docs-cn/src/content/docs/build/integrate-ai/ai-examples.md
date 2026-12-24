---
title: "AI 示例"
description: "使用 n8n 构建 AI 功能的示例工作流与用例。"
---


使用 n8n 构建 AI 功能的示例工作流与用例。

本节讲解重要的 AI 概念，并提供突出这些概念的工作流模板，附有说明和配置指南。这些示例覆盖常见用例，并展示 n8n 高级 AI 的各项特性。

* **智能体与链**

  了解 AI 中的智能体[^1]和链[^2]，包括借助示例工作流探究两者的关键差异。

  [→ AI 中的链是什么？](/build/integrate-ai/understand-ai-components/what-chains-do/)\
  [→ AI 中的智能体是什么？](/build/integrate-ai/understand-ai-components/what-agents-do/)\
  [→ 智能体与链的关键差异演示](/build/integrate-ai/understand-ai-components/agents-vs-chains/)
* **调用 n8n Workflow Tool**

  了解 AI 中的工具[^3]，然后研究把 n8n 工作流用作自定义工具的示例，让你的 AI 工作流访问更多数据。

  [→ AI 中的工具是什么？](/build/integrate-ai/understand-ai-components/how-tools-work/)\
  [→ 与 Google Sheets 对话](/build/integrate-ai/ai-examples/use-google-sheets-as-a-data-source/)\
  [→ 调用 API 获取数据](/build/integrate-ai/ai-examples/call-apis/)\
  [→ 设置人工回退](/build/integrate-ai/ai-examples/set-a-human-fallback-for-ai-workflows/)\
  [→ 让 AI 用 `$fromAI()` 指定工具参数](/build/integrate-ai/ai-examples/use-ai-for-parameters/)
* **向量数据库**

  了解 AI 中的[向量数据库](#user-content-fn-4)[^4]，以及嵌入[^5]、检索器（retriever）等相关概念。

  [→ 什么是向量数据库？](/build/integrate-ai/understand-ai-components/store-and-search-data-with-vectors/)\
  [→ 从网站内容填充 Pinecone 向量数据库](/build/integrate-ai/ai-examples/use-website-content/)
* **记忆**

  了解 AI 中的记忆[^6]。

  [→ AI 中的记忆是什么？](/build/integrate-ai/understand-ai-components/how-memory-works/)
* **AI 工作流模板**

  你可以在 n8n 网站上浏览 AI 模板，其中也包括社区贡献的模板。

  [→ 浏览所有 AI 模板](https://n8n.io/workflows/?categories=25)

## 本节内容

* [用 Google Sheets 作为数据源](/build/integrate-ai/ai-examples/use-google-sheets-as-a-data-source/)：使用 n8n workflow 工具把 Google Sheets 中的数据加载进你的 AI 工作流。
* [调用 API](/build/integrate-ai/ai-examples/call-apis/)：使用 n8n workflow 工具，通过 HTTP Request 节点从 API 加载数据。
* [使用网站内容](/build/integrate-ai/ai-examples/use-website-content/)：抓取一个网站，把数据加载到 Pinecone，然后在聊天工作流中查询。
* [工具中的人在回路](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)：在 AI 智能体运行某个工具前要求人工批准。
* [为 AI 工作流设置人工回退](/build/integrate-ai/ai-examples/set-a-human-fallback-for-ai-workflows/)：当 AI 无法提供帮助时，转由人工作答。
* [用 AI 填充参数](/build/integrate-ai/ai-examples/use-ai-for-parameters/)：使用 `$fromAI()` 为 AI 应用工具动态填充参数。

## 相关资源

* [集成 AI](/build/integrate-ai/)
* [MCP 服务器](/build/integrate-ai/mcp-servers/)
* [构建自定义 MCP 服务器](/build/integrate-ai/build-custom-mcp-servers/)
* [理解 AI 组件](/build/integrate-ai/understand-ai-components/)
* [n8n 中的 LangChain](/build/integrate-ai/langchain-in-n8n/)
* [测试并改进 AI 工作流](/build/integrate-ai/test-and-improve-ai-workflows/)

[^1]: AI 智能体（AI agent）是能够响应请求、做出决策并替用户完成真实任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并利用手头可用的信息和资源决定如何最优地处理请求。

[^2]: AI 链（chain）让你以一系列组件调用与 LLM 及其他资源交互。n8n 中的 AI 链不使用持久化记忆，因此无法引用先前的上下文（这种需求请用 AI 智能体）。

[^3]: 在 AI 语境中，工具（tool）是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以借助工具与外部系统交互，或完成特定且聚焦的任务。

[^4]: 向量存储（vector store）或向量数据库存储信息的数学表示。配合嵌入和检索器使用，可以构建一个供 AI 在回答问题时访问的数据库。

[^5]: 嵌入（embedding）是数据以向量形式的数值表示。AI 通过在多个维度上映射取值，来解读复杂的数据及其关系。向量数据库（即向量存储）就是为存储和访问嵌入而设计的数据库。

[^6]: 在 AI 语境中，记忆（memory）让 AI 工具在多次交互之间保留消息上下文。这样一来，例如你可以与 AI 智能体持续对话，而不必在每条消息里都重复之前的上下文。在 n8n 中，AI 智能体节点可以使用记忆，AI 链则不行。

