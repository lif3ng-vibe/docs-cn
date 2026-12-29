---
title: "Google Books"
---


了解如何在 n8n 中使用 Google Books 节点。参考技术文档，把 Google Books 节点集成到你的工作流中。

用 Google Books 节点自动化 Google Books 中的工作，并把 Google Books 与其他应用集成。n8n 内置支持丰富的 Google Books 功能，包括为指定用户检索特定书架（bookshelf）资源、向书架添加图书卷（volume），以及获取图书卷。

本页列出 Google Books 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Google 凭据](/integrations/builtin/credentials/google/)。
:::

## 操作 <a id="operations"></a>

* Bookshelf
  * Retrieve a specific bookshelf resource for the specified user
  * Get all public bookshelf resource for the specified user
* Bookshelf Volume
  * Add a volume to a bookshelf
  * Clears all volumes from a bookshelf
  * Get all volumes in a specific bookshelf for the specified user
  * Moves a volume within a bookshelf
  * Removes a volume from a bookshelf
* Volume
  * Get a volume resource based on ID
  * Get all volumes filtered by query

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Google Books 节点的集成模板](https://n8n.io/integrations/google-books)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
