---
title: "AI Agent"
---

了解如何在 n8n 中使用 AI Agent 节点。参考技术文档，把 AI Agent 节点集成到你的工作流中。

AI Agent 节点让你能在 n8n 中构建智能体（AI agent）。连接一个聊天模型和一个或多个工具，智能体会自行决定调用哪些工具来完成任务。

[智能体](#user-content-fn-1)[^1]是一种自主系统：接收数据、做出理性决策，并在其所处环境中行动以达成特定目标。智能体的环境是指智能体能访问的、不属于智能体自身的一切事物。该智能体使用外部工具[^2]和 API 来执行操作和获取信息。它能理解不同工具的能力，并根据任务判断该用哪个工具。

:::note
**连接工具**

你必须给 AI Agent 节点连接至少一个工具[子节点（sub-node）](/integrations/builtin/cluster-nodes/sub-nodes/)。
:::

:::caution
**功能可用性**

从 n8n 1.82.0 起，AI Agent 节点的智能体类型设置已弃用。所有 AI Agent 节点现在都作为 `Tools Agent` 运行——这是过去推荐且使用最广泛的设置。使用旧版 AI Agent 节点且设置为 `Tools Agent` 的工作流或模板仍可正常工作。

带智能体类型设置的节点版本（v1）**将从 n8n 3.0 起移除**。如果你在用 v1 版 AI Agent 节点，请更新到最新版本。SQL Agent 这类用例，可改用近期的 Agent 节点配合 Postgres/MySQL 工具子节点。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-langchain.agent 集成模板](https://n8n.io/integrations/agent)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 智能体文档](https://docs.langchain.com/oss/javascript/langchain/agents)。

如果你刚接触 AI 智能体，可以阅读 [n8n 博客上的 AI 智能体入门介绍](https://blog.n8n.io/ai-agents/)。

想一键把 registry MCP 服务器作为工具接入，参见 [MCP 服务器](/build/integrate-ai/mcp-servers/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 常见问题 <a id="common-issues"></a>

常见错误、问题及建议的解决步骤，参见[常见问题](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/common-issues/)。

[^1]: AI 智能体是能够响应用户请求、做出决策并执行现实任务的人工智能系统。它们使用大语言模型（LLM）解读用户输入，并根据手头的信息和资源决定如何最好地处理请求。

[^2]: 在 AI 语境中，工具是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定、聚焦的任务。
