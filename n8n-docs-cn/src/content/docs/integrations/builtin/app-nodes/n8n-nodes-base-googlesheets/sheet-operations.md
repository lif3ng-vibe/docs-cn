---
title: "Sheet Within Document 操作"
---


自动化工作流平台 n8n 中 Google Sheets 节点 Sheet 操作的文档。包含操作与配置的详细信息，并提供示例与凭据信息的链接。

此操作用于通过 Google Sheets 在 Google 电子表格中创建、更新、清空或删除工作表。Google Sheets 节点本身的更多信息参见 [Google Sheets](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/)。

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 追加或更新行 <a id="append-or-update-row"></a>

此操作用于更新已有行；当在工作表中找不到匹配条目时，会在数据末尾添加新行。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Sheet Within Document**。
* **Operation**：选择 **Append or Update Row**。
* **Document**：选择包含你想追加或更新行的工作表的电子表格。
  * 选择 **From list** 从下拉列表中选择电子表格标题，选择 **By URL** 输入电子表格的 URL，或选择 **By ID** 输入 `spreadsheetId`。
  * 你可以在 Google Sheets 的 URL 中找到 `spreadsheetId`：`https://docs.google.com/spreadsheets/d/spreadsheetId/edit#gid=0`。
* **Sheet**：选择要追加或更新行的工作表。
  * 选择 **From list** 从下拉列表中选择工作表标题，选择 **By URL** 输入工作表的 URL，选择 **By ID** 输入 `sheetId`，或选择 **By Name** 输入工作表标题。
  * 你可以在 Google Sheets 的 URL 中找到 `sheetId`：`https://docs.google.com/spreadsheets/d/aBC-123_xYz/edit#gid=sheetId`。
* **Mapping Column Mode**：
  * **Map Each Column Manually**：为每一列输入 **Values to Send**。
  * **Map Automatically**：n8n 会自动查找与 Google Sheets 中各列匹配的传入数据。在此模式下，请确保传入数据的字段与 Google Sheets 中的列一致。（如有需要，可在此节点前使用 [Edit Fields](/integrations/builtin/core-nodes/n8n-nodes-base-set/) 节点修改字段名。）
  * **Nothing**：不映射任何数据。

### 选项 <a id="options"></a>

* **Cell Format**：用此选项选择如何格式化单元格中的数据。更多信息参见 [Google Sheets API | CellFormat](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/cells#CellFormat)。
  * **Let Google Sheets format**（默认）：n8n 按 Google Sheets 的默认设置格式化单元格中的文本和数字。
  * **Let n8n format**：工作表中的新单元格会与 n8n 提供的输入数据保持相同的数据类型。
* **Data Location on Sheet**：需要指定工作表上的数据范围时使用此选项。
  * **Header Row**：指定包含列标题的行索引。
  * **First Data Row**：指定实际数据开始的行索引。
* **Handling extra fields in input**：使用 **Mapping Column Mode > Map Automatically** 时，用此选项决定如何处理传入数据中与工作表现有列不匹配的字段。
  * **Insert in New Column(s)**（默认）：为多余数据添加新列。
  * **Ignore Them**：忽略与现有列不匹配的多余数据。
  * **Error**：抛出错误并停止执行。
* **Use Append**：开启此选项，使用 [Google API append 端点](https://developers.google.com/sheets/api/guides/values#append_values)添加新数据行。
  * 默认情况下，n8n 会先追加空行或空列，再添加新数据。这种方式能保证数据对齐，但效率可能较低。使用 append 端点可以减少 API 调用次数并简化流程，从而获得更好的性能。但如果工作表中已有数据存在行与列之间的空隙或断裂等不一致情况，n8n 可能会把新数据添加到错误的位置，导致错位问题。
  * 当性能优先、且工作表中的数据结构一致无空隙时，使用此选项。

更多信息参见 [Method: spreadsheets.values.update | Google Sheets](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/update) API 文档。

## 追加行 <a id="append-row"></a>

此操作用于在工作表中的数据末尾追加新行。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Sheet Within Document**。
* **Operation**：选择 **Append Row**。
* **Document**：选择包含你要追加行的工作表的电子表格。
  * 选择 **From list** 从下拉列表中选择电子表格标题，选择 **By URL** 输入电子表格的 URL，或选择 **By ID** 输入 `spreadsheetId`。
  * 你可以在 Google Sheets 的 URL 中找到 `spreadsheetId`：`https://docs.google.com/spreadsheets/d/spreadsheetId/edit#gid=0`。
* **Sheet**：选择要追加行的工作表。
  * 选择 **From list** 从下拉列表中选择工作表标题，选择 **By URL** 输入工作表的 URL，选择 **By ID** 输入 `sheetId`，或选择 **By Name** 输入工作表标题。
  * 你可以在 Google Sheets 的 URL 中找到 `sheetId`：`https://docs.google.com/spreadsheets/d/aBC-123_xYz/edit#gid=sheetId`。
* **Mapping Column Mode**：
  * **Map Each Column Manually**：在查找要更新的行时选择 **Column to Match On**。为每一列输入 **Values to Send**。
  * **Map Automatically**：n8n 会自动查找与 Google Sheets 中各列匹配的传入数据。在此模式下，请确保传入数据的字段与 Google Sheets 中的列一致。（如有需要，可在此节点前使用 [Edit Fields](/integrations/builtin/core-nodes/n8n-nodes-base-set/) 节点修改字段名。）
  * **Nothing**：不映射任何数据。

### 选项 <a id="options"></a>

* **Cell Format**：用此选项选择如何格式化单元格中的数据。更多信息参见 [Google Sheets API | CellFormat](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/cells#CellFormat)。
  * **Let Google Sheets format**（默认）：n8n 按 Google Sheets 的默认设置格式化单元格中的文本和数字。
  * **Let n8n format**：工作表中的新单元格会与 n8n 提供的输入数据保持相同的数据类型。
* **Data Location on Sheet**：需要指定工作表上的数据范围时使用此选项。
  * **Header Row**：指定包含列标题的行索引。
  * **First Data Row**：指定实际数据开始的行索引。
* **Handling extra fields in input**：使用 **Mapping Column Mode > Map Automatically** 时，用此选项决定如何处理传入数据中与工作表现有列不匹配的字段。
  * **Insert in New Column(s)**（默认）：为多余数据添加新列。
  * **Ignore Them**：忽略与现有列不匹配的多余数据。
  * **Error**：抛出错误并停止执行。
* **Use Append**：开启此选项，使用 [Google API append 端点](https://developers.google.com/sheets/api/guides/values#append_values)添加新数据行。
  * 默认情况下，n8n 会先追加空行或空列，再添加新数据。这种方式能保证数据对齐，但效率可能较低。使用 append 端点可以减少 API 调用次数并简化流程，从而获得更好的性能。但如果工作表中已有数据存在行与列之间的空隙或断裂等不一致情况，n8n 可能会把新数据添加到错误的位置，导致错位问题。
  * 当性能优先、且工作表中的数据结构一致无空隙时，使用此选项。

更多信息参见 [Method: spreadsheets.values.append | Google Sheets](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/append) API 文档。

## 清空工作表 <a id="clear-a-sheet"></a>

此操作用于清空工作表中的所有数据。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Sheet Within Document**。
* **Operation**：选择 **Clear**。
* **Document**：选择包含你要清空数据的工作表的电子表格。
  * 选择 **From list** 从下拉列表中选择电子表格标题，选择 **By URL** 输入电子表格的 URL，或选择 **By ID** 输入 `spreadsheetId`。
  * 你可以在 Google Sheets 的 URL 中找到 `spreadsheetId`：`https://docs.google.com/spreadsheets/d/spreadsheetId/edit#gid=0`。
* **Sheet**：选择要清空数据的工作表。
  * 选择 **From list** 从下拉列表中选择工作表标题，选择 **By URL** 输入工作表的 URL，选择 **By ID** 输入 `sheetId`，或选择 **By Name** 输入工作表标题。
  * 你可以在 Google Sheets 的 URL 中找到 `sheetId`：`https://docs.google.com/spreadsheets/d/aBC-123_xYz/edit#gid=sheetId`。
* **Clear**：选择要清空工作表中的哪些数据。
  * **Whole Sheet**：清空整个工作表的数据。开启 **Keep First Row** 可保留工作表的第一行。
  * **Specific Rows**：清空特定行的数据。还需输入：
    * **Start Row Number**：输入要清空的起始行号。
    * **Number of Rows to Delete**：输入要清空的行数。`1` 表示只清空 **Start Row Number** 所指行的数据。
  * **Specific Columns**：清空特定列的数据。还需输入：
    * **Start Column**：用字母表示法输入要清空的起始列。
    * **Number of Columns to Delete**：输入要清空的列数。`1` 表示只清空 **Start Column** 一列的数据。
  * **Specific Range**：以 [A1 表示法](https://developers.google.com/sheets/api/guides/concepts#cell)输入要清空数据的表格范围。

更多信息参见 [Method: spreadsheets.values.clear | Google Sheets](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/clear) API 文档。

## 创建新工作表 <a id="create-a-new-sheet"></a>

此操作用于创建新工作表。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Sheet Within Document**。
* **Operation**：选择 **Create**。
* **Document**：选择要在其中创建新工作表的电子表格。
  * 选择 **From list** 从下拉列表中选择电子表格标题，选择 **By URL** 输入电子表格的 URL，或选择 **By ID** 输入 `spreadsheetId`。
  * 你可以在 Google Sheets 的 URL 中找到 `spreadsheetId`：`https://docs.google.com/spreadsheets/d/spreadsheetId/edit#gid=0`。
* **Title**：输入新工作表的标题。

### 选项 <a id="options"></a>

* **Hidden**：开启此选项，让工作表在 UI 中保持隐藏。
* **Right To Left**：开启此选项，使用从右到左（RTL）的工作表而不是从左到右（LTR）的工作表。
* **Sheet ID**：输入工作表的 ID。
  * 你可以在 Google Sheets 的 URL 中找到 `sheetId`：`https://docs.google.com/spreadsheets/d/aBC-123_xYz/edit#gid=sheetId`
* **Sheet Index**：默认情况下，新工作表位于电子表格的最后一个位置。要改变这一行为，请输入你希望新工作表使用的索引。在指定索引处添加工作表时，Google 会递增其后所有工作表的索引。更多信息参见 [Sheets | SheetProperties](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/sheets#SheetProperties) 文档。
* **Tab Color**：输入十六进制颜色代码，或使用取色器设置 UI 中标签页的颜色。

更多信息参见 [Method: spreadsheets.batchUpdate | Google Sheets](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/batchUpdate) API 文档。

## 删除工作表 <a id="delete-a-sheet"></a>

此操作用于永久删除工作表。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Sheet Within Document**。
* **Operation**：选择 **Delete**。
* **Document**：选择包含你要删除的工作表的电子表格。
  * 选择 **From list** 从下拉列表中选择电子表格标题，选择 **By URL** 输入电子表格的 URL，或选择 **By ID** 输入 `spreadsheetId`。
  * 你可以在 Google Sheets 的 URL 中找到 `spreadsheetId`：`https://docs.google.com/spreadsheets/d/spreadsheetId/edit#gid=0`。
* **Sheet**：选择要删除的工作表。
  * 选择 **From list** 从下拉列表中选择工作表标题，选择 **By URL** 输入工作表的 URL，选择 **By ID** 输入 `sheetId`，或选择 **By Name** 输入工作表名称。
  * 你可以在 Google Sheets 的 URL 中找到 `sheetId`：`https://docs.google.com/spreadsheets/d/aBC-123_xYz/edit#gid=sheetId`。

更多信息参见 [Method: spreadsheets.batchUpdate | Google Sheets](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/batchUpdate) API 文档。

## 删除行或列 <a id="delete-rows-or-columns"></a>

此操作用于删除工作表中的行或列。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Sheet Within Document**。
* **Operation**：选择 **Delete Rows or Columns**。
* **Document**：选择包含你想删除行或列的工作表的电子表格。
  * 选择 **From list** 从下拉列表中选择电子表格标题，选择 **By URL** 输入电子表格的 URL，或选择 **By ID** 输入 `spreadsheetId`。
  * 你可以在 Google Sheets 的 URL 中找到 `spreadsheetId`：`https://docs.google.com/spreadsheets/d/spreadsheetId/edit#gid=0`。
* **Sheet**：选择要在其中删除行或列的工作表。
  * 选择 **From list** 从下拉列表中选择工作表标题，选择 **By URL** 输入工作表的 URL，选择 **By ID** 输入 `sheetId`，或选择 **By Name** 输入工作表名称。
  * 你可以在 Google Sheets 的 URL 中找到 `sheetId`：`https://docs.google.com/spreadsheets/d/aBC-123_xYz/edit#gid=sheetId`。
* **Start Row Number** 或 **Start Column**：输入开始删除的行号或列字母。
* **Number of Rows to Delete** 或 **Number of Columns to delete**：输入要删除的行数或列数。

更多信息参见 [Method: spreadsheets.batchUpdate | Google Sheets](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/batchUpdate) API 文档。

## 获取行 <a id="get-rows"></a>

此操作用于从工作表中读取一行或多行。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Sheet Within Document**。
* **Operation**：选择 **Get Row(s)**。
* **Document**：选择包含你想获取行的工作表的电子表格。
  * 选择 **From list** 从下拉列表中选择电子表格标题，选择 **By URL** 输入电子表格的 URL，或选择 **By ID** 输入 `spreadsheetId`。
  * 你可以在 Google Sheets 的 URL 中找到 `spreadsheetId`：`https://docs.google.com/spreadsheets/d/spreadsheetId/edit#gid=0`。
* **Sheet**：选择要读取行的工作表。
  * 选择 **From list** 从下拉列表中选择工作表标题，选择 **By URL** 输入工作表的 URL，选择 **By ID** 输入 `sheetId`，或选择 **By Name** 输入工作表名称。
  * 你可以在 Google Sheets 的 URL 中找到 `sheetId`：`https://docs.google.com/spreadsheets/d/aBC-123_xYz/edit#gid=sheetId`。
* **Filters**：默认情况下，节点返回工作表中的所有行。设置过滤条件可只返回部分结果：
  * **Column**：选择工作表中要搜索的列。
  * **Value**：输入要搜索的单元格值。你可以把输入数据参数拖到这里。如果你的过滤条件匹配到多行，n8n 只返回第一条结果。要获取所有匹配的行：
    1. 在 **Options** 下，选择 **Add Option** > **When Filter Has Multiple Matches**。
    2. 把 **When Filter Has Multiple Matches** 改为 **Return All Matches**。

### 选项 <a id="options"></a>

* **Data Location on Sheet**：用此选项指定数据范围。默认情况下，n8n 会自动检测范围，直到工作表的最后一行为止。
* **Output Formatting**：用此选项选择 n8n 如何格式化 Google Sheets 返回的数据。
  * **General Formatting**：
    * **Values (unformatted)**（默认）：n8n 移除货币符号和其他特殊格式，数据类型保持为数字。
    * **Values (formatted)**：n8n 通过把数据类型从数字转换为字符串，按值在 Google Sheets 中的显示方式展示（例如保留逗号或货币符号）。
    * **Formulas**：n8n 返回公式本身，不计算公式的输出。例如，若单元格 B2 中的公式为 `=A2`，n8n 会以文本形式返回 B2 的值 `=A2`。更多信息参见 [About date & time values | Google Sheets](https://developers.google.com/sheets/api/guides/formats#about_date_time_values)。
  * **Date Formatting**：更多信息参见 [DateTimeRenderOption | Google Sheets](https://developers.google.com/sheets/api/reference/rest/v4/DateTimeRenderOption)。
    * **Formatted Text**（默认）：按 Google Sheets 中的显示方式展示，取决于电子表格的区域设置。例如 `01/01/2024`。
    * **Serial Number**：自 1899 年 12 月 30 日起的天数。
  * **When Filter Has Multiple Matches**：设为 **Return All Matches** 可获取多个匹配结果。默认只返回第一条结果。

:::note
**第一行**

n8n 把 Google Sheet 的第一行视为标题行，读取所有行时不返回它。要读取第一行，请使用 **Options** 设置 **Data Location on Sheet**。
:::

更多信息参见 [Method: spreadsheets.batchUpdate | Google Sheets](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/batchUpdate) API 文档。

## 更新行 <a id="update-row"></a>

此操作用于更新工作表中已有的行。此操作只更新已有行。当在工作表中找不到匹配条目时要追加行，请改用 **Append or Update Row** 操作。

输入以下参数：

* **Credential to connect with**：创建或选择已有的 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
* **Resource**：选择 **Sheet Within Document**。
* **Operation**：选择 **Update Row**。
* **Document**：选择包含你要更新的工作表的电子表格。
  * 选择 **From list** 从下拉列表中选择电子表格标题，选择 **By URL** 输入电子表格的 URL，或选择 **By ID** 输入 `spreadsheetId`。
  * 你可以在 Google Sheets 的 URL 中找到 `spreadsheetId`：`https://docs.google.com/spreadsheets/d/spreadsheetId/edit#gid=0`。
* **Sheet**：选择要更新的工作表。
  * 选择 **From list** 从下拉列表中选择工作表标题，选择 **By URL** 输入工作表的 URL，选择 **By ID** 输入 `sheetId`，或选择 **By Name** 输入工作表标题。
  * 你可以在 Google Sheets 的 URL 中找到 `sheetId`：`https://docs.google.com/spreadsheets/d/aBC-123_xYz/edit#gid=sheetId`。
* **Mapping Column Mode**：
  * **Map Each Column Manually**：为每一列输入 **Values to Send**。
  * **Map Automatically**：n8n 会自动查找与 Google Sheets 中各列匹配的传入数据。在此模式下，请确保传入数据的字段与 Google Sheets 中的列一致。（如有需要，可在此节点前使用 [Edit Fields](/integrations/builtin/core-nodes/n8n-nodes-base-set/) 节点修改字段名。）
  * **Nothing**：不映射任何数据。

### 选项 <a id="options"></a>

* **Cell Format**：用此选项选择如何格式化单元格中的数据。更多信息参见 [Google Sheets API | CellFormat](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/cells#CellFormat)。
  * **Let Google Sheets format**（默认）：n8n 按 Google Sheets 的默认设置格式化单元格中的文本和数字。
  * **Let n8n format**：工作表中的新单元格会与 n8n 提供的输入数据保持相同的数据类型。
* **Data Location on Sheet**：需要指定工作表上数据范围的位置时使用此选项。
  * **Header Row**：指定包含列标题的行索引。
  * **First Data Row**：指定实际数据开始的行索引。

更多信息参见 [Method: spreadsheets.batchUpdate | Google Sheets](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/batchUpdate) API 文档。
