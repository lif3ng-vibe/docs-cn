---
title: "monday.com"
---


了解如何在 n8n 中使用 monday.com 节点。参考技术文档，把 monday.com 节点集成到你的工作流中。

用 monday.com 节点自动化 monday.com 中的工作，并把 monday.com 与其他应用集成。n8n 内置支持广泛的 monday.com 功能，包括创建新看板，以及添加、删除和获取看板上的条目。

本页列出 monday.com 节点支持的操作，并提供更多资源的链接。

:::note
**功能可用性**

monday.com 节点自 n8n 1.22.6 起可用。
:::

:::note
**凭据**

身份验证的设置指引参见 [monday.com 凭据](/integrations/builtin/credentials/mondaycom/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Board
  * Archive a board
  * Create a new board
  * Get a board
  * Get all boards
* Board Column
  * Create a new column
  * Get all columns
* Board Group
  * Delete a group in a board
  * Create a group in a board
  * Get list of groups in a board
* Board Item
  * Add an update to an item.
  * Change a column value for a board item
  * Change multiple column values for a board item
  * Create an item in a board's group
  * Delete an item
  * Get an item
  * Get all items
  * Get items by column value
  * Move item to group

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 monday.com 节点的集成模板](https://n8n.io/integrations/mondaycom)或[搜索全部模板](https://n8n.io/workflows/)

### 节点不支持你要用的操作时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果该节点不支持你要做的操作，可以用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
