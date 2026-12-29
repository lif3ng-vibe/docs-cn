---
title: "Keap"
---


了解如何在 n8n 中使用 Keap 节点。参考技术文档，把 Keap 节点集成到你的工作流中。

用 Keap 节点自动化 Keap 中的工作，并把 Keap 与其他应用集成。n8n 内置支持丰富的 Keap 功能，包括创建、更新、删除和获取公司（company）、产品、电商订单、电子邮件和文件。

本页列出 Keap 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Keap 凭据](/integrations/builtin/credentials/keap/)。
:::

## 操作 <a id="operations"></a>

* Company
  * Create a company
  * Retrieve all companies
* Contact
  * Create/update a contact
  * Delete an contact
  * Retrieve an contact
  * Retrieve all contacts
* Contact Note
  * Create a note
  * Delete a note
  * Get a notes
  * Retrieve all notes
  * Update a note
* Contact Tag
  * Add a list of tags to a contact
  * Delete a contact's tag
  * Retrieve all contact's tags
* Ecommerce Order
  * Create an ecommerce order
  * Get an ecommerce order
  * Delete an ecommerce order
  * Retrieve all ecommerce orders
* Ecommerce Product
  * Create an ecommerce product
  * Delete an ecommerce product
  * Get an ecommerce product
  * Retrieve all ecommerce product
* Email
  * Create a record of an email sent to a contact
  * Retrieve all sent emails
  * Send Email
* File
  * Delete a file
  * Retrieve all files
  * Upload a file

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Keap 节点的集成模板](https://n8n.io/integrations/keap)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
