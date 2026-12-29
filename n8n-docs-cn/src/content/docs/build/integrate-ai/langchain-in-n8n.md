---
title: "n8n 中的 LangChain"
description: "了解 n8n 如何实现 LangChain 概念，以及如何把自托管的 n8n 实例连接到 LangSmith 进行追踪。"
---


了解 n8n 如何实现 LangChain 概念，以及如何把自托管的 n8n 实例连接到 LangSmith 进行追踪。

n8n 的 AI 节点使用 [LangChain](https://docs.langchain.com/oss/javascript/langchain/overview) 的 JavaScript 框架。每个节点都可配置：你可以自行选择智能体、LLM、记忆和其他组件。你还可以像平常一样把任何其他 n8n 节点连接到 LangChain 节点，从而把 LangChain 逻辑与 n8n 支持的任何数据源或服务组合起来。

本页面向已经了解 LangChain、想看它的概念如何映射到 n8n 的读者。如果你是 AI 概念的新手，请从[理解 AI 组件](/build/integrate-ai/understand-ai-components/)开始。

## LangChain 概念如何映射到 n8n 节点

n8n 把大多数 LangChain 概念表示为[集群节点](/integrations/builtin/cluster-nodes/)：一个定义集群主要功能的[根节点](/key-concept-glossary/#root-node-n8n)，并挂载一个或多个[子节点](/key-concept-glossary/#sub-node-n8n)对其进行扩展。

| LangChain 概念 | 节点类别 | 示例节点                                                                                                                                                                                                                                                                                                                                                                                                 | 了解更多                                                                                                                                  |
| ----------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 链             | 根节点     | [Basic LLM Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainllm/)、[Question and Answer Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/)、[Summarization Chain](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainsummarization/)              | [AI 中的链是什么？](/build/integrate-ai/understand-ai-components/what-chains-do/)                                  |
| 智能体             | 根节点     | [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)                                                                                                                                                                                                                                                                                                    | [AI 中的智能体是什么？](/build/integrate-ai/understand-ai-components/what-agents-do/)                                 |
| 语言模型    | 子节点      | [Anthropic Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatanthropic/)、[OpenAI Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatopenai/)、[Ollama Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatollama/)                         | [子节点](/integrations/builtin/cluster-nodes/sub-nodes/)                                                            |
| 向量存储      | 根节点     | [Pinecone Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstorepinecone/)、[Qdrant Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoreqdrant/)、[Simple Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoreinmemory/) | [用向量存储和检索数据](/build/integrate-ai/understand-ai-components/store-and-search-data-with-vectors/) |
| 记忆            | 子节点      | [Postgres Chat Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorypostgreschat/)、[Redis Chat Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memoryredischat/)、[Simple Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorybufferwindow/)                 | [记忆的工作原理](/build/integrate-ai/understand-ai-components/how-memory-works/)                                     |
| 工具              | 子节点      | [Call n8n Workflow Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolworkflow/)、[Custom Code Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolcode/)、[Wikipedia](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolwikipedia/)                                      | [AI 中的工具是什么？](/build/integrate-ai/understand-ai-components/how-tools-work/)                                   |
| 检索器         | 子节点      | [Vector Store Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrievervectorstore/)、[Workflow Retriever](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-retrieverworkflow/)                                                                                                                                       | [检索相关上下文](/build/integrate-ai/understand-ai-components/retrieve-relevant-context/)                   |
| 嵌入        | 子节点      | [Embeddings OpenAI](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsopenai/)、[Embeddings Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingscohere/)                                                                                                                                                  | [检索相关上下文](/build/integrate-ai/understand-ai-components/retrieve-relevant-context/)                   |
| 文档加载器   | 子节点      | [Default Data Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentdefaultdataloader/)、[GitHub Document Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentgithubloader/)                                                                                                                              | [子节点](/integrations/builtin/cluster-nodes/sub-nodes/)                                                            |
| 输出解析器     | 子节点      | [Structured Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparserstructured/)、[Auto-fixing Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparserautofixing/)                                                                                                                       | [子节点](/integrations/builtin/cluster-nodes/sub-nodes/)                                                            |
| 文本分割器     | 子节点      | [Recursive Character Text Splitter](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-textsplitterrecursivecharactertextsplitter/)、[Token Splitter](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-textsplittertokensplitter/)                                                                                                  | [子节点](/integrations/builtin/cluster-nodes/sub-nodes/)                                                            |

记忆子节点只能挂载到 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 根节点上。与 LangChain 不同，n8n 的链节点都不支持记忆，因此它们无法引用对话中较早的消息。如果你的工作流需要这样做，请用智能体而不是链。

上面的示例并不完整。要查看每个类别的完整最新节点列表，请浏览[根节点](/integrations/builtin/cluster-nodes/root-nodes/)和[子节点](/integrations/builtin/cluster-nodes/sub-nodes/)库。n8n 还提供了 [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/) 节点，用于从聊天消息启动工作流，以及 [LangChain Code](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-code/) 节点，让你可以直接编写 LangChain JavaScript 代码，实现还没有专属 n8n 节点的功能。

## 在自托管的 n8n 实例中使用 LangSmith

[LangSmith](https://www.langchain.com/langsmith) 是 LangChain 团队推出的开发者平台。把自托管的 n8n 实例连接到 LangSmith，即可像追踪 LangChain 应用一样记录和监控 n8n 的执行。

:::note
**功能可用性**

LangSmith 追踪在以下环境可用：

* **自托管**：所有版本

n8n Cloud 不支持该功能。
:::

把 n8n 连接到 LangSmith：

1. [登录 LangSmith](https://smith.langchain.com/settings)并获取你的 API key。
2. 在托管 n8n 的环境中设置以下[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)：

   | 变量                         | 值                                        |
   | -------------------------------- | -------------------------------------------- |
   | `LANGCHAIN_ENDPOINT`             | `https://api.smith.langchain.com`            |
   | `LANGCHAIN_TRACING_V2`           | `true`                                       |
   | `LANGCHAIN_API_KEY`              | 你的 LangSmith API key                       |
   | `LANGCHAIN_PROJECT`              | 可选的项目名称。默认为 `default` |
   | `LANGCHAIN_CALLBACKS_BACKGROUND` | 设为 `true` 表示异步上传追踪记录       |
3. 重启 n8n。

在 n8n 发送第一条追踪记录后，LangSmith 会创建一个名为 **default** 的项目，除非你把 `LANGCHAIN_PROJECT` 设置成了其他名称。此后所有追踪记录都会进入那个项目。追踪记录可能会有短暂延迟，因为 `LANGCHAIN_CALLBACKS_BACKGROUND` 默认异步上传。调试时把它设为 `false` 可以改为同步上传。

关于 LangSmith 本身的使用方法，请参阅 [LangSmith 文档](https://docs.smith.langchain.com/)。

## 进一步了解 LangChain

使用 n8n 并不需要懂 LangChain，但如果你想深入了解，这些资源会有所帮助：

* [LangChain 文档](https://docs.langchain.com/)涵盖关键概念和用例。可选择 [LangChain | Python](https://docs.langchain.com/oss/python/langchain/overview) 或 [LangChain | JavaScript](https://docs.langchain.com/oss/javascript/langchain/overview) 查看快速开始、代码示例和 API 文档。LangChain 还为 Python 和 JavaScript 提供了[代码模板](https://github.com/langchain-ai/cookbooks)，包含常见模式和用例的思路。
* [What's LangChain?](https://www.ibm.com/think/topics/langchain) 用通俗的语言面向普通读者解释 LangChain 术语。
* Greg Kamradt 的这个 [YouTube 系列](https://youtu.be/_v_fgW2SkkQ?si=8Z2tfAoXnN3lXU9s)结合代码示例逐步讲解 LangChain 文档。
* 加入 n8n 的 [Discord](https://discord.gg/bAt54txhHg)，讨论 LangChain 并与 n8n 社区分享你的项目。

## 相关资源

* [集成 AI](/build/integrate-ai/)
* [MCP 服务器](/build/integrate-ai/mcp-servers/)
* [构建自定义 MCP 服务器](/build/integrate-ai/build-custom-mcp-servers/)
* [理解 AI 组件](/build/integrate-ai/understand-ai-components/)
* [测试并改进 AI 工作流](/build/integrate-ai/test-and-improve-ai-workflows/)
* [AI 示例](/build/integrate-ai/ai-examples/)

