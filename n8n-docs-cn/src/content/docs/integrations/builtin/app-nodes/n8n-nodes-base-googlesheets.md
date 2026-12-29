---
title: "Google Sheets"
---


n8n 中 Google Sheets 节点的文档。包含操作与配置的详细信息，并提供示例与凭据信息的链接。

用 Google Sheets 节点自动化 Google Sheets 中的工作，并把 Google Sheets 与其他应用集成。n8n 内置支持丰富的 Google Sheets 功能，包括创建、更新、删除、追加、移除和获取文档。

本页列出 Google Sheets 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
:::

## 操作 <a id="operations"></a>

* **Document**
  * [**Create**](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/document-operations/#create-a-spreadsheet)：创建电子表格。
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/document-operations/#delete-a-spreadsheet)：删除电子表格。
* **Sheet Within Document**
  * [**Append or Update Row**](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/sheet-operations/#append-or-update-row)：追加新行；如果已存在则更新当前行。
  * [**Append Row**](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/sheet-operations/#append-row)：创建新行。
  * [**Clear**](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/sheet-operations/#clear-a-sheet)：清空工作表中的所有数据。
  * [**Create**](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/sheet-operations/#create-a-new-sheet)：创建新工作表。
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/sheet-operations/#delete-a-sheet)：删除工作表。
  * [**Delete Rows or Columns**](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/sheet-operations/#delete-rows-or-columns)：从工作表中删除行和列。
  * [**Get Row(s)**](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/sheet-operations/#get-rows)：读取工作表中的所有行。
  * [**Update Row**](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/sheet-operations/#update-row)：更新工作表中的一行。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Google Sheets 的集成模板](https://n8n.io/integrations/google-sheets)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Google Sheets 的 API 文档](https://developers.google.com/sheets/api)。

## 常见问题 <a id="common-issues"></a>

常见疑问、问题与建议的解决方法，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/common-issues/)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
