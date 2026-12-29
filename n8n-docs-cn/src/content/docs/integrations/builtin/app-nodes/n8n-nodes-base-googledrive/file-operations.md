---
title: "File 操作"
---


自动化工作流平台 n8n 中 Google Drive 节点 File 操作的文档。包含操作与配置的详细信息，并提供示例与凭据信息的链接。

此操作用于在 Google Drive 中创建、删除、更改和管理文件。Google Drive 节点本身的更多信息参见 [Google Drive](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/)。

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 复制文件 <a id="copy-a-file"></a>

此操作用于把文件复制到云端硬盘。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **File**。
* **Operation**：选择 **Copy**。
* **File**：选择要复制的文件。
  * 选择 **From list** 从下拉列表中选择名称，选择 **By URL** 输入文件的 URL，或选择 **By ID** 输入 `fileId`。
  * 你可以在可共享的 Google Drive 文件 URL 中找到 `fileId`：`https://docs.google.com/document/d/fileId/edit#gid=0`。在你的 Google Drive 中，选择 **Share > Copy link** 获取可共享的文件 URL。
* **File Name**：文件新副本使用的名称。
* **Copy In The Same Folder**：选择是否把文件复制到同一个文件夹。如果禁用，请设置以下内容：
  * **Parent Drive**：选择 **From list** 从下拉列表中选择云端硬盘，选择 **By URL** 输入云端硬盘的 URL，或选择 **By ID** 输入 `driveId`。
  * **Parent Folder**：选择 **From list** 从下拉列表中选择文件夹，选择 **By URL** 输入文件夹的 URL，或选择 **By ID** 输入 `folderId`。
  * 你可以在浏览器中打开该共享云端硬盘或文件夹，并复制 URL 的最后一段来找到 `driveId` 和 `folderID`：`https://drive.google.com/drive/u/1/folders/driveId`。

### 选项 <a id="options"></a>

* **Copy Requires Writer Permissions**：选择是否允许阅读者和评论者复制、打印或下载新文件。
* **Description**：文件的简短描述。

更多信息参见 [Method: files.copy | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/files/copy) API 文档。

## 从文本创建 <a id="create-from-text"></a>

此操作用于根据提供的文本在云端硬盘中创建新文件。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **File**。
* **Operation**：选择 **Create From Text**。
* **File Content**：输入用于创建新文件的文件内容。
* **File Name**：新文件使用的名称。
* **Parent Drive**：选择 **From list** 从下拉列表中选择云端硬盘，选择 **By URL** 输入云端硬盘的 URL，或选择 **By ID** 输入 `driveId`。
* **Parent Folder**：选择 **From list** 从下拉列表中选择文件夹，选择 **By URL** 输入文件夹的 URL，或选择 **By ID** 输入 `folderId`。

你可以在浏览器中打开该共享云端硬盘或文件夹，并复制 URL 的最后一段来找到 `driveId` 和 `folderID`：`https://drive.google.com/drive/u/1/folders/driveId`。

### 选项 <a id="options"></a>

* **APP Properties**：一组任意键值对，仅对发起请求的应用可见。
* **Properties**：一组任意键值对，对所有应用可见。
* **Keep Revision Forever**：选择是否在新头部修订版本中设置 `keepForever` 字段。这只对包含二进制内容的文件生效。最多可保留 200 个修订版本，超过后你必须删除已固定的修订版本。
* **OCR Language**：一个 [ISO 639-1](https://en.wikipedia.org/wiki/ISO_639-1) 语言代码，帮助 OCR 在导入期间解读内容。
* **Use Content As Indexable Text**：选择是否把上传的内容标记为可索引文本。
* **Convert to Google Document**：选择是否创建 Google Document，而不是默认的 `.txt` 格式。要使其生效，你必须在 [Google API Console](https://console.cloud.google.com/apis/library/docs.googleapis.com) 中启用 Google Docs API。

更多信息参见 [Method: files.insert | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/files/insert) API 文档。

## 删除文件 <a id="delete-a-file"></a>

此操作用于从云端硬盘中删除文件。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **File**。
* **Operation**：选择 **Delete**。
* **File**：选择要删除的文件。
  * 选择 **From list** 从下拉列表中选择名称，选择 **By URL** 输入文件的 URL，或选择 **By ID** 输入 `fileId`。
  * 你可以在可共享的 Google Drive 文件 URL 中找到 `fileId`：`https://docs.google.com/document/d/fileId/edit#gid=0`。在你的 Google Drive 中，选择 **Share > Copy link** 获取可共享的文件 URL。

### 选项 <a id="options"></a>

* **Delete Permanently**：选择是立即删除文件，还是把它移入回收站。

更多信息参见 [Method: files.delete | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/files/delete) API 文档。

## 下载文件 <a id="download-a-file"></a>

此操作用于从云端硬盘中下载文件。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **File**。
* **Operation**：选择 **Download**。
* **File**：选择要下载的文件。
  * 选择 **From list** 从下拉列表中选择名称，选择 **By URL** 输入文件的 URL，或选择 **By ID** 输入 `fileId`。
  * 你可以在可共享的 Google Drive 文件 URL 中找到 `fileId`：`https://docs.google.com/document/d/fileId/edit#gid=0`。在你的 Google Drive 中，选择 **Share > Copy link** 获取可共享的文件 URL。

### 选项 <a id="options"></a>

* **Put Output File in Field**：选择存放二进制文件内容的字段名，使其可供后续节点使用。
* **Google File Conversion**：选择下载 Google 文件时导出的格式：
  * **Google Docs**：选择下载 Google Docs 文件时使用的导出格式：**HTML**、**MS Word Document**、**Open Office Document**、**PDF**、**Rich Text (rtf)** 或 **Text (txt)**。
  * **Google Drawings**：选择下载 Google Drawing 文件时使用的导出格式：**JPEG**、**PDF**、**PNG** 或 **SVG**。
  * **Google Slides**：选择下载 Google Slides 文件时使用的导出格式：**MS PowerPoint**、**OpenOffice Presentation** 或 **PDF**。
  * **Google Sheets**：选择下载 Google Sheets 文件时使用的导出格式：**CSV**、**MS Excel**、**Open Office Sheet** 或 **PDF**。
* **File Name**：下载文件使用的名称。

更多信息参见 [Method: files.get | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/files/get) API 文档。

## 移动文件 <a id="move-a-file"></a>

此操作用于把文件移动到云端硬盘中的其他位置。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **File**。
* **Operation**：选择 **Move**。
* **File**：选择要移动的文件。
  * 选择 **From list** 从下拉列表中选择名称，选择 **By URL** 输入文件的 URL，或选择 **By ID** 输入 `fileId`。
  * 你可以在可共享的 Google Drive 文件 URL 中找到 `fileId`：`https://docs.google.com/document/d/fileId/edit#gid=0`。在你的 Google Drive 中，选择 **Share > Copy link** 获取可共享的文件 URL。
* **Parent Drive**：选择 **From list** 从下拉列表中选择云端硬盘，选择 **By URL** 输入云端硬盘的 URL，或选择 **By ID** 输入 `driveId`。
* **Parent Folder**：选择 **From list** 从下拉列表中选择文件夹，选择 **By URL** 输入文件夹的 URL，或选择 **By ID** 输入 `folderId`。

你可以在浏览器中打开该共享云端硬盘或文件夹，并复制 URL 的最后一段来找到 `driveId` 和 `folderID`：`https://drive.google.com/drive/u/1/folders/driveId`。

更多信息参见 [Method: parents.insert | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/parents/insert) API 文档。

## 共享文件 <a id="share-a-file"></a>

此操作用于为文件添加共享权限。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **File**。
* **Operation**：选择 **Share**。
* **File**：选择要共享的文件。
  * 选择 **From list** 从下拉列表中选择名称，选择 **By URL** 输入文件的 URL，或选择 **By ID** 输入 `fileId`。
  * 你可以在可共享的 Google Drive 文件 URL 中找到 `fileId`：`https://docs.google.com/document/d/fileId/edit#gid=0`。在你的 Google Drive 中，选择 **Share > Copy link** 获取可共享的文件 URL。
* **Permissions**：要添加到文件的权限：
  * **Role**：选择用户可以对该文件执行的操作。可以是 **Commenter**、**File Organizer**、**Organizer**、**Owner**、**Reader**、**Writer** 之一。
  * **Type**：选择新权限的范围：
    * **User**：向特定用户授予权限，通过输入其 **Email Address** 指定。
    * **Group**：向特定群组授予权限，通过输入其 **Email Address** 指定。
    * **Domain**：向整个域授予权限，由 **Domain** 指定。
    * **Anyone**：向所有人授予权限。可以选择开启 **Allow File Discovery**，让该文件可通过搜索被发现。

### 选项 <a id="options"></a>

* **Email Message**：包含在通知邮件中的纯文本自定义消息。
* **Move to New Owners Root**：在共享不在共享云端硬盘中的条目时尝试转移所有权时可用。启用后，会把文件移动到新所有者的 My Drive 根文件夹。
* **Send Notification Email**：与用户或群组共享时是否发送通知邮件。
* **Transfer Ownership**：是否把所有权转移给指定用户，并将当前所有者降级为写入者权限。
* **Use Domain Admin Access**：是否以域管理员身份执行该操作。

更多信息参见 [REST Resources: files | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/files) API 文档。

## 更新文件 <a id="update-a-file"></a>

此操作用于更新文件。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **File**。
* **Operation**：选择 **Update**。
* **File to Update**：选择要更新的文件。
  * 选择 **From list** 从下拉列表中选择名称，选择 **By URL** 输入文件的 URL，或选择 **By ID** 输入 `fileId`。
  * 你可以在可共享的 Google Drive 文件 URL 中找到 `fileId`：`https://docs.google.com/document/d/fileId/edit#gid=0`。在你的 Google Drive 中，选择 **Share > Copy link** 获取可共享的文件 URL。
* **Change File Content**：选择是否发送新的二进制数据来替换现有文件内容。如果启用，请填写以下内容：
  * **Input Data Field Name**：包含你要使用的二进制文件数据的输入字段名称。
* **New Updated File Name**：如果要更新文件名，为文件指定的新名称。

### 选项 <a id="options"></a>

* **APP Properties**：一组任意键值对，仅对发起请求的应用可见。
* **Properties**：一组任意键值对，对所有应用可见。
* **Keep Revision Forever**：选择是否在新头部修订版本中设置 `keepForever` 字段。这只对包含二进制内容的文件生效。最多可保留 200 个修订版本，超过后你必须删除已固定的修订版本。
* **OCR Language**：一个 [ISO 639-1](https://en.wikipedia.org/wiki/ISO_639-1) 语言代码，帮助 OCR 在导入期间解读内容。
* **Use Content As Indexable Text**：选择是否把上传的内容标记为可索引文本。
* **Move to Trash**：是否把文件移入回收站。只有文件所有者可以执行。
* **Return Fields**：返回与文件相关的元数据字段。可以是以下一项或多项：**\[All]**、**explicitlyTrashed**、**exportLinks**、**hasThumbnail**、**iconLink**、**ID**、**Kind**、**mimeType**、**Name**、**Permissions**、**Shared**、**Spaces**、**Starred**、**thumbnailLink**、**Trashed**、**Version** 或 **webViewLink**。

更多信息参见 [Method: files.update | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/files/update) API 文档。

## 上传文件 <a id="upload-a-file"></a>

此操作用于上传文件。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **File**。
* **Operation**：选择 **Upload**。
* **Input Data Field Name**：包含你要使用的二进制文件数据的输入字段名称。
* **File Name**：新文件使用的名称。
* **Parent Drive**：选择 **From list** 从下拉列表中选择云端硬盘，选择 **By URL** 输入云端硬盘的 URL，或选择 **By ID** 输入 `driveId`。
* **Parent Folder**：选择 **From list** 从下拉列表中选择文件夹，选择 **By URL** 输入文件夹的 URL，或选择 **By ID** 输入 `folderId`。

你可以在浏览器中打开该共享云端硬盘或文件夹，并复制 URL 的最后一段来找到 `driveId` 和 `folderID`：`https://drive.google.com/drive/u/1/folders/driveId`。

### 选项 <a id="options"></a>

* **APP Properties**：一组任意键值对，仅对发起请求的应用可见。
* **Properties**：一组任意键值对，对所有应用可见。
* **Keep Revision Forever**：选择是否在新头部修订版本中设置 `keepForever` 字段。这只对包含二进制内容的文件生效。最多可保留 200 个修订版本，超过后你必须删除已固定的修订版本。
* **OCR Language**：一个 [ISO 639-1](https://en.wikipedia.org/wiki/ISO_639-1) 语言代码，帮助 OCR 在导入期间解读内容。
* **Use Content As Indexable Text**：选择是否把上传的内容标记为可索引文本。
* **Simplify Output**：选择返回简化的响应，还是包含所有字段的完整响应。

更多信息参见 [Method: files.insert | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/files/insert) API 文档。
