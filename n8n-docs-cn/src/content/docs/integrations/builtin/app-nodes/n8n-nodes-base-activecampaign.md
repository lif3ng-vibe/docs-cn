---
title: "ActiveCampaign"
---


了解如何在 n8n 中使用 ActiveCampaign 节点。参考技术文档，把 ActiveCampaign 节点集成到你的工作流中。

用 ActiveCampaign 节点自动化 ActiveCampaign 中的工作，并把 ActiveCampaign 与其他应用集成。n8n 内置支持丰富的 ActiveCampaign 功能，包括创建、获取、更新和删除账户（account）、联系人（contact）、订单（order）、电商客户（e-commerce customer）、连接（connection）、列表（list）、标签（tag）与交易（deal）。

本页列出 ActiveCampaign 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [ActiveCampaign 凭据](/integrations/builtin/credentials/activecampaign/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Account
  * Create an account
  * Delete an account
  * Get data of an account
  * Get data of all accounts
  * Update an account
* Account Contact
  * Create an association
  * Delete an association
  * Update an association
* Contact
  * Create a contact
  * Delete a contact
  * Get data of a contact
  * Get data of all contact
  * Update a contact
* Contact List
  * Add contact to a list
  * Remove contact from a list
* Contact Tag
  * Add a tag to a contact
  * Remove a tag from a contact
* Connection
  * Create a connection
  * Delete a connection
  * Get data of a connection
  * Get data of all connections
  * Update a connection
* Deal
  * Create a deal
  * Delete a deal
  * Get data of a deal
  * Get data of all deals
  * Update a deal
  * Create a deal note
  * Update a deal note
* E-commerce Order
  * Create a order
  * Delete a order
  * Get data of a order
  * Get data of all orders
  * Update a order
* E-Commerce Customer
  * Create a E-commerce Customer
  * Delete a E-commerce Customer
  * Get data of a E-commerce Customer
  * Get data of all E-commerce Customer
  * Update a E-commerce Customer
* E-commerce Order Products
  * Get data of all order products
  * Get data of a ordered product
  * Get data of an order's products
* List
  * Get all lists
* Tag
  * Create a tag
  * Delete a tag
  * Get data of a tag
  * Get data of all tags
  * Update a tag

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 ActiveCampaign 节点的集成模板](https://n8n.io/integrations/activecampaign)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
