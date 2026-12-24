---
title: "Chat"
---


了解如何在 n8n 中使用 Chat 节点。参考技术文档，把 Chat 节点集成到你的工作流中。

把 Chat 节点与 [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/) 节点搭配使用，向聊天中发送消息，并可选择等待用户回复。这在聊天工作流中支持人在回路（HITL）场景，让你可以在一次执行中进行多轮聊天交互。Chat 节点也可以用作 AI 智能体的工具。

:::note
**Chat Trigger 节点**

工作流中必须有 [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/) 节点，且其 [Response Mode](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/#response-mode) 设为 'Using Response Nodes'。
:::

:::caution
**不支持内嵌模式**

Chat Trigger 节点设为 **Embedded** 模式时不支持 Chat 节点。在内嵌模式下，请改用 [Respond to Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-respondtowebhook/) 节点。
:::

:::note
**旧版本**

在旧版本中，此节点名为 "Respond to Chat"，只有一个 "Wait for User Reply" 开关。现在这些功能被重组为两个独立的操作，并增加了更多响应类型。
:::

## 节点参数 <a id="node-parameters"></a>

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

:::note
**AI 工具调用的人在回路**

此节点可用作 AI 智能体工具调用的人工审核步骤。以这种方式配置时，AI 智能体会在执行需要监督的工具之前暂停，并通过此服务请求人工批准。更多信息参见 [AI 工具调用的人在回路](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)。
:::

使用以下参数配置此节点。

### Operation <a id="operation"></a>

Chat 节点支持以下操作：

* **Send Message**：向聊天发送消息。发送后工作流执行立即继续。
* **Send and Wait for Response**：向聊天发送消息并等待用户回复。此操作会暂停工作流执行，直到用户提交回复。

选择 **Send and Wait for Response** 后会启用更多参数和选项，参见[等待回复](#waiting-for-a-response)。

### Message <a id="message"></a>

要发送到聊天的消息。此参数对两种操作都可用。

## 节点选项 <a id="node-options"></a>

用以下 **Options** 进一步调整节点行为。

### Add Memory Input Connection <a id="add-memory-input-connection"></a>

选择是否把 Chat 节点的消息写入已连接的记忆。在智能体或链的[根节点](/integrations/builtin/cluster-nodes/root-nodes/)与 Chat 节点之间使用共享记忆，会为这些消息附加相同的会话键，让你能够捕获完整的消息历史。

## 等待回复 <a id="waiting-for-a-response"></a>

选择 **Send and Wait for Response** 操作后，你可以发送消息并暂停工作流执行，直到有人回复。这让你能在一次执行中进行多轮对话和审批工作流。

### Response Type <a id="response-type"></a>

可以从以下响应类型中选择：

* **Free Text**：用户可以在聊天中输入任意回复。这与旧版 "Wait for User Reply" 选项的行为相同。
* **Approval**：用户通过消息中的内联按钮表示批准或拒绝。也可以选择允许用户输入自定义回复。

可用的参数和选项取决于你选择的类型。

### Free Text 参数与选项 <a id="free-text-parameters-and-options"></a>

使用 Free Text 响应类型时，用户可以输入任意消息作为回复。

**适用场景**：

* 开放式问题
* 收集详细反馈
* 请求特定信息

**可选选项**：

* **Limit Wait Time**：是否在达到指定时间限制后自动恢复工作流执行。可以是一段时间间隔，也可以是具体时刻。

### Approval 参数与选项 <a id="approval-parameters-and-options"></a>

使用 Approval 响应类型时，消息会显示内联按钮，用户可以点击来批准或拒绝。此响应类型遵循与 n8n 其他人在回路（HITL）节点相同的模式。

**适用场景**：

* 简单的是/否决策
* 审批工作流
* 确认操作

使用 Approval 响应类型时，可以使用以下参数：

* **Type of Approval**：是只显示批准按钮，还是同时显示批准和拒绝按钮。
  * **Approve Only**：只显示一个批准按钮
  * **Approve and Disapprove**：显示两个按钮（默认）
* **Approve Button Label**：批准按钮上显示的文字。默认：`Approve`
* **Disapprove Button Label**：拒绝按钮上显示的文字（仅在 Type of Approval 为 "Approve and Disapprove" 时显示）。默认：`Disapprove`
* **Block User Input**：是否禁止用户输入自定义消息（开启）或允许用户输入回复（关闭，默认）。
  * **关闭**时（默认）：用户可以点击按钮或输入自定义消息。输入的消息会被视为带自定义消息的拒绝。
  * **开启**时：用户只能通过按钮交互。

Approval 响应类型还提供以下选项：

* **Limit Wait Time**：是否在达到指定时间限制后自动恢复工作流执行。可以是一段时间间隔，也可以是具体时刻。

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

聊天界面的设置方法参见 [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/) 节点文档。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n 集成模板](https://n8n.io/integrations/)或[搜索全部模板](https://n8n.io/workflows/)

## 常见问题 <a id="common-issues"></a>

* Chat Trigger 节点的 **Mode** 设为 **Embedded** 时不支持 Chat 节点。在内嵌模式下，Chat Trigger 节点只提供 **Respond to Webhook** 作为响应模式。请改用 [Respond to Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-respondtowebhook/) 节点。
* Chat 节点作为子智能体的工具使用时无法工作。
* Chat 节点在子工作流中使用时无法工作，包括在用作 AI 智能体工具的子工作流中使用。
* 请确保 Chat Trigger 节点的 Response Mode 设为 "Using Response Nodes"，Chat 节点才能正常工作。

Chat Trigger 节点的常见疑问与问题参见 [Chat Trigger 节点常见问题](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/common-issues/)。
