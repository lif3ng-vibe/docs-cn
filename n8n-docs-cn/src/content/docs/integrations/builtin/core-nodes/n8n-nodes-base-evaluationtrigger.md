---
title: "评估触发器（Evaluation Trigger）"
---


了解如何在 n8n 中使用 Evaluation Trigger 节点。参考技术文档，把 Evaluation Trigger 节点集成到你的工作流中。

搭建[评估](/build/integrate-ai/test-and-improve-ai-workflows/understand-why-to-test/)以验证 AI 工作流可靠性时，使用 Evaluation Trigger 节点。评估期间，Evaluation Trigger 节点从 Google Sheets 读取评估数据集，把条目逐条按顺序送入工作流。

本页列出 Evaluation Trigger 节点的参数和选项。

:::note
**Google Sheets 凭据**

Evaluation Trigger 节点使用数据表或 Google Sheets 存储测试数据集。要用 Google Sheets 作为数据集来源，请配置 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
:::

## 参数 <a id="parameters"></a>

* **Source**：选择评估结果的输出位置。默认值为 **Data table**。

  Source 的设置随所选 **Source** 不同而不同。

  * 当 **Source** 为 **Data table** 时：
    * **Data table**：按名称或 ID 选择数据表。
    * **Limit Rows**：是否限制要处理的数据表行数。默认状态为 `off`。
      * **Max Rows to Process**：启用 **Limit Rows** 时，评估期间读取和处理的最大行数。默认值为 10。
      * **Filter Rows**：是否过滤要处理的数据表行。默认状态为 `off`。
  * 当 **Source** 为 **Google Sheets** 时：
    * **Credential to connect with**：创建或选择现有的 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
    * **Document Containing Dataset**：选择包含测试数据集所在工作表的电子表格文档。
      * 选择 **From list** 从下拉列表中选电子表格标题，**By URL** 输入电子表格的 URL，或 **By ID** 输入 `spreadsheetId`。
      * `spreadsheetId` 可以在 Google Sheets 的 URL 中找到：`https://docs.google.com/spreadsheets/d/spreadsheetId/edit#gid=0`。
    * **Sheet Containing Dataset**：选择包含测试数据集的工作表。
      * 选择 **From list** 从下拉列表中选工作表标题，**By URL** 输入工作表的 URL，**By ID** 输入 `sheetId`，或 **By Name** 输入工作表标题。
      * `sheetId` 可以在 Google Sheets 的 URL 中找到：`https://docs.google.com/spreadsheets/d/aBC-123_xYz/edit#gid=sheetId`。
    * **Limit Rows**：是否限制要处理的工作表行数。
      * **Max Rows to Process**：启用 **Limit Rows** 时，评估期间读取和处理的最大行数。
    * **Filters**：根据列值过滤评估数据集。
      * **Column**：选择要按其过滤的工作表列。选择 **From list** 从下拉列表中选列名，或 **By ID** 用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。
      * **Value**：要按其过滤的列值。评估只处理所选列等于给定值的行。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Evaluation Trigger 节点的集成模板](https://n8n.io/integrations/evaluation-trigger)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

进一步了解 n8n 的评估，参见[评估文档](/build/integrate-ai/test-and-improve-ai-workflows/understand-why-to-test/)

n8n 为评估提供了一个应用节点。更多信息参见 [Evaluation 节点文档](/integrations/builtin/core-nodes/n8n-nodes-base-evaluation/)。

常见疑问、问题及建议的解决方法，参见评估的[提示与常见问题](/build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues/)页面。
