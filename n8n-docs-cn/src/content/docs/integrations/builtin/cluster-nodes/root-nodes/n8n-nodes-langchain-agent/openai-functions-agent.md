---
title: "OpenAI Functions Agent"
---

了解如何在 n8n 中使用 AI Agent 节点的 OpenAI Functions Agent。参考技术文档，把 OpenAI Functions Agent 集成到你的工作流中。

:::caution
**功能可用性**

从 n8n 1.82.0 起，OpenAI Functions Agent 已弃用。新建或更新的 AI Agent 节点请改用 [Tools Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/)。只有仍在使用 AI Agent 节点版本 1 的工作流才能选择 OpenAI Functions Agent。

AI Agent 节点的版本 1 将从 n8n 3.0 中移除，届时 OpenAI Functions Agent 会在所有工作流中停止工作。详情参见 [n8n 3.0 破坏性变更](/changelog/v30-breaking-changes/)。
:::

用 OpenAI Functions Agent 节点调用 [OpenAI functions 模型](https://platform.openai.com/docs/guides/function-calling)。这类模型能检测何时应该调用函数，并返回应该传给函数的输入。

关于 AI Agent 节点本身的更多信息，参见 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)。

你可以把这个智能体与[聊天触发器](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/)节点一起使用。连接一个记忆子节点，用户就能进行包含多个提问的持续对话。记忆不会跨会话持久保存。

:::note
**必须使用 OpenAI Chat Model**

此智能体必须搭配 [OpenAI Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatopenai/) 使用。
:::

## 节点参数 <a id="node-parameters"></a>

使用以下参数配置 OpenAI Functions Agent。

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

用以下选项微调 OpenAI Functions Agent 节点的行为：

### System Message <a id="system-message"></a>

如果你想在对话开始前给智能体发一条消息，请输入要发送的内容。

用此选项引导智能体的决策。

### Max Iterations <a id="max-iterations"></a>

输入模型为从用户提示词生成理想答案而应尝试运行的次数。

默认为 `10`。

### Return Intermediate Steps <a id="return-intermediate-steps"></a>

选择是否在最终输出中包含智能体走过的中间步骤：包含（打开）或不包含（关闭）。

这有助于根据智能体走过的步骤进一步微调它的行为。

### Tracing Metadata <a id="tracing-metadata"></a>

为此智能体的追踪事件添加自定义键值元数据。在 [LangSmith](/build/integrate-ai/langchain-in-n8n/#在自托管的-n8n-实例中使用-langsmith) 这类追踪工具中过滤和调试运行时很有用。

键或值为空的条目会被忽略。

## 模板与示例 <a id="templates-and-examples"></a>

参见主 AI Agent 节点的[模板与示例](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/#templates-and-examples)一节。

## 常见问题 <a id="common-issues"></a>

常见疑问、问题及建议的解决方法，参见[常见问题](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/common-issues/)。
