---
title: "链的作用"
description: "在 AI 语境下理解链。了解 n8n 中的链。"
---


在 AI 语境下理解链。了解 n8n 中的链。

链（chain）[^1]把不同的 AI 组件组合成一个连贯的系统。它们在组件之间建立一系列调用。这些组件可以包括模型和记忆（memory）[^2]（不过请注意，n8n 中的链不能使用记忆）。

## n8n 中的链 <a id="chains-in-n8n"></a>

n8n 提供三种链节点：

* [Basic LLM Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainllm/)：用于与 LLM 交互，不带任何附加组件。
* [Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/)：可以通过检索器（retriever）连接到[向量存储](#user-content-fn-3)[^3]，或通过 Workflow Retriever 节点连接到 n8n 工作流。如果你想创建一个支持就特定文档提问的工作流，就用它。
* [Summarization Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainsummarization/)：接收输入并返回摘要。

n8n 中的链与 LangChain 等其他工具中的链有一个重要区别：所有链节点都不支持记忆。这意味着它们无法记住用户之前的提问。如果你用 LangChain 编写 AI 应用，可以为应用添加记忆。而在 n8n 中，如果你需要工作流支持记忆，请使用智能体。如果你希望用户能与你的应用自然地持续对话，这一点至关重要。

## 相关资源

* [了解 AI 组件](/build/integrate-ai/understand-ai-components/)
* [智能体的作用](/build/integrate-ai/understand-ai-components/what-agents-do/)
* [记忆如何工作](/build/integrate-ai/understand-ai-components/how-memory-works/)
* [工具如何工作](/build/integrate-ai/understand-ai-components/how-tools-work/)
* [使用向量存储和搜索数据](/build/integrate-ai/understand-ai-components/store-and-search-data-with-vectors/)
* [检索相关上下文](/build/integrate-ai/understand-ai-components/retrieve-relevant-context/)
* [智能体 vs 链](/build/integrate-ai/understand-ai-components/agents-vs-chains/)

[^1]: AI 链让你可以通过一系列组件调用来与大型语言模型（LLM）及其他资源交互。n8n 中的 AI 链不使用持久化记忆，因此无法引用之前的上下文（这种需求请用 AI 智能体）。

[^2]: 在 AI 语境中，记忆让 AI 工具能够在多次交互之间保留消息上下文。例如，这让你可以与 AI 智能体持续对话，而无需在每条消息里都附上此前的上下文。在 n8n 中，AI 智能体节点可以使用记忆，AI 链则不能。

[^3]: 向量存储（vector store）即向量数据库，保存信息的数学表示。配合嵌入和检索器使用，可以构建一个供 AI 在回答问题时访问的数据库。

