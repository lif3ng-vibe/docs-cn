---
title: "Trello"
---


了解如何在 n8n 中使用 Trello 节点。参考技术文档，把 Trello 节点集成到你的工作流中。

用 Trello 节点自动化 Trello 中的工作，并把 Trello 与其他应用集成。n8n 内置支持丰富的 Trello 功能，包括创建和更新卡片（card），以及添加和移除成员。

本页列出 Trello 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Trello 凭据](/integrations/builtin/credentials/trello/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Attachment
  * Create a new attachment for a card
  * Delete an attachment
  * Get the data of an attachment
  * Returns all attachments for the card
* Board
  * Create a new board
  * Delete a board
  * Get the data of a board
  * Update a board
* Board Member
  * Add
  * Get All
  * Invite
  * Remove
* Card
  * Create a new card
  * Delete a card
  * Get the data of a card
  * Update a card
* Card Comment
  * Create a comment on a card
  * Delete a comment from a card
  * Update a comment on a card
* Checklist
  * Create a checklist item
  * Create a new checklist
  * Delete a checklist
  * Delete a checklist item
  * Get the data of a checklist
  * Returns all checklists for the card
  * Get a specific checklist on a card
  * Get the completed checklist items on a card
  * Update an item in a checklist on a card
* Label
  * Add a label to a card.
  * Create a new label
  * Delete a label
  * Get the data of a label
  * Returns all labels for the board
  * Remove a label from a card.
  * Update a label.
* List
  * Archive/Unarchive a list
  * Create a new list
  * Get the data of a list
  * Get all the lists
  * Get all the cards in a list
  * Update a list

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Trello 节点的集成模板](https://n8n.io/integrations/trello)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 查找 List ID <a id="find-the-list-id"></a>

1. 打开包含该列表（list）的 Trello 看板（board）。
2. 如果该列表中没有任何卡片，先向列表添加一张卡片。
3. 打开这张卡片，在 URL 末尾加上 `.json`，然后按回车。
4. 在 JSON 文件中，你会看到一个名为 `idList` 的字段。
5. 复制 `idList` 字段的内容，并粘贴到 n8n 的 \***List ID** 字段中。
