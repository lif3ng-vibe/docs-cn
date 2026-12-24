---
title: "Google Drive"
---


了解如何在 n8n 中使用 Google Drive 节点。参考技术文档，把 Google Drive 节点集成到你的工作流中。

用 Google Drive 节点自动化 Google Drive 中的工作，并把 Google Drive 与其他应用集成。n8n 内置支持丰富的 Google Drive 功能，包括创建、更新、列出、删除和获取云端硬盘、文件与文件夹。

本页列出 Google Drive 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
:::

## 操作 <a id="operations"></a>

* **File**
  * [**Copy**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/file-operations/#copy-a-file) 文件
  * [**Create from text**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/file-operations/#create-from-text)
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/file-operations/#delete-a-file) 文件
  * [**Download**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/file-operations/#download-a-file) 文件
  * [**Move**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/file-operations/#move-a-file) 文件
  * [**Share**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/file-operations/#share-a-file) 文件
  * [**Update**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/file-operations/#update-a-file) 文件
  * [**Upload**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/file-operations/#upload-a-file) 文件
* **File/Folder**
  * [**Search**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/file-folder-operations/#search-files-and-folders) 文件与文件夹
* **Folder**
  * [**Create**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/folder-operations/#create-a-folder) 文件夹
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/folder-operations/#delete-a-folder) 文件夹
  * [**Share**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/folder-operations/#share-a-folder) 文件夹
* **Shared Drive**
  * [**Create**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/shared-drive-operations/#create-a-shared-drive) 共享云端硬盘
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/shared-drive-operations/#delete-a-shared-drive) 共享云端硬盘
  * [**Get**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/shared-drive-operations/#get-a-shared-drive) 共享云端硬盘
  * [**Get Many**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/shared-drive-operations/#get-many-shared-drives) 多个共享云端硬盘
  * [**Update**](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/shared-drive-operations/#update-a-shared-drive) 共享云端硬盘

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-base.googledrive 节点的集成模板](https://n8n.io/integrations/google-drive)或[搜索全部模板](https://n8n.io/workflows/)

## 常见问题 <a id="common-issues"></a>

常见疑问、问题与建议的解决方法，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/common-issues/)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
