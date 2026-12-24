---
title: "Zoho CRM"
---


了解如何在 n8n 中使用 Zoho CRM 节点。参考技术文档，把 Zoho CRM 节点集成到你的工作流中。

用 Zoho CRM 节点自动化 Zoho CRM 中的工作，并把 Zoho CRM 与其他应用集成。n8n 内置支持广泛的 Zoho CRM 功能，包括创建和删除账户、联系人和交易。

本页列出 Zoho CRM 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Zoho CRM 凭据](/integrations/builtin/credentials/zoho/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Account
  * Create an account
  * Create a new record, or update the current one if it already exists (upsert)
  * Delete an account
  * Get an account
  * Get all accounts
  * Update an account
* Contact
  * Create a contact
  * Create a new record, or update the current one if it already exists (upsert)
  * Delete a contact
  * Get a contact
  * Get all contacts
  * Update a contact
* Deal
  * Create a deal
  * Create a new record, or update the current one if it already exists (upsert)
  * Delete a contact
  * Get a contact
  * Get all contacts
  * Update a contact
* Invoice
  * Create an invoice
  * Create a new record, or update the current one if it already exists (upsert)
  * Delete an invoice
  * Get an invoice
  * Get all invoices
  * Update an invoice
* Lead
  * Create a lead
  * Create a new record, or update the current one if it already exists (upsert)
  * Delete a lead
  * Get a lead
  * Get all leads
  * Get lead fields
  * Update a lead
* Product
  * Create a product
  * Create a new record, or update the current one if it already exists (upsert)
  * Delete a product
  * Get a product
  * Get all products
  * Update a product
* Purchase Order
  * Create a purchase order
  * Create a new record, or update the current one if it already exists (upsert)
  * Delete a purchase order
  * Get a purchase order
  * Get all purchase orders
  * Update a purchase order
* Quote
  * Create a quote
  * Create a new record, or update the current one if it already exists (upsert)
  * Delete a quote
  * Get a quote
  * Get all quotes
  * Update a quote
* Sales Order
  * Create a sales order
  * Create a new record, or update the current one if it already exists (upsert)
  * Delete a sales order
  * Get a sales order
  * Get all sales orders
  * Update a sales order
* Vendor
  * Create a vendor
  * Create a new record, or update the current one if it already exists (upsert)
  * Delete a vendor
  * Get a vendor
  * Get all vendors
  * Update a vendor

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Zoho CRM 节点的集成模板](https://n8n.io/integrations/zoho-crm)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
