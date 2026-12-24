---
title: "Plan and Execute Agent"
---

了解如何在 n8n 中使用 AI Agent 节点的 Plan and Execute Agent。参考技术文档，把 Plan and Execute Agent 集成到你的工作流中。

:::caution
**功能可用性**

从 n8n 1.82.0 起，Plan and Execute Agent 已弃用。新建或更新的 AI Agent 节点请改用 [Tools Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/)。只有仍在使用 AI Agent 节点版本 1 的工作流才能选择 Plan and Execute Agent。

AI Agent 节点的版本 1 将从 n8n 3.0 中移除，届时 Plan and Execute Agent 会在所有工作流中停止工作。详情参见 [n8n 3.0 破坏性变更](/changelog/v30-breaking-changes/)。
:::

Plan and Execute Agent 类似于 [ReAct 智能体](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/react-agent/)，但更侧重规划。它先制定一个解决给定任务的高层计划，再逐步执行该计划。这种智能体最适合需要结构化方法和周密规划的任务。

关于 AI Agent 节点本身的更多信息，参见 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)。

## 节点参数 <a id="node-parameters"></a>

使用以下参数配置 Plan and Execute Agent。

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

用以下选项微调 Plan and Execute Agent 节点的行为：

### Human Message Template <a id="human-message-template"></a>

输入一条消息，n8n 会在每一步执行时发送给智能体。

可用的 LangChain 表达式：

* `{previous_steps}`：包含智能体已完成的此前各步骤的信息。
* `{current_step}`：包含当前步骤的信息。
* `{agent_scratchpad}`：下一次迭代要记住的信息。

### Tracing Metadata <a id="tracing-metadata"></a>

为此智能体的追踪事件添加自定义键值元数据。在 [LangSmith](/build/integrate-ai/langchain-in-n8n/#在自托管的-n8n-实例中使用-langsmith) 这类追踪工具中过滤和调试运行时很有用。

键或值为空的条目会被忽略。

## 模板与示例 <a id="templates-and-examples"></a>

参见主 AI Agent 节点的[模板与示例](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/#templates-and-examples)一节。

## 常见问题 <a id="common-issues"></a>

常见疑问、问题及建议的解决方法，参见[常见问题](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/common-issues/)。
