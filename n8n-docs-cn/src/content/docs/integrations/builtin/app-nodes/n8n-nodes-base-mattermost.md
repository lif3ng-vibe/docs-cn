---
title: "Mattermost"
---


了解如何在 n8n 中使用 Mattermost 节点。参考技术文档，把 Mattermost 节点集成到你的工作流中。

用 Mattermost 节点自动化 Mattermost 中的工作，并把 Mattermost 与其他应用集成。n8n 内置支持丰富的 Mattermost 功能，包括创建、删除和获取频道（channel）和用户，以及发布消息和添加回应（reaction）。

本页列出 Mattermost 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Mattermost 凭据](/integrations/builtin/credentials/mattermost/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Channel
  * Add a user to a channel
  * Create a new channel
  * Soft delete a channel
  * Get a page of members for a channel
  * Restores a soft deleted channel
  * Search for a channel
  * Get statistics for a channel
* Message
  * Soft delete a post, by marking the post as deleted in the database
  * Post a message into a channel
  * Post an ephemeral message into a channel
* Reaction
  * Add a reaction to a post.
  * Remove a reaction from a post
  * Get all the reactions to one or more posts
* User
  * Create a new user
  * Deactivates the user and revokes all its sessions by archiving its user object.
  * Retrieve all users
  * Get a user by email
  * Get a user by ID
  * Invite user to team

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Mattermost 节点的集成模板](https://n8n.io/integrations/mattermost)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Mattermost 的文档](https://api.mattermost.com/)。

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## Channel ID 字段报错 <a id="channel-id-field-error"></a>

如果你不是系统管理员，**Channel ID** 字段旁边可能会出现这样的错误：**there was a problem loading the parameter options from server: "Mattermost error response: You do not have the appropriate permissions.**

请让系统管理员为你授予 `post:channel` 权限。

## 查找频道 ID <a id="find-the-channel-id"></a>

在 Mattermost 中查找频道 ID 的方法：

1. 在左侧边栏中选择该频道。
2. 选择顶部的频道名称。
3. 选择 **View Info**。
