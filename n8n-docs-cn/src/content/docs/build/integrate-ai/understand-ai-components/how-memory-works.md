---
title: "记忆的工作原理"
description: "在 AI 的语境下理解记忆。了解 n8n 中记忆的独特之处。"
---


在 AI 的语境下理解记忆。了解 n8n 中记忆的独特之处。

记忆是 AI 聊天服务的关键部分。记忆[^1]会保存之前消息的历史，让与 AI 的对话得以延续，而不是每次交互都从零开始。

## n8n 中的 AI 记忆 <a id="ai-memory-in-n8n"></a>

要为你的 AI 工作流添加记忆，可以使用以下任一方式：

* [Simple Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorybufferwindow/)：为当前会话存储可自定义长度的聊天历史。这是最容易上手的选择。
* n8n 为其提供了节点的记忆服务。包括：
  * [Motorhead](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorymotorhead/)
  * [Redis Chat Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memoryredischat/)
  * [Postgres Chat Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorypostgreschat/)
  * [Xata](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memoryxata/)
  * [Zep](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memoryzep/)

如果你需要在工作流中进行高级的 AI 记忆管理，请使用 [Chat Memory Manager](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorymanager/) 节点。

以下情况下该节点很有用：

* 无法直接添加记忆节点。
* 需要进行记忆节点之外更复杂的记忆管理。例如，可以添加该节点来检查 Agent 节点响应占用的记忆大小，必要时将其缩减。
* 想向 AI 注入看起来像用户消息的消息，为 AI 提供更多上下文。

## 相关资源

* [理解 AI 组件](/build/integrate-ai/understand-ai-components/)
* [链的作用](/build/integrate-ai/understand-ai-components/what-chains-do/)
* [智能体的作用](/build/integrate-ai/understand-ai-components/what-agents-do/)
* [工具的工作原理](/build/integrate-ai/understand-ai-components/how-tools-work/)
* [用向量存储和检索数据](/build/integrate-ai/understand-ai-components/store-and-search-data-with-vectors/)
* [检索相关上下文](/build/integrate-ai/understand-ai-components/retrieve-relevant-context/)
* [智能体与链的对比](/build/integrate-ai/understand-ai-components/agents-vs-chains/)

[^1]: 在 AI 语境中，记忆（memory）让 AI 工具在多次交互之间保留消息上下文。这样一来，例如你可以与 AI 智能体持续对话，而不必在每条消息里都重复之前的上下文。在 n8n 中，AI 智能体节点可以使用记忆，AI 链则不行。

