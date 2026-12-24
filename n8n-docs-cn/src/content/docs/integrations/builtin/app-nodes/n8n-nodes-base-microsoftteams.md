---
title: "Microsoft Teams"
---


了解如何在 n8n 中使用 Microsoft Teams 节点。参考技术文档，把 Microsoft Teams 节点集成到你的工作流中。

用 Microsoft Teams 节点自动化 Microsoft Teams 中的工作，并把 Microsoft Teams 与其他应用集成。n8n 内置支持广泛的 Microsoft Teams 功能，包括频道、聊天、频道与聊天消息、聊天成员、联机会议和任务。

本页列出 Microsoft Teams 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

自节点版本 2 起，**Authentication** 下拉框提供三个选项：

* **Teams OAuth2**：Microsoft Teams 专用的 OAuth2 凭据（默认）。其默认 scope 覆盖本页的所有资源，包括聊天成员和聊天消息所需的 `Chat.ReadWrite`（自 n8n 2.39.0）、联机会议所需的 `OnlineMeetings.ReadWrite`，以及团队标签提及所需的 `TeamworkTag.Read`（自 n8n 2.41.0）。
* **Microsoft OAuth2 (Graph)**：通用的 Microsoft Graph 凭据，可在其他 Microsoft 节点之间复用。选择此选项时，请为凭据授予此节点所需的 scope。完整清单参见 [Default scopes for Microsoft Teams](/integrations/builtin/credentials/microsoft/#default-scopes-for-microsoft-teams)。
* **Service Principal (App-Only)**：通过 Microsoft Entra 应用注册实现的应用级访问，无需已登录用户。部分资源需要已登录用户，此凭据不可用。参见本页的 [Service Principal 凭据支持](#service-principal-凭据支持)，以及 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)了解设置方式和所需的应用程序权限。

如果你在 n8n 2.39.0 之前连接过 Teams OAuth2 凭据，请重新连接，让它获得 `OnlineMeetings.ReadWrite`。如果凭据使用 **Custom Scopes**，请改为把该 scope 加到 **Enabled Scopes**。

在 n8n Cloud 上，托管 **Teams OAuth2** 凭据需要 Microsoft Entra 管理员先为你的组织批准其权限，非管理员用户才能连接或重新连接；n8n 添加需要管理员同意的新 scope 时也要重新批准。步骤以及为什么仅重新连接会失败，参见 [Microsoft Teams on Cloud: Admin approval](/integrations/builtin/credentials/microsoft/#microsoft-teams-on-cloud-admin-approval)。

身份验证的设置指引参见 [Microsoft 凭据](/integrations/builtin/credentials/microsoft/)。
:::

:::note
**政府云支持**

如果你使用的是政府云租户（US Government、US Government DOD 或 China），请务必在 Microsoft 凭据配置中选择合适的 **Microsoft Graph API Base URL**。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

:::note
**AI 工具调用中的人在回路**（human-in-the-loop）

此节点可用作 AI 智能体工具调用的人工审核步骤。以这种方式配置时，AI 智能体会在执行需要监督的工具前暂停，并通过该服务请求人工批准。更多信息参见 [AI 工具调用中的人在回路](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)。
:::

## 操作 <a id="operations"></a>

:::note
**功能可用性**

* Chat Member 和 Online Meeting 资源，以及 Channel Message 的 **Get**、**Get Many Replies** 和 **Reply** 操作，自 n8n 2.39.0 起可用。

* Chat Member 的 **Add** 和 **Remove** 操作，Channel Message 和 Chat Message 的 **Delete** 与 **Undo Delete** 操作，Online Meeting 的 **Create or Get**、**Delete** 和 **Update** 操作，以及 **Service Principal (App-Only)** 凭据对 Online Meeting 的支持，自 n8n 2.40.0 起可用。

* Chat 资源自 n8n 2.41.0 起可用。

* Activity Notification 资源自 n8n 2.42.0 起可用。
  :::

* Activity Notification
  * Send

* Channel
  * Create
  * Delete
  * Get
  * Get Many
  * Update

* Channel Message
  * Create
  * Delete
  * Get
  * Get Many
  * Get Many Replies
  * Reply
  * Undo Delete

* Chat
  * Create
  * Get
  * Get Many

* Chat Member
  * Add
  * Get Many
  * Remove

* Chat Message
  * Create
  * Delete
  * Get
  * Get Many
  * Send and Wait for Response
  * Undo Delete

* Online Meeting
  * Create
  * Create or Get
  * Delete
  * Get
  * Update

* Task
  * Create
  * Delete
  * Get
  * Get Many
  * Update

### 等待响应 <a id="waiting-for-a-response"></a>

选择 **Send and Wait for a Response** 操作后，你可以发送消息并暂停工作流执行，直到有人确认操作或提供更多信息。

#### 响应类型 <a id="response-type"></a>

你可以从以下等待与审批操作类型中选择：

* **Approval**：用户可以直接在消息中批准或拒绝。
* **Free Text**：用户可以通过表单提交响应。
* **Custom Form**：用户可以通过自定义表单提交响应。

你可以根据选择的响应类型自定义等待与响应行为。以下选项在上述任意响应类型中都可配置：

* **Limit Wait Time**：工作流是否会在指定的时限后自动恢复执行。可以是时间间隔，也可以是某个具体时刻。
* **Append n8n Attribution**：是否在消息中注明该消息由 n8n 自动发送（开启为注明，关闭为不注明）。

#### 自定义 Approval 响应 <a id="approval-response-customization"></a>

使用 Approval 响应类型时，你可以选择只显示一个批准按钮，还是同时显示批准 *以及* 拒绝两个按钮。

你还可以自定义所包含按钮的标签。

#### 自定义 Free Text 响应 <a id="free-text-response-customization"></a>

使用 Free Text 响应类型时，你可以自定义消息按钮标签、表单标题与描述，以及响应按钮的标签。

#### 自定义 Custom Form 响应 <a id="custom-form-response-customization"></a>

使用 Custom Form 响应类型时，你可以用想要的字段和选项构建表单。

你可以按照 [n8n Form 触发器的表单元素](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/#form-elements)中列出的设置来自定义每个表单元素。要添加更多字段，请选择 **Add Form Element** 按钮。

你还可以自定义消息按钮标签、表单标题与描述，以及响应按钮的标签。

## 提及

:::note
**功能可用性**

Microsoft Teams 节点的提及功能自 n8n 2.41.0 起可用。
:::

Channel Message 的 **Create** 和 **Reply** 操作以及 Chat Message 的 **Create** 操作都有一个 **Mentions** 字段。该字段中的每一行会 @提及一个人或一个团队标签，n8n 会替你把提及加入消息。在频道消息中，先把 **Mention Type** 设为 **User** 或 **Team Tag**。聊天消息只能提及用户，因为团队标签属于团队。Microsoft Teams 如何存储提及，参见微软的 [`chatMessageMention` 资源类型](https://learn.microsoft.com/en-us/graph/api/resources/chatmessagemention)。

不要再把名称输入 **Message** 字段，否则会显示两次。

**Mention Placement** 是操作 **Options** 集合中的一个选项，用于设置提及出现的位置。默认的 **Start of Message** 会得到 `@Jane please review this`；**End of Message** 会得到 `please review this @Jane`。

:::caution
**提及会让消息变成 HTML**

有提及存在时，Microsoft Teams 会把消息按 HTML 渲染，即使 **Content Type** 是 **Text**。你输入 **Message** 的换行不再显示为换行，请改用 `<br>`。
:::

### 提及用户

在 Channel Message **Create** 或 **Reply** 的 **Mentions** 行中，把 **Mention Type** 设为 **User**。Chat Message **Create** 没有 **Mention Type**，因为它的行本身就是用户。然后填写 **User** 字段：

* **From List**：搜索你的 Microsoft Entra 目录并选择用户。条目由显示名和用户主体名（UPN）组成，例如 `Jane Smith (jane@contoso.com)`，因为显示名在租户中不唯一。来宾用户（guest）也可以在这里选择。
* **By ID**：输入用户的对象 ID，例如 `7e2f1174-e8ee-4859-b8b1-a8d1cc63d276`，或其 UPN 或电子邮件地址，例如 `jacob@contoso.com`。来宾用户请用对象 ID：来宾的 UPN 包含 `#EXT#`，此字段不接受。

n8n 会在发送消息前到 Microsoft Entra 中查找该用户，因此提及显示的是目录中的显示名，而不是你输入的文本。

### 提及团队标签

团队标签属于某个团队，因此标签提及只适用于频道消息。把操作的 **Team** 设为拥有该标签的团队，然后添加一个 **Mentions** 行，把 **Mention Type** 设为 **Team Tag**，并填写 **Team Tag** 字段：

* **From List**：选择该团队的某个标签。每个条目会显示有多少成员带有此标签，例如 `Engineering (4 members)`。
* **By ID**：输入 `GET /v1.0/teams/<team-id>/tags` 返回的标签 ID。标签必须属于你选择的团队，否则节点在查找标签时会失败。

提及一个标签会通知所有带有它的成员。Microsoft Teams 节点只能提及团队已有的标签，不能创建新标签。

### 提及所需权限

用户提及需要 `User.Read.All` 权限，团队标签提及需要 `TeamworkTag.Read`。**Teams OAuth2** 凭据默认会请求这两个权限。如果凭据使用 **Custom Scopes**，或者你用 **Microsoft OAuth2 (Graph)** 进行身份验证，则需要手动添加。这些权限必须由 Microsoft Entra 管理员同意。

如果你在 n8n 2.41.0 之前连接过 Teams OAuth2 凭据，请重新连接，让它获得 `TeamworkTag.Read`。缺少该 scope 时，团队标签提及会因权限错误而失败。

**Service Principal (App-Only)** 凭据无法使用提及功能，它不能运行支持提及的三种操作中的任何一种。参见 [Service Principal 凭据支持](#service-principal-凭据支持)。

## 删除和恢复消息

Channel Message 和 Chat Message 的 **Delete** 操作采用软删除：Microsoft Teams 会在频道或聊天中隐藏该消息但保留它，同一资源的 **Undo Delete** 操作可以恢复。这两个操作都以已登录用户身份运行。你可以删除并恢复自己的消息。能否删除他人的消息取决于你在团队中的角色以及你组织的 Microsoft Teams 消息传递策略。当 Microsoft Teams 不允许时，操作会因权限错误而失败。

这两个操作都需要 **Message ID**。要找到它，请在 Microsoft Teams 中复制消息链接：消息 ID 是链接路径末尾、`?` 之前的数字。聊天消息还需要 **Chat**；频道消息还需要 **Team** 和 **Channel**。要删除或恢复频道中的回复，请添加 **Parent Message ID** 选项并输入该回复所属消息的 ID，也就是回复链接中的 `parentMessageId` 参数。

删除和恢复频道消息需要 `ChannelMessage.ReadWrite` scope，**Teams OAuth2** 凭据自 n8n 2.40.0 起默认会请求它。在 n8n 2.40.0 之前连接的凭据没有该 scope，因此 **Delete** 和 **Undo Delete** 会报 403 错误，直到你重新连接凭据。如果凭据使用 **Custom Scopes**，请在重新连接前把该 scope 加到 **Enabled Scopes**。

`ChannelMessage.ReadWrite` 需要管理员同意。如果你不是 Microsoft Entra 管理员，请先请管理员为应用的新权限授予管理员同意，例如由管理员亲自重新连接凭据并选择 **Consent on behalf of your organization**。如果没有该同意就重新连接，Microsoft 会停在 **Approval required**，凭据拿不到 token，导致所有操作（不只是删除）都失败。

聊天消息使用 `Chat.ReadWrite` scope，凭据已包含。使用 **Microsoft OAuth2 (Graph)** 凭据时请自行添加。

**Delete** 和 **Undo Delete** 操作不适用于 **Service Principal (App-Only)** 凭据，因为 Microsoft Graph 只为已登录用户提供它们。参见 [Service Principal 凭据支持](#service-principal-凭据支持)。

## 聊天与聊天成员

Chat 资源（自 n8n 2.41.0 起可用）操作的是已登录用户的聊天。**Get Many** 列出它们，**Get** 返回你从列表中挑选或按 ID 给出的单个聊天，**Create** 开启新聊天。聊天 ID 以 `19:` 开头。你可以在 Teams Web 应用的地址栏中 `conversations/` 之后找到它，或在 Chat **Get Many** 结果的 `id` 字段中找到。n8n 会自动把你加入新聊天，所以 **Other Participants** 下只需列出其他人。**Chat Type** 决定你创建的聊天类型：

* **One-on-One**：你和另一个人之间的聊天。如果你已经和对方有聊天，Microsoft Teams 会返回现有聊天而不是创建新的。
* **Group**：与一个或多个其他人的聊天。可以给它一个 **Topic**，之后用 Chat Member 操作添加或移除成员。

对每个参与者，从列表中选择用户，或输入其用户主体名或对象 ID。租户中的来宾账户请把 **Role** 设为 **Guest**，因为 Microsoft Teams 不接受来宾作为所有者。对于来自其他组织的人，请输入其对象 ID 及其组织的 **Tenant ID**。

Chat Member 的 **Remove** 操作需要成员的成员身份 ID（membership ID），而不是其用户 ID。从列表中选择该成员，或使用 Chat Member **Get Many** 结果中的 `id` 字段。Microsoft Teams 拒绝从一对一聊天中移除成员，也拒绝移除群聊的最后一名所有者。

Chat 和 Chat Member 资源不适用于 **Service Principal (App-Only)** 凭据。参见 [Service Principal 凭据支持](#service-principal-凭据支持)。

## Service Principal 凭据支持

**Service Principal (App-Only)** 凭据没有已登录用户，因此 Microsoft Teams 节点无法运行为用户身份执行的操作。下面的列表说明了每个资源可用的内容。对于不可用的资源和操作，选择此凭据时节点会隐藏其字段并显示提示。工作流如果仍使用其中之一，节点会在发出任何请求之前报错。

* **Activity Notification**：Send。需要 `TeamsActivity.Send` 应用程序权限，并且接收者要安装配套 Teams 应用。参见[发送活动通知](#send-an-activity-notification)。
* **Channel**：所有操作。
* **Channel Message**：Get、Get Many 和 Get Many Replies。Create 和 Reply 不可用，因为仅应用的 Microsoft Graph 对频道消息只支持迁移导入。Delete 和 Undo Delete 也不可用，因为 Microsoft Graph 只为已登录用户提供它们。这四个操作请使用 OAuth2 凭据。
* **Chat**：不可用。仅应用的 Microsoft Graph 没有已登录用户，无法列出、获取或创建其聊天。
* **Chat Member**：不可用。节点的聊天选择器列出的是已登录用户的聊天，仅应用访问做不到，因此节点屏蔽了整个资源，包括按 ID 给出的聊天。
* **Chat Message**：不可用。节点以已登录用户身份发送和读取聊天消息。
* **Online Meeting**：所有操作，代表你在 **Organizer** 字段中选择的用户执行——选择此凭据时节点会显示该字段。可从列表中选择组织者，或输入其用户主体名或对象 ID。应用注册需要 `OnlineMeetings.ReadWrite.All` 应用程序权限（Get 用 `OnlineMeetings.Read.All` 即可）、`User.Read.All`（用于从列表或按用户主体名选择组织者），以及一条允许应用操作组织者会议的 Microsoft Teams 应用程序访问策略。缺少该策略时操作会报 403 错误。设置方式参见 [Allow app-only online meetings](/integrations/builtin/credentials/microsoftentraserviceprincipal/#allow-app-only-online-meetings)。
* **Task**：所有操作。Get Many 总是列出某个计划的任务：节点会隐藏 **Tasks For** 选项，因此 **Group Member** 不可用。节点还会隐藏 **Team** 选择器，**Plan**、**Bucket** 和 **Assigned To** 字段只接受 ID。

每个操作所需的应用程序权限参见 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)。

## 发送活动通知 <a id="send-an-activity-notification"></a>

:::note
**功能可用性**

Activity Notification 资源自 n8n 2.42.0 起可用。
:::

Activity Notification 的 **Send** 操作会向某个用户的活动动态（activity feed，即 Microsoft Teams 中的 **Activity** 标签页）发布通知。它不发送聊天或频道消息，因此也适用于无法发消息的 **Service Principal (App-Only)** 凭据。可以在无人值守的工作流中用它提醒某人，例如审批到期时。

只有当接收者安装了指明你凭据 client ID 的配套 Teams 应用时，Microsoft Teams 才会显示该通知。否则 Microsoft Graph 会以 HTTP 403 错误拒绝请求。管理员需要为每个租户设置一次应用，然后为每个接收者安装。参见[设置配套 Teams 应用](#设置配套-teams-应用)。

### 字段

| 字段                  | 说明                                                                                                                                                                                                                                                                            |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Recipient**         | 接收通知的用户。**From List** 搜索你的 Microsoft Entra 目录。**By ID** 接受用户的对象 ID 或用户主体名（UPN），例如 `jacob@contoso.com`。来宾用户请用对象 ID：来宾的 UPN 包含 `#EXT#`，此字段不接受。 |
| **Headline**          | 通知的加粗首行。请保持简短，能放在一行内。                                                                                                                                                                                                            |
| **Preview Text**      | 第二行。Teams 只显示前 150 个字符。                                                                                                                                                                                                                                    |
| **Topic**             | 第三行，灰色。写明通知针对的事项，例如工作流或订单。                                                                                                                                                                                  |
| **Topic Link**        | 用户选择通知时打开的 Microsoft Teams 链接。必须是 Microsoft Teams 域名上的 `https` 链接，例如 `https://teams.microsoft.com/l/chat/0/0?users=someone@contoso.com`。参见 [Topic Link](#topic-link)。                                       |
| **Chain ID**（选项）  | 用于关联相关通知的编号。带有相同 Chain ID 的新通知会替换活动动态中较早的那条。保持为 `0` 则发送不带链条的通知。                                                                                             |

节点会以 `systemDefault` 活动类型为该用户调用 Microsoft Graph 的 [`sendActivityNotification`](https://learn.microsoft.com/en-us/graph/api/userteamwork-sendactivitynotification?view=graph-rest-1.0)。成功时返回 `{ "success": true }`。不支持团队和聊天接收者，也不支持自定义活动类型。

### 设置配套 Teams 应用

每个租户完成一次这些步骤。Microsoft Entra 管理员授予权限，Teams 管理员发布并安装应用。

配套应用必须写明你凭据所用的应用注册的 client ID。对于 **Service Principal (App-Only)** 凭据，就是它的 **Application (Client) ID**。对于 **Teams OAuth2** 或 **Microsoft OAuth2 (Graph)** 凭据，则是你自己应用注册的 **Client ID**。在 n8n Cloud 上，Teams OAuth2 凭据可以通过 n8n 管理的应用注册连接，而那个 client ID 不会显示，因此请改用 Service Principal 凭据或使用你自己应用注册的凭据。

#### 授予 Microsoft Graph 权限

* **Service Principal (App-Only)**：在 [Microsoft Entra 管理中心](https://entra.microsoft.com/)打开应用注册，选择 **API permissions** > **Add a permission** > **Microsoft Graph** > **Application permissions**，添加 `TeamsActivity.Send`，并授予管理员同意。参见 [Add application permissions](/integrations/builtin/credentials/microsoftentraserviceprincipal/#add-application-permissions)。要从列表中选择接收者，还需添加 `User.Read.All`。
* **Teams OAuth2**：凭据自 n8n 2.42.0 起默认请求委托的 `TeamsActivity.Send` scope。如果你在 n8n 2.42.0 之前连接过凭据，请重新连接以获得该 scope。如果凭据使用 **Custom Scopes**，请先把 `TeamsActivity.Send` 加到 **Enabled Scopes**。
* **Microsoft OAuth2 (Graph)**：把 `TeamsActivity.Send` 加到凭据的 **Scope** 字段并重新连接。

#### 构建应用包

包是一个扁平的 zip 文件，包含三个文件：`manifest.json`、名为 `color.png` 的 192x192 PNG，以及名为 `outline.png` 的 32x32 PNG。对 Microsoft Graph 唯一重要的是 `webApplicationInfo.id`，它必须是你的 client ID。应用不需要 bot、标签页或其他能力。

**manifest.json**


```json
{
	"$schema": "https://developer.microsoft.com/en-us/json-schemas/teams/v1.17/MicrosoftTeams.schema.json",
	"manifestVersion": "1.17",
	"version": "1.0.0",
	"id": "<new-guid>",
	"developer": {
		"name": "Contoso",
		"websiteUrl": "https://www.contoso.com",
		"privacyUrl": "https://www.contoso.com/privacy",
		"termsOfUseUrl": "https://www.contoso.com/terms"
	},
	"name": {
		"short": "n8n Notifications"
	},
	"description": {
		"short": "Lets n8n workflows post to your Teams activity feed.",
		"full": "Companion app that lets an n8n Microsoft Teams credential send activity feed notifications."
	},
	"icons": {
		"color": "color.png",
		"outline": "outline.png"
	},
	"accentColor": "#FF6D5A",
	"webApplicationInfo": {
		"id": "<application-client-id>",
		"resource": "api://<application-client-id>"
	}
}
```


把 `<new-guid>` 替换为为该应用生成的新 GUID（例如来自 `uuidgen`），并把 `<application-client-id>` 在两处都替换为你的 client ID。然后把三个文件不带文件夹打成 zip：

```bash
zip -j n8n-notifications.zip manifest.json color.png outline.png
```

#### 把应用发布到你组织的目录

在 [Teams 管理中心](https://admin.teams.microsoft.com/)，进入 **Teams apps** > **Manage apps**，选择 **Actions** > **Upload new app**，上传 zip 文件。只有管理员能做这件事：应用级访问无法发布到目录，因此 n8n 无法替你完成应用设置。

#### 为每个接收者安装应用

用 Microsoft Graph 把应用安装到接收者的个人作用域。你可以在 [Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer) 中发送这些请求：发送前打开 **Modify permissions** 并同意 `AppCatalog.Read.All` 和 `TeamsAppInstallation.ReadWriteForUser`。任何能以你的应用注册身份调用 Microsoft Graph 的工具也可以，但需要 `TeamsAppInstallation.ReadWriteForUser.All` 应用程序权限。

先查询应用的目录 ID。它不同于 manifest 中的 `id`（Microsoft Graph 把后者称为 `externalId`）：

```http
GET https://graph.microsoft.com/v1.0/appCatalogs/teamsApps?$filter=externalId eq '<manifest-id>'
```

然后用响应中的 `id` 作为 `<catalog-app-id>`，为接收者安装应用：

```http
POST https://graph.microsoft.com/v1.0/users/<user-id>/teamwork/installedApps
Content-Type: application/json

{
	"teamsApp@odata.bind": "https://graph.microsoft.com/v1.0/appCatalogs/teamsApps/<catalog-app-id>"
}
```

HTTP 409 响应表示该用户已安装此应用。为每个应接收通知的用户重复安装。

#### 等待安装传播完成

安装需要时间传播。在传播完成之前，Microsoft Graph 会持续返回 "not installed" 的 HTTP 403 错误。根据 n8n 的测试，安装后大约五分钟第一条通知就发送成功。安装后立刻出现的 403 并不代表安装失败。

### Topic Link

用户选择通知时，Teams 会打开 **Topic Link**。Microsoft Graph 只接受 Microsoft Teams 链接，因此通知不能链接到 n8n 执行或其他任何网站。节点会在发送请求前检查链接。主权云（sovereign cloud）的 Teams 域名上的链接也可以，例如 `teams.microsoft.us`。

链接还必须指向真实存在的内容，否则用户选择通知时 Teams 会报错。可以使用以下之一：

* 类似 `https://teams.microsoft.com/l/chat/0/0?users=someone@contoso.com` 的聊天链接，打开与该用户的聊天。
* 从 Teams 复制的频道、消息或会议链接，打开对应内容。

链接格式参见微软的 [Teams 聊天、频道和消息的 deep links](https://learn.microsoft.com/en-us/microsoftteams/platform/concepts/build-and-test/deep-link-teams)。

### 常见错误

| 错误                                                                            | 原因                                                                                                                                                                  | 解决方法                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `The companion Teams app is not installed for this recipient`                   | Microsoft Graph 返回 HTTP 403。接收者没有安装在 `webApplicationInfo.id` 中指明你 client ID 的应用，或安装尚未传播完成。  | 完成[设置配套 Teams 应用](#设置配套-teams-应用)。检查 `webApplicationInfo.id` 是否与凭据的 client ID 一致。相同 ID 的 bot 应用不算数。安装后等待约五分钟。 |
| `The app registration is missing the TeamsActivity.Send application permission` | Microsoft Graph 对 Service Principal 凭据返回 HTTP 403。应用注册缺少 `TeamsActivity.Send` 应用程序权限或其管理员同意。 | 添加权限并授予管理员同意。或者，把 `TeamsActivity.Send.User` 资源特定权限加到配套应用的 manifest 中，并为接收者安装更新后的应用。                            |
| `The credential is missing the TeamsActivity.Send permission`                   | Microsoft Graph 对 OAuth2 凭据返回 HTTP 403。token 缺少委托的 `TeamsActivity.Send` scope。                                                  | 重新连接凭据。使用 **Custom Scopes** 时，先把该 scope 加到 **Enabled Scopes**。对于 **Microsoft OAuth2 (Graph)** 凭据，把它加到 **Scope**。                                                                         |
| `The Topic Link is required`, `The Topic Link must be a Microsoft Teams link`   | 节点在发送前检查了链接。链接为空、不是 `https`，或不在 Microsoft Teams 域名上。                                                                | 输入 Teams deep link。参见 [Topic Link](#topic-link)。                                                                                                                                                                            |
| `The recipient was not found`                                                   | Microsoft Graph 对该用户 ID 或 UPN 返回 HTTP 404。                                                                                                             | 检查该值，或用 **From List** 选择用户。来宾用户请用对象 ID。                                                                                                                                                         |

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Microsoft Teams 节点的集成模板](https://n8n.io/integrations/microsoft-teams)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Microsoft Teams 的 API 文档](https://learn.microsoft.com/en-us/graph/api/overview?view=graph-rest-1.0)。

### 节点不支持你要用的操作时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果该节点不支持你要做的操作，可以用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
