---
title: "File and Folder 操作"
---


自动化工作流平台 n8n 中 Google Drive 节点 File and Folder 操作的文档。包含操作与配置的详细信息，并提供示例与凭据信息的链接。

此操作用于在 Google Drive 中搜索文件与文件夹。Google Drive 节点本身的更多信息参见 [Google Drive](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/)。

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 搜索文件与文件夹 <a id="search-files-and-folders"></a>

此操作用于在云端硬盘中搜索文件与文件夹。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **File/Folder**。
* **Operation**：选择 **Search**。
* **Search Method**：选择搜索方式：
  * **Search File/Folder Name**：在 **Search Query** 中填写要搜索的文件或文件夹名称。返回的结果也包含与查询部分匹配的文件和文件夹。
  * **Advanced Search**：填写 **Query String**，使用 [Google 查询字符串语法](https://developers.google.com/drive/api/guides/search-files)搜索文件和文件夹。
* **Return All**：选择返回全部结果，还是只返回到给定上限为止。
* **Limit**：禁用 **Return All** 时返回条目数的上限。
* **Filter**：选择是否限制搜索范围：
  * **Drive**：要搜索的云端硬盘。默认使用你的个人"My Drive"。选择 **From list** 从下拉列表中选择云端硬盘，选择 **By URL** 输入云端硬盘的 URL，或选择 **By ID** 输入 `driveId`。
    * 你可以在浏览器中打开该共享云端硬盘，并复制 URL 的最后一段来找到 `driveId`：`https://drive.google.com/drive/u/1/folders/driveId`。
  * **Folder**：要搜索的文件夹。选择 **From list** 从下拉列表中选择文件夹，选择 **By URL** 输入文件夹的 URL，或选择 **By ID** 输入 `folderId`。
    * 你可以在浏览器中打开该共享文件夹，并复制 URL 的最后一段来找到 `folderId`：`https://drive.google.com/drive/u/1/folders/folderId`。
  * **What to Search**：搜索 **Files and Folders**、**Files** 还是 **Folders**。
  * **Include Trashed Items**：是否也返回云端硬盘回收站中的条目。

### 选项 <a id="options"></a>

* **Fields**：选择要返回的字段。可以是以下一项或多项：**\[All]**、**explicitlyTrashed**、**exportLinks**、**hasThumbnail**、**iconLink**、**ID**、**Kind**、**mimeType**、**Name**、**Permissions**、**Shared**、**Spaces**、**Starred**、**thumbnailLink**、**Trashed**、**Version** 或 **webViewLink**。

更多信息参见 [Method: files.list | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/files/list) API 文档。
