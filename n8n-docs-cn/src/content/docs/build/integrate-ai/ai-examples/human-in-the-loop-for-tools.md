---
title: "工具中的人在回路"
description: "了解如何在 n8n 中要求 AI 智能体在执行特定工具前先获得人工批准。"
---


了解如何在 n8n 中要求 AI 智能体在执行特定工具前先获得人工批准。

你可以让 AI 智能体在运行某个特定工具之前，先通过 Slack、n8n Chat 或其他渠道等待人工批准。

你可以要求 AI 智能体在执行某个特定工具前先获得人工批准。当某个工具需要人工审核时，工作流会暂停并等待人工执行以下操作之一：

* **批准**（Approve）：工具按 AI 指定的输入执行。
* **拒绝**（Deny）：取消该操作，不予执行。

这一功能可以对 AI 工作流中的工具使用进行选择性监督，便于对风险更高的工具（例如发送消息、修改记录、删除数据）施加额外的审核。

## 何时使用人工审核 <a id="when-to-use-human-review"></a>

以下情况适合启用人在回路（human-in-the-loop，HITL）审核：

* **工具会执行不可逆操作**：删除数据、对外发送通讯或进行购买。
* **存在合规要求**：受监管的行业可能要求某些自动化操作必须经过人工批准。
* **涉及高价值决策**：对业务有重大影响的操作值得由人来把关。
* **你正在为 AI 工作流建立信任**：可以先开启人工审核，随着信心增强再逐步减少监督。

HITL 可以应用于连接到 AI Agent 节点的所有工具，也可以只应用于选定的个别工具，比笼统的输出把关控制得更精细。

## 工作原理 <a id="how-it-works"></a>

1. AI 智能体判断自己需要使用一个启用了人工审核的工具。
2. 工作流暂停，并通过你配置的渠道（例如 Slack、Telegram 或 n8n Chat 界面）发送批准请求。
3. 人工审核者收到请求，其中显示 AI 想使用的工具以及所用参数。
4. 审核者批准或拒绝该请求。
5. 如果批准，工具按 AI 指定的输入执行；如果拒绝，则取消该操作，并告知 AI 该请求已被拒绝。

:::note
**批准渠道可以不同**

审核步骤所用的渠道可以不同于主要交互渠道。例如，你可以让用户通过 n8n Chat 界面与 AI 智能体交互，而把批准请求路由给 Slack 中的某位特定人员。
:::

## 为工具设置人工审核 <a id="setting-up-human-review-for-tools"></a>

### 第 1 步：打开工具面板 <a id="step-1-open-the-tools-panel"></a>

在你的工作流中，点击 AI Agent 节点上的 **Tools** 连接点，打开工具面板（Tools Panel）。

### 第 2 步：添加人工审核步骤 <a id="step-2-add-a-human-review-step"></a>

1. 在工具面板中找到 **Human review** 区域。
2. 从可用选项中选择你偏好的批准渠道。
3. 用相应的凭据和设置配置该批准渠道。

### 第 3 步：把工具连接到审核步骤 <a id="step-3-connect-tools-to-the-review-step"></a>

1. 把需要批准的工具添加到人工审核步骤的工具连接点上。
2. 按常规方式配置每个工具。

## 可用的批准渠道 <a id="available-approval-channels"></a>

以下任意服务都可以作为你的人工审核渠道：

| 渠道                                                                                                       | 说明                                        |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| [Chat](/integrations/builtin/core-nodes/n8n-nodes-langchain-chat/)                    | n8n 内置的聊天界面                     |
| [Slack](/integrations/builtin/app-nodes/n8n-nodes-base-slack/)                        | 向 Slack 频道或私信发送批准请求   |
| [Discord](/integrations/builtin/app-nodes/n8n-nodes-base-discord/)                    | 向 Discord 频道发送批准请求       |
| [Telegram](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/)                  | 通过 Telegram 发送批准请求           |
| [Microsoft Teams](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftteams/)     | 向 Teams 频道或聊天发送批准请求 |
| [Gmail](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/)                        | 通过邮件发送批准请求                  |
| [WhatsApp Business Cloud](/integrations/builtin/app-nodes/n8n-nodes-base-whatsapp/)   | 通过 WhatsApp 发送批准请求           |
| [Google Chat](/integrations/builtin/app-nodes/n8n-nodes-base-googlechat/)             | 向 Google Chat 发送批准请求             |
| [Microsoft Outlook](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftoutlook/) | 通过 Outlook 邮件发送批准请求          |

## 在人工审核工具中使用表达式 <a id="using-expressions-in-human-review-tools"></a>

### $tool 变量 <a id="the-dollartool-variable"></a>

配置人工审核步骤时，你可以使用 `$tool` 变量来构造发给审核者的消息，为其提供 AI 正在尝试做什么的上下文。该变量有两个属性：

| 属性               | 说明                                                                                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$tool.name`       | AI 智能体尝试调用的工具名称，即在 n8n 画布上显示的节点名称。                                                            |
| `$tool.parameters` | AI 智能体在这次工具调用中尝试使用的参数，其中包括工具输入 schema 中配置了 `$fromAI()` 表达式的所有字段。 |

**消息配置示例**：

```
The AI wants to use {{ $tool.name }} with the following parameters:
{{ JSON.stringify($tool.parameters, null, 2) }}
```

这有助于审核者在批准或拒绝请求之前，确切了解 AI 正在尝试执行什么操作。

### 展示来源上下文与政策版本 <a id="showing-source-context-and-policy-version"></a>

当 AI 智能体依据自己对某条规则或文档的理解采取行动时——例如按照一份会随时间变化的政策来批准付款或更新记录——你可以在展示待执行的工具调用的同时，把来源文本和政策版本一并呈现给审核者：

```
Proposed action: {{ $tool.name }}
Parameters:
{{ JSON.stringify($tool.parameters, null, 2) }}

Policy version: {{ $json.policyVersion }}
Source clause: {{ $json.sourceClause }}
Review required: {{ $json.reviewRequired }}
```

`policyVersion`、`sourceClause` 和 `reviewRequired` 只是示例字段名，n8n 并不提供这些字段。在人工审核步骤中，`$json` 是 AI Agent 收到的输入条目，因此只有当工作流中更早的节点把这些字段传给智能体时，它们才会有值。如果智能体是通过它自己的某个工具（例如向量存储）获取政策的，这些字段就是空的。

审核者批准后，n8n 会按消息中展示的参数原样运行该工具。因此批准之前，审核者应检查这些参数与当前政策版本是否一致。如果政策已变更，或者不满足必要的审核条件，审核者应当拒绝该请求。

如果希望在工具运行时自动检查政策版本，可以把检查逻辑放进受把关的工具内部。例如，使用一个 [Call n8n Workflow Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolworkflow/)，让它的子工作流在执行操作之前先检查版本。

### 在人工审核工具中使用 $fromAI() <a id="using-dollarfromai-in-human-review-tools"></a>

[`$fromAI()` 函数](/build/integrate-ai/ai-examples/use-ai-for-parameters/)同样适用于连接到人工审核步骤的工具。也就是说，AI 可以动态指定工具参数，而人工审核者看到并批准的正是这些由 AI 确定的值。

## 系统提示词最佳实践 <a id="system-prompt-best-practices"></a>

为了让 AI 智能体正确理解并处理被拒绝的工具调用，请在系统提示词（system prompt）中加入人工审核设置的相关信息。

:::caution
**必须配置系统提示词**

请务必在系统提示词中写明工具设置和人工审核步骤。这有助于 AI 理解哪些工具需要批准，以及在工具调用被拒绝时如何得体地回应。
:::

建议包含以下内容：

* 哪些工具需要人工批准
* 批准被拒绝时会发生什么
* AI 应如何回应拒绝（例如告知用户、给出替代建议，或请求澄清）

## 链式调用与子智能体 <a id="chaining-and-subagents"></a>

当一个 AI Agent 作为另一个 AI Agent 的工具使用时，子智能体中的人工审核步骤也能正常工作。

## 相关资源 <a id="related-resources"></a>

* [AI 示例](/build/integrate-ai/ai-examples/)
* [用 Google Sheets 作为数据源](/build/integrate-ai/ai-examples/use-google-sheets-as-a-data-source/)
* [调用 API](/build/integrate-ai/ai-examples/call-apis/)
* [使用网站内容](/build/integrate-ai/ai-examples/use-website-content/)
* [为 AI 工作流设置人工回退](/build/integrate-ai/ai-examples/set-a-human-fallback-for-ai-workflows/)
* [用 AI 填充参数](/build/integrate-ai/ai-examples/use-ai-for-parameters/)
* [AI Agent 节点](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)
* [Tools Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/)
* [AI 中的工具是什么？](/build/integrate-ai/understand-ai-components/how-tools-work/)

