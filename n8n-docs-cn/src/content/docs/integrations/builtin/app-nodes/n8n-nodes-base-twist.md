---
title: "Twist"
---


了解如何在 n8n 中使用 Twist 节点。参考技术文档，把 Twist 节点集成到你的工作流中。

用 Twist 节点自动化 Twist 中的工作，并把 Twist 与其他应用集成。n8n 内置支持丰富的 Twist 功能，包括在频道（channel）中创建会话（conversation），以及在线程（thread）上创建和删除评论。

本页列出 Twist 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Twist 凭据](/integrations/builtin/credentials/twist/)。
:::

## 操作 <a id="operations"></a>

* Channel
  * Archive a channel
  * Initiates a public or private channel-based conversation
  * Delete a channel
  * Get information about a channel
  * Get all channels
  * Unarchive a channel
  * Update a channel
* Comment
  * Create a new comment to a thread
  * Delete a comment
  * Get information about a comment
  * Get all comments
  * Update a comment
* Message Conversation
  * Create a message in a conversation
  * Delete a message in a conversation
  * Get a message in a conversation
  * Get all messages in a conversation
  * Update a message in a conversation
* Thread
  * Create a new thread in a channel
  * Delete a thread
  * Get information about a thread
  * Get all threads
  * Update a thread

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Twist 节点的集成模板](https://n8n.io/integrations/twist)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 获取 User ID <a id="get-the-user-id"></a>

获取某个用户的 User ID：

1. 打开 **Team** 标签页。
2. 选择一个用户的头像。
3. 复制 Twist URL 中 `/u/` 之后的那串字符。该字符串就是 User ID。例如，如果 URL 是 `https://twist.com/a/4qw45/people/u/475370`，那么 User ID 就是 `475370`。
