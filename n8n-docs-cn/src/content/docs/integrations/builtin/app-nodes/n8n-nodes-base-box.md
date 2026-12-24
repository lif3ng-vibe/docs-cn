---
title: "Box"
---


了解如何在 n8n 中使用 Box 节点。参考技术文档，把 Box 节点集成到你的工作流中。

用 Box 节点自动化 Box 中的工作，并把 Box 与其他应用集成。n8n 内置支持丰富的 Box 功能，包括创建、复制、删除、搜索、上传和下载文件与文件夹。

本页列出 Box 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Box 凭据](/integrations/builtin/credentials/box/)。
:::

## 操作 <a id="operations"></a>

* File
  * Copy a file
  * Delete a file
  * Download a file
  * Get a file
  * Search files
  * Share a file
  * Upload a file
* Folder
  * Create a folder
  * Get a folder
  * Delete a folder
  * Search files
  * Share a folder
  * Update folder

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Box 节点的集成模板](https://n8n.io/integrations/box)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
