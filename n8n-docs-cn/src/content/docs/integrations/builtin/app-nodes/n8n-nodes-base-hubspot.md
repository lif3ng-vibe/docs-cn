---
title: "HubSpot"
---


了解如何在 n8n 中使用 HubSpot 节点。参考技术文档，把 HubSpot 节点集成到你的工作流中。

用 HubSpot 节点自动化 HubSpot 中的工作，并把 HubSpot 与其他应用集成。n8n 内置支持丰富的 HubSpot 功能，包括创建、更新、删除和获取联系人（contact）、交易（deal）、列表、互动记录（engagement）和公司（company）。

本页列出 HubSpot 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [HubSpot 凭据](/integrations/builtin/credentials/hubspot/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Contact
  * Create/Update a contact
  * Delete a contact
  * Get a contact
  * Get all contacts
  * Get recently created/updated contacts
  * Search contacts
* Contact List
  * Add contact to a list
  * Remove a contact from a list
* Company
  * Create a company
  * Delete a company
  * Get a company
  * Get all companies
  * Get recently created companies
  * Get recently modified companies
  * Search companies by domain
  * Update a company
* Deal
  * Create a deal
  * Delete a deal
  * Get a deal
  * Get all deals
  * Get recently created deals
  * Get recently modified deals
  * Search deals
  * Update a deal
* Engagement
  * Create an engagement
  * Delete an engagement
  * Get an engagement
  * Get all engagements
* Form
  * Get all fields from a form
  * Submit data to a form
* Ticket
  * Create a ticket
  * Delete a ticket
  * Get a ticket
  * Get all tickets
  * Update a ticket

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 HubSpot 节点的集成模板](https://n8n.io/integrations/hubspot)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
