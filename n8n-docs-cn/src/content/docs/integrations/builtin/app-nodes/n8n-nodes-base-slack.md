---
title: "Slack"
---


了解如何在 n8n 中使用 Slack 节点。参考技术文档，把 Slack 节点集成到你的工作流中。

用 Slack 节点自动化 Slack 中的工作，并把 Slack 与其他应用集成。n8n 内置支持丰富的 Slack 功能，包括创建、归档和关闭频道，获取用户和文件，以及删除消息。

本页列出 Slack 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Slack 凭据](/integrations/builtin/credentials/slack/)。
:::

:::note
**AI 工具调用中的人在回路**

此节点可用作 AI 智能体工具调用的人工审核步骤。以这种方式配置时，AI 智能体会在执行需要监督的工具前暂停，并通过该服务请求人工批准。更多信息参见 [AI 工具调用中的人在回路](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)。
:::

## 操作 <a id="operations"></a>

* **Channel**
  * **Archive**：归档频道。
  * **Close**：关闭单聊或多人单聊。
  * **Create**：创建基于频道的公开或私密会话（conversation）。
  * **Get**：获取频道信息。
  * **Get Many**：获取 Slack 中频道的列表。
  * **History**：获取频道的消息与事件历史。
  * **Invite**：邀请用户加入频道。
  * **Join**：加入已有频道。
  * **Kick**：将用户移出频道。
  * **Leave**：退出频道。
  * **Member**：列出频道的成员。
  * **Open**：打开或恢复单聊或多人单聊。
  * **Rename**：重命名频道。
  * **Replies**：获取发布到频道的消息串（thread）。
  * **Sets purpose**：设置频道的说明（purpose）。
  * **Sets topic**：设置频道的主题（topic）。
  * **Unarchive**：取消归档频道。
* **File**
  * **Get**：获取文件。
  * **Get Many**：获取并筛选团队的文件。
  * **Upload**：创建或上传已有文件。
* **Message**
  * **Delete**：删除消息。
  * **Get permalink**：获取消息的永久链接（permalink）。
  * **Search**：搜索消息。
  * **Send**：发送消息。
  * **Send and Wait for Response**：发送消息并等待收件人响应后再继续。审批人也可以直接在 Slack 中响应。更多信息参见 [Slack 内审批](/integrations/builtin/app-nodes/n8n-nodes-base-slack/approvals/)。
  * **Update**：更新消息。
* **Reaction**
  * **Add**：为消息添加表情回应（reaction）。
  * **Get**：获取消息的表情回应。
  * **Remove**：移除消息上的表情回应。
* **Star**
  * **Add**：为条目添加星标。
  * **Delete**：移除条目上的星标。
  * **Get Many**：获取当前已验证用户的星标列表。
* **User**
  * **Get**：获取用户信息。
  * **Get Many**：获取用户列表。
  * **Get User's Profile**：获取用户资料。
  * **Get User's Status**：获取用户状态。
  * **Update User's Profile**：更新用户资料。
* **User Group**
  * **Create**：创建用户组。
  * **Disable**：停用用户组。
  * **Enable**：启用用户组。
  * **Get Many**：获取用户组列表。
  * **Update**：更新用户组。

## 消息搜索与版本特定行为 <a id="message-search-and-version-specific-behavior"></a>

### 搜索消息 <a id="search-messages"></a>

节点版本 2.7 及以上在 **Message > Search** 操作中使用[实时搜索 API](https://docs.slack.dev/apis/web-api/real-time-search-api/)（`assistant.search.context`）。节点版本 2.6 及以下使用已弃用的 [`search.messages`](https://api.slack.com/methods/search.messages) 端点。n8n 按节点版本进行区分，因此该变更不影响使用节点版本 2.6 及以下的现有工作流。

在节点版本 2.7 及以上：

* **新选项**：**Channel Types**（公开、私密、群组 DM、DM）、**After** 和 **Before**（日期过滤），以及 **Keyword Search Only**（禁用语义搜索）。
* **语义搜索**：默认情况下，Slack 可能会对疑问式查询（例如以疑问词开头或以问号结尾的查询）应用语义搜索，因此结果并不总是严格的字面关键词匹配。启用 **Keyword Search Only** 可强制字面匹配。语义排序需要 Slack AI（付费套餐）。
* **Limit**：节点版本 2.7 及以上移除了 **Return All**，只保留 **Limit**，上限为 50。该端点每次请求返回 20 个结果，并且有严格的速率限制（每个用户每分钟约 10 次请求），因此并不适合穷举式检索。节点版本 2.6 及以下保留 **Return All**。
* **Authentication**：该端点需要用户令牌（user token），因此请使用 OAuth2，或在 Access Token 身份验证方式下提供用户令牌。机器人令牌（bot token）无法调用该端点，且 Slack 应用必须启用 AI 功能。如果你使用 OAuth2，请重新连接已有凭据，以获取新的 `search:read.*` 权限范围。
* **Output fields**：结果改用 `content`、`message_ts`、`channel_id`、`channel_name` 和 `author_name`，取代之前的 `text`、`ts`、`channel` 和 `username`。

### Custom Bot Profile Photo <a id="custom-bot-profile-photo"></a>

从节点版本 2.6 起，**Message > Send** 的选项 **Custom Bot Profile Photo**（自定义图标或 emoji）仅在使用 **Access Token** 身份验证时可用，OAuth2 不支持。它依赖 `chat:write.customize` 权限范围，这是仅限机器人令牌（bot token）使用的权限范围，OAuth2 的用户令牌路径无法使用。节点版本 2.5 及以下在 OAuth2 下仍会显示该选项，但 Slack 会忽略它。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Slack 节点的集成模板](https://n8n.io/integrations/slack)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Slack 的文档](https://api.slack.com/)。

## 所需权限范围 <a id="required-scopes"></a>

为 [Slack 凭据](/integrations/builtin/credentials/slack/)创建 Slack 应用后，你必须为该 Slack 应用添加适当的权限范围（scope），此节点才能正常工作。先从 [Scopes | Slack 凭据](/integrations/builtin/credentials/slack/#scopes)页面列出的权限范围开始。

如果这些权限范围不够用，可以用下面的表格查找你要使用的资源和操作，然后按照链接前往 Slack 的 API 文档，找到正确的权限范围。

| **资源** | **操作**                   | **Slack API 方法**                                                                                                                                                                                                                                           |
| ------------ | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Channel      | Archive                    | [conversations.archive](https://api.slack.com/methods/conversations.archive)                                                                                                                                                                                 |
| Channel      | Close                      | [conversations.close](https://api.slack.com/methods/conversations.close)                                                                                                                                                                                     |
| Channel      | Create                     | [conversations.create](https://api.slack.com/methods/conversations.create)                                                                                                                                                                                   |
| Channel      | Get                        | [conversations.info](https://api.slack.com/methods/conversations.info)                                                                                                                                                                                       |
| Channel      | Get Many                   | [conversations.list](https://api.slack.com/methods/conversations.list)                                                                                                                                                                                       |
| Channel      | History                    | [conversations.history](https://api.slack.com/methods/conversations.history)                                                                                                                                                                                 |
| Channel      | Invite                     | [conversations.invite](https://api.slack.com/methods/conversations.invite)                                                                                                                                                                                   |
| Channel      | Join                       | [conversations.join](https://api.slack.com/methods/conversations.join)                                                                                                                                                                                       |
| Channel      | Kick                       | [conversations.kick](https://api.slack.com/methods/conversations.kick)                                                                                                                                                                                       |
| Channel      | Leave                      | [conversations.leave](https://api.slack.com/methods/conversations.leave)                                                                                                                                                                                     |
| Channel      | Member                     | [conversations.members](https://api.slack.com/methods/conversations.members)                                                                                                                                                                                 |
| Channel      | Open                       | [conversations.open](https://api.slack.com/methods/conversations.open)                                                                                                                                                                                       |
| Channel      | Rename                     | [conversations.rename](https://api.slack.com/methods/conversations.rename)                                                                                                                                                                                   |
| Channel      | Replies                    | [conversations.replies](https://api.slack.com/methods/conversations.replies)                                                                                                                                                                                 |
| Channel      | Set Purpose                | [conversations.setPurpose](https://api.slack.com/methods/conversations.setPurpose)                                                                                                                                                                           |
| Channel      | Set Topic                  | [conversations.setTopic](https://api.slack.com/methods/conversations.setTopic)                                                                                                                                                                               |
| Channel      | Unarchive                  | [conversations.unarchive](https://api.slack.com/methods/conversations.unarchive)                                                                                                                                                                             |
| File         | Get                        | [files.info](https://api.slack.com/methods/files.info)                                                                                                                                                                                                       |
| File         | Get Many                   | [files.list](https://api.slack.com/methods/files.list)                                                                                                                                                                                                       |
| File         | Upload                     | [files.upload](https://api.slack.com/methods/files.upload)                                                                                                                                                                                                   |
| Message      | Delete                     | [chat.delete](https://api.slack.com/methods/chat.delete)                                                                                                                                                                                                     |
| Message      | Get Permalink              | [chat.getPermalink](https://api.slack.com/methods/chat.getPermalink)                                                                                                                                                                                         |
| Message      | Search                     | 节点版本 2.7 及以上：[assistant.search.context](https://docs.slack.dev/reference/methods/assistant.search.context)（实时搜索 API）。节点版本 2.6 及以下：[search.messages](https://api.slack.com/methods/search.messages)（已弃用）。 |
| Message      | Send                       | [chat.postMessage](https://api.slack.com/methods/chat.postMessage)                                                                                                                                                                                           |
| Message      | Send and Wait for Response | [chat.postMessage](https://api.slack.com/methods/chat.postMessage)                                                                                                                                                                                           |
| Message      | Update                     | [chat.update](https://api.slack.com/methods/chat.update)                                                                                                                                                                                                     |
| Reaction     | Add                        | [reactions.add](https://api.slack.com/methods/reactions.add)                                                                                                                                                                                                 |
| Reaction     | Get                        | [reactions.get](https://api.slack.com/methods/reactions.get)                                                                                                                                                                                                 |
| Reaction     | Remove                     | [reactions.remove](https://api.slack.com/methods/reactions.remove)                                                                                                                                                                                           |
| Star         | Add                        | [stars.add](https://api.slack.com/methods/stars.add)                                                                                                                                                                                                         |
| Star         | Delete                     | [stars.remove](https://api.slack.com/methods/stars.remove)                                                                                                                                                                                                   |
| Star         | Get Many                   | [stars.list](https://api.slack.com/methods/stars.list)                                                                                                                                                                                                       |
| User         | Get                        | [users.info](https://api.slack.com/methods/users.info)                                                                                                                                                                                                       |
| User         | Get Many                   | [users.list](https://api.slack.com/methods/users.list)                                                                                                                                                                                                       |
| User         | Get User's Profile         | [users.profile.get](https://api.slack.com/methods/users.profile.get)                                                                                                                                                                                         |
| User         | Get User's Status          | [users.getPresence](https://api.slack.com/methods/users.getPresence)                                                                                                                                                                                         |
| User         | Update User's Profile      | [users.profile.set](https://api.slack.com/methods/users.profile.set)                                                                                                                                                                                         |
| User Group   | Create                     | [usergroups.create](https://api.slack.com/methods/usergroups.create)                                                                                                                                                                                         |
| User Group   | Disable                    | [usergroups.disable](https://api.slack.com/methods/usergroups.disable)                                                                                                                                                                                       |
| User Group   | Enable                     | [usergroups.enable](https://api.slack.com/methods/usergroups.enable)                                                                                                                                                                                         |
| User Group   | Get Many                   | [usergroups.list](https://api.slack.com/methods/usergroups.list)                                                                                                                                                                                             |
| User Group   | Update                     | [usergroups.update](https://api.slack.com/methods/usergroups.update)                                                                                                                                                                                         |

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
