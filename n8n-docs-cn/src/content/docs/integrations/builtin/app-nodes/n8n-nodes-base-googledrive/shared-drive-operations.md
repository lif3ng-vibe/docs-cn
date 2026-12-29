---
title: "Shared Drive 操作"
---


自动化工作流平台 n8n 中 Google Drive 节点 Shared Drive 操作的文档。包含操作与配置的详细信息，并提供示例与凭据信息的链接。

此操作用于在 Google Drive 中创建、删除、获取和更新共享云端硬盘。Google Drive 节点本身的更多信息参见 [Google Drive](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/)。

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 创建共享云端硬盘 <a id="create-a-shared-drive"></a>

此操作用于创建新的共享云端硬盘。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Shared Drive**。
* **Operation**：选择 **Create**。
* **Name**：新共享云端硬盘使用的名称。

### 选项 <a id="options"></a>

* **Capabilities**：要为新共享云端硬盘设置的能力（更多细节参见 [REST Resources: drives | Google Drive](https://developers.google.com/drive/api/reference/rest/v3/drives)）：
  * **Can Add Children**：当前用户能否向该共享云端硬盘的文件夹中添加子项。
  * **Can Change Copy Requires Writer Permission Restriction**：当前用户能否更改该共享云端硬盘上的 `copyRequiresWriterPermission` 限制。
  * **Can Change Domain Users Only Restriction**：当前用户能否更改该共享云端硬盘上的 `domainUsersOnly` 限制。
  * **Can Change Drive Background**：当前用户能否更改该共享云端硬盘的背景。
  * **Can Change Drive Members Only Restriction**：当前用户能否更改该共享云端硬盘上的 `driveMembersOnly` 限制。
  * **Can Comment**：当前用户能否评论该共享云端硬盘中的文件。
  * **Can Copy**：当前用户能否复制该共享云端硬盘中的文件。
  * **Can Delete Children**：当前用户能否从该共享云端硬盘的文件夹中删除子项。
  * **Can Delete Drive**：当前用户能否删除该共享云端硬盘。如果共享云端硬盘中还有未进回收站的条目，此操作仍可能失败。
  * **Can Download**：当前用户能否从该共享云端硬盘中下载文件。
  * **Can Edit**：当前用户能否编辑该共享云端硬盘中的文件。
  * **Can List Children**：当前用户能否列出该共享云端硬盘中文件夹的子项。
  * **Can Manage Members**：当前用户能否添加、移除该共享云端硬盘的成员，或更改其角色。
  * **Can Read Revisions**：当前用户能否读取该共享云端硬盘中文件的修订版本资源。
  * **Can Rename Drive**：当前用户能否重命名该共享云端硬盘。
  * **Can Share**：当前用户能否共享该共享云端硬盘中的文件或文件夹。
  * **Can Trash Children**：当前用户能否把该共享云端硬盘文件夹中的子项移入回收站。
* **Color RGB**：该共享云端硬盘的颜色，用 RGB 十六进制字符串表示。
* **Hidden**：是否在默认视图中隐藏该共享云端硬盘。
* **Restrictions**：要添加到该共享云端硬盘的限制（更多细节参见 [REST Resources: drives | Google Drive](https://developers.google.com/drive/api/reference/rest/v3/drives)）：
  * **Admin Managed Restrictions**：启用后，这里设置的限制会对该共享云端硬盘内的所有文件，把同名字段覆盖为 true。
  * **Copy Requires Writer Permission**：是否对阅读者和评论者禁用复制、打印或下载该共享云端硬盘内文件的选项。
  * **Domain Users Only**：是否把该共享云端硬盘及其内部条目的访问权限限制在该共享云端硬盘所属域的用户范围内。
  * **Drive Members Only**：是否把该共享云端硬盘内部条目的访问权限限制在其成员范围内。

更多信息参见 [Method: drives.insert | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/drives/insert) API 文档。

## 删除共享云端硬盘 <a id="delete-a-shared-drive"></a>

此操作用于删除共享云端硬盘。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Shared Drive**。
* **Operation**：选择 **Delete**。
* **Shared Drive**：选择要删除的共享云端硬盘。
  * 选择 **From list** 从下拉列表中选择名称，选择 **By URL** 输入云端硬盘的 URL，或选择 **By ID** 输入 `driveId`。
  * 你可以在共享 Google Drive 的 URL 中找到 `driveId`：`https://drive.google.com/drive/u/0/folders/driveID`。

更多信息参见 [Method: drives.delete | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/drives/delete) API 文档。

## 获取共享云端硬盘 <a id="get-a-shared-drive"></a>

此操作用于获取共享云端硬盘。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Shared Drive**。
* **Operation**：选择 **Get**。
* **Shared Drive**：选择要获取的共享云端硬盘。
  * 选择 **From list** 从下拉列表中选择名称，选择 **By URL** 输入云端硬盘的 URL，或选择 **By ID** 输入 `driveId`。
  * 你可以在共享 Google Drive 的 URL 中找到 `driveId`：`https://drive.google.com/drive/u/0/folders/driveID`。

### 选项 <a id="options"></a>

* **Use Domain Admin Access**：是否以域管理员身份发起请求。启用后，如果请求者是该共享云端硬盘所属域的管理员，就会向其授予访问权限。

更多信息参见 [Method: drives.get | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/drives/get) API 文档。

## 获取多个共享云端硬盘 <a id="get-many-shared-drives"></a>

此操作用于获取多个共享云端硬盘。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Shared Drive**。
* **Operation**：选择 **Get Many**。
* **Return All**：选择返回全部结果，还是只返回到给定上限为止。
* **Limit**：禁用 **Return All** 时返回条目数的上限。
* **Shared Drive**：选择要获取的共享云端硬盘。
  * 选择 **From list** 从下拉列表中选择名称，选择 **By URL** 输入云端硬盘的 URL，或选择 **By ID** 输入 `driveId`。
  * 你可以在共享 Google Drive 的 URL 中找到 `driveId`：`https://drive.google.com/drive/u/0/folders/driveID`。

### 选项 <a id="options"></a>

* **Query**：用于搜索共享云端硬盘的查询字符串。更多信息参见 [Search for shared drives | Google Drive](https://developers.google.com/drive/api/guides/search-shareddrives)。
* **Use Domain Admin Access**：是否以域管理员身份发起请求。启用后，如果请求者是该共享云端硬盘所属域的管理员，就会向其授予访问权限。

更多信息参见 [Method: drives.get | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/drives/get) API 文档。

## 更新共享云端硬盘 <a id="update-a-shared-drive"></a>

此操作用于更新共享云端硬盘。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Drive 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Shared Drive**。
* **Operation**：选择 **Update**。
* **Shared Drive**：选择要更新的共享云端硬盘。
  * 选择 **From list** 从下拉列表中选择云端硬盘，选择 **By URL** 输入云端硬盘的 URL，或选择 **By ID** 输入 `driveId`。
  * 你可以在共享 Google Drive 的 URL 中找到 `driveId`：`https://drive.google.com/drive/u/0/folders/driveID`。

### 更新字段 <a id="update-fields"></a>

* **Color RGB**：该共享云端硬盘的颜色，用 RGB 十六进制字符串表示。
* **Name**：共享云端硬盘更新后的名称。
* **Restrictions**：该共享云端硬盘的限制（更多细节参见 [REST Resources: drives | Google Drive](https://developers.google.com/drive/api/reference/rest/v3/drives)）：
  * **Admin Managed Restrictions**：启用后，这里设置的限制会对该共享云端硬盘内的所有文件，把同名字段覆盖为 true。
  * **Copy Requires Writer Permission**：是否对阅读者和评论者禁用复制、打印或下载该共享云端硬盘内文件的选项。
  * **Domain Users Only**：是否把该共享云端硬盘及其内部条目的访问权限限制在该共享云端硬盘所属域的用户范围内。
  * **Drive Members Only**：是否把该共享云端硬盘内部条目的访问权限限制在其成员范围内。

更多信息参见 [Method: drives.update | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/drives/update) API 文档。
