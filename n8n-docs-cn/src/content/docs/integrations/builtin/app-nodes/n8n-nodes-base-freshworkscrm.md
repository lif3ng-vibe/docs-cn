---
title: "Freshworks CRM"
---


了解如何在 n8n 中使用 Freshworks CRM 节点。参考技术文档，把 Freshworks CRM 节点集成到你的工作流中。

用 Freshworks CRM 节点自动化 Freshworks CRM 中的工作，并把 Freshworks CRM 与其他应用集成。n8n 内置支持丰富的 Freshworks CRM 功能，包括创建、更新、删除和检索客户账户（account）、预约（appointment）、联系人（contact）、交易（deal）、备注（note）、销售活动等。

本页列出 Freshworks CRM 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Freshworks CRM 凭据](/integrations/builtin/credentials/freshworkscrm/)。
:::

## 操作 <a id="operations"></a>

* Account
  * Create an account
  * Delete an account
  * Retrieve an account
  * Retrieve all accounts
  * Update an account
* Appointment
  * Create an appointment
  * Delete an appointment
  * Retrieve an appointment
  * Retrieve all appointments
  * Update an appointment
* Contact
  * Create a contact
  * Delete a contact
  * Retrieve a contact
  * Retrieve all contacts
  * Update a contact
* Deal
  * Create a deal
  * Delete a deal
  * Retrieve a deal
  * Retrieve all deals
  * Update a deal
* Note
  * Create a note
  * Delete a note
  * Update a note
* Sales Activity
  * Retrieve a sales activity
  * Retrieve all sales activities
* Task
  * Create a task
  * Delete a task
  * Retrieve a task
  * Retrieve all tasks
  * Update a task

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Freshworks CRM 节点的集成模板](https://n8n.io/integrations/freshworks-crm)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
