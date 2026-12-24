---
title: "Stripe"
---


了解如何在 n8n 中使用 Stripe 节点。参考技术文档，把 Stripe 节点集成到你的工作流中。

用 Stripe 节点自动化 Stripe 中的工作，并把 Stripe 与其他应用集成。n8n 内置支持丰富的 Stripe 功能，包括获取余额、创建扣费（charge）和计量事件（meter event），以及删除客户。

本页列出 Stripe 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Stripe 凭据](/integrations/builtin/credentials/stripe/)。
:::

## 操作 <a id="operations"></a>

* Balance
  * Get a balance
* Charge
  * Create a charge
  * Get a charge
  * Get all charges
  * Update a charge
* Coupon
  * Create a coupon
  * Get all coupons
* Customer
  * Create a customer
  * Delete a customer
  * Get a customer
  * Get all customers
  * Update a customer
* Customer Card
  * Add a customer card
  * Get a customer card
  * Remove a customer card
* Meter Event
  * Create a meter event
* Source
  * Create a source
  * Delete a source
  * Get a source
* Token
  * Create a token

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Stripe 节点的集成模板](https://n8n.io/integrations/stripe)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
