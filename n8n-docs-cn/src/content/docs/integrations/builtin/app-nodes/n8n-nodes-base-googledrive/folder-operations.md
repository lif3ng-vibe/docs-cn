---
title: "Folder 操作"
---


自动化工作流平台 n8n 中 Google Drive 节点 Folder 操作的文档。包含操作与配置的详细信息，并提供示例与凭据信息的链接。

此操作用于在 Google Drive 中创建、删除和共享文件夹。Google Drive 节点本身的更多信息参见 [Google Drive](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/)。

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 创建文件夹 <a id="create-a-folder"></a>

此操作用于在云端硬盘中创建新文件夹。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Folder**。
* **Operation**：选择 **Create**。
* **Folder Name**：新文件夹使用的名称。
* **Parent Drive**：选择 **From list** 从下拉列表中选择云端硬盘，选择 **By URL** 输入云端硬盘的 URL，或选择 **By ID** 输入 `driveId`。
* **Parent Folder**：选择 **From list** 从下拉列表中选择文件夹，选择 **By URL** 输入文件夹的 URL，或选择 **By ID** 输入 `folderId`。

你可以在浏览器中打开该共享云端硬盘或文件夹，并复制 URL 的最后一段来找到 `driveId` 和 `folderID`：`https://drive.google.com/drive/u/1/folders/driveId`。

### 选项 <a id="options"></a>

* **Simplify Output**：选择返回简化的响应，还是包含所有字段的完整响应。
* **Folder Color**：文件夹的颜色，用 RGB 十六进制字符串表示。

更多信息参见 [Method: files.insert | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/files/insert) API 文档。

## 删除文件夹 <a id="delete-a-folder"></a>

此操作用于从云端硬盘中删除文件夹。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Folder**。
* **Operation**：选择 **Delete**。
* **Folder**：选择要删除的文件夹。
  * 选择 **From list** 从下拉列表中选择文件夹，选择 **By URL** 输入文件夹的 URL，或选择 **By ID** 输入 `folderId`。
  * 你可以在 Google Drive 文件夹的 URL 中找到 `folderId`：`https://drive.google.com/drive/u/0/folders/folderID`。

### 选项 <a id="options"></a>

* **Delete Permanently**：选择是立即删除文件夹，还是把它移入回收站。

更多信息参见 [Method: files.delete | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/files/delete) API 文档。

## 共享文件夹 <a id="share-a-folder"></a>

此操作用于为文件夹添加共享权限。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Folder**。
* **Operation**：选择 **Share**。
* **Folder**：选择你想移动的文件。
  * 选择 **From list** 从下拉列表中选择文件夹，选择 **By URL** 输入文件夹的 URL，或选择 **By ID** 输入 `folderId`。
  * 你可以在 Google Drive 文件夹的 URL 中找到 `folderId`：`https://drive.google.com/drive/u/0/folders/folderID`。
* **Permissions**：要添加到文件夹的权限：
  * **Role**：选择用户可以对该文件夹执行的操作。可以是 **Commenter**、**File Organizer**、**Organizer**、**Owner**、**Reader**、**Writer** 之一。
  * **Type**：选择新权限的范围：
    * **User**：向特定用户授予权限，通过输入其 **Email Address** 指定。
    * **Group**：向特定群组授予权限，通过输入其 **Email Address** 指定。
    * **Domain**：向整个域授予权限，由 **Domain** 指定。
    * **Anyone**：向所有人授予权限。可以选择开启 **Allow File Discovery**，让该文件可通过搜索被发现。

### 选项 <a id="options"></a>

* **Email Message**：包含在通知邮件中的纯文本自定义消息。
* **Move to New Owners Root**：在共享不在共享云端硬盘中的条目时尝试转移所有权时可用。启用后，会把文件夹移动到新所有者的 My Drive 根文件夹。
* **Send Notification Email**：与用户或群组共享时是否发送通知邮件。
* **Transfer Ownership**：是否把所有权转移给指定用户，并将当前所有者降级为写入者权限。
* **Use Domain Admin Access**：是否以域管理员身份执行该操作。

更多信息参见 [REST Resources: files | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/files) API 文档。
