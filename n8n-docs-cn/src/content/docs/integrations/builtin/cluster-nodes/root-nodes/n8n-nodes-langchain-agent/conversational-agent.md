---
title: "Conversational Agent"
---

了解如何在 n8n 中使用 AI Agent 节点的 Conversational Agent。参考技术文档，把 Conversational Agent 集成到你的工作流中。

:::caution
**功能可用性**

从 n8n 1.82.0 起，Conversational Agent 已弃用。新建或更新的 AI Agent 节点请改用 [Tools Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/)。只有仍在使用 AI Agent 节点版本 1 的工作流才能选择 Conversational Agent。

AI Agent 节点的版本 1 将从 n8n 3.0 中移除，届时 Conversational Agent 会在所有工作流中停止工作。详情参见 [n8n 3.0 破坏性变更](/changelog/v30-breaking-changes/)。
:::

Conversational Agent 能像人一样对话。它可以维持上下文、理解用户意图并给出贴切的回答。这种智能体通常用于构建聊天机器人、虚拟助手和客服系统。

Conversational Agent 在系统提示词中描述工具[^1]，并解析工具调用的 JSON 响应。如果你的首选 AI 模型不支持工具调用，或者你要处理的是较简单的交互，这个智能体是一个不错的通用选择。它更灵活，但准确性可能不如 [Tools Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/)。

关于 AI Agent 节点本身的更多信息，参见 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)。

你可以把这个智能体与[聊天触发器](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/)节点一起使用。连接一个记忆子节点，用户就能进行包含多个提问的持续对话。记忆不会跨会话持久保存。

## 节点参数 <a id="node-parameters"></a>

使用以下参数配置 Conversational Agent。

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

用以下选项微调 Conversational Agent 节点的行为：

### Human Message <a id="human-message"></a>

告诉智能体它可以使用的工具有哪些，并为用户输入补充上下文。

必须包含以下表达式和变量：

* `{tools}`：一个 LangChain 表达式，提供已连接到智能体的工具清单字符串。请补充一些上下文或说明，指出谁该使用这些工具、该怎么用。
* `{format_instructions}`：一个 LangChain 表达式，提供你已连接的输出解析器节点的 schema 或格式。由于指令本身就是上下文，无需再为这个表达式提供上下文。
* `{{input}}`：一个 LangChain 变量，包含用户的提示词。该变量会填充为 **Prompt** 参数的值。请补充一些说明，表明这是用户的输入。

下面是一个使用这些字符串的示例：

示例：

```
TOOLS
------
Assistant can ask the user to use tools to look up information that may be helpful in answering the user's original question. The tools the human can use are:

{tools}

{format_instructions}

USER'S INPUT
--------------------
Here is the user's input (remember to respond with a markdown code snippet of a JSON blob with a single action, and NOTHING else):

{{input}}
```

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

[^1]: 在 AI 语境中，工具是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定、聚焦的任务。
