---
title: "Help Scout"
---


了解如何在 n8n 中使用 Help Scout 节点。参考技术文档，把 Help Scout 节点集成到你的工作流中。

用 Help Scout 节点自动化 Help Scout 中的工作，并把 Help Scout 与其他应用集成。n8n 内置支持丰富的 Help Scout 功能，包括创建、更新、删除和获取会话（conversation）和客户（customer）。

本页列出 Help Scout 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Help Scout 凭据](/integrations/builtin/credentials/helpscout/)。
:::

## 操作 <a id="operations"></a>

* Conversation
  * Create a new conversation
  * Delete a conversation
  * Get a conversation
  * Get all conversations
* Customer
  * Create a new customer
  * Get a customer
  * Get all customers
  * Get customer property definitions
  * Update a customer
* Mailbox
  * Get data of a mailbox
  * Get all mailboxes
* Thread
  * Create a new chat thread
  * Get all chat threads

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Help Scout 节点的集成模板](https://n8n.io/integrations/helpscout)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
