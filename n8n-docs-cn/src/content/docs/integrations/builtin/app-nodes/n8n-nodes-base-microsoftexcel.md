---
title: "Microsoft Excel (OneDrive)"
---


了解如何在 n8n 中使用 Microsoft Excel (OneDrive) 节点。参考技术文档，把 Microsoft Excel (OneDrive) 节点集成到你的工作流中。

用 Microsoft Excel (OneDrive) 节点自动化 Microsoft Excel 中的工作，并把 Microsoft Excel 与其他应用集成。n8n 内置支持广泛的 Microsoft Excel 功能，包括添加和获取表数据列表与工作簿，以及获取工作表。此节点操作的是存储在 OneDrive 中的工作簿。

本页列出 Microsoft Excel (OneDrive) 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

此节点的 **Authentication** 下拉框提供三个选项：

* **Excel OAuth2**：Microsoft Excel 专用的 OAuth2 凭据（默认）。
* **Microsoft OAuth2 (Graph)**：通用的 Microsoft Graph 凭据，可在其他 Microsoft 节点之间复用。选择此选项时，请确保为凭据授予此节点所需的 scope（例如 `Files.ReadWrite`，或者在你的管理员已同意授权的前提下使用 `Files.ReadWrite.All`）。
* **Microsoft Entra Service Principal (App-Only)**：通过 Microsoft Entra 应用注册实现的应用级访问，无需已登录用户，自该节点版本 2 起可用。设置方式和所需应用权限参见 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)。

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

* Table
  * Adds rows to the end of the table
  * Retrieve a list of table columns
  * Retrieve a list of table rows
  * Looks for a specific column value and then returns the matching row
* Workbook
  * Adds a new worksheet to the workbook.
  * Get data of all workbooks
* Worksheet
  * Get all worksheets
  * Get worksheet content

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Microsoft Excel (OneDrive) 节点的集成模板](https://n8n.io/integrations/microsoft-excel)或[搜索全部模板](https://n8n.io/workflows/)

### 节点不支持你要用的操作时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果该节点不支持你要做的操作，可以用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
