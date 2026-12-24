---
title: "使用 n8n Assistant"
description: "用 n8n Assistant 在对话中创建、编辑、测试和排查 n8n 工作流。"
---


用 n8n Assistant 在对话中创建、编辑、测试和排查 n8n 工作流。

n8n Assistant 是 n8n 中基于对话的智能体，帮助你用自然语言创建、编辑、测试和排查工作流。它还能构建智能体，并协助处理实例任务，例如重命名或发布工作流。

描述你想要自动化的内容。n8n Assistant 可以规划工作流、在你选定的项目中构建它、测试它，并帮你修复错误。

产出的就是一个普通的 n8n 工作流。你可以像对待任何其他工作流一样打开、检查、编辑、测试并发布它。

:::note
**功能可用性**

n8n Assistant 在以下版本可用：

* **n8n Cloud**：Starter、Pro
* **自托管**：Community、注册社区版（Registered Community）、Business、企业版（Enterprise）

在自托管 Business 和企业版上，请使用 n8n 3.6.0 或更高版本。设置步骤请参考[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。
:::

:::note
**企业级能力有限**

n8n Assistant 属于"企业级能力有限"状态。它对以下企业版能力提供部分支持：

* **RBAC 与项目范围限定**
* **审计事件与日志流**
* **数据驻留**
* **队列模式与多主节点**
* **环境与源码管理**

其他企业版能力要么不适用于 n8n Assistant，要么它尚未支持。完整的企业版能力列表请参考[了解功能可用性](/administer/understand-feature-availability/#enterprise-capabilities)。
:::

n8n Assistant 可能出错。在把生成的工作流用于生产之前，请务必先审查。

## n8n Assistant 能帮你做什么

你通过对话与 n8n Assistant 交互。它可以调用 n8n 内部的工具，帮你创建和调试工作流。

你可以让 n8n Assistant：

* **创建工作流**：描述你想要的自动化，n8n Assistant 就能生成一个工作流。
* **构建智能体**：描述你想要的智能体，n8n Assistant 会建议可添加的指令、工具和技能。智能体在自托管环境下依托 `agents` 模块运行。参见[构建并管理智能体](/build/build-and-manage-agents/)和[启用智能体](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#启用智能体)。
* **连接 MCP 服务器**：把 [MCP 服务器](/build/integrate-ai/mcp-servers/)注册表中的服务器直接连接到助手，既用于执行任务，也在它为你构建工作流时收集上下文。
* **在浏览器中操作**：n8n Assistant 可以在云端虚拟浏览器中浏览网站、填写表单并为你配置凭据，也可以通过 n8n Browser Use 扩展在你自己的浏览器中完成。请参考[使用虚拟浏览器](/build/ways-of-building-workflows/n8n-assistant/virtual-browser/)和[使用 Browser Use](/build/ways-of-building-workflows/n8n-assistant/browser-use/)。
* **编辑工作流**：让它修改工作流、添加节点、更新逻辑或调整配置。
* **测试和排查工作流**：让它运行检查、查看相关错误并提出修复建议。
* **协助处理凭据**：提示你选择现有凭据或创建新凭据，无需把密钥粘贴到对话中。
* **使用 n8n 资源**：在需要时创建或更新辅助资源，例如[数据表](/build/work-with-data/data-tables/)。
* **检索已批准的网站**：启用网页访问后，n8n Assistant 在访问某个域名前会先请求许可。
* **接续最近的工作**：问起你之前构建的工作流或某次失败的执行时，即使你不说出它的名字，n8n Assistant 也能找到它。

## n8n Assistant 了解你实例的哪些信息

:::note
**预览状态**

实例上下文（instance context）处于预览阶段，未来版本可能变化。n8n 尚未在所有实例上启用实例上下文。生产环境中请避免依赖它。
:::

对话开始时，n8n Assistant 会收到实例上下文：对你在其中打开它的项目的简要概述。这能帮助 n8n Assistant 在你不说出工作流名称的情况下，回应"找到最近一次失败的执行"这类提示词。

实例上下文来自三个来源：

| 实例上下文报告的内容                                      | 来源                    |
| ------------------------------------------------------------------ | ------------------------- |
| 项目中存在哪些工作流，以及它们的发布状态 | 你的工作流            |
| 最近的变更以及变更者                                   | 实例活动日志 |
| 哪些工作流运行过、失败了多少次、最近一次失败是什么         | 你的执行历史    |

n8n Assistant 会在你发出第一条消息时拿到一份初始摘要。摘要限制了它包含的工作流数量、活动条目数量和执行记录数量。需要时 n8n Assistant 可以获取更多细节。此后，每条消息只携带自那之后的变更内容。做不相关的工作时请新开一个对话，n8n Assistant 会重新从头读取项目。

在 n8n Cloud 上，由 n8n 控制对实例上下文的访问。在自托管实例上，实例管理员可以通过覆盖功能开关来启用实例上下文。参见[启用实例上下文](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#启用实例上下文)。

### n8n Assistant 能从实例上下文中查到什么

实例上下文保存的是指针，而不是内容。借助它，n8n Assistant 可以：

* **进一步回溯最近的变更**。实例上下文只覆盖最近一段时间。n8n Assistant 可以列出更早的条目、按工作流或凭据变更过滤，或打开某条条目查看单个工作流最近的变更历史。
* **打开实时记录**。每一行都带有 ID，因此 n8n Assistant 可以获取它指向的工作流、执行或凭据。

活动条目遵循你的[活动日志保留设置](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#启用实例上下文)。执行记录遵循你的[执行数据保留设置](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/)。如果 n8n 已清理了某条活动条目，n8n Assistant 会在缺少它的情况下继续工作。

### n8n Assistant 如何得知你使用了哪些节点

节点类型统计是与实例上下文相互独立的一项设置，需要实例管理员启用。参见[启用节点类型统计](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#启用节点类型统计)。

启用后，n8n Assistant 可以询问项目中有多少工作流使用了每种节点类型，而不必逐一读取所有工作流来推断你的习惯。它只报告节点类型的数量，绝不涉及参数值，因此它能知道你的 10 个工作流里有 10 个使用了 **Slack** 节点，却永远不知道你如何配置它们。要遵循某个习惯而不只是指出它，n8n Assistant 会完整读取其中一个工作流。

### 实例上下文不包含什么

活动日志记录的是"发生过一次变更"，而不是变更的内容。要回答关于工作流结构或配置的问题，n8n Assistant 会直接读取工作流本身。

实例上下文不包含：

* **参数值**。变更条目会写明你添加或删除了哪些节点类型、修改了哪些设置，但从不记录你设置的值。
* **单个节点**。保存条目只写明添加或删除的节点类型，而不是具体节点。添加第二个 **Slack** 节点会改变节点总数，但不会新增类型。
* **一次大变更中的所有节点类型**。当一次保存超出节点类型上限时，条目只列出其中一个子集，并报告总数。
* **你未打开的项目中的工作**。参见[实例上下文只在一个项目内](#实例上下文只在一个项目内)。

## n8n Assistant 如何应用你的偏好

:::note
**功能可用性**

偏好（preferences）自 n8n 2.40.0 起可用。从 n8n Assistant 中保存偏好自 n8n 2.42.0 起可用。
:::

:::note
**预览状态**

偏好属于智能体上下文管理（agentic context management）的一部分，后者处于预览阶段，未来版本可能变化。请避免在生产工作流中依赖它们。
:::

[偏好](/build/agentic-context-management/preferences/)是一些简短的指令，例如"节点用英文命名、以动词开头"，n8n Assistant 每次为你构建时都会应用它们。n8n Assistant 会在你发出的每条消息上读取这些偏好，因此你保存或编辑的偏好会从下一条消息开始生效，即使在同一个进行中的对话里也是如此。

在对话中，n8n Assistant 会应用**全局**（Global）偏好、你自己的偏好，以及你打开对话时所在项目的偏好。如果偏好与你的提示词冲突，n8n Assistant 会遵循你的提示词。

要查看 n8n Assistant 在最近一次回复中应用了哪些偏好，请打开对话输入框中的 **+** 菜单，然后选择**偏好**（Preferences）。

当你在对话中陈述一条长期规则时，例如"从现在起，总是添加一个错误工作流"，n8n Assistant 会把它保存为一条只对你本人生效、适用于所有项目的偏好。它会显示一张卡片，展示已保存的文本。点击卡片上的**编辑**（Edit）可以修改文本或作用范围，也可以删除这条偏好。实例所有者和管理员可以通过**实例设置**（Instance settings）> **Assistant** > **权限**（Permissions）中的**从对话保存偏好**（Save preferences from chat）权限，禁止 n8n Assistant 保存偏好。

要管理你的所有偏好，请前往**实例设置**（Instance settings）> **上下文**（Context）> **偏好**（Preferences）。

从 n8n 2.50.0 起，实例所有者和管理员可以为整个实例关闭偏好。关闭后，n8n Assistant 不读取也不保存偏好，也不再显示偏好卡片。n8n 会保留已保存的偏好。请参考[为你的实例开启或关闭偏好设置](/build/agentic-context-management/preferences/#为你的实例开启或关闭偏好设置)。

## 开始之前

要使用 n8n Assistant，你需要能访问一个已启用该功能的 n8n 实例。

请确认：

* 你能访问希望 n8n Assistant 工作的项目。
* 你有权限使用该任务所需的工作流、凭据和资源。
* 你清楚想让工作流做什么。

n8n Assistant 使用你的 n8n 用户权限。它只能访问你有权使用的工作流、凭据和资源。

## 撰写有效的提示词

具体的提示词能帮助 n8n Assistant 用更少的迭代产出更好的结果。

撰写提示词时，请包含：

* 什么应当触发这个工作流，
* 工作流应使用哪些应用或服务，
* 工作流应读取、发送或更新哪些数据，
* 工作流成功时应当发生什么，
* 工作流失败时应当发生什么，
* n8n Assistant 是否应在发布工作流前先询问你。

## 提示词示例

### 创建工作流

```
Create a workflow that checks Gmail every morning for invoices,
saves PDF attachments to Google Drive, and adds a row to a Data Table.
Ask me before publishing the workflow.
```

### 调试失败的执行

```
Debug the latest failed execution of this workflow.
Explain what failed, then suggest a fix before changing anything.
```

### 更新现有工作流

```
Update this workflow so failed orders are sent to Slack,
then retry the API request after 10 minutes.
```

## 审查 AI 生成的变更

n8n Assistant 可以在你的 n8n 实例中执行操作，但控制权始终在你手里。

在生产环境使用 AI 生成的工作流之前：

* 审查工作流逻辑。
* 检查节点配置和凭据。
* 用预期的输入数据测试工作流。
* 检查执行结果和错误处理。
* 确认工作流不会执行意料之外的操作。

有些操作在运行前需要审批，例如运行或发布工作流、修改数据表中的行，或删除某个对象。对于这些操作，n8n Assistant 会在对话中显示一张审批卡片。

### 为 n8n Assistant 选择审批模式

:::note
**功能可用性**

审批模式自 n8n 2.49.1 起可用。
:::

使用对话输入框中的审批模式选择器，决定需要审批的操作由谁来批准：

* **请求审批**（Ask for approval）：每个操作运行前，你都在它的审批卡片上亲自批准。
* **替我批准**（Approve for me）：n8n Assistant 会把每个操作与你提出的需求进行核对。例行操作不经卡片直接运行，并在对话中标记为**已自动批准**（Approved automatically）。拿不准时，它会显示审批卡片并说明原因。有些操作总是显示卡片，例如删除凭据或数据表，或归档、取消发布工作流。

## 凭据处理

你的凭据密钥永远不会发送给 AI，AI 也永远看不到它们。

n8n Assistant 从 n8n 2.41.0 起可以读取凭据描述。从 n8n 2.42.0 起，只有当你的实例启用了凭据描述时，n8n Assistant 才会读取描述。

n8n Assistant 会利用可用的凭据描述，在同类型凭据之间做出选择。例如，描述可以区分生产账号和测试账号。如果仍然无法确定，n8n Assistant 会询问你使用哪个凭据。

AI 可以收到凭据描述。请不要在描述中写入 API 密钥、密码或令牌。

当工作流需要凭据时，n8n Assistant 会在对话中用一张凭据卡片提示你。从这张卡片上，你可以：

* 选择项目中有权访问的现有凭据。
* 创建新凭据。

你还可以让 n8n Assistant 替你创建凭据，方式是在[虚拟浏览器](/build/ways-of-building-workflows/n8n-assistant/virtual-browser/)中，或通过 [Browser Use](/build/ways-of-building-workflows/n8n-assistant/browser-use/#用-browser-use-配置凭据) 在你自己的浏览器中完成。密钥会直接写入凭据，AI 永远看不到它。

如果你自己创建新凭据，密钥会在标准的 n8n 凭据界面中输入，而不是在对话里。请勿把 API 密钥、密码或令牌粘贴到对话中。

## 网页访问

启用网页访问后，n8n Assistant 在访问外部域名前会先请求许可。

批准访问之前，请先核对所请求的域名。

## 限制

n8n Assistant 的可用性、受支持的操作和行为都可能变化。

请注意：

* n8n Assistant 可能尚不支持某些操作。
* 部分能力可能逐步推出。
* n8n Assistant 要求澄清的频率可能高于你的预期。
* 生成的工作流可能需要人工审查和修正。
* UI、额度消耗和受支持的资源都可能变化。

## 数据与隐私

在 **n8n Cloud** 上，n8n 会处理你的数据并将其发送给 AI 模型提供商。请查看 [n8n 的子处理者列表](https://n8n.io/legal/sub-processors/)。

在**自托管实例**上，n8n Assistant 使用你自己的凭据把数据发送给你选择的模型提供商。这些请求不会经过 n8n 的服务器。如果你配置了第三方沙箱，其提供商可能收到工作流数据。如果开启了网页搜索，你配置的搜索提供商会收到搜索查询。

根据任务不同，共享的数据可能包括：

* 你的提示词和对话消息，
* 工作流结构与节点配置，
* 用于故障排查的所选执行和错误详情，
* 凭据的名称、类型、描述或连接状态，
* 你启用网页访问时已批准的网页或域名，
* 你在其中打开它的项目里的工作流名称，
* 该项目中最近的工作流和凭据变更记录，
* 这些工作流中哪些运行过，以及哪些执行失败了。

n8n Assistant 不要求你把密钥粘贴到对话中。请通过标准的 n8n 凭据界面输入 API 密钥、密码和令牌。

:::caution
除非任务确实需要，否则不要把敏感数据粘贴到对话中。AI 生成的输出可能有误，因此在生产环境使用工作流和配置之前请先审查。
:::

### 自托管实例的遥测

开启遥测后，n8n 会收集关于 n8n Assistant 的[用量与诊断遥测](/privacy-and-security/privacy/#遥测)数据，包括用户和会话 ID、令牌计数、工具名称和运行状态。

设置 [`N8N_DIAGNOSTICS_ENABLED=false`](/deploy/host-n8n/configure-n8n/security/control-telemetry/#opt-out-of-telemetry-events) 可禁用这些遥测。启用 n8n Assistant 不会改变这项设置。

### 实例上下文只在一个项目内

一个对话只使用你打开它的那个项目。自动实例上下文和活动日志检索只读取该项目。工作流搜索和节点类型统计则可以包含你有权读取的其他项目。

n8n Assistant 以你自己的权限读取实例上下文，且 n8n 会在每条消息上检查权限，而不是只在开始时检查一次。如果你失去了对该项目的访问权限，n8n Assistant 会停止读取它。

在对话所属项目之外查询某个活动条目 ID，会得到与查询不存在的条目相同的结果。这类请求不会泄露该条目是否存在于其他项目中。

## 额度使用

在 n8n Cloud 上，n8n Assistant 使用 [Assistant 额度](/deploy/use-n8n-cloud/assistant-credits/)，按底层 AI 模型处理的令牌数计算。[虚拟浏览器](/build/ways-of-building-workflows/n8n-assistant/virtual-browser/#虚拟浏览器的额度消耗)也会消耗额度：浏览器每开启一分钟收费，经位置代理传输的数据也收费。你的套餐包含每月的 Assistant 额度，在每月第一天重置。如果用完了，实例所有者可以购买额外额度，让你在下次重置前继续使用 n8n Assistant。实例上的所有人共享同一份余额。

Assistant 额度与[网关额度](/build/understand-workflows/use-gateway-credits/)相互独立。Assistant 额度支付的是你与 n8n Assistant 的对话，而不是你的工作流或智能体在运行时调用的 AI 模型。网关额度支付的是那些模型调用，而不是 n8n Assistant。给其中一种充值不会增加另一种。

更长的对话、更大的工作流、调试过程和反复迭代都会消耗更多额度。

要减少不必要的消耗：

* 明确说明工作流的目标和约束。
* 不相关的任务请新开对话。
* 让它构建之前，先审查 n8n Assistant 的方案。
* 避免在没有补充新指引的情况下要求它重新生成同一个工作流。

要查看余额，请打开 n8n Assistant 面板中的额度菜单。套餐的每月额度请查看 [n8n 套餐与定价](https://n8n.io/pricing/)。

自托管 n8n 不使用 Assistant 额度。在自托管实例上，n8n Assistant 运行在你自己的 AI 提供商账号上。请参考[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。

## 相关资源

* [构建工作流的方式](/build/ways-of-building-workflows/)
* [使用 Browser Use](/build/ways-of-building-workflows/n8n-assistant/browser-use/)
* [使用虚拟浏览器](/build/ways-of-building-workflows/n8n-assistant/virtual-browser/)
* [使用 n8n MCP 服务器](/build/ways-of-building-workflows/connect-to-n8n-mcp-server/)
* [使用模板](/build/ways-of-building-workflows/use-templates/)
* [使用 Ask n8n AI](/build/ways-of-building-workflows/use-the-ai-assistant/)
* [使用 Chat Hub](/build/ways-of-building-workflows/chat-hub/)
* [偏好](/build/agentic-context-management/preferences/)
