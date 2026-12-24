---
title: "SQL Agent"
---

了解如何在 n8n 中使用 AI Agent 节点的 SQL Agent。参考技术文档，把 SQL Agent 集成到你的工作流中。

:::caution
**功能可用性**

从 n8n 1.82.0 起，SQL Agent 已弃用。新建或更新的 AI Agent 节点请改用 [Tools Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/)。只有仍在使用 AI Agent 节点版本 1 的工作流才能选择 SQL Agent。

AI Agent 节点的版本 1 将从 n8n 3.0 中移除，届时 SQL Agent 会在所有工作流中停止工作。详情参见 [n8n 3.0 破坏性变更](/changelog/v30-breaking-changes/)。
:::

SQL Agent 使用 SQL 数据库作为数据源。它能理解自然语言提问、把问题转成 SQL 查询、执行查询，并以易读的格式呈现结果。这种智能体适合为数据库构建自然语言交互界面。

关于 AI Agent 节点本身的更多信息，参见 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)。

## 节点参数 <a id="node-parameters"></a>

使用以下参数配置 SQL Agent。

### Data Source <a id="data-source"></a>

选择用作节点数据源的数据库。可选：

* **MySQL**：选择此项使用 MySQL 数据库。
  * 同时选择 **Credential for MySQL**。
* **SQLite**：选择此项使用 SQLite 数据库。
  * 必须在智能体前添加一个 [Read/Write File From Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/) 节点来读取你的 SQLite 文件。
  * 同时输入从 Read/Write File From Disk 节点传入的 SQLite 文件的 **Input Binary Field** 名称。
* **Postgres**：选择此项使用 Postgres 数据库。
  * 同时选择 **Credential for Postgres**。

:::caution
**Postgres 和 MySQL 智能体**

如果你使用 [Postgres](/integrations/builtin/credentials/postgres/) 或 [MySQL](/integrations/builtin/credentials/mysql/)，此智能体不支持凭据隧道选项。
:::

### Prompt <a id="prompt"></a>

选择节点构建提示词（也就是用户查询或聊天输入）的方式。

可选：

* **Take from previous node automatically**：选择此项时，节点期望前一个节点提供名为 `chatInput` 的输入。
* **Define below**：选择此项时，在 **Prompt (User Message)** 字段中提供静态文本或生成动态内容的表达式，作为提示词。

## 节点选项 <a id="node-options"></a>

用以下选项微调 SQL Agent 节点的行为：

### Ignored Tables <a id="ignored-tables"></a>

如果你想让节点忽略数据库中的某些表，请输入要忽略的表名，以逗号分隔。

留空时，智能体不会忽略任何表。

### Include Sample Rows <a id="include-sample-rows"></a>

输入要在发送给智能体的提示词中包含的示例行数。默认为 `3`。

示例行能帮助智能体理解数据库的 schema，但也会增加 token 的消耗量。

### Included Tables <a id="included-tables"></a>

如果你只想包含数据库中的特定表，请输入要包含的表名，以逗号分隔。

留空时，智能体会包含所有表。

### Prefix Prompt <a id="prefix-prompt"></a>

输入一条消息，在 **Prompt** 文本之前发送给智能体。这条初始消息可以为智能体提供更多上下文和指引，比如它能做什么、不能做什么，以及如何格式化响应。

n8n 会在该字段中填入一个示例。

### Suffix Prompt <a id="suffix-prompt"></a>

输入一条消息，在 **Prompt** 文本之后发送给智能体。

可用的 LangChain 表达式：

* `{chatHistory}`：本次对话的消息历史，用于维持上下文。
* `{input}`：包含用户提示词。
* `{agent_scratchpad}`：下一次迭代要记住的信息。

n8n 会在该字段中填入一个示例。

### Limit <a id="limit"></a>

输入返回结果的最大数量。

默认为 `10`。

### Tracing Metadata <a id="tracing-metadata"></a>

为此智能体的追踪事件添加自定义键值元数据。在 [LangSmith](/build/integrate-ai/langchain-in-n8n/#在自托管的-n8n-实例中使用-langsmith) 这类追踪工具中过滤和调试运行时很有用。

键或值为空的条目会被忽略。

## 模板与示例 <a id="templates-and-examples"></a>

参见主 AI Agent 节点的[模板与示例](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/#templates-and-examples)一节。

## 常见问题 <a id="common-issues"></a>

常见疑问、问题及建议的解决方法，参见[常见问题](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/common-issues/)。
