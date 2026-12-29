---
title: "ReAct Agent"
---

了解如何在 n8n 中使用 AI Agent 节点的 ReAct Agent。参考技术文档，把 ReAct Agent 集成到你的工作流中。

:::caution
**功能可用性**

从 n8n 1.82.0 起，ReAct Agent 已弃用。新建或更新的 AI Agent 节点请改用 [Tools Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/)。只有仍在使用 AI Agent 节点版本 1 的工作流才能选择 ReAct Agent。

AI Agent 节点的版本 1 将从 n8n 3.0 中移除，届时 ReAct Agent 会在所有工作流中停止工作。详情参见 [n8n 3.0 破坏性变更](/changelog/v30-breaking-changes/)。
:::

ReAct Agent 节点实现了 [ReAct](https://react-lm.github.io/) 逻辑。ReAct（推理与行动）结合了思维链提示（chain-of-thought prompting）的推理能力和行动计划生成能力。

ReAct Agent 对给定任务进行推理，确定所需的行动，然后执行这些行动。它遵循推理与行动的循环，直到完成任务。ReAct 智能体可以把复杂任务拆成较小的子任务，排定优先级，然后逐一执行。

关于 AI Agent 节点本身的更多信息，参见 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)。

:::note
**不支持记忆**

ReAct 智能体不支持记忆（memory）子节点。这意味着它无法回忆之前的提示词，也无法模拟持续的对话。
:::

## 节点参数 <a id="node-parameters"></a>

使用以下参数配置 ReAct Agent。

### Prompt <a id="prompt"></a>

选择节点构建提示词（也就是用户查询或聊天输入）的方式。

可选：

* **Take from previous node automatically**：选择此项时，节点期望前一个节点提供名为 `chatInput` 的输入。
* **Define below**：选择此项时，在 **Prompt (User Message)** 字段中提供静态文本或生成动态内容的表达式，作为提示词。

### Require Specific Output Format <a id="require-specific-output-format"></a>

此参数控制是否要求节点按特定格式输出。打开后，n8n 会提示你给节点连接以下输出解析器之一：

* [Auto-fixing Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparserautofixing/)
* [Item List Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparseritemlist/)
* [Structured Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparserstructured/)

## 节点选项 <a id="node-options"></a>

用这些选项创建一条在对话开始时发送给智能体的消息。消息类型取决于你使用的模型：

* **聊天模型**：这类模型有三方交互的概念（AI、系统、人类）。它们可以接收系统消息和人类消息（提示词）。
* **Instruct 模型**：这类模型没有独立的 AI、系统、人类组件的概念。它们只接收一整段文本，即 instruct 消息。

### Human Message Template <a id="human-message-template"></a>

用此选项扩展用户提示词。这是智能体把信息从一次迭代传递到下一次迭代的方式。

可用的 LangChain 表达式：

* `{input}`：包含用户提示词。
* `{agent_scratchpad}`：下一次迭代要记住的信息。

### Prefix Message <a id="prefix-message"></a>

输入一段文本，在对话开始时加在工具列表之前。你不需要自己添加工具列表，LangChain 会自动加上。

### Suffix Message for Chat Model <a id="suffix-message-for-chat-model"></a>

当智能体使用聊天模型时，添加一段文本，在对话开始时附在工具列表之后。你不需要自己添加工具列表，LangChain 会自动加上。

### Suffix Message for Regular Model <a id="suffix-message-for-regular-model"></a>

当智能体使用普通/instruct 模型时，添加一段文本，在对话开始时附在工具列表之后。你不需要自己添加工具列表，LangChain 会自动加上。

### Return Intermediate Steps <a id="return-intermediate-steps"></a>

选择是否在最终输出中包含智能体走过的中间步骤：包含（打开）或不包含（关闭）。

这有助于根据智能体走过的步骤进一步微调它的行为。

### Tracing Metadata <a id="tracing-metadata"></a>

为此智能体的追踪事件添加自定义键值元数据。在 [LangSmith](/build/integrate-ai/langchain-in-n8n/#在自托管的-n8n-实例中使用-langsmith) 这类追踪工具中过滤和调试运行时很有用。

键或值为空的条目会被忽略。

## 相关资源 <a id="related-resources"></a>

更多信息参见 LangChain 的 [ReAct Agents](https://docs.langchain.com/oss/javascript/langchain/agents) 文档。

## 模板与示例 <a id="templates-and-examples"></a>

参见主 AI Agent 节点的[模板与示例](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/#templates-and-examples)一节。

## 常见问题 <a id="common-issues"></a>

常见疑问、问题及建议的解决方法，参见[常见问题](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/common-issues/)。
