---
title: "Microsoft Teams Trigger"
---


了解如何在 n8n 中使用 Microsoft Teams Trigger 节点。参考技术文档，把 Microsoft Teams Trigger 节点集成到你的工作流中。

用 Microsoft Teams Trigger 节点响应 [Microsoft Teams](https://www.microsoft.com/en-us/microsoft-teams/group-chat-software) 中的事件，并把 Microsoft Teams 与其他应用集成。

本页列出 Microsoft Teams Trigger 节点可以响应的事件，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Microsoft 凭据文档](/integrations/builtin/credentials/microsoft/)。该节点也支持 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)，用于无已登录用户的应用专属访问：在 **Authentication** 下拉框中选择 **Service Principal (App-Only)**。
:::

:::note
**政府云支持**

如果你使用的是政府云租户（US Government、US Government DOD 或 China），请务必在 Microsoft 凭据配置中选择合适的 **Microsoft Graph API Base URL**。
:::

## Webhook 的公网 HTTPS URL

Microsoft Graph 把事件发送到你 n8n 实例的 Webhook URL。该 URL 必须是 Microsoft Graph 能够访问的公网 HTTPS URL。`localhost` URL 不行。

如果 Webhook URL 不是以 `https://` 开头，发布工作流或监听测试事件时会失败并报以下错误。错误详情会显示你实例的 Webhook URL：

```
Invalid Notification URL
The webhook URL "<webhook-url>" is invalid. Microsoft Graph requires an HTTPS URL.
```

如果你自托管 n8n，请在 `N8N_WEBHOOK_URL` 环境变量中设置公网 HTTPS URL。`N8N_WEBHOOK_URL` 从 n8n 2.30.0 起可用。在更早的版本上，请使用 `WEBHOOK_URL`。更多信息参见[用反向代理配置 Webhook URL](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-webhook-urls-with-reverse-proxy/)。

## 事件 <a id="events"></a>

* **New Channel**
* **New Channel Message**
* **New Chat**
* **New Chat Message**
* **New Team Member**

每个事件只有在有人创建或添加内容（频道、消息、聊天或团队成员）时才会启动工作流。编辑或删除消息、重命名频道、移除团队成员都不会启动工作流。

**New Channel Message** 在频道中收到某条消息的回复时也会启动工作流。

## 监控所有团队、频道和聊天

触发器不必只监控一个团队、频道或聊天，也可以监控全部。可用的选项取决于事件：

| 选项                   | 事件                                                          | 触发器监控的内容                                                                                                   |
| ---------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Watch All Teams**    | **New Channel**、**New Channel Message**、**New Team Member** | 已登录账户所属的团队。对 **New Channel Message**，则是这些团队的全部频道。 |
| **Watch All Channels** | **New Channel Message**                                       | 所选团队的全部频道。                                                                             |
| **Watch All Chats**    | **New Chat Message**                                          | 已登录账户的全部聊天。                                                                            |

**Watch All Teams** 和 **Watch All Channels** 只监控发布工作流时已存在的团队和频道。触发器会在那一刻列出它们，并为每一个创建一个订阅。触发器会漏掉什么取决于事件：

* 使用 **Watch All Teams** 时，在发布工作流之后创建的团队，要等到触发器下一次清理订阅时才会被监控。
* 对 **New Channel Message**，在发布工作流之后创建的频道，要等到触发器下一次清理订阅时才会被监控。这适用于 **Watch All Teams** 和 **Watch All Channels**。
* 对 **New Channel**，在被监控的团队中于发布工作流之后创建的频道仍然会启动工作流。

要确保触发器监控新团队，或 **New Channel Message** 的新频道，请取消发布工作流后重新发布。触发器何时清理订阅参见[每个被监控资源一个订阅](#每个被监控资源一个订阅)。

**Watch All Chats** 对已登录账户的全部聊天只用一个订阅。发布工作流之后创建的聊天也会被监控。**New Chat** 始终以同样的方式监控已登录账户的全部聊天。

Microsoft Graph 对一个账户的所有聊天中的消息允许 10 个订阅。使用相同账户且开启 **Watch All Chats** 的每个已发布工作流各占用其中一个。**New Chat** 订阅对每个账户有单独的 10 个上限。订阅上限参见 Microsoft Graph 的[变更通知概述](https://learn.microsoft.com/en-us/graph/change-notifications-overview)。

当账户达到 10 个的上限后，再用同一账户发布另一个工作流或监听测试事件都会失败。要解决，请执行以下操作之一后重试：

* 对 **New Chat Message**，取消发布另一个使用相同账户 **Watch All Chats** 的工作流。
* 对 **New Chat**，取消发布另一个使用相同账户 **New Chat** 的工作流。
* 如果没有已发布的工作流在使用旧订阅（例如你已经删除了某个工作流），最多等三天让它过期。

**Watch All Teams** 和 **Watch All Channels** 不能与 **Service Principal (App-Only)** 凭据一起使用。使用该凭据时，请选择一个团队；对 **New Channel Message**，还要选择一个频道。**New Chat** 和 **New Chat Message** 不能与该凭据一起使用。

## 所需作用域 <a id="required-scopes"></a>

每个事件都会订阅一个 Microsoft Graph 资源，并且需要下表中的某一项委托权限（delegated permission），按最小特权在前排列：

| 事件                    | 委托权限                                           |
| ----------------------- | -------------------------------------------------- |
| **New Channel**         | `Channel.ReadBasic.All`                            |
| **New Channel Message** | `ChannelMessage.Read.All`                          |
| **New Chat**            | `Chat.ReadBasic`、`Chat.Read` 或 `Chat.ReadWrite` |
| **New Chat Message**    | `Chat.Read` 或 `Chat.ReadWrite`                    |
| **New Team Member**     | `TeamMember.Read.All`                              |

在节点中列出团队需要 `Team.ReadBasic.All`，列出频道需要 `Channel.ReadBasic.All`。`ChannelMessage.Read.All` 和 `TeamMember.Read.All` 需要 Microsoft Entra 管理员的管理员同意。`Team`、`Channel` 和 `Chat` 权限则不需要。

从 n8n 2.45.0 起，**Teams OAuth2** 凭据默认覆盖所有事件：`TeamMember.Read.All` 是其 [Microsoft Teams 默认作用域](/integrations/builtin/credentials/microsoft/#default-scopes-for-microsoft-teams)之一。

该凭据默认的 `User.Read.All` 和 `Group.ReadWrite.All` 作用域是更高特权的替代选项，同样覆盖团队列表、频道列表和 **New Channel** 订阅。凭据无需为它们额外申请授权。`User.Read.All` 和 `Group.ReadWrite.All` 需要管理员同意。

在 n8n 2.45.0 之前连接的凭据，重新连接时会请求 `TeamMember.Read.All`。在重新连接之前，必须有 Microsoft Entra 管理员对该作用域表示同意，否则登录会失败。管理员如何在 n8n Cloud 上批准，参见 Microsoft 凭据文档中的[新作用域需要重新批准](/integrations/builtin/credentials/microsoft/#new-scopes-need-a-new-approval)。如果凭据使用 **Custom Scopes**，请把该作用域加入 **Enabled Scopes**（如果还没有），然后重新连接。在 n8n 2.45.0 之前，请在凭据中开启 **Custom Scopes**（从 n8n 2.6.0 起可用），把该作用域加入 **Enabled Scopes**，然后重新连接。

使用 **Microsoft OAuth2 (Graph)** 凭据时，请在凭据的 **Scope** 字段中输入作用域。请包含 `openid offline_access`，这样凭据才能刷新令牌。例如，要用最小特权作用域覆盖所有事件：

```
openid offline_access Team.ReadBasic.All Channel.ReadBasic.All Chat.Read ChannelMessage.Read.All TeamMember.Read.All
```

**Service Principal (App-Only)** 凭据改用应用程序权限。每个事件需要的权限参见 Microsoft Entra Service Principal 凭据文档中的[按节点列出的所需应用程序权限](/integrations/builtin/credentials/microsoftentraserviceprincipal/#required-application-permissions-by-node)。聊天事件不能与该凭据一起使用。

## 过滤器

:::note
**功能可用性**

**Microsoft Teams Trigger** 节点的消息 **Filters** 从 n8n 3.6.0 起可用。n8n 2.x 的任何版本都不包含该功能。
:::

使用 **New Channel Message** 和 **New Chat Message** 事件时，可以用 **Filters** 只让部分消息启动工作流。选择 **Add Filter** 并选择一个或多个过滤器。所有过滤器默认关闭。

| 过滤器                   | 说明                                                                                                                                                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Keyword**              | 仅当消息文本或主题包含该文字时触发。匹配不区分大小写。                                                                                                                                     |
| **Mentions Me**          | 仅当消息按名字提到了你时触发。需要带 `User.Read` 权限的 **Teams OAuth2** 或 **Microsoft OAuth2 (Graph)** 凭据。不能与 **Service Principal (App-Only)** 凭据一起使用。 |
| **Skip Bot Messages**    | 跳过由机器人或应用发送的消息。不跳过系统消息，系统消息没有发送者。                                                                                                                                     |
| **Skip System Messages** | 跳过系统消息，例如有人加入成员时 Teams 发布的消息。                                                                                                                                    |

消息必须通过你开启的每一个过滤器。被某个过滤器跳过的消息不会启动执行。过滤器不会改变输出条目的字段。

### Keyword 过滤器

**Keyword** 的匹配不区分大小写。连续的空格、换行或不换行空格都算作一个空格。节点会逐个检查消息的主题和正文，因此关键词匹配不到从主题开始、在正文结束的文字。

对 HTML 格式的消息正文，节点匹配你在 Teams 中看到的文字：

* 它匹配链接的文字，但不匹配链接目标。
* 它忽略图片。
* 它匹配表情符号的替代文字（alt text）。
* 在引用了另一条消息的回复中，它忽略被引用的消息，只匹配新文字。

节点不检查附件，因此关键词匹配不到自适应卡片（adaptive card）的文字。

如果 **Keyword** 的表达式解析结果为空文本（例如一个没有值的变量），执行会失败并报以下错误：

```
The Keyword filter did not resolve to text
```

把 **Keyword** 设为非空文字，或移除该过滤器。

### Mentions Me 过滤器

**Mentions Me** 只统计按名字提到凭据已登录用户的提及。`@channel`、`@team` 和标签提及都不算，即使其中包含你。

为了找到已登录用户，节点会从 Microsoft Graph 读取。这需要 `User.Read` 委托权限：

* **Teams OAuth2** 凭据默认的 `User.Read.All` 作用域已覆盖它。如果凭据使用 **Custom Scopes**，请把该作用域保留在 **Enabled Scopes** 中（或把该权限加进去），然后重新连接凭据。
* 使用 **Microsoft OAuth2 (Graph)** 凭据时，请把该权限加入 **Scope** 字段，然后重新连接凭据。

**Service Principal (App-Only)** 凭据没有已登录用户。如果你在该凭据下开启 **Mentions Me**，发布工作流或监听测试事件会失败并报以下错误：

```
Mentions Me needs a delegated credential
```

移除 **Mentions Me** 过滤器，或改用 **Teams OAuth2** 或 **Microsoft OAuth2 (Graph)** 凭据。

### 过滤器带来的 Microsoft Graph 读取

Microsoft Graph 分批发送通知，每批称为一次投递（delivery）。一次投递可以携带多条通知。通知只包含 ID，因此在开启一个或多个过滤器时，节点会从 Microsoft Graph 读取每条消息以应用过滤器。开启 **Mentions Me** 时，节点还会为每次投递读取一次已登录用户。所有过滤器都关闭时，节点不会发送额外请求。

读取消息需要的权限与事件相同，见[所需作用域](#required-scopes)。

### 过滤器错误与重试

如果 Microsoft Graph 以 403 错误拒绝读取，节点会报告以下错误之一：

* `Microsoft Teams Trigger could not read the message`：节点无法读取某条消息时。
* `Microsoft Teams Trigger could not read the signed-in user`：**Mentions Me** 无法读取已登录用户时。

错误描述会指明应授予凭据的权限：频道消息为 `ChannelMessage.Read.All`，聊天消息为 `Chat.Read`，已登录用户为 `User.Read`。凭据被拒绝或被撤销也会报错，并带有各自的错误文本。

结果取决于同一次投递中的其他消息：

* 如果投递中没有消息通过过滤器，执行会失败并报该错误。当 **Mentions Me** 无法读取已登录用户时必然如此。
* 如果有一条或多条消息通过了过滤器，工作流会带着这些消息运行，执行不会失败。实例日志会把该错误显示为警告。

如果节点读取消息时消息已不存在，节点会跳过它。

如果 Microsoft Graph 对读取限流，或读取因服务器错误（5xx）、超时或网络错误而失败，节点会等待后再试一次。如果仍然失败，节点会跳过该消息。实例日志会显示以下警告之一：

* `Microsoft Teams Trigger: failed to read message, notification skipped`
* `Microsoft Teams Trigger: Graph asked to wait, notifications skipped without a read`：Microsoft Graph 要求长时间等待时。此时节点还会跳过该投递的后续消息，不读取它们。

如果 **Mentions Me** 因权限被拒以外的原因无法读取已登录用户，节点会跳过该投递中的所有消息。实例日志会显示 `Microsoft Teams Trigger: could not read the signed-in user, Mentions Me notifications skipped`。

Microsoft Graph 不会再次发送被跳过的通知，因此被跳过的消息永远不会启动工作流。

## 输出

:::note
**功能可用性**

**Microsoft Teams Trigger** 节点中的 `changeType`、`resource` 和解析出的 ID 字段从 n8n 3.4.1 起可用。n8n 2.x 的任何版本都不包含这些字段。
:::

**Microsoft Teams Trigger** 节点为 Microsoft Graph 的每条变更通知输出一个条目。每个条目包含通知 `resourceData` 的字段，外加这些字段：

| 字段         | 说明                                                                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `changeType` | Microsoft Graph 报告的变更类型，例如 `created`。                                                                                  |
| `resource`   | 发生变更的资源的 Microsoft Graph 路径，例如 `teams('<team-id>')/channels('<channel-id>')/messages('<message-id>')`。       |
| ID 字段      | 触发器从 `resource` 中读取的 ID。[从资源路径解析出的 ID](#从资源路径解析出的-id)中的表格列出了它们。 |

如果 `resourceData` 已有与这些字段同名的字段，条目会保留 `resourceData` 的值。

### 从资源路径解析出的 ID

**Microsoft Teams Trigger** 节点会读取每条通知 `resource` 路径中的 ID 并把它们加入条目。字段取决于路径中的段（segment）。表格列出的是段名并省略了 ID。例如 `chats/messages` 代表 `chats('<chat-id>')/messages('<message-id>')`。

| resource 中的段                   | 事件                                 | ID 字段                                               |
| --------------------------------- | ------------------------------------ | ----------------------------------------------------- |
| `chats`                           | **New Chat**                         | `chatId`                                              |
| `chats/messages`                  | **New Chat Message**                 | `chatId`、`messageId`                                 |
| `teams/channels`                  | **New Channel**                      | `teamId`、`channelId`                                 |
| `teams/channels/messages`         | **New Channel Message**              | `teamId`、`channelId`、`messageId`                    |
| `teams/channels/messages/replies` | **New Channel Message**（回复时） | `teamId`、`channelId`、`parentMessageId`、`messageId` |
| `teams/members`                   | **New Team Member**                  | `teamId`                                              |

对频道中的回复，`messageId` 是回复本身的 ID，`parentMessageId` 是它所回复的消息的 ID。例如，一条回复会产生如下条目：

```json
{
	"changeType": "created",
	"resource": "teams('<team-id>')/channels('<channel-id>')/messages('<parent-message-id>')/replies('<message-id>')",
	"teamId": "<team-id>",
	"channelId": "<channel-id>",
	"parentMessageId": "<parent-message-id>",
	"messageId": "<message-id>"
}
```

条目还包含 `resourceData` 的字段，示例中省略了它们。如果 `resource` 是其他路径，条目就没有 ID 字段，但仍包含 `resource`。

### 读取消息文本

**New Channel Message** 或 **New Chat Message** 产生的条目不包含消息文本。要读取消息，请在触发器后接一个 [**Microsoft Teams**](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftteams/) 节点，并使用条目的 ID 字段。ID 字段从 n8n 3.4.1 起可用，n8n 2.x 的任何版本都不包含它们。对 **Team**、**Channel** 和 **Chat**，选择 **By ID** 并输入表达式，例如 `{{ $json.teamId }}`。

| 消息                   | 资源与操作                                 | 参数                                                                            |
| ---------------------- | ------------------------------------------ | ------------------------------------------------------------------------------- |
| 频道中的消息           | **Channel Message** > **Get**              | **Team**：`teamId`，**Channel**：`channelId`，**Message ID**：`messageId`       |
| 聊天中的消息           | **Chat Message** > **Get**                 | **Chat**：`chatId`，**Message ID**：`messageId`                                 |
| 频道中的回复           | **Channel Message** > **Get Many Replies** | **Team**：`teamId`，**Channel**：`channelId`，**Message ID**：`parentMessageId` |

**Microsoft Teams** 节点会输出该消息，文本在 `body.content` 中。**Get Many Replies** 为该消息的每条回复各输出一个条目。默认返回 100 条回复，因此请开启 **Return All** 以确保输出中包含那条回复。启动工作流的那条回复就是 `id` 与触发器条目 `messageId` 一致的条目。

要在同一会话线程中回复，请使用 **Channel Message** > **Reply**。对回复条目，把 **Message ID** 设为 `parentMessageId`；对非回复的消息，把 **Message ID** 设为 `messageId`。**Reply** 需要 OAuth2 凭据，不能与 **Service Principal (App-Only)** 凭据一起使用。

### 升级后新增的输出字段

从 n8n 3.4.1 起，含 **Microsoft Teams Trigger** 节点的已发布工作流，其每个条目都会获得 `changeType`、`resource` 和解析出的 ID 字段，即使你在升级之前就发布了工作流。节点没有关闭它们的设置。新字段会到达每个读取条目全部字段的节点。

**Postgres** 节点使用 **Insert**、**Insert or Update** 或 **Update** 操作，且 **Mapping Column Mode** 设为 **Map Automatically** 时，如果表中没有 `changeType` 列就会失败。在节点版本 2 和 2.1 中，该设置是 **Data Mode** 设为 **Auto-Map Input Data to Columns**。节点会显示以下错误：

```
Column 'changeType' does not exist in selected table
```

要修复该错误，请把 **Mapping Column Mode** 设为 **Map Each Column Manually**，或在 **Postgres** 节点之前移除新字段。

**Google Sheets** 节点使用 **Append Row**、**Append or Update Row** 或 **Update Row** 操作，且 **Mapping Column Mode** 设为 **Map Automatically** 时不会失败。在默认的 **Handling extra fields in input** 选项（**Insert in New Column(s)**）下，它会把新字段作为新列加入表格。要保持表格的列不变，请选择 **Add option** > **Handling extra fields in input** 并设为 **Ignore Them**，或在 **Google Sheets** 节点之前移除新字段。

要移除新字段，请在读取它们的节点之前加一个 [**Edit Fields (Set)**](/integrations/builtin/core-nodes/n8n-nodes-base-set/) 节点：

1. 开启 **Include Other Input Fields**。
2. 把 **Input Fields to Include** 设为 **All Except**。
3. 在 **Fields to Exclude** 中，以逗号分隔的列表输入要移除的字段。要移除所有新字段，输入 `changeType, resource, chatId, teamId, channelId, parentMessageId, messageId`。

## 订阅续期

:::note
**功能可用性**

Microsoft Teams Trigger 节点的自动订阅续期从 n8n 2.45.1 起可用。
:::

发布工作流时，Microsoft Teams Trigger 节点会为它监控的每个资源创建一个 Microsoft Graph 变更通知订阅。Microsoft Graph 会在三天后让 Teams 订阅过期。当 Microsoft Graph 为某个订阅发送生命周期通知时，触发器会为它续期，因此已发布的工作流无需你做任何事就能持续接收事件。

在 n8n 2.45.1 之前，触发器不会续订订阅，因此发布工作流约三天后它就停止接收事件。在这些版本上，请[取消发布工作流](/build/understand-workflows/save-and-publish-workflows/#how-to-unpublish-a-workflow)再重新发布。此后触发器又能接收约三天的新事件。

升级后，触发器也会为较早的 n8n 版本创建的订阅续期，只要它们尚未过期。如果工作流在升级前就停止接收事件，请取消发布后再重新发布。如果你搭建了一个定时工作流来续订订阅或重新发布触发器工作流，请在升级后取消发布该触发器工作流并重新发布，之后你就可以取消发布那个定时工作流了。

从 n8n 2.45.1 起，生命周期通知（`reauthorizationRequired` 和 `subscriptionRemoved`）不再作为条目进入工作流。在 n8n 2.45.1 之前，每条生命周期通知都会启动一次执行。如果你的工作流用一个基于 `lifecycleEvent` 的 [If](/integrations/builtin/core-nodes/n8n-nodes-base-if/) 节点过滤它们，升级后可以移除该分支。

只有你的 n8n 实例可访问时续期才能进行。如果订阅在 n8n 宕机或不可访问时过期，触发器会停止接收事件。请取消发布工作流再重新发布以重建订阅。

对没有存储订阅密钥（subscription secret）的工作流（例如静态数据丢失或工作流被导入之后），触发器不会为其续订订阅。订阅会过期，触发器停止接收事件。实例日志会显示 `Microsoft Teams Trigger: skipped lifecycle notifications: no stored secret, republish the workflow`。要修复，请取消发布工作流再重新发布。

续期也可能因其他原因失败，例如 Microsoft Graph 速率限制、刷新令牌过期或同意被撤销。触发器不会重试，工作流也不会显示失败的执行。实例日志会显示以下行之一：

* `Microsoft Teams Trigger: failed to renew subscription`
* `Microsoft Teams Trigger: failed to re-create subscription`（从 n8n 2.47.0 和 n8n 3.1.0 起为 `Microsoft Teams Trigger: failed to create subscription`）
* `Microsoft Teams Trigger: failed to list subscriptions or resolve resources, skipped re-create`

如果订阅过期前没有任何一次续期成功，触发器就会停止接收事件。如果触发器无法重建某个订阅，说明该资源的事件接收已经停止。

刷新令牌过期时，请重新连接凭据。同意被撤销时，需要 Microsoft Entra 管理员先重新授予同意，然后你再重新连接 OAuth2 凭据。如果你在 n8n 2.45.0 之前连接了凭据，重新连接时还会请求 `TeamMember.Read.All`，它需要管理员同意，见[所需作用域](#required-scopes)。然后取消发布工作流再重新发布以重建订阅。

在默认日志设置下，这些日志行不包含工作流 ID 或错误消息。如果你自托管 n8n，请把 `N8N_LOG_FORMAT` 设为 `json` 以包含它们。更多信息参见[日志环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/logs/)。

如果触发器停止接收事件而你在日志里找不到上述任何一行，请取消发布工作流再重新发布。

### 每个被监控资源一个订阅

:::note
**功能可用性**

Microsoft Teams Trigger 节点的订阅清理从 n8n 2.47.0 和 n8n 3.1.0 起可用。n8n 3.0.x 不包含该功能。
:::

从 n8n 2.47.0 和 n8n 3.1.0 起，Microsoft Teams Trigger 节点会为它监控的每个资源（例如一个团队或一个频道）保留一个 Microsoft Graph 订阅。它还会移除不需要的订阅：

* 发布工作流时，触发器为每个资源保留或创建一个订阅，并移除它为该工作流遗留的其他所有订阅，例如发布失败留下的残留或重复项。
* 取消发布工作流时，触发器会移除它的所有订阅。
* 当续期发现问题时，触发器也会清理订阅。问题指 Microsoft Graph 已移除的订阅、触发器不认识的订阅，或一次失败的续期。

在 n8n 2.47.0 之前和 n8n 3.0.x 中，取消发布工作流可能留下订阅残留。残留订阅可能导致 [Microsoft Graph 订阅上限错误](#microsoft-graph-订阅上限错误)。

开启 **Watch All Teams** 或 **Watch All Channels** 时，触发器只有在自己清理订阅时才会订阅发布工作流之后创建的团队和频道。没有发现问题的续期不会添加新的团队或频道。要确保触发器监控新的团队或频道，请取消发布工作流再重新发布。

### Microsoft Graph 订阅上限错误

Microsoft Graph 对某些类型的订阅限制为每个 Microsoft 账户一个。例如，每个团队只允许一个 **New Channel** 订阅。使用 **Service Principal (App-Only)** 凭据时，上限改为按每个应用注册计算。

Microsoft 的配额表按每个应用和团队给出该上限。对于用 OAuth2 凭据创建的订阅，Microsoft Graph 把它应用到已登录账户，其错误消息会指明该账户。

从 n8n 2.47.0 和 n8n 3.1.0 起，超过该上限的发布或测试监听会失败并报以下错误之一：

* 使用 OAuth2 凭据时：`Microsoft Graph allows only one subscription of this kind per Microsoft account`
* 使用 **Service Principal (App-Only)** 凭据时：`Microsoft Graph allows only one subscription of this kind per app registration`

原因是另一个工作流或 n8n 实例在用相同的 Microsoft 账户或应用注册监控同一个团队、频道或聊天。订阅残留（例如已删除工作流留下的）同样计入。当你监听测试事件时，同一工作流的已发布版本也计入。

要解决该错误，请执行以下操作之一后重试：

* 取消发布用相同 Microsoft 账户或应用注册监控同一团队、频道或聊天的另一个工作流。如果错误出现在监听测试事件时，请取消发布同一个工作流。
* 如果没有已发布的工作流在使用旧订阅，最多等三天让它过期。已发布的工作流会续订其订阅，因此只要还有工作流在监控该团队，等待就没有用。
* 使用用另一个 Microsoft 账户连接的独立凭据。使用 **Service Principal (App-Only)** 凭据时，请使用用另一个应用注册连接的独立凭据。

在 n8n 2.47.0 之前和 n8n 3.0.x 中，发布失败会显示 Microsoft Graph 的错误原文，其中包含 `has reached its limit of '1'`。使用 **Service Principal (App-Only)** 凭据时，则会报缺少权限的消息。

### 什么时候需要取消发布并重新发布工作流

从 n8n 2.47.0 和 n8n 3.1.0 起，Microsoft Teams Trigger 节点会清理自己的订阅。但在以下情况，你仍需要[取消发布工作流](/build/understand-workflows/save-and-publish-workflows/#how-to-unpublish-a-workflow)并重新发布一次：

**升级后触发器收不到事件**。在 n8n 2.47.0 之前或 n8n 3.0.x 中发布的工作流，可能保留一个触发器无法使用的订阅。触发器不会自行替换该订阅。订阅过期后，触发器仍然收不到事件。要修复，请取消发布工作流再重新发布。从 n8n 2.50.0 和 n8n 3.4.0 起，如果你自托管 n8n 并把 `N8N_USE_WORKFLOW_PUBLICATION_SERVICE` 设为 `false`，重启 n8n 也会替换该订阅。n8n 3.0.x 到 3.3.x 不包含该行为。发布服务默认开启。

**你用另一个 Microsoft 账户重新连接了凭据**。如果你用另一个 Microsoft 账户重新连接凭据而不改动触发器节点，工作流会继续接收来自前一账户订阅的事件，直到它们过期，最多三天。在你取消发布工作流并重新发布之后，触发器会忽略来自那些订阅的事件。

## 相关资源 <a id="related-resources"></a>

n8n 为 Microsoft Teams 提供了一个应用节点。更多信息参见 [Microsoft Teams 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftteams/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/microsoft-teams-trigger/)。

其 API 的详细信息参见 [Microsoft Teams 文档](https://learn.microsoft.com/en-us/graph/api/resources/teams-api-overview?view=graph-rest-1.0)。

## 常见问题

以下是 Microsoft Teams Trigger 节点的一些常见错误和问题，以及解决或排查它们的步骤。

### 繁忙的频道或聊天中部分消息不启动工作流

在繁忙的频道或聊天中，Microsoft Graph 可能在一次请求里发送多条消息的通知。在 n8n 2.48.5 之前以及 n8n 3.0.x 到 3.2.x 中，只有这些消息中的第一条会启动工作流。

修复已从 n8n 2.48.5、n8n 2.49.0 和 n8n 3.3.0 起提供。要解决该问题，请升级 n8n。

### 订阅的其他问题

如果发布工作流因 Microsoft Graph 订阅上限而失败，参见 [Microsoft Graph 订阅上限错误](#microsoft-graph-订阅上限错误)。

如果触发器收不到事件，参见[什么时候需要取消发布并重新发布工作流](#什么时候需要取消发布并重新发布工作流)。

