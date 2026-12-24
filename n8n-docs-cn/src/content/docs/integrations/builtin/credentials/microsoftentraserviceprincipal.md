---
title: "Microsoft Entra Service Principal 凭据"
---


Microsoft Entra Service Principal 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Microsoft 服务的身份验证。

Microsoft Entra Service Principal 凭据让 n8n 以仅应用方式访问 Microsoft Graph。n8n 不以个人身份登录，而是以一个应用注册的身份进行验证，该应用注册由管理员在 Microsoft Entra 管理中心一次性设置。适合无人值守和共享的工作流：没有会过期的用户会话，也没有要逐用户管理的同意。

这些凭据可用于以下节点的身份验证：

* [Microsoft Excel (OneDrive)](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftexcel/)
* [Microsoft Excel (SharePoint)](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftexcelsharepoint/)
* [Microsoft OneDrive](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftonedrive/)
* [Microsoft OneDrive Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-microsoftonedrivetrigger/)
* [Microsoft Outlook](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftoutlook/)
* [Microsoft Outlook Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-microsoftoutlooktrigger/)
* [Microsoft SharePoint](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftsharepoint/)
* [Microsoft SharePoint Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-microsoftsharepointtrigger/)
* [Microsoft Teams](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftteams/)
* [Microsoft Teams Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-microsoftteamstrigger/)
* [Microsoft To Do](/integrations/builtin/app-nodes/n8n-nodes-base-microsofttodo/)

:::note
**节点版本要求**

Microsoft Excel (OneDrive)、Microsoft Outlook、Microsoft SharePoint 和 Microsoft Teams 节点从节点版本 2 起支持此凭据。Microsoft Excel (SharePoint) 节点从版本 1 起就支持。
:::

## 前置条件

* 一个 Microsoft 365 组织租户。个人 Microsoft 账户不支持应用程序权限。
* 能够以管理员身份访问 [Microsoft Entra 管理中心](https://entra.microsoft.com/)，该管理员可以创建应用注册并授予管理员同意；或者有一位可以代你授予同意的管理员。

## 支持的身份验证方式

* OAuth2 client credentials，使用客户端机密或证书（签名的客户端断言）

## 相关资源

更多信息参见 Microsoft 的文档：

* [在没有用户的情况下获取访问权限](https://learn.microsoft.com/en-us/graph/auth-v2-service)：仅应用身份验证的工作原理
* [Microsoft Graph 权限参考](https://learn.microsoft.com/en-us/graph/permissions-reference)
* [向应用程序授予租户范围内的管理员同意](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/grant-admin-consent)

## 仅应用访问与 OAuth2 的区别

使用 OAuth2 的 Microsoft 凭据时，节点以已登录用户的身份执行操作。使用 Service Principal 凭据时没有已登录用户，这会改变节点的使用方式：

* **由你选择对谁或对什么执行操作**。选择此凭据时，每个节点都会多出一个必填参数：Microsoft OneDrive、Microsoft OneDrive Trigger 和 Microsoft Excel (OneDrive) 中是 **Access As**（用户或驱动器），Microsoft Outlook 和 Microsoft Outlook Trigger 中是 **Mailbox**，Microsoft To Do 中是 **User**。输入用户主体名（UPN，例如 `jane@contoso.com`）或用户对象 ID。在 **Access As** 字段中也可以选择 **Drive** 并输入驱动器 ID。这些字段没有列表选择器：直接粘贴值即可。在 Microsoft Teams 节点中，**Authentication** 选项显示为 **Service Principal (App-Only)**，**Task** 操作会隐藏 **Team** 选择器，并把 **Plan**、**Bucket** 和 **Assigned To** 选择器换成普通 ID 字段，**Online Meeting** 操作则会添加一个 **Organizer** 字段，指定应用替哪位用户管理会议。
* **权限在租户范围内生效**。应用程序权限不限定于单个用户。例如，`Mail.Send` 应用程序权限允许应用以租户中任何邮箱的身份发信，除非你用 [Exchange Online 应用程序访问策略](https://learn.microsoft.com/en-us/graph/auth-limit-mailbox-access)加以限制。n8n 建议用应用程序访问策略来限定租户级邮件权限的作用范围。
* **选择器看到的是整个租户**。例如，Microsoft Teams 的 **Team** 选择器会列出组织中的所有团队，而不只是应用已加入的团队。
* **部分操作不可用**。节点会隐藏只有已登录用户才有的功能（例如驱动器搜索或 Teams 聊天），或用说明性错误阻止使用。参见[仅应用访问下不可用的操作](#operations-not-available-with-app-only-access)。

## 设置应用注册

在 n8n 中创建凭据之前，先在 Microsoft Entra 管理中心完成这些步骤。如果想改为用命令行给 Microsoft SharePoint 节点设置应用注册，参见[用 Azure CLI 创建 SharePoint 应用注册](/integrations/builtin/credentials/microsoftentraserviceprincipal-sharepoint/)。

### 注册应用

1. 打开 [Microsoft Entra 管理中心](https://entra.microsoft.com/)，前往 **Entra ID** > **App registrations**。
2. 选择 **New registration**。
3. 为应用输入一个 **Name**，例如 `n8n service principal`。
4. 在 **Supported account types** 中，选择 **Accounts in this organizational directory only**。不需要重定向 URI。
5. 选择 **Register**。
6. 在应用的 **Overview** 页上，复制 **Application (client) ID** 和 **Directory (tenant) ID**，在 n8n 中两个都要用到。

### 添加应用程序权限

1. 在你的应用注册中，选择 **API permissions** > **Add a permission** > **Microsoft Graph**。
2. 选择 **Application permissions**。不要选 **Delegated permissions**：仅应用访问会忽略委托作用域，而且两种类型的权限名称不同。
3. 为你计划使用的节点添加权限。参见[各节点所需的应用程序权限](#required-application-permissions-by-node)。
4. 选择 **Add permissions**。

### 授予管理员同意 <a id="grant-admin-consent"></a>

1. 在 **API permissions** 页面上，选择 **Grant admin consent for `<your-tenant>`** 并确认。
2. 检查 **Status** 列是否对每个权限都显示 **Granted**。

:::caution
**缺少管理员同意时，会报笼统的权限错误**

如果没人授予管理员同意，起初一切看起来都正常：凭据能保存，Microsoft 也照样签发 token。但 token 里没有任何权限，所以每个操作都会报笼统的 Microsoft Graph 权限错误，例如 HTTP 403 `Authorization_RequestDenied`（“Insufficient privileges to complete the operation”）。凭据值本身没有问题。

解决方法：打开应用注册的 **API permissions** 页面，确认每个权限都显示 **Granted**，没有就授予管理员同意。n8n 会缓存访问 token，所以授予同意后要重新测试凭据。如果仍然失败，重新创建凭据以强制获取新 token。
:::

### 创建客户端机密

1. 在你的应用注册中，选择 **Certificates & secrets** > **Client secrets** > **New client secret**。
2. 输入一个 **Description**（例如 `n8n credential`），并选择有效期。
3. 选择 **Add**。
4. 立即复制机密的 **Value**。Microsoft 只显示一次。

### 在 n8n 中创建凭据

在 n8n 中新建一个 **Microsoft Entra Service Principal** 凭据，并填写以下字段：

1. **Directory (Tenant) ID**：应用注册 **Overview** 页上的 Directory (tenant) ID。也可以使用已验证的域名，例如 `contoso.onmicrosoft.com`。
2. **Application (Client) ID**：应用注册 **Overview** 页上的 Application (client) ID。
3. **Client Secret**：你复制的客户端机密值。
4. **Microsoft Graph API Base URL**：除非你的租户位于主权云，否则保持 **Global**。参见[主权云环境](#sovereign-cloud-environments)。

要用证书而不是客户端机密进行身份验证，把 **Authentication** 设为 **Certificate**，并粘贴你的私钥和证书。证书必须已上传到应用注册的 **Certificates & secrets** 下。

保存并测试凭据。从 n8n 2.40.0 起，连接测试只检查应用能否登录，因此它本身不需要任何应用程序权限。缺失权限或缺失管理员同意都能通过测试，到节点运行时才会失败。n8n 2.40.0 之前，测试会从 Microsoft Graph 读取你的组织信息，因此还需要 `Organization.Read.All`（或 `Directory.Read.All`）应用程序权限。

## 各节点所需的应用程序权限 <a id="required-application-permissions-by-node"></a>

为你计划使用的每个节点添加应用程序权限，然后授予管理员同意。本表中的所有权限都是 Microsoft Graph 的 **Application** 权限，不是 Delegated 权限。

| 节点                                              | 所需应用程序权限                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 所有节点，n8n 2.40.0 之前（凭据测试）    | `Organization.Read.All` 或 `Directory.Read.All`。从 n8n 2.40.0 起，凭据测试不需要任何应用程序权限。                                                                                                                                                                                                                                            |
| Microsoft OneDrive 和 Microsoft OneDrive Trigger | `Files.ReadWrite.All`（只读操作和触发器用 `Files.Read.All` 即可）                                                                                                                                                                                                                                                                       |
| Microsoft Excel (OneDrive)                        | `Files.ReadWrite.All`                                                                                                                                                                                                                                                                                                                                             |
| Microsoft Outlook                                 | `Mail.ReadWrite`（消息、草稿、文件夹和附件；Reply 和 Draft: Send 也需要它，两者发送前会创建或更新草稿）、`Mail.Send`（发送和回复）、`Calendars.ReadWrite`（日历和事件）、`Contacts.ReadWrite`（联系人）、`MailboxSettings.Read`（加载 Categories 下拉列表）。只添加你的操作用到的权限。 |
| Microsoft Outlook Trigger                         | `Mail.Read`                                                                                                                                                                                                                                                                                                                                                       |
| Microsoft SharePoint                              | 读操作用 `Sites.Read.All`，写操作用 `Sites.ReadWrite.All`。对文档库中的条目，`Files.Read.All`（Item: Get）或 `Files.ReadWrite.All`（Item: Delete）也可以。要把应用限制到选定的站点，改为授予 `Sites.Selected`，参见[逐站点授予访问权](#grant-access-per-site)。                                |
| Microsoft SharePoint Trigger                      | `Sites.Read.All`。要把应用限制到选定的站点，改为授予 `Sites.Selected`，参见[逐站点授予访问权](#grant-access-per-site)。                                                                                                                                                                                                                  |
| Microsoft Teams 和 Microsoft Teams Trigger       | `Team.ReadBasic.All`，外加下表中你的操作所需的权限                                                                                                                                                                                                                                                                                 |
| Microsoft To Do                                   | `Tasks.ReadWrite.All`                                                                                                                                                                                                                                                                                                                                             |

Microsoft Teams 节点需要 `Team.ReadBasic.All` 来列出团队，另外每个操作还需要一个权限：

| Teams operation                                                                | Application permission                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Activity Notification: Send                                                    | `TeamsActivity.Send`，从列表中选择收件人还需要 `User.Read.All`。收件人还需要安装一个配套的 Teams 应用。参见 [Send an activity notification](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftteams/#发送活动通知-)。 |
| Channel: Get, Get Many                                                         | `Channel.ReadBasic.All`                                                                                                                                                                                                                                                                                |
| Channel: Create                                                                | `Channel.Create`                                                                                                                                                                                                                                                                                       |
| Channel: Update                                                                | `ChannelSettings.ReadWrite.All`                                                                                                                                                                                                                                                                        |
| Channel: Delete                                                                | `Channel.Delete.All`                                                                                                                                                                                                                                                                                   |
| Channel Message: Get, Get Many, Get Many Replies                               | `ChannelMessage.Read.All`                                                                                                                                                                                                                                                                              |
| Online Meeting: Create, Create or Get, Update, Delete                          | `OnlineMeetings.ReadWrite.All`，外加针对组织者的应用程序访问策略。参见[允许仅应用的联机会议](#allow-app-only-online-meetings)。                                                                                                                                       |
| Online Meeting: Get                                                            | `OnlineMeetings.Read.All`（或 `OnlineMeetings.ReadWrite.All`），外加针对组织者的应用程序访问策略                                                                                                                                                                                     |
| Online Meeting: Organizer picked from the list or given by user principal name | `User.Read.All`。输入组织者的对象 ID 时不需要。                                                                                                                                                                                                                                  |
| Task: all operations                                                           | `Tasks.ReadWrite.All`                                                                                                                                                                                                                                                                                  |
| Trigger: New Channel                                                           | `Channel.ReadBasic.All`                                                                                                                                                                                                                                                                                |
| Trigger: New Channel Message                                                   | `ChannelMessage.Read.All`                                                                                                                                                                                                                                                                              |
| Trigger: New Team Member                                                       | `TeamMember.Read.All`                                                                                                                                                                                                                                                                                  |

## 逐站点授予访问权 <a id="grant-access-per-site"></a>

租户级的 `Sites.Read.All` 或 `Sites.ReadWrite.All` 会让应用访问组织中的每个 SharePoint 站点。如果你的安全团队更愿意逐站点授予访问权，改用 `Sites.Selected` 权限。Microsoft SharePoint 节点（版本 2 起）、Microsoft SharePoint Trigger 节点和 Microsoft Excel (SharePoint) 节点都支持它。

逐站点访问分两步。第二步在 Entra 管理中心和 SharePoint 管理中心里都没有对应页面，所以很多设置都漏掉了它：

1. **添加权限并授予管理员同意**。在应用注册上，添加 `Sites.Selected` 应用程序权限，替换租户级的 `Sites.*` 权限，并授予管理员同意。
2. **给应用授予每个站点的访问权**。管理员对应用需要访问的每个站点，调用一次 Microsoft Graph 的站点权限端点：

```http
POST https://graph.microsoft.com/v1.0/sites/<site-id>/permissions
Content-Type: application/json

{
	"roles": ["write"],
	"grantedToIdentities": [
		{
			"application": {
				"id": "<application-client-id>",
				"displayName": "<app-registration-name>"
			}
		}
	]
}
```

只读访问用 `read` 角色，节点的写操作用 `write`。可以从 [Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer) 或任何能调用 Microsoft Graph 的工具发送该请求。SharePoint 管理员也可以改用 PnP PowerShell 的 [`Grant-PnPEntraIDAppSitePermission`](https://pnp.github.io/powershell/cmdlets/Grant-PnPEntraIDAppSitePermission.html)。从空租户到完成站点授权的完整路径，参见[用 Azure CLI 创建 SharePoint 应用注册](/integrations/builtin/credentials/microsoftentraserviceprincipal-sharepoint/)。

无论谁发送请求，都需要有管理站点权限的权限：在 Graph Explorer 中，先打开 **Modify permissions** 并对 `Sites.FullControl.All` 表示同意，然后再发送。该请求返回 403 `Access denied` 说明发送请求的账户或工具缺少这个权限，而不是你要授权的应用有问题。

要找站点的 `<site-id>`，按主机名和路径请求它：`GET https://graph.microsoft.com/v1.0/sites/contoso.sharepoint.com:/sites/mysite`。

使用 `Sites.Selected` 时，节点无法搜索或列出站点，因为 Microsoft Graph 在没有租户级读取权限的情况下不支持站点发现。改为粘贴站点的 URL 或 ID 来选择站点。缺少逐站点授权时，操作会报 403 错误，指出需要的权限。

## 允许仅应用的联机会议 <a id="allow-app-only-online-meetings"></a>

使用此凭据时，Microsoft Teams 节点的 Online Meeting 操作会以你在节点 **Organizer** 字段中选择的用户身份执行。Microsoft Teams 节点从 n8n 2.40.0 起支持此功能。只有 Teams 管理员为该用户给应用授予了[应用程序访问策略](https://learn.microsoft.com/en-us/graph/cloud-communication-online-meeting-application-access-policy)时，Microsoft Graph 才允许这样做。否则每个 Online Meeting 操作都会报 403 错误，n8n 会提示该请求需要 `OnlineMeetings.ReadWrite.All` 权限以及针对组织者的应用程序访问策略。

设置步骤：

1. 在应用注册上，添加 `OnlineMeetings.ReadWrite.All` 应用程序权限并授予管理员同意。如果只用 **Get** 操作，`OnlineMeetings.Read.All` 就够了。如果想从列表中选择组织者，或输入用户主体名而不是对象 ID，还要加上 `User.Read.All`。
2. 安装 [Microsoft Teams PowerShell 模块](https://learn.microsoft.com/en-us/microsoftteams/teams-powershell-install)，并以 Teams 管理员身份登录：

   ```powershell
   Connect-MicrosoftTeams
   ```
3. 创建一个应用程序访问策略，在其中列出你的应用注册的 Application (client) ID：

   ```powershell
   New-CsApplicationAccessPolicy -Identity n8n-online-meetings -AppIds "<application-client-id>" -Description "Lets n8n manage online meetings"
   ```
4. 按用户对象 ID，把该策略授予节点要代理的每个用户：

   ```powershell
   Grant-CsApplicationAccessPolicy -PolicyName n8n-online-meetings -Identity "<user-object-id>"
   ```

   要覆盖租户中所有没有自己策略的用户，改为租户级授予：

   ```powershell
   Grant-CsApplicationAccessPolicy -PolicyName n8n-online-meetings -Global
   ```

策略变更最多可能需要 30 分钟才生效。一个用户同一时间只能持有一个应用程序访问策略，因此授予新策略会替换原有策略。如果多个应用都需要访问，把它们的 ID 都列在同一个策略中。

## 仅应用访问下不可用的操作 <a id="operations-not-available-with-app-only-access"></a>

一些 Microsoft Graph 操作只有已登录用户才能用。选择此凭据时，节点会隐藏这些操作，或用说明性错误阻止使用。需要这些操作的话，请使用 OAuth2 凭据：

* **Microsoft OneDrive**：File: Search 和 Folder: Search。Microsoft Graph 只向已登录用户提供驱动器搜索。
* **Microsoft Excel (OneDrive)**：Workbook: Get Many，以及在 **Workbook** 字段中按名称搜索工作簿。改为把该字段设为 **By ID**。
* **Microsoft Teams**：Chat、Chat Member 和 Chat Message 整个资源组。Channel Message: Create、Reply、Delete 和 Undo Delete。Group Member 模式下的 Task: Get Many。Online Meeting 操作可用，但需要应用程序访问策略。参见[允许仅应用的联机会议](#allow-app-only-online-meetings)。
* **Microsoft Teams Trigger**：New Chat 和 New Chat Message 事件，以及全部监听选项。改为选择具体的团队或频道。

Microsoft Outlook、Microsoft Outlook Trigger、Microsoft SharePoint、Microsoft SharePoint Trigger 和 Microsoft To Do 节点没有受限操作。在 Microsoft SharePoint 节点中，站点搜索需要 `Sites.Read.All` 应用程序权限；只有 `Sites.Selected` 时，改为通过 URL 或 ID 选择站点。

Microsoft OneDrive 的 File: Share 和 Folder: Share 仍然可用，但仅应用方式创建共享链接可能需要额外的租户或管理员配置。节点会在这些操作上显示提示。

## 主权云环境 <a id="sovereign-cloud-environments"></a>

选择与租户云环境匹配的 **Microsoft Graph API Base URL**：

* **Global**（`https://graph.microsoft.com`）：标准 Microsoft 365 租户（默认）
* **US Government**（`https://graph.microsoft.us`）：Azure US Government 租户，包括 GCC High
* **US Government DOD**（`https://dod-graph.microsoft.us`）：Azure US Government 国防部租户
* **China**（`https://microsoftgraph.chinacloudapi.cn`）：由世纪互联在中国运营的 Microsoft 365

n8n 会自动推导对应的登录端点，例如 US Government 云用 `login.microsoftonline.us`，中国云用 `login.partner.microsoftonline.cn`，因此你无需配置任何 token 或授权 URL。在你所在云自己的 Entra 管理中心完成应用注册，节点就会通过你选择的端点路由所有 Microsoft Graph 调用。

## 常见问题

以下是 Microsoft Entra Service Principal 凭据的常见错误和问题：

* **凭据测试通过，但每个操作都失败**：从 n8n 2.40.0 起，连接测试只检查应用能否登录，不检查它持有哪些权限。缺失应用程序权限、缺失管理员同意或缺失逐站点授权，都要到节点运行时才会暴露。
* **每个操作都报笼统的权限错误**：这几乎总是意味着缺少应用程序权限或缺少管理员同意。参见[授予管理员同意](#grant-admin-consent)中的警告。Microsoft SharePoint（版本 2）和 Microsoft Excel (SharePoint) 节点会显示更明确的错误信息，指出该操作需要的权限：“The app registration is missing a consented application permission for this operation.”
* **身份验证失败，报 "Microsoft Entra authentication did not return an access token"**：Microsoft 拒绝了 token 交换，例如 AADSTS7000215（客户端机密无效）、AADSTS7000222（客户端机密已过期）或 AADSTS700027（证书断言被拒绝）。检查你粘贴的是客户端机密的 **Value** 而不是它的 Secret ID，机密没有过期；如果用证书验证，还要检查私钥与上传到应用注册的证书是否匹配。
* **权限或机密的变更不会立即生效**：n8n 会缓存访问 token。授予同意或轮换机密后重新测试凭据；如果缓存的 token 一直失败，就重新创建凭据。
* **报 "Microsoft Entra tenant ID is not a valid GUID or domain."**：输入应用注册 **Overview** 页上的 Directory (tenant) ID GUID，或已验证的域名（例如 `contoso.onmicrosoft.com`）。不要输入 URL。
* **Microsoft Teams 节点的 Online Meeting 操作报 403 错误**：应用注册需要 `OnlineMeetings.ReadWrite.All` 应用程序权限，以及针对组织者的 Microsoft Teams 应用程序访问策略。参见[允许仅应用的联机会议](#allow-app-only-online-meetings)。策略变更最多可能需要 30 分钟才生效。
