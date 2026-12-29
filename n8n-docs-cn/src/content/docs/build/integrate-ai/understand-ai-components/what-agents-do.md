---
title: "智能体的作用"
description: "在 AI 语境下理解智能体（AI agent）。学习 n8n 如何提供智能体。"
---


在 AI 语境下理解智能体（AI agent）。学习 n8n 如何提供智能体。

理解智能体[^1]的一种方式，是把它看作一条会做决策的[链](/build/integrate-ai/understand-ai-components/what-chains-do/)。链按预定顺序调用不同的 AI 组件，而智能体则用语言模型来决定要执行哪些动作。

智能体是 AI 中扮演决策者角色的部分。它们可以与其他智能体和工具[^2]交互。当你向智能体发送查询时，它会尝试挑选最合适的工具来回答。智能体会根据你的具体查询以及配置其行为的提示词进行调整。

## n8n 中的智能体 <a id="agents-in-n8n"></a>

n8n 提供一个 Agent 节点，根据你选择的设置，它可以充当不同类型的智能体。可用智能体类型的详细信息请参考 [Agent 节点文档](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)。

当你执行包含智能体的工作流时，智能体会运行多次。例如，它可能先做一次初始设置，接着运行一次来调用工具，然后再运行一次来评估工具的响应并回复用户。

## 相关资源

* [了解 AI 组件](/build/integrate-ai/understand-ai-components/)
* [链的作用](/build/integrate-ai/understand-ai-components/what-chains-do/)
* [记忆如何工作](/build/integrate-ai/understand-ai-components/how-memory-works/)
* [工具如何工作](/build/integrate-ai/understand-ai-components/how-tools-work/)
* [使用向量存储和搜索数据](/build/integrate-ai/understand-ai-components/store-and-search-data-with-vectors/)
* [检索相关上下文](/build/integrate-ai/understand-ai-components/retrieve-relevant-context/)
* [智能体 vs 链](/build/integrate-ai/understand-ai-components/agents-vs-chains/)

[^1]: AI 智能体是能够响应用户请求、做出决策并执行现实任务的人工智能系统。它们使用大语言模型（LLM）来解读用户输入，并根据手头的信息和资源决定如何最佳地处理请求。

[^2]: 在 AI 语境中，工具是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以借助工具与外部系统交互，或完成特定而聚焦的任务。
