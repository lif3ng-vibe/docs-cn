---
title: "Discourse"
---


了解如何在 n8n 中使用 Discourse 节点。参考技术文档，把 Discourse 节点集成到你的工作流中。

用 Discourse 节点自动化 Discourse 中的工作，并把 Discourse 与其他应用集成。n8n 内置支持丰富的 Discourse 功能，包括创建、获取、更新和删除分类（category）、组（group）、帖子（post）和用户。

本页列出 Discourse 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Discourse 凭据](/integrations/builtin/credentials/discourse/)。
:::

## 操作 <a id="operations"></a>

* Category
  * Create a category
  * Get all categories
  * Update a category
* Group
  * Create a group
  * Get a group
  * Get all groups
  * Update a group
* Post
  * Create a post
  * Get a post
  * Get all posts
  * Update a post
* User
  * Create a user
  * Get a user
  * Get all users
* User Group
  * Create a user to group
  * Remove user from group

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Discourse 节点的集成模板](https://n8n.io/integrations/discourse)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
