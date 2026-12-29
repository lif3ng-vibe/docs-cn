---
title: "Wekan"
---


了解如何在 n8n 中使用 Wekan 节点。参考技术文档，把 Wekan 节点集成到你的工作流中。

用 Wekan 节点自动化 Wekan 中的工作，并把 Wekan 与其他应用集成。n8n 内置支持广泛的 Wekan 功能，包括创建、更新、删除和获取看板与卡片。

本页列出 Wekan 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Wekan 凭据](/integrations/builtin/credentials/wekan/)。
:::

## 操作 <a id="operations"></a>

* Board
  * Create a new board
  * Delete a board
  * Get the data of a board
  * Get all user boards
* Card
  * Create a new card
  * Delete a card
  * Get a card
  * Get all cards
  * Update a card
* Card Comment
  * Create a comment on a card
  * Delete a comment from a card
  * Get a card comment
  * Get all card comments
* Checklist
  * Create a new checklist
  * Delete a checklist
  * Get the data of a checklist
  * Returns all checklists for the card
* Checklist Item
  * Delete a checklist item
  * Get a checklist item
  * Update a checklist item
* List
  * Create a new list
  * Delete a list
  * Get the data of a list
  * Get all board lists

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Wekan 节点的集成模板](https://n8n.io/integrations/wekan)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 加载节点的全部参数 <a id="load-all-the-parameters-for-the-node"></a>

要加载全部参数（例如 Author ID），你需要给该用户授予管理员权限。如何修改权限参见 [Wekan 文档](https://github.com/wekan/wekan/wiki/Features#members-click-member-initials-or-avatar--permissions-adminnormalcomment-only)。
