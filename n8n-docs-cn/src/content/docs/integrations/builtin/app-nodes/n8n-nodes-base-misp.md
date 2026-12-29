---
title: "MISP"
---


了解如何在 n8n 中使用 MISP 节点。参考技术文档，把 MISP 节点集成到你的工作流中。

用 MISP 节点自动化 MISP 中的工作，并把 MISP 与其他应用集成。n8n 内置支持广泛的 MISP 功能，包括创建、更新、删除和获取事件（event）、订阅源（feed）与组织（organisation）。

本页列出 MISP 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [MISP 凭据](/integrations/builtin/credentials/misp/)。
:::

## 操作 <a id="operations"></a>

* Attribute
  * Create
  * Delete
  * Get
  * Get All
  * Search
  * Update
* Event
  * Create
  * Delete
  * Get
  * Get All
  * Publish
  * Search
  * Unpublish
  * Update
* Event Tag
  * Add
  * Remove
* Feed
  * Create
  * Disable
  * Enable
  * Get
  * Get All
  * Update
* Galaxy
  * Delete
  * Get
  * Get All
* Noticelist
  * Get
  * Get All
* Object
  * Search
* Organisation
  * Create
  * Delete
  * Get
  * Get All
  * Update
* Tag
  * Create
  * Delete
  * Get All
  * Update
* User
  * Create
  * Delete
  * Get
  * Get All
  * Update
* Warninglist
  * Get
  * Get All

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 MISP 节点的集成模板](https://n8n.io/integrations/misp)或[搜索全部模板](https://n8n.io/workflows/)

### 节点不支持你要用的操作时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果该节点不支持你要做的操作，可以用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
