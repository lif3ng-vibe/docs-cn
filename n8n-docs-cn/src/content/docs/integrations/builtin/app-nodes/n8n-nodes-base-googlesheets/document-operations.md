---
title: "Document 操作"
---


自动化工作流平台 n8n 中 Google Sheets 节点 Document 操作的文档。包含操作与配置的详细信息，并提供示例与凭据信息的链接。

此操作用于通过 Google Sheets 创建或删除 Google 电子表格。Google Sheets 节点本身的更多信息参见 [Google Sheets](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/)。

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 创建电子表格 <a id="create-a-spreadsheet"></a>

此操作用于创建新的电子表格。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Document**。
* **Operation**：选择 **Create**。
* **Title**：输入要创建的新电子表格的标题。
* **Sheets**：添加要在电子表格中创建的工作表 **Title(s)**。

### 选项 <a id="options"></a>

* **Locale**：输入电子表格的区域设置。这会影响格式细节，例如函数、日期和货币。使用以下格式之一：
  * `en`（639-1）
  * `fil`（不存在 639-1 格式时用 639-2）
  * `en_US`（ISO 语言与国家的组合）。
  * 语言与国家代码参见 [ISO 639 语言代码列表](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes)和 [ISO 3166 国家代码列表](https://en.wikipedia.org/wiki/List_of_ISO_3166_country_codes)。注意 Google 并不支持所有区域设置/语言。
* **Recalculation Interval**：输入电子表格函数所需的重算间隔。这会影响 `NOW`、`TODAY`、`RAND` 和 `RANDBETWEEN` 的更新频率。选择 **On Change** 表示电子表格一旦有变化就重算，**Minute** 表示每分钟重算，**Hour** 表示每小时重算。关于这些选项的更多信息，参见 [Set a spreadsheet's location & calculation settings](https://support.google.com/docs/answer/58515)。

更多信息参见 [Method: spreadsheets.create | Google Sheets](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/create) API 文档。

## 删除电子表格 <a id="delete-a-spreadsheet"></a>

此操作用于删除已有的电子表格。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Document**。
* **Operation**：选择 **Delete**。
* **Document**：选择要删除的电子表格。
  * 选择 **From list** 从下拉列表中选择名称，选择 **By URL** 输入电子表格的 URL，或选择 **By ID** 输入 `spreadsheetId`。
  * 你可以在 Google Sheets 的 URL 中找到 `spreadsheetId`：`https://docs.google.com/spreadsheets/d/spreadsheetId/edit#gid=0`。

更多信息参见 [Method: files.delete | Google Drive](https://developers.google.com/drive/api/reference/rest/v2/files/delete) API 文档。
