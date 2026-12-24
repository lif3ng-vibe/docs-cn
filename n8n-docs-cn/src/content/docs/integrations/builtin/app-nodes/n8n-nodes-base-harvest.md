---
title: "Harvest"
---


了解如何在 n8n 中使用 Harvest 节点。参考技术文档，把 Harvest 节点集成到你的工作流中。

用 Harvest 节点自动化 Harvest 中的工作，并把 Harvest 与其他应用集成。n8n 内置支持丰富的 Harvest 功能，包括创建、更新、删除和获取客户（client）、联系人（contact）、发票（invoice）、任务（task）、支出（expense）、用户（user）和项目（project）。

本页列出 Harvest 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Harvest 凭据](/integrations/builtin/credentials/harvest/)。
:::

## 操作 <a id="operations"></a>

* Client
  * Create a client
  * Delete a client
  * Get data of a client
  * Get data of all clients
  * Update a client
* Company
  * Retrieves the company for the currently authenticated user
* Contact
  * Create a contact
  * Delete a contact
  * Get data of a contact
  * Get data of all contacts
  * Update a contact
* Estimate
  * Create an estimate
  * Delete an estimate
  * Get data of an estimate
  * Get data of all estimates
  * Update an estimate
* Expense
  * Get data of an expense
  * Get data of all expenses
  * Create an expense
  * Update an expense
  * Delete an expense
* Invoice
  * Get data of an invoice
  * Get data of all invoices
  * Create an invoice
  * Update an invoice
  * Delete an invoice
* Project
  * Create a project
  * Delete a project
  * Get data of a project
  * Get data of all projects
  * Update a project
* Task
  * Create a task
  * Delete a task
  * Get data of a task
  * Get data of all tasks
  * Update a task
* Time Entries
  * Create a time entry using duration
  * Create a time entry using start and end time
  * Delete a time entry
  * Delete a time entry's external reference.
  * Get data of a time entry
  * Get data of all time entries
  * Restart a time entry
  * Stop a time entry
  * Update a time entry
* User
  * Create a user
  * Delete a user
  * Get data of a user
  * Get data of all users
  * Get data of authenticated user
  * Update a user

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Harvest 节点的集成模板](https://n8n.io/integrations/harvest)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
