---
title: "Invoice Ninja"
---


了解如何在 n8n 中使用 Invoice Ninja 节点。参考技术文档，把 Invoice Ninja 节点集成到你的工作流中。

用 Invoice Ninja 节点自动化 Invoice Ninja 中的工作，并把 Invoice Ninja 与其他应用集成。n8n 内置支持丰富的 Invoice Ninja 功能，包括创建、更新、删除和获取客户（client）、支出（expense）、发票（invoice）、付款（payment）和报价单（quote）。

本页列出 Invoice Ninja 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Invoice Ninja 凭据](/integrations/builtin/credentials/invoiceninja/)。
:::

## 操作 <a id="operations"></a>

* Client
  * Create a new client
  * Delete a client
  * Get data of a client
  * Get data of all clients
* Expense
  * Create a new expense
  * Delete an expense
  * Get data of an expense
  * Get data of all expenses
* Invoice
  * Create a new invoice
  * Delete a invoice
  * Email an invoice
  * Get data of a invoice
  * Get data of all invoices
* Payment
  * Create a new payment
  * Delete a payment
  * Get data of a payment
  * Get data of all payments
* Quote
  * Create a new quote
  * Delete a quote
  * Email an quote
  * Get data of a quote
  * Get data of all quotes
* Task
  * Create a new task
  * Delete a task
  * Get data of a task
  * Get data of all tasks

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Invoice Ninja 节点的集成模板](https://n8n.io/integrations/invoice-ninja)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
