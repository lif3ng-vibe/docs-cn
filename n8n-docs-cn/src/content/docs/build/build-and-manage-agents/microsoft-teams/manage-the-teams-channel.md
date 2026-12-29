---
title: "管理 Teams 渠道"
description: "管理 n8n 智能体的 Microsoft Teams 渠道：发布或上传应用、更新应用、续期客户端密钥、断开 Teams，以及排查常见问题。"
---


管理 n8n 智能体的 Microsoft Teams 渠道：发布或上传应用、更新应用、续期客户端密钥、断开 Teams，以及排查常见问题。

:::note
**功能可用性**

Microsoft Teams 渠道在以下版本可用：

* **n8n Cloud**：所有套餐
* **自托管**：自 n8n 2.32.3 起的所有套餐
  :::

:::note
**预览状态**

智能体的 Microsoft Teams 渠道目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它。
:::

连接 Teams 之后，你在渠道设置中修改它。打开该智能体，进入**渠道**（Channels），选择 **Microsoft Teams**。

渠道设置会显示：

* **生效范围**（Where it works）：[人们可以在哪里使用智能体](/build/build-and-manage-agents/microsoft-teams/#人们可以在哪里使用智能体)中的各选项，以及管理员是否已批准 Microsoft Graph 权限。
* **在 Teams 中的外观**（Appearance in Teams）：应用的显示名称、描述和图标。使用推荐设置时，这里还有**安装应用**（Install app）菜单。
* **Azure Bot**：使用推荐设置时，显示 **Linked to Azure Bot**（已链接到 Azure Bot）和一个 **Find it in Azure**（在 Azure 中找到它）链接。使用手动设置时，显示一个 **Find your Azure Bot**（找到你的 Azure Bot）链接。

## 上传应用或把它发布到你的组织

把应用放进 Teams 有两种方式：

|                              | 为我安装（上传）                                | 发布到组织                                                         |
| ---------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| **谁可以添加应用**      | 你，以及你把 zip 文件给的任何人               | 你组织中的任何人，从 Teams 应用商店                           |
| **由谁批准**             | 没有人，如果你的 Teams 策略允许上传自定义应用 | Teams 管理员，除非你自己就是                                       |
| **需要多长时间**        | 立即可用                                             | Microsoft 最多需要一天才会列出该应用，如果还在等批准则更久 |
| **更新如何到达用户** | 每个人重新上传新的 zip 文件                | 你再次发布，Teams 会为所有人更新该应用                       |
| **适用于**             | 推荐设置和手动设置                           | 推荐设置                                                               |

### 为我安装

**为我安装**（Install for me）会下载应用包。在 Teams 的**应用**（Apps）> **管理你的应用**（Manage your apps）> **上传应用**（Upload an app）中上传它，然后把它添加到某个团队或聊天。在手动设置中，这一步叫**下载应用包**（Download app package）。

如果你看不到**上传应用**，请让 Teams 管理员允许上传自定义应用，或改为发布该应用。

### 发布到你的组织

**发布到组织**会把应用添加到你组织在 Teams 中的应用目录。你可以在推荐设置的**安装应用**步骤中找到它，之后也可以在渠道设置的**安装应用**菜单中找到。

* **如果你是 Teams 管理员**，n8n 会立即发布该应用，但 Microsoft 可能需要最多一天才会列出它。视你组织的应用策略而定，Teams 管理员可能仍需要在 Teams 管理中心把它开放给所有人。
* **如果你不是**，n8n 会提交该应用等待批准。它会停在 Teams 管理中心的 **Teams 应用**（Teams apps）> **管理应用**（Manage apps）中，状态为 **Pending approval**（待批准）。在管理员批准之前，任何人都无法添加该应用。在设置过程中，选择**复制给你的管理员的请求**（Copy a request for your administrator）可以复制一条包含应用名称和该页面链接的消息。

如果应用在等待批准，或管理员拒绝了它，渠道设置会说明这一点。如果管理员拒绝了应用，Microsoft 不会透露原因，请直接询问他们。

在手动设置中，n8n 无法替你发布应用。请让 Teams 管理员改为在 Teams 管理中心上传应用包。

## 更改生效范围或外观

在渠道设置中，你可以修改**生效范围**和**在 Teams 中的外观**，例如显示名称和描述。在你提交新版本之前，Teams 会保留应用的旧版本：

* **手动设置**：选择**保存并下载包**（Save and download package），然后在 Teams 的**应用** > **管理你的应用** > **上传应用**中上传新的包。
* **推荐设置**：打开**安装应用**菜单，选择**发布到组织**，或选择**为我安装**来下载并上传新的包。

应用会使用智能体的名称和图标。如果你之后修改了智能体的名称或图标，渠道设置会显示 **Changes to the agent aren't in Teams yet.**（对智能体的更改尚未同步到 Teams。）请重新安装或发布应用来更新它。

## 切换到另一个凭据或登录

不同的凭据或 Microsoft 登录意味着不同的机器人，因此 n8n 无法把它直接换进一个已连接的渠道。如果你在渠道设置中选择了另一个，n8n 会询问 **Set up Microsoft Teams again?**（重新设置 Microsoft Teams？）。选择**重新设置**（Set up again）会移除当前的 Teams 连接及其设置，并从头开始设置。在你完成新设置之前，智能体会在 Teams 中停止回复。

## 续期客户端密钥

客户端密钥（client secret）会过期。密钥过期后，智能体会在 Teams 中停止回复。

* **推荐设置**：n8n 会以你的组织允许的最长有效期创建密钥，最长 24 个月。当**创建 Teams 应用**（Create Teams app）步骤再次运行时，n8n 会复用该应用注册；如果当前密钥将在七天内过期，则创建一个新密钥。
* **手动设置**：在 Microsoft Entra 中创建一个新的客户端密钥，然后更新 n8n 中的凭据。

## 断开 Teams

要断开 Teams，请从智能体上移除该渠道，并用**是，移除**（Yes, remove）确认。已经发送的消息会留在 Teams 中。以后想重新连接，请重新设置渠道。

当你断开 Teams 渠道或删除智能体时，n8n 不会删除 Microsoft 侧的任何内容。人们可能仍然安装着该应用，但智能体不再回复。对于由推荐设置创建的应用，n8n 会显示一条提醒，带有一个指向 Teams 管理中心的**打开 Teams**（Open Teams）链接。如果你不再需要这些资源，请自行移除：

* 应用注册，位于 [Microsoft Entra](https://entra.microsoft.com/) 的**应用注册**（App registrations）下。
* Azure Bot，位于 [Azure 门户](https://portal.azure.com/)。使用推荐设置时，它在 `n8n-agents` 资源组中。
* Teams 应用（如果你发布过它），位于 [Teams 管理中心](https://admin.teams.microsoft.com/)的 **Teams 应用** > **管理应用**下。

## 故障排查

### 你的组织不允许你注册应用

你的 Microsoft 账号无法创建应用注册。请让管理员授予你这个权限，或使用[手动设置](/build/build-and-manage-agents/microsoft-teams/set-up-the-teams-channel/#手动设置)，由管理员为你创建应用注册。

### Teams 应用需要工作或学校账号

你用的是个人 Microsoft 账号登录。请改用你组织的工作或学校账号重新登录。

### 你的账号无法在 Azure 订阅中创建资源

你需要在你选择的 Azure 订阅上拥有 Contributor（参与者）角色。请向你的 Azure 管理员申请访问权限，或换一个订阅。

### 凭据与 Microsoft Entra 中的应用不匹配

凭据的详细内容与应用注册不匹配。请检查：

* 租户 ID 和客户端 ID 属于同一个应用注册。
* 客户端密钥填写的是密钥的**值**（Value），而不是它的 **Secret ID**。
* 客户端密钥尚未过期。

### "Teams 机器人需要 HTTPS 消息传送端点"

Microsoft 只向 HTTPS URL 发送消息。在自托管 n8n 上，请把 `N8N_WEBHOOK_URL` 设置为你实例的公网 HTTPS URL。

### Teams 中没有"上传应用"选项

你的 Teams 策略不允许上传自定义应用。请让 Teams 管理员允许它，或改为把应用发布到你的组织。

### 智能体在频道中不回复

检查以下各项：

* 你已发布该智能体。
* **团队频道**（Team channels）已开启，且最新的应用包已在 Teams 中。
* 有人在会话串中 @提及 过智能体，或**读取所有频道消息**（Read all channel messages）已开启。

### 智能体无法读取附加的文件

频道和群聊中的文件需要 `Files.Read.All` 应用程序权限。管理员只需通过管理员同意一次性授予它，与其他 Graph 权限一起。它最多需要一小时才能生效。参见[批准访问](/build/build-and-manage-agents/microsoft-teams/set-up-the-teams-channel/#批准访问)。

### 智能体找不到某人或某个频道

按邮箱找人需要 `User.ReadBasic.All`，按名称找频道需要 `Team.ReadBasic.All` 和 `Channel.ReadBasic.All`。管理员会在[批准访问](/build/build-and-manage-agents/microsoft-teams/set-up-the-teams-channel/#批准访问)中批准它们。在此之前，请先在频道中 @提及 一次智能体，或把对方的 Teams ID 告诉智能体。

### 智能体无法发送私信或发帖

Teams 只会把智能体主动发起的消息送达已添加该应用的场所。发私信时，对方必须已在 Teams 中添加该应用。发帖时，该应用必须已在那个团队或群聊中。请请对方或团队所有者添加该应用，然后重试。

## 相关资源

* [将智能体连接到 Microsoft Teams](/build/build-and-manage-agents/microsoft-teams/)
* [设置 Teams 渠道](/build/build-and-manage-agents/microsoft-teams/set-up-the-teams-channel/)

