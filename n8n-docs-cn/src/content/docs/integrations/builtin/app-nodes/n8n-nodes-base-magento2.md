---
title: "Magento 2"
---


了解如何在 n8n 中使用 Magento 2 节点。参考技术文档，把 Magento 2 节点集成到你的工作流中。

用 Magento 2 节点自动化 Magento 2 中的工作，并把 Magento 2 与其他应用集成。n8n 内置支持丰富的 Magento 2 功能，包括创建、更新、删除和获取客户（customer）、发票（invoice）、订单（order）和项目。

本页列出 Magento 2 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Magento 2 凭据](/integrations/builtin/credentials/magento2/)。
:::

## 操作 <a id="operations"></a>

* Customer
  * Create a new customer
  * Delete a customer
  * Get a customer
  * Get all customers
  * Update a customer
* Invoice
  * Create an invoice
* Order
  * Cancel an order
  * Get an order
  * Get all orders
  * Ship an order
* Product
  * Create a product
  * Delete a product
  * Get a product
  * Get all products
  * Update a product

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Magento 2 节点的集成模板](https://n8n.io/integrations/magento-2)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
