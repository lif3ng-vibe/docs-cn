---
title: "更新日志"
description: "精选的叙事式摘要，随 n8n 最重要的新功能上线逐一记录。"
---


精选的叙事式摘要，随 n8n 最重要的新功能上线逐一记录。

n8n 的每一次发布都在推动平台向前。更新日志专门聚焦那些对基于 n8n 构建的技术团队最重要的变化：新能力、对工作流运行方式的更多掌控，以及对工作流实际行为的更清晰洞察。每条内容都标注了它随哪个版本上线，按从新到旧排列，且每条都独立成篇，方便你把团队期待已久的那条更新直接分享出去。

:::note
请根据需要，将本页与 n8n 的其他发布资源搭配使用：

* **更新日志**（本页）：精选的叙事式摘要，随最重要的新功能上线逐一记录。
* [发布说明](/changelog/release-notes/)：列出每个版本中的全部功能级更新。
* [GitHub releases](https://github.com/n8n-io/n8n/releases)：每个版本的完整变更明细，关联到具体提交，包括 bug 修复和次要变更。

旧式发布说明页面 [2.x](/changelog/release-notes-2-x/)、[1.x](/changelog/release-notes-1-x/) 和 [0.x](/changelog/release-notes-0-x/) 仍作为存档保留。2.x 存档中的全部内容都已由本更新日志和发布说明覆盖。

关于大版本升级的指引，请参阅 [v3.0 破坏性变更](/changelog/v30-breaking-changes/)、[v3.0 迁移工具](/changelog/v30-migration-tool/)、[v2.0 破坏性变更](/changelog/v20-breaking-changes/)、[v2.0 迁移工具](/changelog/v20-migration-tool/) 和 [v1.0 迁移指南](/changelog/v10-migration-guide/)。
:::

关于 Preview、GA、deprecated 和 removed 的含义、Enterprise 就绪度（Enterprise readiness）的含义，以及 n8n 版本号的运作方式，请参阅[了解功能可用性](/administer/understand-feature-availability/)。

:::note
**稳定版与 Beta 版**

n8n 几乎每周都会发布一个新的次要版本。`stable` 版本用于生产环境。`beta` 是最新的发布版本。`beta` 版本可能不稳定。如需报告问题，请使用[论坛](https://community.n8n.io/c/questions/12)。

当前 `stable`：3.7.5 当前 `beta`：3.8.1
:::

## 在 Microsoft Teams 中与你的 n8n 智能体对话

**发布时间**：2026-12-08，随 n8n 3.6 发布

将 Microsoft Teams 添加为 n8n 智能体（agent）的渠道（channel），用户就可以在 Teams 私信、频道和群聊中与智能体对话，并让它执行操作。智能体在 Teams 中以应用的形式出现，因此用户只需要 Teams 就能使用它。你也可以把同一个智能体接入其他渠道，例如 Slack、Telegram 或 Linear，让用户在工作的任何地方都能联系到它。

n8n 3.6 带来一项新能力：你可以通过 Microsoft 登录来设置该渠道，n8n 会自动在 Microsoft Entra 中注册应用，并为你创建所需的 Azure Bot 和 Teams 应用。该渠道自 n8n 2.46 起可用，当时需要手动设置。

<figure><img src="/img/Jyb3cucG5n-microsoft-teams-narrow.png" alt=""><figcaption></figcaption></figure>

将智能体连接到 Teams：

1. 在 **智能体** 标签页中打开你的智能体，进入 **触发器**，选择 **Microsoft Teams**。
2. 使用你的工作或学校账号选择 **使用 Microsoft 登录** 并按步骤操作。Azure Bot 会创建在你选择的 Azure 订阅中，因此不需要在 Azure 里手动配置任何内容。Microsoft 管理员需要批准 n8n 一次。

:::note
如果你看不到登录选项，例如在尚未配置该功能的自托管实例上，或者你的组织阻止了它，请选择 **使用你自己的 Microsoft 应用**，并[输入你的应用详情](/build/build-and-manage-agents/microsoft-teams/set-up-the-teams-channel/#手动设置)。
:::

3. 选择智能体的生效范围。私信默认开启。频道和群聊需要手动开启，并且对每一个你都可以选择：智能体只在被 @ 提及时应答，还是旁听并在相关时回复。
4. 经管理员批准后将应用发布到你的组织，或者使用 n8n 生成的应用包为自己安装。

当某个工具需要审批时，智能体会发送一张审批卡片。在频道和群聊中，只有需要答复的那个人能看到它。

如需更深入的 Microsoft 365 集成，[Microsoft Agent 365 Trigger 节点](#microsoft-agent-365-trigger-节点)会赋予智能体独立的 Microsoft 身份，但也需要 Agent 365 和 Microsoft 365 Copilot 许可证，并需要全局管理员来设置。

:::caution
**Preview 状态**

n8n Agents 与 Microsoft Teams 渠道处于 [Preview](/administer/understand-feature-availability/#功能成熟度previewgadeprecated-与-removed) 阶段。发布前请先测试，并对会写入你系统的工具要求审批。
:::

了解更多：[将智能体连接到 Microsoft Teams](/build/build-and-manage-agents/microsoft-teams/)。

## 用 n8n Assistant 通过对话构建工作流

**发布时间**：2026-12-08，随 [n8n 3.6](/changelog/release-notes/#n8n36) 发布

n8n Assistant 现已在自托管的 Business 和 Enterprise 套餐中可用。描述你想自动化的内容，n8n Assistant 就会通过对话帮你构建、测试和修复工作流。你可以在画布上审查并编辑结果，就像对待其他任何 n8n 工作流一样。

开始使用前，先升级到 n8n 3.6.0（n8n v2 上的实例需要先完成 v3 迁移），然后按照[设置指南](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)配置你的模型提供商和沙箱（sandbox）。数据会发送到你选择的模型提供商，以及你所使用的任何外部沙箱、搜索或 MCP 服务。对于自托管生产环境，n8n 建议在 Kubernetes 上使用 Sysbox 运行器来运行 n8n 沙箱服务。如果可以接受把工作流数据发送给第三方，Daytona 是一种托管式替代方案，无需自建沙箱基础设施。内置沙箱也可用，但仅用于开发和测试。在 Enterprise 套餐上，n8n Assistant 默认关闭。实例所有者或管理员可在 **实例设置 > Assistant** 中启用它。设置环境变量 `N8N_INSTANCE_AI_ENABLED` 后会覆盖 UI 开关；移除该变量并重启 n8n，即可把控制权交还给 UI。

**Enterprise 就绪度有限**。n8n Assistant 部分支持 RBAC 与项目作用域、审计事件与日志流、数据驻留、队列模式与多主（multi-main），以及环境与源码管理。

了解更多：[面向 Enterprise 的 n8n Assistant 文档](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。

:::note
**可用性**：仅限自托管。
:::

## 在 n8n Assistant 中提及工作流、节点和智能体

**发布时间**：2026-12-08，随 [n8n 3.6](/changelog/release-notes/#n8n36) 发布

你现在可以让 n8n Assistant 精确知道你指的是什么。在聊天框中输入 @ 来提及一个工作流、一个节点或一个智能体，Assistant 会把它作为上下文纳入你的请求。开启新对话时可用，在已有会话线程内也适用。提及节点时还会一并发送该节点的详情，因此你可以只针对某一步提问，而不必描述整个工作流。此前，@ 提及仅作为实验对部分用户开放。从本次发布起，所有人都可以使用。了解更多：[使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)。

## 控制团队可以使用哪些节点和凭据

**发布时间**：2026-11-26，随 [n8n 3.4.1](/changelog/release-notes/#n8n34) 发布

你现在可以在一个设置页面中管理整个实例范围内的节点和凭据访问。打开 **设置 > 策略 > 节点与凭据策略**，然后点击 **实例**，即可查看每个已安装的节点类型和凭据类型、各有多少工作流在使用它，以及它当前是被允许还是受限。

要限制某个类型，请在 **节点** 或 **凭据类型** 标签页中找到它，并将其访问权限设置为 **受限**。如果有工作流依赖它，系统会在变更生效前弹出审查对话框，明确显示将有多少工作流和已激活工作流受到影响，让你决定继续还是取消。限制某个类型会阻止使用它的工作流发布，并导致其执行失败，直到你重新允许该类型或将其从工作流中移除。节点类型与其触发器拥有独立的控制项：你可以允许 **Slack Trigger** 而限制 **Slack** 节点，反之亦然。你还可以点击任意行打开访问对话框，查看相关的节点和凭据，以便一并审查和调整相互关联的类型。

使用计数在每次进入标签页时加载一次。如果标签页已打开一段时间，请刷新页面以查看当前数字。

了解更多：[节点与凭据策略文档](/administer/policies-and-limits/control-node-availability/)。

:::note
**Preview 状态**

节点与凭据策略处于 Preview 阶段，未来版本可能变更。请避免在生产环境中依赖它们。
:::

:::note
**功能可用性**

节点与凭据策略可用于：

* **n8n Cloud**：Enterprise
* **自托管**：Enterprise
  :::

## 让客户通过 WhatsApp 与你的 n8n 智能体对话

**发布时间**：2026-11-24，随 n8n 3.4 发布

通过新的 WhatsApp 渠道，把 n8n 智能体连接到你企业的 WhatsApp 号码。用户用自己的 WhatsApp 给该号码发消息，智能体就在聊天中用你在 n8n 里配置的工具、知识和审批来回复。例如，它可以回答订单问题、确认预订，或从定时任务发送提醒。

每位来信用户都会获得与智能体的独立对话。回复中最多可包含三个按钮或一组供选择的选项，智能体也能接收图片、文档和语音消息，单个上限 10 MB。当智能体主动发起联系时，你可以要求它在发送消息、添加表情回应或发送模板消息之前先经过审批。

要进行设置，你需要在 Meta 拥有一个企业账户组合（business portfolio），并为智能体准备一个未被 WhatsApp 或 WhatsApp Business 应用占用的电话号码。个人 WhatsApp 账号无法接入。在自托管 n8n 上，Meta 还需要能通过公网 HTTPS URL 访问你的实例。

1. 在 Meta 中创建一个带 WhatsApp 产品的应用，添加智能体的电话号码，并生成一个永久访问令牌。
2. 在 n8n 中打开你的智能体，进入 **触发器**，添加 **WhatsApp**，并使用你的 Meta 信息创建凭据（credential）。
3. 把 **回调 URL** 和 **验证令牌** 复制到应用的 webhook 设置中，并订阅消息。
4. 选择 **连接**，发布智能体，然后给它发一条消息。

<figure><img src="/img/MjAxLnBuZw-whatsapp-channel-settings-better-resolution-1.png" alt=""><figcaption></figcaption></figure>

该渠道运行在 Meta 的 WhatsApp Business Platform 之上，因此企业何时能给用户发消息、能发给多少人、每条消息的费用，都由 Meta 的规则决定。开始之前请先查阅[其平台文档](https://developers.facebook.com/documentation/business-messaging/whatsapp/about-the-platform)。

关于该渠道的几点须知：

* 任何拥有该号码的人都可以给智能体发消息，因此只给它配置对任何人使用都安全的工具。
* 它只在一对一聊天中有效，不支持 WhatsApp 群组。
* 要发送营销消息或一次性登录验证码，请在工作流中使用 WhatsApp Business Cloud 节点。

:::caution
**Preview 状态**

n8n Agents 与 WhatsApp 渠道处于 [Preview](/administer/understand-feature-availability/#功能成熟度previewgadeprecated-与-removed) 阶段。它们可能出错，且行为在开发过程中可能变化。发布前请先测试，并对会写入你系统的工具要求审批。
:::

了解更多：[将智能体连接到 WhatsApp](/build/build-and-manage-agents/whatsapp/)。

## 查看智能体每一轮的 token 用量与成本

**发布时间**：2026-11-24，随 [n8n 3.4](/changelog/release-notes/#n8n34) 发布

你现在可以查看智能体会话中每一轮消耗的 token 数量及其成本。在智能体的会话追踪中，每一轮都会显示其 token 计数。点开即可查看输入与输出 token、输入中有多少来自提示词缓存（prompt cache），以及在模型定价已知时该轮的成本。会话头部还会为整个会话提供同样的明细。这让你更容易发现开销过大的轮次、确认提示词缓存是否生效，并估算智能体的运行成本。

:::caution
**Preview 状态**

智能体处于 [Preview](/administer/understand-feature-availability/#功能成熟度previewgadeprecated-与-removed) 阶段且可能变化。请避免在生产环境中依赖它们。
:::

了解更多：[构建和管理智能体](/build/build-and-manage-agents/)。

## 通过 API 渠道从你自己的应用和工具调用 n8n 智能体

**发布时间**：2026-11-17，随 n8n 3.3 发布

通过新的 API 渠道，把你自己的应用、网站或内部工具连接到 n8n 智能体。你的团队负责前端，其背后的智能体则用你在 n8n 里配置的工具、知识和审批完成工作。

工作方式：

* 该端点遵循 OpenAI Responses API 的一个子集，错误则采用 OpenAI 错误格式。如果你的代码已经在使用 OpenAI SDK，把它的基础 URL 设为该端点 URL 去掉 `/responses` 之后的部分即可。凡是允许你设置 OpenAI 基础 URL 并使用 Responses API 的工具和 SDK，都能以同样的方式调用智能体。
* 第一条回复会包含一个会话 ID。在后续消息中把它传回即可继续该会话，智能体会在记忆中保留历史。你可以在智能体的 **会话** 标签页中查看 API 会话。
* 当某个工具需要审批时，运行会暂停，回复中会附带一个带 URL 的审批请求。把你的决定发送到该 URL，智能体就会继续。
* 你可以要求调用方提供请求头认证（header auth）或 JWT，该渠道还带有限流。

设置步骤：

1. 在 n8n 中打开你的智能体，进入 **触发器**，添加 **API**，并选择调用方的认证方式。
2. 发布智能体并复制端点 URL。
3. 向 **端点 URL** 发送 POST 请求，消息放在 `input` 中。渠道设置中的 **API 快速开始** 附有示例请求。

<figure><img src="/img/UyMDEucG5n-api-channel-header-auth-blurred-1.png" alt="n8n 智能体的 API 渠道设置"><figcaption><p>n8n 智能体的 API 渠道设置</p></figcaption></figure>

几点限制须知：

* 回复不支持流式返回，完整答案会在运行结束时一次性到达。
* 每个请求只携带一条文本消息。
* 认证验证的是你的应用，而非具体最终用户，因此由你的应用决定它的哪些用户可以与智能体对话。
* 请从你的服务器调用该端点，不要直接从浏览器调用。

当你需要流式返回、结构化输出，或在智能体调用前后增加额外步骤时，使用 [Message an Agent 节点](/integrations/builtin/core-nodes/n8n-nodes-base-messageanagent/)的工作流仍是更合适的选择。

了解更多：[通过 API 渠道将智能体连接到你的应用](/build/build-and-manage-agents/api/)。

:::caution
**Preview 状态**

n8n Agents 与 API 渠道处于 [Preview](/administer/understand-feature-availability/#功能成熟度previewgadeprecated-与-removed) 阶段。它们可能出错，且行为在开发过程中可能变化。发布前请先测试，并对会写入你系统的工具要求审批。
:::

## 归档与恢复智能体

**发布时间**：2026-11-17，随 [n8n 3.3](/changelog/release-notes/#n8n33) 发布

你现在可以归档智能体而不必删除它，之后还能恢复。此前，移除智能体的唯一办法就是永久删除。归档的工作方式与工作流归档相同。

归档智能体时，n8n 会将其取消发布。这会断开它的各条渠道并停止其定时任务，但 n8n 会保留其余一切：配置、版本、会话、执行日志、记忆、知识以及渠道设置。已归档的智能体会从智能体列表中隐藏，直到你开启 **显示已归档的智能体**。你仍可以在构建器中打开它，但它是只读的，无法发布或运行。

要让智能体回归，选择 **取消归档**。它会以未发布状态回归，因此需要重新发布才能重新接通其渠道和定时任务。要永久删除智能体，先归档，再选择 **删除**。

把已归档智能体用作子智能体的其他智能体会保留该引用，并为其显示 Archived 徽标。调用已归档的子智能体会失败并报错，提示你先恢复它，因此在归档前请先检查有哪些内容依赖于该智能体。

在 n8n MCP 服务器上，`archive_agent` 工具取代了 `delete_agent`。对于包导出，`includeArchivedWorkflows` 标志已更名为 `includeArchived`，启用它的项目导出也会包含已归档的智能体。

:::caution
**Preview 状态**

智能体（包括归档与恢复）处于 [Preview](/administer/understand-feature-availability/#功能成熟度previewgadeprecated-与-removed) 阶段且可能变化。请避免在生产环境中依赖它们。
:::

了解更多：[构建和管理智能体](/build/build-and-manage-agents/)。

## 通过 Git 在实例之间晋升选定的工作流

**发布时间**：2026-11-03，随 [n8n 3.1](/changelog/release-notes/#n8n31) 发布

你现在可以精确选择哪些工作流从一个 n8n 实例迁移到下一个实例，并在变更落地前审查每一处改动。这是新一代的 Environments（环境）。它在产品中以 Environments 的名称出现，先前的版本则更名为 Environments (Classic)。

在源实例上，打开一个团队项目，选择要晋升（promote）的工作流，并在画布差异对比中逐项检查变更。n8n 会一并带上它们用到的凭据、变量、数据表结构、文件夹和标签。在目标实例上，应用之前 **阻碍项** 标签页会列出所有缺失的内容，例如凭据、变量或访问权限。缺失的凭据和变量只创建一次，之后保留供未来的晋升使用，而凭据密钥永远不会进入仓库。会移除数据表列或删除项目的变更需要你先确认。你也可以晋升整个实例来搭建新实例。

开始使用：在源实例上进入 **设置** > **Environments**，添加一个指向 Git 仓库和分支的晋升环境。在目标实例上，添加一个指向同一仓库和分支的应用环境。通用 Git 通过 SSH 或 HTTPS 适配任何托管平台，GitLab 则额外提供可在 n8n 内审查的合并请求（merge request）流程。只有实例所有者和实例管理员可以设置环境、晋升、应用和审查。使用 Environments (Classic) 的实例可以从 **设置** > **Environments (Classic)** 升级，并在 Environments 处于 Preview 期间随时切回。

了解更多：[Environments 文档](/administer/environments/)。

:::caution
**Preview 功能**

Git-Based Promotion 在 Enterprise 上处于 Preview 阶段。行为与 API 在正式发布（GA）前可能变化。升级生产环境之前，请先在非生产实例上测试。
:::

:::note
**可用性**：Enterprise。
:::

## 用速率限制约束每个 API key 的公共 API 请求量

**发布时间**：2026-11-03，随 n8n 2.47 发布

你现在可以限制每个 API key 发起的公共 API 请求数量，避免单个失控的工作流耗尽你的执行配额或阻塞其他团队。当某个 key 超出限制时，n8n 会返回 `429 Too Many Requests` 响应，并附带 `Retry-After`、`X-RateLimit-Limit`、`X-RateLimit-Remaining` 和 `X-RateLimit-Reset` 响应头，客户端由此明确知道何时重试，以及当前窗口内还剩多少请求额度。

管理员可以为读取和写入分别设置限制，既可以针对全部端点整体设置，也可以按单个端点设置。默认值是：全部端点合计每 60 秒 1,200 次读取和 600 次写入；单个端点每 60 秒 1,000 次读取和 500 次写入。每个 API key 都有自己独立的计数，但共享同一套限额。要开启并配置限制，进入 **设置 > 策略 > 公共 API 限制**，开启 **启用 API key 速率限制**。你也可以通过公共 API 管理限制，使用 `GET /api/v1/settings/rate-limits` 和 `PUT /api/v1/settings/rate-limits`（API key 需要 `securitySettings:manage` 权限范围），或在自托管实例上使用环境变量。变更立即生效，无需重启。

如果你的工作流通过 **n8n** 节点或 **HTTP Request** 节点调用 n8n API，请为节点添加 **批处理** 选项以保持在限额之内。在节点选项中设置 **每批条目数** 和 **批间隔（毫秒）**。例如每秒 5 个条目即每分钟 300 个请求，低于所有默认限额。在多主部署中，所有主实例通过 Redis 共享每个 API key 的同一计数，因此某个 key 在一台主实例上达到限额后，在窗口结束前会从每一台主实例收到 `429`。

了解更多：[公共 API 速率限制文档](/connect/n8n-api/rate-limits/)。

## 让 Slack 智能体只在被提及时回复

**发布时间**：2026-10-27，随 [n8n 3.0](/changelog/release-notes/#n8n30) 发布

你现在可以把 Slack 智能体设置为只在有人 @ 提及它时才回复。此前，智能体可能回复其所在频道中的任何消息，在繁忙的频道里会显得很嘈杂。打开智能体上的 Slack 渠道设置，开启 **仅在被 @ 提及时回复**。此后，频道消息、话题回复和群组私信都需要先被提及，智能体才会应答，而一对一私信保持原样。该选项默认关闭，因此现有连接不受影响。同一次更新还将 Slack 设置重组为 **对话** 和 **智能体权限** 两个部分，并把审批控件更名为 **特定操作前先询问**。

:::caution
**Preview 状态**

智能体处于 [Preview](/administer/understand-feature-availability/#功能成熟度previewgadeprecated-与-removed) 阶段且可能变化。请避免在生产环境中依赖它们。
:::

了解更多：[从其他地方访问智能体](/build/build-and-manage-agents/#从其他地方访问智能体)。

## 在嵌入式聊天中使用 Chat 节点回复

**发布时间**：2026-10-27，随 [n8n 3.0](/changelog/release-notes/#n8n30) 发布

你现在可以使用 **Chat** 节点在嵌入式聊天（embedded chat）中发送回复，而不仅限于托管聊天。在 **Chat Trigger** 中，把 **模式** 设置为 **嵌入式聊天**，然后添加 **响应模式** 选项并将其设为 **使用响应节点**。此后，**Chat** 节点会通过实时连接把回复推送到 @n8n/chat 小部件，而不是应答单个 HTTP 请求。当工作流在作答前暂停又恢复时，这一点很重要，例如 **AI Agent** 调用一个等待 webhook 的子工作流的场景。此前，小部件的请求在那之前就已经关闭，回复永远无法送达用户。现有工作流不受影响，因为新的响应模式是可选开启的。了解更多：[**Chat Trigger** 的嵌入式聊天选项](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/#embedded-chat-options)。

## 在团队项目中使用你的个人凭据

**发布时间**：2026-10-27，随 n8n 2.46.0 发布

你现在可以在你所属的任何团队项目中选择自己的个人凭据，而无需先共享它们。每次工作流运行都以某个人的身份进行，且只能使用该身份被允许使用的凭据。无法使用你凭据的队友可以看到工作流使用了它，但不能用它运行或发布工作流，也看不到它产生的执行数据。凭据选择器会把凭据分为 **你可以使用** 和 **项目内可用** *项目名* 两个分组。

升级后你可能会注意到：

* **执行与发布按钮被禁用**：如果某个工作流使用了你无法使用的他人凭据，n8n 会标明该凭据及其所有者。你仍然可以编辑工作流，并切换到你能使用的凭据。
* **发布检查**：你无法发布包含你无法使用的凭据的工作流。检查会告诉你具体是哪个凭据造成阻塞。
* **执行数据被隐藏**：n8n 会隐藏使用了你无法使用之凭据的执行数据，包括从子工作流返回的数据。
* **更清晰的共享标签页**：它把人员与项目合并列出，把未共享但在使用该凭据的项目显示为 **可以查看**，并支持一步完成共享。

现有已发布的工作流继续运行。了解更多：[在项目中使用个人凭据](/administer/manage-credentials/use-personal-credentials-in-projects/)。

## Schedule Trigger 节点默认启用持久化调度器

**发布时间**：2026-10-20，随 n8n 2.45 发布

Schedule Trigger 节点现在默认在持久化调度器（durable scheduler）上运行，适用于所有实例，且无需设置任何环境变量。调度器会在每次运行到期前将其存入数据库，因此重启不再丢失待执行的运行。停机期间错过的运行仍会在宽限期内触发；超过宽限期后，由该触发器的[错失策略](/deploy/host-n8n/configure-n8n/durable-scheduler/#misfire-policy)决定后续处理。在多主部署中，每次运行由一台主实例认领，而不是由单一领导实例全部触发。

现有的 Schedule Trigger 节点在升级时自动切换，无需重新发布。有一个计时细节发生变化："每 N 秒"和"每 N 分钟"的计划现在以稳定的 N 间隔运行，从你发布工作流的时刻起算，不再对齐时钟边界。按小时、天、周、月以及自定义 cron 的计划在日常使用中的触发方式与以前一致，仅在闰年、第 53 周和夏令时等罕见边缘情况下有所不同——持久化调度器在这些场景中修正了"相差一个周期"的错误。

你可以在适应期间保留先前的行为：

* 设置 `N8N_SCHEDULER_TRIGGER_NODE_MODE=legacy`，在持久化调度器上保持时钟对齐的计时。
* 设置 `N8N_SCHEDULER_ENABLED=false`，把整个实例退回内存调度器。

这两个变量现在均已弃用，如果你设置了其中任何一个，n8n 会在启动时记录警告。未来版本会移除它们以及内存调度器。本次发布还移除了 Skip Durable Scheduler 节点设置及其 `N8N_ENV_FEAT_SKIP_DURABLE_SCHEDULER` 标志。

轮询触发器和系统任务仍使用它们当前的调度器。了解更多：[持久化调度器文档](/deploy/host-n8n/configure-n8n/durable-scheduler/)。

## 通过 GitLab 合并请求审查与批准晋升

**发布时间**：2026-11-03，随 [n8n 3.1](/changelog/release-notes/#n8n31) 发布

你现在可以把环境连接到 GitLab，让每次晋升都打开一个合并请求，从而把晋升变成一项晋升审查，与工作流审查一起驻留在 n8n 实例的 Reviews 区域中。gitlab.com 和自托管 GitLab 均可：你只需输入基础 URL 和访问令牌，然后从列表中选择仓库和分支，而不是粘贴原始 URL。

当晋升打开合并请求后，审查者会在 n8n 中打开该审查，看到所有被更改工作流和依赖项的画布差异对比，变更前后状态并排展示。在 n8n 中选择 Approve and merge，会在 GitLab 上批准该合并请求、执行合并、删除分支，并把批准者的用户名记录到合并请求的一条备注中。目标实例只有在批准之后才能看到这些变更。某个项目的审查处于开启状态时，你不能再次晋升该项目，从而在当前审查解决之前保持分支整洁。当审查者已在 GitLab 上请求修改、存在冲突，或在你加载审查之后有新提交推送时，Approve and merge 会自动禁用。

合并请求门槛对每个环境都是可选的。当你希望在变更到达分支之前有一个审查环节时，开启"在 GitLab 中打开合并请求"；否则保持关闭、直接提交。无论哪种方式，你的仓库设置都不会改变。

了解更多：[GitLab 设置](/administer/environments/git-based-promotion/gitlab/) 和 [配合 GitLab 使用晋升审查](/administer/environments/promotion-reviews/#配合-gitlab-使用晋升审查)。

:::caution
**Preview 功能**

该功能随 Environments 发布一起处于 Preview 阶段。在依赖它进行生产晋升之前，请先在非生产环境中测试。
:::

:::note
**可用性**：Enterprise。
:::

## 在智能体中使用 Google Vertex AI 模型

**发布时间**：2026-10-13，随 [n8n 2.44](/changelog/release-notes/#n8n244) 发布

你现在可以通过 Google Vertex AI 使用 Gemini 模型运行智能体，这对 Google Cloud 环境无法使用消费版 Gemini API 的团队很有帮助。选择 **Google Vertex AI** 作为智能体的模型提供商，并使用新的 [Google Vertex AI 凭据](/integrations/builtin/credentials/googlevertexai/)进行连接。该凭据包含一个服务账号、一个目标 Google Cloud 项目和一个区域。你可以从服务账号可见的列表中挑选项目，或手动输入项目 ID。该项目不必是拥有该服务账号的项目。Vertex AI Chat Model 和 Embeddings 节点也接受同一凭据，而使用 **Google Service Account** 凭据的工作流保持原样继续工作。

:::caution
**Preview 状态**

智能体处于 [Preview](/administer/understand-feature-availability/#功能成熟度previewgadeprecated-与-removed) 阶段且可能变化。请避免在生产环境中依赖它们。
:::

## 控制智能体如何填写工作流工具的输入

**发布时间**：2026-10-13，随 [n8n 2.44](/changelog/release-notes/#n8n244) 发布

你现在可以逐个输入项地决定智能体如何填充工作流工具。此前，智能体自行提供每个输入，唯一的干预方式是在工具的整体描述中描述每个参数。在智能体上添加或编辑工作流工具时，打开 **高级** 部分即可看到工作流的各个输入。对每个输入，选择其值的来源：

* **由智能体填写**：默认方式，与以前一样。可添加可选描述，告诉智能体这里应填什么。
* **设置固定值**：该输入始终取你输入的值，例如某个表格 ID 或团队名称。
* **使用表达式**：每次调用时实时计算该值，使用与节点中相同的表达式编辑器。

现有工具继续可用，因为输入默认仍由智能体填写。**返回所有节点输出** 选项已移入同一部分。保存时会校验你的设置，且设置会在重新打开、恢复版本，以及在 **Wait** 之后恢复运行时保留。

:::caution
**Preview 状态**

智能体处于 [Preview](/administer/understand-feature-availability/#功能成熟度previewgadeprecated-与-removed) 阶段且可能变化。请避免在生产环境中依赖它们。
:::

了解更多：[添加工具](/build/build-and-manage-agents/#添加工具)。

## 按实例或按项目控制用户可以添加和运行哪些节点

**发布时间**：2026-10-13，随 [n8n 2.44](/changelog/release-notes/#n8n244) 发布

你现在可以设置规则，控制用户可以添加、发布和运行哪些节点，既可覆盖整个实例，也可限定在单个项目内。节点类型策略（Node type policies）让实例管理员和项目管理员通过公共 API 落实治理要求，而不必把节点从实例中彻底移除。

每条策略是一个有序规则列表加一个默认动作。规则可以允许、拒绝或委托某个节点类型，或某个包中的所有节点。n8n 会先评估实例策略。实例层的拒绝是最终决定：任何项目都不能覆盖它。实例层的允许则交给项目策略裁决，因此项目只能进一步收紧。委托默认会阻止该节点，但项目管理员可以通过显式的允许规则为他们的团队开启它。没有任何策略时，所有节点保持可用。

n8n 会在工作流保存、发布和运行时检查策略，也会在智能体于配置或聊天中使用工具时检查。CLI 导入、源码管理拉取和凭据测试同样受检查。在编辑器中，被阻止的节点会在搜索结果中显示锁形图标，其节点详情变为只读。如果你尝试发布或运行使用了此类节点的工作流，n8n 会拒绝执行，并列出每个被阻止的节点及定位链接。每次阻止还会向你的日志流目的地发送一条审计事件。

开始使用：创建一个带 `nodeTypePolicy:manage` 权限范围的 API key，用 `GET /api/v1/node-type-policies/instance` 读取当前策略。添加你的规则，然后用 `PUT` 把整个策略发回，其中要包含你读取到的 `version`。变更会在约一秒内生效。

了解更多：[节点类型策略文档](/administer/policies-and-limits/control-node-availability/)。

:::note
**可用性**：Enterprise。
:::

## TypeSafe AI 节点：用 Jev 实现更智能的工作流路由

**发布时间**：2026-09-30

你现在可以在 n8n 中使用 TypeSafe AI 的 Jev 模型从非结构化数据中做出决策，而不必动用通用 LLM 来生成和解析文本。

可以把 Jev 看作工作流中模糊环节的 **If** 或 **Switch**。给它一些输入、一个问题和若干可能的结果，它会返回一个带置信度的决策，你可以用它来分支、排序、路由，或决定何时应由人来接管。

例如，你可以用它来决策：

* **优先级**：这张支持工单是紧急、高、中还是低优先级？
* **路由**：这封来信邮件是投诉、提问还是垃圾邮件？
* **审查**：这笔交易是否需要高管审查？
* **置信度门控**：模型的置信度是否足以自动继续，还是应该转交人工？

与生成文本的 LLM 不同，Jev 为决策而非写作而设计。如果你已有确定性规则，例如 `amount > 10000`，**If** 节点仍是正确的工具。如果决策依赖于非结构化输入，Jev 为你提供了一条把这种判断转化为工作流逻辑的新途径。

**可用性**：TypeSafe AI 节点面向 n8n Cloud 和自托管用户开放，需要使用你自己的 TypeSafe AI API key。n8n Cloud 用户（Starter、Pro 和新试用）也可以通过网关额度（Gateway credits）使用 Jev，无需另行注册 TypeSafe AI 账户或 API key。

<figure><img src="/img/YXJlLnBuZw-typesafe-jev-2-square.png" alt=""><figcaption></figcaption></figure>

## 构建一次配置、随处可用的智能体

**发布时间**：2026-09-21，随 [n8n 2.40](/changelog/release-notes/#n8n240) 发布

你现在可以在 n8n 中构建智能体。描述智能体应该做什么，为它指定模型以及可用的工具和工作流，它就会自行推演步骤。打开 **智能体** 标签页并选择 **创建智能体**，或者把你的需求告诉 n8n Assistant，由它为你起草智能体。

智能体适合那些下一步取决于上一步答案的工作：Slack 中需要几轮往复的提问、一张支持工单、一个新的 GitHub issue。每个智能体包括：

* **一个模型**：你拥有凭据的任何模型，或网关额度。
* **指令**：它的角色、语气，以及它应该和不应该做什么，用平实的语言写成。
* **工具**：n8n 节点、MCP 服务器和你自己的工作流。
* **技能、子智能体、知识文件和记忆**，外加每次对话的持久化会话存储。

智能体与工作流可以互相调用。智能体可以把任何工作流当作工具使用：由智能体决定工作流何时运行，而工作流按你构建的方式运行，使用它自己的凭据。例如，智能体可以通过一个工作流向你的 CRM 添加记录，而自身始终不持有对 CRM 的写权限。反过来，[Message an Agent](/integrations/builtin/core-nodes/n8n-nodes-base-messageanagent/) 节点可以在工作流内部调用智能体，并把它的回答传给下一个节点。

把一个智能体连接到 Slack、Telegram、Linear 或 Discord，按定时计划运行它，或从你的工作流中调用它。你可以在团队继续使用已发布版本的同时编辑草稿。发布时，智能体接入的每个地方都会获得更新。把敏感工具标记为需要审批，智能体运行它们之前会先征求批准，你还可以审查每次会话的工具调用、输入和输出。

与智能体的一轮交互计为一次执行。对工作流工具和子智能体的调用不单独计数。AI Agent 节点没有变化，你用它构建的一切继续有效。

:::caution
**Preview 状态**

智能体处于 Preview 阶段。它们可能出错，且行为在开发过程中可能变化。发布前请先测试，并对会写入你系统的工具要求审批。
:::

了解更多：[构建和管理智能体](/build/build-and-manage-agents/) 与[发布公告博客](https://blog.n8n.io/introducing-n8n-agents/)。在自托管 n8n 上，从 n8n 2.32.3 起智能体需要一些额外设置：参见[自托管](/build/build-and-manage-agents/#自托管)。

:::note
**可用性**：所有套餐。在 Enterprise 上，智能体处于 Preview 阶段，更多治理功能即将推出。
:::

## 错误工作流的执行不再计入你的配额

**发布时间**：2026-09-01，随 [n8n 2.38](/changelog/release-notes/#n8n2381) 发布

在所有套餐上，错误工作流（error workflow）的运行现在不计入你的执行配额。错误工作流是 n8n 在另一个工作流失败时运行的那个工作流。它接收失败详情（哪个工作流、哪个节点、出了什么问题），并对它们做有用的事：发到 Slack 频道、发送邮件、开工单，或重试该次运行。

此前，这些运行中的每一次都像普通执行一样计数。处理一次失败会在失败本身之外再消耗你一次执行，有些人因此干脆不配置错误工作流来保住配额。每个生产工作流都应该配置一个，所以 n8n 停止了对它们计数。

在工作流的 **工作流设置** 中为其附加一个错误工作流，它的运行就会排除在计数之外。一个错误工作流可以服务于任意多个工作流。

该变更从 2.38 起在 Cloud 上生效；在自托管的 Business 和 Enterprise 实例上从 2.28.0 起生效，如果你仍在 v1 上则为 1.123.60。如果你的部分工作流仍没有错误工作流，请参阅[优雅地处理错误](/build/flow-logic/handle-errors-gracefully/)来配置一个。

## 无需注册提供商账户或凭据即可使用 AI 模型和工具服务

**发布时间**：2026-09-02，随 [n8n 2.36](/changelog/release-notes/#n8n235) 发布

你现在可以在 n8n Cloud 中使用受支持的 AI 模型和服务，而无需先在每个提供商处创建账户、设置计费或添加 API key。[网关额度](/deploy/use-n8n-cloud/gateway-credits/)让你以一个由 n8n 管理的预付余额开始构建。

受支持的 AI 提供商包括 OpenAI、Anthropic、Google Gemini、Alibaba Cloud Qwen、MiniMax 和 Moonshot Kimi。你也可以对 Brave Search、Firecrawl、Browserbase、LlamaParse 和 PDF.co 使用额度。

![使用网关额度可用的工具服务的智能体](/img/MjAzLnBuZw-form-hero-3.png)

在受支持的节点上，设置凭据时选择 **网关额度**，然后运行你的工作流。该选择按节点进行，因此同一个工作流可以对一个服务使用网关额度，对另一个服务使用你自己的提供商凭据。

![在凭据下拉框中选择网关额度](/img/Gl0cy5wbmc-select-credits.png)

用量从 n8n 实例的共享预付余额中扣除。我们会尽可能把网关额度费率与提供商公开标价对齐，并在[服务定价页面](https://app.n8n.cloud/service-pricing)公布每个受支持服务的费率。

实例所有者可以手动充值，或基于余额阈值、目标余额和可选的月度上限配置自动充值。你可以在 **Cloud Admin Panel>Manage > Gateway credits** 中跟踪剩余余额和支出，包括按模型和工作流的细分。

你仍可像以前一样使用自己的提供商凭据。当你想在尚未设置和管理独立提供商账户的情况下开始使用时，网关额度为你提供了另一种选择。

更多细节见[论坛帖子](https://community.n8n.io/t/310859)。

## 自托管 n8n 上的 n8n Assistant：几分钟完成设置

**发布时间**：2026-08-18，随 [n8n 2.35](/changelog/release-notes/#n8n235) 发布

n8n Assistant [已于 7 月登陆 n8n Cloud](#n8n-assistant描述目标得到可用的自动化)，此后也一直可以在自托管 n8n 上运行，但要做到这一点，需要启用 `instance-ai` 模块，并通过环境变量配置沙箱、模型和网络搜索。n8n 2.35 默认启用该模块，新增一行式安装并预配置好原本需要你自己拼装的各个部件，还允许你直接在 UI 中选择模型提供商、沙箱和搜索。

自托管设置需要两样东西，外加一样值得添加的：

* **一个模型提供商**。准备 Anthropic、OpenAI 或 OpenRouter 的 API key，或把 n8n 指向任何 OpenAI 兼容端点，包括本地端点。费用直接付给提供商，你的提示词、工作流内容以及 Assistant 读取的执行数据都会发往该提供商。
* **一个沙箱**。Assistant 会运行代码来构建并测试你要求的内容，这些代码在隔离的沙箱中执行，绝不在你的 n8n 服务器上。n8n 的内置沙箱运行在你自己的 Docker 主机上，适合本地开发和测试。生产环境我们建议使用带 API key 的 Daytona 托管沙箱。
* **网络搜索**，可选但值得添加。有了它，Assistant 会查阅最新的文档和 API，而不是依赖模型记忆中的内容，方式是使用内置的 SearXNG 实例或 Brave Search API key。

在全新实例上，一条命令即可完成除模型 key 之外的全部设置：

```bash
curl -fsSL https://get.n8n.io | sh
```

它会通过 Docker Compose 安装 n8n，并预配置沙箱和 SearXNG 网络搜索，两者均免费。打开编辑器，在实例的 AI 设置中添加你的模型 API key，即可开始构建。对于已有的 Docker 安装，[n8n Assistant 设置指南](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)按部署形态介绍了沙箱与搜索选项，可通过环境变量或 UI 配置。

n8n Assistant 需要 Docker。npm 安装将在 10 月的 n8n 3.0 中停止支持，因此新安装应使用[一行式安装](/deploy/host-n8n/install-options/one-line-setup/)或 [Docker Compose](/deploy/host-n8n/install-options/install-using-docker-compose/)。

:::caution
**Preview 状态**

n8n Assistant 处于 Preview 阶段。它可能出错，且行为在开发过程中可能变化。在生产环境使用生成的工作流之前，请务必先审查。
:::

了解更多：[n8n Assistant 文档](/build/ways-of-building-workflows/n8n-assistant/)。

:::note
**功能可用性**

对自托管 Enterprise 的支持即将推出。想在此之前试用 n8n Assistant 的 Enterprise 客户，可联系你的客户成功经理获取预览权限。
:::

## 让 worker 返回任意大小的 webhook 响应

**发布时间**：2026-08-04，随 [n8n 2.34](/changelog/release-notes/#n8n234) 发布

你的队列模式 worker 现在可以返回任意大小的 webhook 响应负载。在队列模式中，worker 负责执行，而发起请求的客户端仍连接在主实例或 webhook 实例上，因此 [Respond to Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-respondtowebhook/) 节点的响应必须经由队列传回。在该消息传输期间，Redis 会保存整个响应，这正是 n8n 默认将其上限设为 64 MiB 的原因（`N8N_WEBHOOK_RESPONSE_RELAY_SIZE_MAX`）。序列化后超过这一上限的响应会让节点失败：例如数据库查询返回的超宽结果集、一批聚合的 API 调用，或工作流中组装的 CSV 或 XML 文档。

在你的 worker 上设置 `N8N_WEBHOOK_RESPONSE_RELAY_OFFLOAD_ENABLED=true`，超过该上限的响应体就会改存到[二进制数据存储](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/)中。此后队列消息只携带一个引用，主实例把响应体从存储流式传给客户端，n8n 在送达响应后即删除存储副本，因此不会堆积。无论响应多大，Redis 内存都保持平稳。

卸载存储需要一个会存储数据的 `N8N_DEFAULT_BINARY_DATA_MODE`（`default` 以外的任何模式），以及所有实例都能读取的存储。n8n 推荐 `s3` 或 `azure`，因为两者都能分块流式传输响应体。只有运行 n8n 2.34.0 或更高版本的主实例才能读取已卸载的响应体，因此该变量默认关闭：先升级你的主实例和 webhook 实例，再在 worker 上启用它。

完整配置、升级顺序和故障排查请参阅[大型 webhook 响应](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/#大型-webhook-响应)。

## 直接在 n8n 中读写 SharePoint Excel 工作簿

**发布时间**：2026-07-28，随 [n8n 2.33](/changelog/release-notes/#n8n233) 发布

你现在可以使用新的 Microsoft Excel (SharePoint) 节点，读写存储在 SharePoint 文档库中的 Excel 工作簿，包括通过 Microsoft Teams 站点共享的文件。无需单独的认证或获取文件内容的中间步骤，即可直接访问工作簿数据。

该节点支持两种认证方式：以个人身份登录，使用带 `Sites.ReadWrite.All`（或 `Sites.Read.All`）权限范围的 Microsoft OAuth2 凭据；或以应用身份登录，使用 Microsoft Entra Service Principal 凭据，适用于无需用户交互的无人值守工作流。

了解更多：[Microsoft Excel (SharePoint) 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftexcelsharepoint/)。

## Schedule Trigger 运行可在重启后存活并跨主实例扩展

**发布时间**：2026-07-21，随 [n8n 2.32](/changelog/release-notes/#n8n232) 发布

你现在可以让 Schedule Trigger 节点基于数据库支持的队列运行，而不是基于每个实例的内存。持久化调度器会在每次即将到来的运行到期前将其记录到数据库，因此重启或崩溃不再静默丢弃待执行的计划。

在多主部署中，每台主实例共享同一个队列并从中认领运行。每次运行只由一个实例执行，因此调度负载会分散到整个集群，而不是依赖单一领导实例。派发在精确的计划时刻触发：调度器会提前认领每次运行，并用精密定时器保持它，因此稳态计时不局限于轮询节奏。

要启用，请设置两个环境变量并重启实例：

1. 设置 `N8N_SCHEDULER_ENABLED=true` 以启用持久化调度器。
2. 设置 `N8N_USE_WORKFLOW_PUBLICATION_SERVICE=true`，让调度器接管 Schedule Trigger 节点。没有第二个标志，Schedule Trigger 节点会继续在内存调度器上运行，且 n8n 会记录一条警告。

你现有的 Schedule Trigger 节点会自动切换，无需重新发布。默认值适合大多数实例，但你也可以用更多环境变量来调节计时精度、存储和负载，包括 `N8N_SCHEDULER_MATERIALIZATION_WINDOW`、`N8N_SCHEDULER_EXECUTOR_INTERVAL`、`N8N_SCHEDULER_RETENTION` 和 `N8N_SCHEDULER_FAILED_RETENTION`。完整列表见[调度器环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/scheduler/)页面。要监控调度器，设置 `N8N_METRICS=true` 和 `N8N_METRICS_INCLUDE_SCHEDULER_METRICS=true`，即可暴露队列深度、调度延迟、派发吞吐量、重试和死信的 Prometheus 指标。

持久化调度器在该版本中以 Preview 功能发布，并在 n8n 2.36 中正式发布（GA）。n8n 建议先在非生产环境中测试。停机期间错过的运行如何处理，取决于触发器的错失策略。

了解更多：[持久化调度器文档](/deploy/host-n8n/configure-n8n/durable-scheduler/)。

## 通过 REST API 以编程方式配置实例设置

**发布时间**：2026-07-14，随 [n8n 2.31](/changelog/release-notes/#n8n231) 发布

你现在可以通过 n8n 公共 REST API 读取和更新实例级设置，首先支持的是安全策略。你不必在每个实例上逐一点击设置面板，而是可以从 CI/CD 管道、基础设施即代码工具或任何 HTTP 客户端驱动配置。每次写入都经过与 UI 相同的校验，因此 API 驱动的变更生效结果与你点击保存时完全一致。

`GET /api/v1/settings/security-policy` 和 `PUT /api/v1/settings/security-policy` 用于读取和更新个人空间的发布与共享，以及执行数据脱敏（redaction）的强制下限。PUT 接收完整的配置对象：不完整的请求体会被 400 拒绝，因此你始终确切知道自己写入的内容。GET 返回的只读使用计数在写入时会被忽略，因此你可以把 GET 响应原样作为 PUT 请求体发回。如果策略由环境变量管理，API 会返回 409 Conflict 且不改动任何值，声明式配置永远不会被静默覆盖。

要使用这些端点，请生成一个带 `securitySettings:manage` 权限范围的 API key。权限范围在创建 key 时即固定，已有的 key 不会自动获得新范围：请重新签发一个。日志流和 SAML 的设置端点在 n8n 2.32 中跟进，OpenTelemetry 在 n8n 2.33 中跟进，OIDC 和 LDAP 在 n8n 2.34 中跟进。

了解更多：[安全策略 API 文档](/connect/n8n-api/instance-settings/security-policy/)。

:::note
**可用性**：Enterprise。
:::

## 在人在回路步骤中记录审批人与审批时间

**发布时间**：2026-07-07，随 [n8n 2.30](/changelog/release-notes/#n8n230) 发布

你现在可以为工作流中的每个人在回路（human-in-the-loop）步骤获得完整的审计追踪。Slack、Telegram、Discord、WhatsApp、Google Chat、Gmail、Outlook、Email/SMTP、Microsoft Teams 以及 Chat Trigger 节点的每个 Send and Wait 节点，现在都会在 n8n 收到响应的那一刻在其输出中包含一个 `respondedAt` ISO-8601 时间戳。无需任何配置：该字段会自动出现在现有 `approved`、`text` 或 `form` 字段旁边，且不改变现有工作流的输出结构。

对于 Slack 和 Telegram，你还可以借助 Send and Wait for Response 操作上的新 **高级交互** 选项更进一步。审批人在应用内一次点按或点击即可作出响应，节点输出会记录响应者：其 ID、姓名、用户名，以及（在 Slack 中，当权限范围允许时）邮箱，外加频道和消息 ID。你可以通过在 **限制谁可以审批** 中列出用户 ID 来限定可审批的用户。不在名单上的人会收到一条可由你自定义措辞的私密提示，工作流则继续等待。你还可以通过 **决策后** 设置控制决策后消息的处理方式：展示结果并移除按钮（默认）、仅移除按钮，或保持消息不变。

要在 Slack 中启用审批，你的 n8n 实例必须能通过公网 HTTPS 被 Slack 访问。你需要在 Slack 应用中开启 Interactivity，把 **Request URL** 设置为 `https://<your-n8n-instance>/webhook-waiting-slack`，并将应用的签名密钥粘贴到 Slack 凭据的 **Signature Secret** 字段中。然后在 Slack 节点中，把 **Response Type** 设置为 **Approval**，并在 **高级交互** 部分开启 **Capture Who Responded**。对于 Telegram，你的实例必须能在 Telegram 支持 webhook 的端口（443、80、88 或 8443）上通过公网 HTTPS 访问。在同一部分启用 **Approve Within Chat**：n8n 会使用你现有的 Telegram 凭据自动注册 webhook，Telegram 侧无需额外设置。

了解更多：[Slack 审批文档](/integrations/builtin/app-nodes/n8n-nodes-base-slack/approvals/)。

## Microsoft 节点的仅应用认证

**发布时间**：2026-07-07，随 [n8n 2.30](/changelog/release-notes/#n8n230) 发布

你现在可以使用 [Microsoft Entra Service Principal](/integrations/builtin/credentials/microsoftentraserviceprincipal/) 对 Microsoft 节点进行认证，让工作流以应用程序身份而不是已登录用户身份运行。OneDrive 和 Outlook 在 n8n 2.29 中获得该选项；Excel 365、Microsoft Teams 和 Microsoft To Do 在 n8n 2.30 中跟进，全部共享同一个仅应用（app-only）凭据。

此前，Microsoft 自动化绑定在个人的 OAuth 会话上：一旦该员工离职或令牌过期，工作流就会中断。使用仅应用认证后，工作流以租户级权限进行非交互式认证，并定位到你指定的用户、邮箱、驱动器或站点：读取共享邮箱、处理任意用户驱动器中的文件，或在无人登录的情况下向 Teams 频道发消息。OAuth2 在所有节点中仍是默认选项，现有工作流不受影响，而只对已登录用户有意义的操作会按节点禁用并给出明确报错。

*OneDrive 与 Outlook 支持于 n8n 2.29（2026-06-30）发布。*

## Kafka 的 mTLS 认证

**发布时间**：2026-07-07，随 [n8n 2.30](/changelog/release-notes/#n8n230) 发布

[Kafka 凭据](/integrations/builtin/credentials/kafka/)现在支持双向 TLS（mTLS）：提供 CA 证书、客户端证书和私钥（PEM），即可连接要求客户端证书认证的 broker。mTLS 适用于 Kafka 节点、Kafka Trigger 和凭据测试，且 n8n 会在你保存之前校验证书与密钥是否匹配。

## n8n Assistant：描述目标，得到可用的自动化

**发布时间**：2026-07-09，随 [n8n 2.29.9](/changelog/release-notes/#n8n229) 发布

你现在可以用平实的语言描述一个自动化任务，让 n8n Assistant 规划、构建、测试并反复迭代，直到它真正跑起来。你可以在实例的任何位置打开聊天，或把它展开为与工作流画布并排的视图，告诉它你想自动化什么。它会提出结构化计划、追问澄清问题、在你选定的项目中构建工作流、随做随执行，并修复发现的问题。

<figure><img src="/img/9pbnQucG5n-ai-assistant-entry-point.png" alt="n8n Assistant 的入口：一个询问要自动化什么的聊天框，附有诸如为我的线索评分之类的建议"><figcaption><p>描述你想自动化的内容，或从建议开始。</p></figcaption></figure>

n8n Assistant 取代了 AI Workflow Builder，二者的差别在于自主性。AI Workflow Builder 生成一个工作流后就交给你，运行和调试失败都要靠自己。n8n Assistant 则朝着你的目标推进：它运行自己构建的内容、检测失败并重试，直到自动化真正可用。它的职责范围也不止构建：它可以管理执行、凭据、节点和数据表，运行一次性任务，并在开启网络访问时检索网络。凭据设置随构建逐步进行：手动填入值、让它自行获取能拿到的东西，或在需要时模拟（mock）并跳过，密钥绝不在聊天中暴露。

它构建的每个工作流都是普通的 n8n 工作流：画布可见，你可以打开、检查、编辑和发布，并配有可审计的分步执行日志；它构建在 n8n 已有的 400 多个集成之上，而不是重新封装的 API 连接。全程由你掌控：发布这类高影响操作会等待你批准。这只是一个早期的起点，我们希望听到你对后续方向的反馈。

:::note
**Preview 状态**

该功能处于 Preview 阶段。它可能出错，且行为在开发过程中可能变化。在生产环境使用生成的工作流之前，请务必先审查。
:::

了解更多：[n8n Assistant 文档](/build/ways-of-building-workflows/n8n-assistant/)。

:::note
**可用性**：发布时首先登陆 n8n Cloud。自托管设置在 n8n 2.35 中跟进：参见[自托管 n8n 上的 n8n Assistant](#自托管-n8n-上的-n8n-assistant几分钟完成设置)。
:::

## MCP 服务器更新

**发布时间**：2026-06-30，随 [n8n 2.29](/changelog/release-notes/#n8n229) 发布

过去几周，我们为 n8n MCP 服务器发布了多项更新。以下是汇总，并标注每项变更落入的版本。

* **使用自定义节点和社区节点构建**。你现在可以在构建的工作流中使用已安装的自定义节点和社区节点，而不只是内置节点（n8n 2.29）。
* **读取和修改工作流设置**。工作流设置现在可以通过 MCP 服务器编辑，你可以连接错误工作流、设置时区或调整执行选项（n8n 2.29）。
* **查看和恢复工作流历史**。你现在可以浏览工作流的版本历史并恢复到较早的版本（n8n 2.29）。
* **更可靠的凭据分配**。修复了一个 bug：服务器此前可能为节点分配一个对其无效的凭据（n8n 2.28）。
* **查询真实字段值**。Slack 频道、Google Sheets 标签页等动态字段现在会解析为实际值，节点因此配置为有效选项，而不是占位 ID（n8n 2.27）。
* **使用标签**。现已支持标签，你可以按标签过滤工作流搜索，并在创建或更新工作流时应用标签（n8n 2.27）。
* **更快、更有针对性的编辑**。工作流更新现在只修改需要变更的节点，而不是重写整个工作流（n8n 2.22）。
* **列出并选择凭据**。你现在可以列出实例上的凭据，并在多个凭据都适用时挑选正确的一个，例如在 5 个 Gmail 凭据之间选择（n8n 2.21）。

了解更多：[n8n MCP 服务器文档](/connect/connect-to-n8n-mcp-server/)。

## GitHub App 认证

**发布时间**：2026-06-30，随 [n8n 2.29](/changelog/release-notes/#n8n229) 发布

[GitHub 节点](/integrations/builtin/app-nodes/n8n-nodes-base-github/)和 [GitHub Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-githubtrigger/) 现在可以以 GitHub App 身份认证，与现有的个人访问令牌和 OAuth2 选项并列。

个人访问令牌属于某个人。负责分派 issue 或合并发布 PR 的工作流会以某位工程师的身份和权限运行，因此一旦那个人转岗或离职，它就会停止工作。在那之前，它的操作在审计日志中都会显示为该工程师的手动操作。

GitHub App 则属于组织。你只需注册一次，并把它安装到它需要访问的仓库上。只授予它需要的权限（读取 pull request、写入 issue），而不是经典令牌发放的宽泛 `repo` 权限范围。任何人的离职都不会破坏它，其活动归属于应用而不是某位同事，而且它拥有独立的速率限制。

设置方法：在组织设置中创建该 App，安装它，并生成一个私钥。在 n8n 中创建一个 GitHub App 凭据，填入 App ID、Installation ID 和该私钥。n8n 会签署 JWT、将其兑换为安装访问令牌，并在令牌过期时自动刷新，因此无需按周期轮换任何东西。

现有凭据不受影响。个人访问令牌和 OAuth2 保持可用，且已保存的节点仍保留原有选择，因此这是一个可以逐步迁移过去的选项，而不是强制迁移。

## 洞察会在日期范围超出可用数据时提醒你

**发布时间**：2026-06-30，随 [n8n 2.29](/changelog/release-notes/#n8n229) 发布

在洞察（Insights）仪表板中选择日期范围时，你现在可以一眼看出数据保留策略是否覆盖该时段。你不必再盯着空图表猜测是不是哪里出了问题，一条警示横幅会明确告诉你数据覆盖状况到底如何。

使用自定义日期范围时，三种状态会为你提供指引：

* **范围内无数据**：所选时段完全落在保留窗口之外，因此没有可展示的执行。
* **部分数据**：范围内存在部分执行。警示会标明最早的可用日期，让你知道数据从哪里开始。
* **数据完整**：所选范围内的全部执行都在。不会显示警示。

使用方法：打开洞察仪表板，用日期范围选择器选择一个范围，然后查看仪表板顶部的警示横幅。如果你看到部分数据或无数据警示，请调整范围以对齐保留策略覆盖的日期。注意，这些警示反映你当前的保留配置，并不会延长执行数据的存储时长。

了解更多：[洞察保留策略文档](/administer/observe-and-log/track-usage-with-insights/#disable-or-configure-insights-metrics-collection)。

:::note
**可用性**：Pro、Business 和 Enterprise。
:::

## 用 Canvas Groups 整理大型工作流

**发布时间**：2026-06-23，随 [n8n 2.28](/changelog/release-notes/#n8n228) 发布

你现在可以把相关节点整理成一个命名的画布分组（Canvas Group），并折叠它以获得更清爽的视图。把负责工作流某一部分的节点编成一组，给分组命名，然后折叠它以隐藏细节，需要时再展开。以前在画布上铺开的大工作流会缩成几个一目了然的带标签区块，因此无论面对同事构建的工作流，还是自己几个月没打开过的工作流，都能更快理清头绪。

<figure><img src="/img/dXBzLmpwZw-canvas-groups.jpg" alt="画布上选中三个相连的节点，选区上方显示节点分组操作及其 Ctrl/Cmd + G 快捷键。"><figcaption><p>选中一段相连的节点，然后用节点分组按钮或 Ctrl/Cmd + G 将它们编组。</p></figcaption></figure>

创建分组：拖出一个选框框住一段相连的节点，或按住 `Ctrl/Cmd` 逐个点击，然后按 `Ctrl/Cmd` + `G`，或选择工具栏中的 **节点分组** 图标。n8n 会创建分组并高亮名称字段，方便你立即命名。用分组上的切换图标折叠或展开分组；随时可以用 `Ctrl/Cmd` + `Shift` + `G` 解散分组，节点会留在画布上。

画布分组随工作流一起保存，因此任何人打开该工作流看到的都是同一结构。分组是折叠还是展开属于个人偏好，保存在你的浏览器中，所以你回来时视图保持原样，也不会改变同事看到的内容。有几条规则决定哪些节点可以并入同一分组：触发器留在分组之外，节点必须构成一条相连的链，AI 节点的子节点（聊天模型、记忆和工具）保留在同一分组内。

了解更多：[画布分组文档](/build/understand-workflows/workflow-components/canvas-groups/)。

## GitHub 节点：管理完整的 pull request 生命周期

**发布时间**：2026-06-23，随 [n8n 2.28](/changelog/release-notes/#n8n228) 发布

[GitHub 节点](/integrations/builtin/app-nodes/n8n-nodes-base-github/)现在拥有专门的 Pull Request 资源。pull request 的整个生命周期都可以通过节点操作完成，不再需要针对 GitHub API 手写 HTTP Request 调用。

从一个分支向另一个分支创建 pull request，包括草稿和来自 fork 的 PR。随其推进更新标题、正文、状态或目标分支，并可以关闭或重新打开。可以获取单个 PR 查看其当前状态，并创建或编辑评论。按仓库配置的方式进行合并：merge commit、squash 或 rebase，合并队列也会替你处理。

有两个操作返回变更本身而不是元数据。Get Diff 和 Get Patch 会获取原始 diff 和 patch，这正是让 pull request 能用作工作流输入的关键。你可以把 diff 交给 AI 智能体做初筛审查、扫描其中需要签核的文件，或把摘要发到仓库所在的频道。

这些用 HTTP Request 节点也能做到，但你必须知道 REST 路径、为每次调用组装请求体，并自己解读 GitHub 的响应。原生操作只需提供仓库和每个操作所需的字段。错误按 GitHub 返回的原样呈现，因此合并被拒绝时你能知道原因。

完整操作列表请参阅 [GitHub 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-github/#operations)。

## Webhook 节点：Only Run If

**发布时间**：2026-06-23，随 [n8n 2.28](/changelog/release-notes/#n8n228) 发布

[Webhook 节点](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/)新增了基于表达式的 Only run if 选项，在执行开始之前就拒绝不满足条件的请求。把健康检查、重试或无关事件挡在门外，而不是启动一个立刻退出的运行：空转执行更少，执行列表更清爽，执行配额也得以节省。

## 一个凭据用于多个 Microsoft 节点

**发布时间**：2026-06-23，随 [n8n 2.28](/changelog/release-notes/#n8n228) 发布

通用 Microsoft OAuth2 API 凭据现在除 OneDrive 外，还可用于 Microsoft Excel 365、Outlook、Teams、To Do 和 Graph Security。你不必为每个要自动化的 Microsoft 服务单独注册一个 Microsoft Entra 应用，而是只注册一个，并为它授予工作流所需的委托权限（delegated permissions）。使用方法：打开任意受支持的节点，把 **认证** 设置为 **Microsoft OAuth2 (Graph)**，然后选择该凭据。IT 团队只需批准和维护一个应用注册，而不是每个服务一个。

把凭据的 **Scope** 字段设置为所用节点需要的权限，以空格分隔，例如 OneDrive 和 Excel 用 `Files.ReadWrite.All`，Outlook 用 `Mail.ReadWrite` 和 `Mail.Send`，并且始终包含 `openid` 和 `offline_access`。某些权限（例如 Graph Security 的 `SecurityEvents.ReadWrite.All`）需要管理员同意。如果你的组织使用主权云（US Government、US Government DOD 或中国区），请在凭据上设置 **Microsoft Graph API Base URL**，每个使用该凭据的节点都会自动采用。

现有工作流不受任何影响。已保存节点的认证下拉框仍停留在节点专属凭据上，因此 Microsoft Excel OAuth2 API 之类的凭据照常工作。通用凭据是一个新增选项，不是替代品。

*Microsoft OneDrive 支持于 n8n 2.27（2026-06-16）发布。*

了解更多：[Microsoft 凭据文档](/integrations/builtin/credentials/microsoft/)。

## 以包的形式在实例之间迁移工作流

**发布时间**：2026-06-16，随 [n8n 2.27](/changelog/release-notes/#n8n227) 发布

你现在可以把工作流打包成可移植的 `.n8np` 包，通过公共 API 或一组封装相同端点的 CLI 命令在 n8n 实例之间迁移。手动复制工作流 JSON 对一次性搬运始终可行；包让这一过程可重复、可自动化，把一组工作流连同其凭据存根（credential stub）以及描述依赖关系的 `manifest.json` 装进单个文件。

导入会预先检查。如果存在冲突或未解析的凭据会阻碍导入，n8n 会停下来并列出问题，而不是让你迁移到一半。对每次导入，你可以选择把工作流作为新版本引入、在首个冲突处失败，或跳过已存在的工作流。凭据按 ID 匹配，其密钥绝不随包传输；n8n 会导出一个存根供你在目标实例上匹配，或填入空占位符留待后续处理。

这样一来，把工作流从开发环境晋升到生产环境、备份和恢复实例、在不共享密钥的情况下把工作流交给同事，或在实例之间迁移，都变得简单。

:::note
**Preview 状态**

该功能处于 Preview 阶段。包格式和 API 仍在开发中，即使不升级大版本也可能出现破坏性变更。
:::

了解更多：[n8n Packages 文档](/build/manage-workflows/n8n-packages/)。

## 从 UI 配置 OpenTelemetry 追踪

**发布时间**：2026-06-16，随 [n8n 2.27](/changelog/release-notes/#n8n227) 发布

你现在可以从 **设置 > OpenTelemetry** 配置 OpenTelemetry 追踪。此前，追踪意味着在每个 n8n 实例上设置环境变量并逐个重启。这让它与 n8n Cloud 无缘，因为你无法控制那里的环境。此次更新首次把工作流执行追踪带入 n8n Cloud。

开启 **启用 OpenTelemetry**，输入你的 OTLP 端点和采集器所需的任何请求头，在 **追踪** 下设置采样和 span 选项，然后选择 **保存设置**。要检查连接，在 **验证配置** 下选择 **发送测试追踪**。n8n 会发送一个 span 并报告采集器是否接受。变更无需重启即可生效；在队列模式中，n8n 会在你的 worker 和 webhook 处理器间重新加载配置。

每次执行都会导出一个 `workflow.execute` span，包含工作流 ID、名称、版本、节点数、执行模式、状态和错误类型。其内部嵌套每个节点一个 `node.execute` span，记录该节点的输入和输出条目数。两者都携带标识实例及其角色（main、worker 或 webhook）的资源属性。

n8n 还会双向传播 W3C 追踪上下文。入站 webhook 上的 `traceparent` 请求头会成为工作流 span 的父级，HTTP Request 节点则会在出站调用中注入一个。这样，你的执行就作为横跨整个技术栈的追踪的一部分出现，而不是孤立的 span。

在自托管实例上，环境变量继续有效且优先级更高。每个字段的提示会说明它映射的环境变量，已由变量设置的字段会被 n8n 禁用。把变量留空，即可改为从 UI 管理该设置。配置追踪需要实例所有者或管理员身份。

了解更多：[OpenTelemetry 追踪文档](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)。

## AI 智能体的网络搜索

**发布时间**：2026-06-02，随 [n8n 2.25.1](/changelog/release-notes/#n8n2251) 发布

你的 AI 智能体现在开箱即可搜索网络。在智能体的高级面板中启用网络搜索：如果模型提供商提供原生搜索工具，智能体会直接使用它；对没有原生搜索的提供商，n8n 会回退到 Brave Search 或自托管的 SearXNG 实例。此前，让智能体接入实时网络意味着手动配置社区节点或外部 API；现在它已内置，智能体因此可以基于价格、文档、新闻等当前信息来支撑回答，无需额外设置。

## Form Trigger：将表单限制为已登录用户

**发布时间**：2026-06-02，随 [n8n 2.25.1](/changelog/release-notes/#n8n2251) 发布

[Form Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/)（节点版本 2.6 及以上）新增了 n8n User Auth 认证选项。它把表单限制为已登录你 n8n 实例的用户。从节点的 **认证** 下拉框中选择它，表单即不再是公开的。未登录的访问者会被重定向到 n8n 登录页，没有有效会话的提交会被 401 拒绝。

这不只关乎访问控制，也关乎身份归属。每次提交都会在表单字段之外携带已认证用户的 ID、邮箱和姓名，取自其 n8n 账户而不是他们输入的内容。没有人能冒用同事的名义提交请求，你也完全不必再询问邮箱地址。下游节点可以针对提交者执行操作：以他们的名义开工单、把确认邮件发到其真实地址，或对照审批人名单核查。要避免这些细节进入执行数据，请关闭 **在输出中包含用户**。

这让 Form Trigger 成为内部请求的实用入口：访问申请、报销、IT 工单，任何提交者身份很重要的场景。它兼容所有 n8n 登录方式（包括 SSO），因此表单会继承你的实例已经实施的认证。它作用于多页表单的每一页，而不仅是第一页。

## 重构的 Odoo 节点与 Oracle 向量搜索

**发布时间**：2026-05-27，随 [n8n 2.23](/changelog/release-notes/#n8n223) 发布

[Odoo 节点](/integrations/builtin/app-nodes/n8n-nodes-base-odoo/)已重构为 v2，现有 v1 工作流保持原样继续运行。新版本支持 Odoo 19+ 的 API key 认证、可搜索的资源定位器（从列表中挑选记录而不是粘贴 ID），以及创建和更新时的动态字段映射——它会显示你的 Odoo 实例的真实字段，并隐藏只读字段和计算字段，让你无法写入本就不可写的字段。Contact、Opportunity、Activity 和 Custom 资源补全了覆盖面，节点还会根据你的 Odoo 版本自动选择正确的 API 传输方式。

### Oracle Database 作为向量存储

全新的 [Oracle DB Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoreoracledb/) 和 [Oracle ONNX Embedding](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsoracledb/) 节点把检索增强生成（RAG）带到存放在 Oracle 中的数据上。支持插入、加载和检索文档（包括供 AI 智能体使用的 retrieve-as-tool），距离策略可配置，元数据过滤支持嵌套的 AND/OR 条件。嵌入由数据库内加载的 ONNX 模型生成，因此向量与源数据留在同一处。需要数据库中已有一个 ONNX 模型。

## 以更少的设置连接到 MCP 服务器

**发布时间**：2026-05-19，随 [n8n 2.22](/changelog/release-notes/#n8n222) 发布

无需手动配置 [MCP Client 节点](/integrations/builtin/core-nodes/n8n-nodes-langchain-mcpclient/)和凭据，即可把智能体连接到选定的 MCP 服务器。从节点面板中挑选一个服务器，登录，它即可供你的智能体使用。

首批覆盖包括官方 MCP 注册表中一些最常用的服务（Apify、Linear、monday.com、Notion 和 PostHog），我们会尽快扩展这一列表、覆盖更多服务。

如果你需要连接列表之外的 MCP 服务器，仍然可以使用 [MCP Client 节点](/integrations/builtin/core-nodes/n8n-nodes-langchain-mcpclient/)手动配置。

[▶ 嵌入式视频 / 内容](https://youtu.be/RGhHFbLMXhQ)
以更少的设置连接到 MCP 服务器

## OpenTelemetry 自定义遥测标签

**发布时间**：2026-05-19，随 [n8n 2.22](/changelog/release-notes/#n8n222) 发布

你现在可以在节点、工作流和项目层级为 OpenTelemetry 追踪附加自定义 span 属性，从而按租户、环境、客户 ID 或任何其他维度过滤和分组执行 span。属性值支持表达式，因此可以在运行时从 webhook 负载或 API 响应中拉取实时数据，而不是依赖硬编码值。在启用追踪（`N8N_OTEL_ENABLED=true`）后，于节点或工作流设置中配置标签。

了解更多：[自定义 span 属性文档](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/)。

:::note
**可用性**：Enterprise。
:::

## 十四个触发器节点支持 webhook 验签

**发布时间**：2026-05-12，随 [n8n 2.21](/changelog/release-notes/#n8n221) 发布

十四个触发器节点现在会校验入站 webhook 的签名，伪造或被篡改的请求会在启动执行之前被 401 拒绝：Acuity Scheduling、Asana、Cal.com、Calendly、Customer.io、Figma、Formstack、GitLab、MailerLite、Mautic、Onfleet、Taiga、Trello 和 Twilio。

校验采用每个服务自己的签名机制（通常是 HMAC 签名请求头），使用恒定时间比较，并在服务支持时提供重放保护。签名密钥会在 n8n 创建 webhook 时自动生成并注册，随工作流一起存储。没有存储密钥的现有 webhook 继续工作，升级不会破坏任何东西；新 webhook 则默认就更安全。

这是跨版本安全加固工作的一部分：Linear Trigger 在 n8n 2.18 中获得可选签名密钥，Netlify 校验在 n8n 2.20 中发布，AWS SNS、Box 和 Microsoft Teams 在 n8n 2.22 中跟进。

## Jira：OAuth2 认证

**发布时间**：2026-05-12，随 [n8n 2.21](/changelog/release-notes/#n8n221) 发布

[Jira 节点](/integrations/builtin/app-nodes/n8n-nodes-base-jira/)和 [Jira Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-jiratrigger/) 新增 Cloud (OAuth2) 认证选项，采用 Atlassian 的 OAuth 2.0 授权码流程（3LO）。通过 auth.atlassian.com 连接，你的 Atlassian cloud ID 会被自动解析并缓存。从此不必再为 Jira Cloud 手动创建和轮换 API 令牌。

## Microsoft Agent 365 Trigger 节点

**发布时间**：2026-05-05，随 [n8n 2.20](/changelog/release-notes/#n8n220) 发布

[Microsoft Agent 365 Trigger 节点](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-microsoftagent365trigger/)让你构建的 n8n 智能体能以团队成员的身份出现在 Microsoft 365 应用中。部署后，你的智能体会在你的 Microsoft 租户中获得自己的身份，并拥有一个邮箱地址——你可以在 Teams 中 @ 它、给它发邮件，或授予它 SharePoint 权限，就像对待一位同事一样。

<figure><img src="/img/MzY1LnBuZw-microsoft_agent_365.png" alt="一个 Microsoft Agent 365 Trigger 节点，带有聊天模型、记忆，以及横跨 Zendesk、Salesforce、PagerDuty、Datadog 和一个子工作流的工具。"><figcaption><p>一个 Microsoft Agent 365 Trigger 节点，带有聊天模型、记忆，以及横跨<br>Zendesk、Salesforce、PagerDuty、Datadog 和一个子工作流的工具。</p></figcaption></figure>

你使用该触发器节点在 n8n 中构建智能体：添加系统提示词，并借助[把子工作流用作工具](/build/flow-logic/break-workflows-into-smaller-parts/)让它访问工具、MCP 服务器和现有工作流。然后在 Microsoft 侧完成智能体设置，为其赋予带邮箱地址的 Entra ID 身份。Microsoft 负责身份、生命周期、安全与合规（通过 Entra ID、Purview 和 Defender）；n8n 负责工作流层面的治理，例如 RBAC、凭据管理和执行日志。

如果你已经通过单独的节点（Outlook、Teams、SharePoint 等）在 n8n 中使用 Microsoft 服务，这些工作流会照常运行。Agent 365 为那些希望智能体出现在 Microsoft 应用*内部*、并像团队成员一样交互的团队提供了一条新路径。该节点需要 Microsoft 365 租户。

完整的发布故事见 [n8n 博客文章](https://blog.n8n.io/deploy-n8n-agents-that-show-up-as-members-of-the-team-inside-microsoft-apps/)。

## 洞察数据保留时长

**发布时间**：2026-05-05，随 [n8n 2.20](/changelog/release-notes/#n8n220) 发布

自托管实例现在默认可以把洞察数据保留最长 365 天，可配置的最大值为 730 天。保留时长由新的 `N8N_INSIGHTS_MAX_AGE_DAYS` 环境变量控制，不再与许可证逻辑绑定。参见[洞察文档](/administer/observe-and-log/track-usage-with-insights/)。

## n8n 内部的 IdP 角色映射

**发布时间**：2026-04-28，随 [n8n 2.19](/changelog/release-notes/#n8n219) 发布

实例管理员现在可以在 n8n 内部定义组到角色的映射，而不必把 n8n 特有的角色逻辑编码进 IdP。启用 JIT 供应（JIT provisioning）后，管理员针对 SAML 属性或 OIDC 声明（claim）编写表达式，在登录时自动分配实例角色和项目角色。IdP 只需发送标准的组成员数据：映射由 n8n 处理，角色分配在每次登录时重新评估，因此无需改动 IdP 即可保持访问权限同步。

打开 **设置 > SSO**，在"用户角色供应"下选择 **通过 SSO 分配实例角色** 或 **通过 SSO 分配实例和项目角色**，把映射卡片从"在你的 IdP 上配置映射规则"切换为"在 n8n 内部配置映射规则"，然后使用 `$claims` 对象为每个角色添加匹配用户的表达式。基于表达式的匹配可以处理纯字符串匹配无法覆盖的非标准组结构。

:::note
**可用性**：Business 和 Enterprise。
:::

## 实例引导

**发布时间**：2026-04-28，随 [n8n 2.19](/changelog/release-notes/#n8n219) 发布

n8n 现在可以在启动时通过环境变量完成完整配置。所有者账户、SSO（OIDC 和 SAML）、安全策略和日志流目的地都在首次启动时生效，无需任何手动 UI 操作。以此方式管理的字段会在 UI 中锁定，并在每次重启时重新应用。

这让部署配置成为唯一事实来源，你只需一个 Helm chart 或 Docker Compose 文件，就能在任何用户登录之前拉起一个完成配置的实例，包括 SSO 和安全策略。

:::note
**可用性**：Enterprise。
:::

## 收藏

**发布时间**：2026-04-21，随 [n8n 2.18](/changelog/release-notes/#n8n218) 发布

你现在可以把项目、文件夹、工作流和数据表标记为[收藏](/build/manage-workflows/favorite-items/)，日常使用的资源一键可达，不必再搜索。

## 新模型提供商：Moonshot Kimi 与 Alibaba Cloud Model Studio

**发布时间**：2026-04-13，随 [n8n 2.17](/changelog/release-notes/#n8n217) 发布

两个模型提供商原生加入 n8n 的 AI 阵容。Moonshot Kimi 既提供面向 AI Agent 的[聊天模型子节点](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatmoonshot/)（带动态模型列表，默认 kimi-k2.5），也提供[独立节点](/integrations/builtin/app-nodes/n8n-nodes-langchain-moonshot/)，支持多轮对话、工具调用、内置网络搜索、思考模式、JSON 响应和图像分析。[Alibaba Cloud Model Studio](/integrations/builtin/app-nodes/n8n-nodes-langchain-alibabacloud/) 带来 Qwen 系列：支持网络搜索和智能体工具的对话、视觉语言图像分析、文生图，以及文生视频和图生视频并自动下载结果。

后续版本又加入了更多提供商：

### MiniMax

*于 n8n 2.18（2026-04-21）发布。*

新增 [MiniMax 聊天模型子节点](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatminimax/)（OpenAI 兼容 API，默认 MiniMax-M2.7，带隐藏思考过程选项，可剥离推理痕迹以获得干净回复），以及一个[独立 MiniMax 节点](/integrations/builtin/app-nodes/n8n-nodes-langchain-minimax/)，覆盖对话、图像生成、异步视频生成和文本转语音，支持音色、情感、语速和音调控制。

### NVIDIA Nemotron 嵌入

*于 n8n 2.26（2026-06-09）发布。*

NVIDIA Nemotron Embeddings 节点通过 build.nvidia.com 或自托管 NIM 从 NeMo Retriever 模型生成嵌入，并复用现有 NVIDIA 凭据。节点会按每次调用自动设置正确的输入类型（索引时用 "passage"，搜索时用 "query"），避免输入类型不匹配导致的检索质量静默下降。

## 面向嵌入式访问的令牌交换认证

**发布时间**：2026-04-07，随 [n8n 2.16](/changelog/release-notes/#n8n216) 发布

n8n 现在支持 OAuth 2.0 令牌交换（RFC 8693）作为 API key 之外的第二种认证机制。覆盖两个场景：无缝 iframe 嵌入——用户在另一个产品内部使用 n8n，无需单独的登录页面；委托 API 访问——一个系统代表某用户执行操作，且具备完整的审计归属。

嵌入系统持有非对称私钥，并用用户身份声明签署短时效 JWT。n8n 使用配置的公钥验证签名，在首次遇到该用户时即时供应（just-in-time provisioning），并根据流程签发会话 cookie 或带权限范围的 API 令牌。审计追踪中同时保留主体（subject）和执行者（actor），因此每个操作都能同时显示由谁请求、由谁执行。

:::note
**可用性**：Enterprise。需要通过 `N8N_TOKEN_EXCHANGE_TRUSTED_KEYS` 配置非对称密钥对。使用基于角色的权限范围。
:::

## 执行数据脱敏

**发布时间**：2026-04-07，随 [n8n 2.16](/changelog/release-notes/#n8n216) 发布

实例管理员和项目管理员现在可以对执行数据脱敏。启用后，生产运行的敏感数据不会在 UI 中显示，只有在具有查看权限的用户明确请求时才从数据库读取。手动执行可以保持完全可见，让开发人员不被打断地继续构建和调试。每次查看都会记录为一条审计事件。

脱敏在工作流设置中按工作流配置，查看权限通过项目或实例设置仅授予特定用户。参见[执行数据脱敏文档](/deploy/host-n8n/configure-n8n/security/redact-execution-data/)。

:::note
**可用性**：Enterprise。
:::

## 工作流的 OpenTelemetry 支持

**发布时间**：2026-03-30，随 [n8n 2.15](/changelog/release-notes/#n8n215) 发布

n8n 现在会为工作流执行生成 OpenTelemetry 追踪。运行会成为你现有 OpenTelemetry 后端中的追踪，无需 sidecar、自定义导出器或计时技巧。已经在使用 Jaeger、Datadog、Grafana Tempo、Honeycomb、New Relic 或 Splunk 的团队，可以在这些工具中把 n8n 与其他被观测对象放在一起查看。

每次执行都显示为一个根追踪 span，以 span 属性携带工作流 ID、名称、执行 ID、状态、时长、节点数和项目信息。失败的运行会在 span 上呈现错误详情，因此你可以在监控技术栈其余部分的同一批工具中搜索工作流失败并设置告警。

启用方法：把 n8n 指向任何兼容 OTLP 的采集器。最少只需两个环境变量：

```
N8N_OTEL_ENABLED=true
N8N_OTEL_EXPORTER_OTLP_ENDPOINT=http://your-collector:4318
```

标准的 OTel 变量（`OTEL_EXPORTER_OTLP_ENDPOINT`、`OTEL_SERVICE_NAME`）同样受支持。

这是奠基性的 T1 功能，并在后续版本中持续扩展：节点级 span（n8n 2.16）、span 中的工作流版本 ID 与分布式追踪上下文传播（n8n 2.18 至 n8n 2.19），以及 AI Agent 遥测（n8n 2.20）。

:::note
**可用性**：仅限自托管。
:::

## Databricks 节点

**发布时间**：2026-03-24，随 [n8n 2.14](/changelog/release-notes/#n8n214) 发布

n8n 现在原生连接 Databricks。新节点可以运行 SQL（异步轮询、分块返回结果，每行作为独立条目到达）、管理 Unity Catalog 对象（catalog、schema、表、卷和函数）、以自动输入检测和校验调用 Model Serving 端点、与 Genie AI 交互、处理最大 5 GiB 的文件操作，并管理 Vector Search 索引。Lakehouse 数据可以像技术栈其余部分一样流经相同的工作流，无需自定义 HTTP 对接。了解更多：[Databricks 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/)。

## Perplexity 节点 v2

**发布时间**：2026-03-24，随 [n8n 2.14](/changelog/release-notes/#n8n214) 发布

[Perplexity 节点](/integrations/builtin/app-nodes/n8n-nodes-langchain-perplexity/)升级到 v2，完整覆盖 API，现有 v1 工作流继续可用。Agent 响应现在能处理第三方模型、工具调用和 JSON schema 结构化输出，结果会以下一个节点可解析的形态返回。原始搜索获得高级过滤器，节点还新增了嵌入功能，包括上下文化嵌入。

## 查看资源依赖关系

**发布时间**：2026-03-24，随 [n8n 2.14](/changelog/release-notes/#n8n214) 发布

在删除或更改资源之前，你现在可以看到有哪些东西依赖它。工作流、凭据和数据表卡片会显示依赖信息，数据表详情视图也是如此。此前，你必须打开所有可能引用某个凭据或数据表的地方逐一手工检查，或者在变更破坏了什么之后才发现。

## 版本历史中的可视化差异对比

**发布时间**：2026-03-16，随 [n8n 2.13](/changelog/release-notes/#n8n213) 发布

打开版本历史，点击 **比较变更**，任选两个版本，画布就会并排渲染二者并高亮被更改的节点。每个版本上的变更计数徽标帮你一眼识别重要改动。

:::note
**可用性**：Pro、Business 和 Enterprise。
:::

## 项目作用域的外部密钥

**发布时间**：2026-03-16，随 [n8n 2.13](/changelog/release-notes/#n8n213) 发布

Vault 连接现在可以限定到单个项目。来自该连接的密钥只出现在该项目的凭据中，而非遍布整个实例，实例级连接不受影响。该功能分两半交付：实例管理员先能创建项目作用域的连接，项目团队在下一个版本获得自助访问能力。

*实例管理员设置于 n8n 2.11（2026-03-03）发布。* 实例管理员从 **设置 > 外部密钥** 创建项目作用域的连接。

*完整团队访问于 n8n 2.13（2026-03-16）发布。* 项目管理员现在从 **项目设置 > 外部密钥** 管理自己的 Vault 连接。与其共享的实例级连接显示为只读。实例管理员通过 **设置 > 外部密钥** 下的 **系统角色** 开关启用访问后，项目编辑者即可在凭据中使用项目作用域的密钥；也可以通过自定义角色实现更细的控制。[自定义角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/#custom-roles)新增了五个密钥权限范围：list、read、create、update 和 delete。要让密钥解析生效，实例管理员和所有者不再需要是项目成员。

更多信息参见[外部密钥](/administer/manage-credentials/use-external-secret-stores/)。

:::note
**可用性**：Enterprise。
:::

## 1Password 作为外部密钥提供商

**发布时间**：2026-03-09，随 [n8n 2.12](/changelog/release-notes/#n8n212) 发布

n8n 现在支持 1Password Connect Server 作为[外部密钥](/administer/manage-credentials/use-external-secret-stores/)提供商，与 HashiCorp Vault、AWS Secrets Manager、Azure Key Vault 和 GCP Secret Manager 并列。

密钥在运行时获取，绝不存储在 n8n 中：1Password 始终是唯一事实来源。多字段条目以结构化子路径提供：`$secrets.<vault>.<item>.<field>`。

连接步骤：

1. 部署一个 1Password Connect Server，并创建一个访问令牌，其权限范围限定为 n8n 需要读取的保管库。
2. 在 n8n 中进入 **设置 > 外部密钥**，选择 **1Password**，并输入你的 Connect Server URL 和令牌。

需要一个具有只读访问权限的自托管 1Password Connect Server。

:::note
**可用性**：Enterprise。
:::

## Cloud 上更简单的凭据设置

**发布时间**：2026-03-03，随 [n8n 2.11](/changelog/release-notes/#n8n211) 发布

在 n8n Cloud 上设置凭据现在简单得多。对受支持的服务，只需点击 **连接** 按钮、完成服务认证，即可开始使用。Slack、Firecrawl、HubSpot、GitHub、Google Calendar、PagerDuty、Apify 等服务都可以跳过手动设置。

<figure><img src="/img/YWNrLnBuZw-quick_connect_slack.png" alt="使用托管 OAuth 设置 Slack 凭据"><figcaption><p>使用托管 OAuth 设置 Slack 凭据</p></figcaption></figure>

需要注意：

* 如果你更愿意使用自己的 OAuth 配置，仍然可以随时从认证模式下拉框切换到手动设置。
* n8n 会代你管理这些 OAuth 应用。

:::note
**可用性**：仅限 Cloud。
:::

## 个人空间策略

**发布时间**：2026-02-13，随 [n8n 2.8.3](/changelog/release-notes/#n8n28) 发布

新增的安全与策略设置区为在实例上落实安全要求提供了一个中心位置。除现有的双因素认证强制要求外，管理员现在还可以控制用户能在其个人空间中做什么。

可用的策略包括：

* **共享**：控制用户能否从其个人空间共享工作流和凭据。
* **工作流发布**：控制用户能否从其个人空间发布工作流。

本次发布建立在权限模型的近期更新（包括[自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/#custom-roles)）之上，以更好地支持策略驱动的治理。

<figure><img src="/img/2llcy5wbmc-personal_space_policies.png" alt="新的安全与策略设置区"><figcaption><p>新的安全与策略设置区</p></figcaption></figure>

:::note
**可用性**：Enterprise。
:::

## 分配角色前先查看其权限

**发布时间**：2026-02-13，随 [n8n 2.8.3](/changelog/release-notes/#n8n28) 发布

项目角色选择器现在把内置系统角色和[自定义角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/#custom-roles)分成两个独立区域，冗长的自定义角色列表不再埋没默认角色。悬停在任意角色上会显示其已配置权限的摘要，并可选择打开完整权限详情。此前，你必须离开分配流程并打开角色本身，才能确认将要授予的权限。

<figure><img src="/img/N0b3IucG5n-custom_roles_selector.png" alt="系统角色和自定义角色现在分区域显示"><figcaption><p>系统角色和自定义角色现在分区域显示</p></figcaption></figure>

:::note
**可用性**：Enterprise。
:::

## AI 工具调用的人在回路

**发布时间**：2026-01-26，随 [n8n 2.6](/changelog/release-notes/#n8n26) 发布

你现在可以要求在 AI Agent 执行特定工具之前获得明确的人工批准。

AI 工具调用的人在回路（HITL）把审查直接落到工具层面。被设限的工具在有人明确批准该操作之前无法执行，这让你对删除记录、写入生产系统、发送高影响邮件等高影响操作拥有确定性控制。它消除了基于提示词的防护措施的不确定性，让你免受概率性的智能体行为影响。

由于审查步骤是用标准 n8n 集成实现的，审批不再局限于单个用户或单一界面。决策可以在人与人、系统与系统之间流转，用对方已经在用的渠道向正确的人落实审批。

你可以做到：

* 要求对智能体可调用的任何工具进行明确的人工审批，包括 MCP Client 工具或暴露为工具的子工作流。
* 选择性地施加审批，让部分工具自主执行，另一部分则需要审查。
* 让审批在用户和渠道之间流转（例如，把在 Slack 中发起的操作交给另一位用户通过邮件审批）。
* 为高影响或具潜在破坏性的操作添加安全检查，而不需要复杂的工作流模式或脆弱的提示词逻辑。

要给工具设限，在 AI Agent 上点击其连线上的 **+** 图标，选择 **添加人工审查步骤**。工具面板会打开并列出可用于处理审查的节点；选择一个，然后配置审批人、消息和可用操作。

精确控制哪里需要人工判断，同时不限制智能体能做什么。了解更多：[人在回路工具文档](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)。

[▶ 嵌入式视频 / 内容](https://youtu.be/B-_nIFI27VY)
AI 工具调用的人在回路

## Chat 节点：人在回路操作

**发布时间**：2026-01-20，随 [n8n 2.5](/changelog/release-notes/#n8n25) 发布

Chat 节点现在新增了两个操作，用于智能体工作流中的人在回路交互：

* **发送消息**：向用户发送一条消息，然后继续工作流。
* **发送消息并等待响应**：发送一条消息并暂停执行，直到用户回复。用户可以在 Chat 中以自由文本回复，或按节点配置点击内联审批按钮。

这些操作既可以用作确定性的工作流步骤，也可以用作 AI Agent 的工具，从而在使用 Chat Trigger 时在单次执行内实现多轮人机交互。

当用作智能体工具时，智能体可以在继续之前先请求澄清，帮助它更好地理解用户意图并遵循指令。智能体还可以在长时间运行的工作流中使用这些操作发送进度更新。

设置方法：

1. 使用 **Chat Trigger** 节点触发工作流。在节点参数中添加 **响应模式** 选项，并设置为 **使用响应节点**。
2. 在工作流后续位置添加一个 **Chat** 节点，或把它添加为 **AI Agent** 的工具。选择其中一个操作：**发送消息** 或 **发送消息并等待响应**。

请注意：如果你希望 AI Agent 在发送消息和等待输入之间做出选择，请添加两个 Chat 工具节点，每个操作一个。对于由 Chat Trigger 节点触发的 AI Agent，建议添加"发送消息并等待响应"，以便智能体在需要时请求澄清。

了解更多：[Chat 节点文档](/integrations/builtin/core-nodes/n8n-nodes-langchain-chat/#operation)。

[▶ 嵌入式视频 / 内容](https://youtu.be/CpFqawY0RCc)
Chat 节点的人在回路

## Syslog 日志流的 TLS 支持

**发布时间**：2026-01-12，随 [n8n 2.4](/changelog/release-notes/#n8n24) 发布

Syslog [日志流](/administer/observe-and-log/stream-logs-to-external-systems/)目的地现在支持基于 TCP 的 TLS。此前它通过纯 UDP 或 TCP 发送日志事件，因此被要求加密传输的 SIEM 和可观测性平台拒之门外。把该目的地的传输协议从默认的 UDP 改为 TLS，并提供 PEM 格式的 CA 证书即可建立连接。

:::note
**可用性**：Enterprise。
:::

## 通过 API 更新凭据

**发布时间**：2026-01-12，随 [n8n 2.4](/changelog/release-notes/#n8n24) 发布

n8n 公共 API 现在支持通过新的 `PATCH /credentials/:id` 端点按 ID 更新现有凭据。此前，凭据只能通过 API 创建，任何修改都必须删除并重新创建凭据。

更新时，你可以一次性替换全部凭据数据（适合批量更新），也可以设置 `isPartialData: true` 把变更合并进现有数据。非常适合自动化密钥轮换，或在不丢失配置的情况下修正个别值。

## 自定义项目角色中更细粒度的工作流权限

**发布时间**：2025-12-22，随 [n8n 2.2](/changelog/release-notes/#n8n22) 发布

自定义项目角色让你可以在项目层级定义细粒度权限。本次发布把工作流编辑与工作流发布分离，进一步细化了工作流权限。

这项变更让访问控制更容易与内部流程对齐——当工作流的构建和发布由不同用户或团队负责时尤其有用。

<figure><img src="/img/XRvci5wbmc-workfloweditor.png" alt="自定义项目角色"><figcaption><p>自定义项目角色</p></figcaption></figure>

:::note
**可用性**：Enterprise。
:::

## 日志流：更多审计事件，提升可观测性

**发布时间**：2025-12-22，随 [n8n 2.2](/changelog/release-notes/#n8n22) 发布

日志流现在包含更多审计事件，以提升对运维及安全相关变更的可见性。

本次更新新增了以下事件：手动取消工作流、工作流激活/停用（发布/取消发布）、变量生命周期事件（创建/更新/删除），以及用户管理操作（包括启用/禁用双因素认证）。

工作流设置更新也会记录具体被修改的参数（例如选择了新的错误工作流），而不是笼统的"已更新"事件。

:::note
**可用性**：Enterprise。
:::

## Time Saved 节点

**发布时间**：2025-12-15，随 [n8n 2.1](/changelog/release-notes/#n8n21) 发布

此前，无论执行走哪条路径，团队只能为每个工作流跟踪一个固定的节省时间值。新的 Time Saved 节点让时间节省的计算更精确，适用于不同执行路径节省不同时长的场景。

本次发布后你可以：

* **选择固定值或动态时间跟踪**：对简单工作流使用固定的节省时间值，或使用一个或多个 Time Saved 节点根据实际执行的路径动态计算节省量。
* **配置按条目计算**：使用 Time Saved 节点时，可以选择对所有条目只计算一次节省时间，还是按处理的条目数量相乘。

<figure><img src="/img/GVfMS5wbmc-time_saved_node_1.png" alt="工作流中的 Time Saved 节点"><figcaption><p>工作流中的 Time Saved 节点</p></figcaption></figure>

n8n 会自动汇总每次工作流运行中执行的所有 Time Saved 节点的时间，并在洞察仪表板中报告。

<figure><img src="/img/GVfMi5wbmc-time_saved_node_2.png" alt=""><figcaption><p>节省时间总计计算</p></figcaption></figure>

