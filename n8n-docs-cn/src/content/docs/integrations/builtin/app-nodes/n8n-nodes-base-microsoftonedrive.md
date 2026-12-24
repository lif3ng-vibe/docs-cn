---
title: "Microsoft OneDrive"
---


了解如何在 n8n 中使用 Microsoft OneDrive 节点。参考技术文档，把 Microsoft OneDrive 节点集成到你的工作流中。

用 Microsoft OneDrive 节点自动化 Microsoft OneDrive 中的工作，并把 Microsoft OneDrive 与其他应用集成。n8n 内置支持广泛的 Microsoft OneDrive 功能，包括创建、更新、删除和获取文件与文件夹。

本页列出 Microsoft OneDrive 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

此节点的 **Authentication** 下拉框提供三个选项：

* **OneDrive OAuth2**：Microsoft OneDrive 专用的 OAuth2 凭据（默认）。
* **Microsoft OAuth2 (Graph)**：通用的 Microsoft Graph 凭据，可在其他 Microsoft 节点之间复用。选择此选项时，请确保为凭据授予此节点所需的 scope（例如 `Files.ReadWrite.All`）。
* **Microsoft Entra Service Principal (App-Only)**：通过 Microsoft Entra 应用注册实现的应用级访问，无需已登录用户。设置方式和所需应用权限参见 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)。

身份验证的设置指引参见 [Microsoft 凭据](/integrations/builtin/credentials/microsoft/)。
:::

:::note
**政府云支持**

如果你使用的是政府云租户（US Government、US Government DOD 或 China），请务必在 Microsoft 凭据配置中选择合适的 **Microsoft Graph API Base URL**。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* File
  * Copy a file
  * Delete a file
  * Download a file
  * Get a file
  * Rename a file
  * Search a file
  * Share a file
  * Upload a file up to 4MB in size
* Folder
  * Create a folder
  * Delete a folder
  * Get Children (get items inside a folder)
  * Rename a folder
  * Search a folder
  * Share a folder

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Microsoft OneDrive 节点的集成模板](https://n8n.io/integrations/microsoft-onedrive)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Microsoft 的 OneDrive API 文档](https://learn.microsoft.com/en-us/onedrive/developer/rest-api/)。

## 查找文件夹 ID <a id="find-the-folder-id"></a>

要对文件夹执行操作，你需要提供其 ID。可以通过以下方式找到：

* 在文件夹的 URL 中
* 用节点搜索它。如果你使用 MS 365（OneDrive 在背后使用 SharePoint），就必须这样做：
  1. 选择 **Resource** > **Folder**。
  2. 选择 **Operation** > **Search**。
  3. 在 **Query** 中输入文件夹名称。
  4. 选择 **Execute step**。n8n 会运行查询并返回文件夹的相关数据，其中 `id` 字段就是文件夹 ID。
