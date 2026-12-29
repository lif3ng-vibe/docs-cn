---
title: "Zendesk"
---


了解如何在 n8n 中使用 Zendesk 节点。参考技术文档，把 Zendesk 节点集成到你的工作流中。

用 Zendesk 节点自动化 Zendesk 中的工作，并把 Zendesk 与其他应用集成。n8n 内置支持广泛的 Zendesk 功能，包括创建和删除工单、用户和组织。

本页列出 Zendesk 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Zendesk 凭据](/integrations/builtin/credentials/zendesk/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Ticket
  * Create a ticket
  * Delete a ticket
  * Get a ticket
  * Get all tickets
  * Recover a suspended ticket
  * Update a ticket
* Ticket Field
  * Get a ticket field
  * Get all system and custom ticket fields
* User
  * Create a user
  * Delete a user
  * Get a user
  * Get all users
  * Get a user's organizations
  * Get data related to the user
  * Search users
  * Update a user
* Organization
  * Create an organization
  * Delete an organization
  * Count organizations
  * Get an organization
  * Get all organizations
  * Get data related to the organization
  * Update a organization

:::caution
**标签替换行为**

使用 Zendesk 节点的 "Update Ticket" 操作并在 `Tag Names or IDs` 字段中指定值时，工单上的整个标签列表**都会被替换**。由于 Zendesk API 默认处理标签更新的方式，未包含在更新中的任何标签都会从工单中移除。

**避免误删标签：**

* 先检索工单上已有的标签，与新标签合并后再更新。
* 或者，使用 HTTP Request 节点配合 Zendesk 的 `additional_tags` 属性来添加标签，且不移除现有标签。
* 你也可以调用工单的 `/tags` 端点来添加标签而不替换现有标签（[Zendesk 标签端点文档](https://developer.zendesk.com/api-reference/ticketing/ticket-management/tags/)）。

详情参见官方文档：[Adding tags to tickets without overwriting existing tags](https://developer.zendesk.com/documentation/ticketing/managing-tickets/adding-tags-to-tickets-without-overwriting-existing-tags/)。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Zendesk 节点的集成模板](https://n8n.io/integrations/zendesk)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
