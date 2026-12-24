---
title: "评估（Evaluation）"
---


本文介绍 n8n（一个工作流自动化平台）中的 Evaluation 节点，包含使用指引和示例链接。

Evaluation 节点执行与[评估](/build/integrate-ai/test-and-improve-ai-workflows/understand-why-to-test/)相关的各种操作，用来验证你的 AI 工作流的可靠性。

在以下场景中使用 Evaluation 节点：

* 根据工作流是否处于评估状态来有条件地执行逻辑
* 把评估结果写回 Google Sheets 数据集
* 把评估表现的评分指标记录到 n8n 的评估标签页

:::note
**Google Sheets 凭据**

Evaluation 节点的 **Set Outputs** 操作会把评估结果记录到数据表或 Google Sheets。要用 Google Sheets 作为记录位置，请配置 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
:::

## 操作 <a id="operations"></a>

Evaluation 节点提供以下操作：

* [**Set Outputs**](#set-outputs)：把评估结果写回数据表或 Google Sheets 数据集。
* [**Set Metrics**](#set-metrics)：把评估表现的评分指标记录到 n8n 的 **Evaluations** 标签页。
* [**Check If Evaluating**](#check-if-evaluating)：根据当前执行是否为评估来分支工作流执行逻辑。

可用参数和选项取决于所选的操作。

### Set Outputs <a id="set-outputs"></a>

**Set Outputs** 操作有以下参数：

* **Source**：选择评估结果的输出位置。默认值为 **Data table**。

  Source 的设置随所选 **Source** 不同而不同。

  * 当 **Source** 为 **Data table** 时：
    * **Data table**：按名称或 ID 选择数据表
  * 当 **Source** 为 **Google Sheets** 时：
    * **Credential to connect with**：创建或选择现有的 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
    * **Document Containing Dataset**：选择要把评估结果写入的电子表格文档。通常与你在 [Evaluation Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-evaluationtrigger/) 节点中选择的文档相同。
    * 选择 **From list** 从下拉列表中选电子表格标题，**By URL** 输入电子表格的 URL，或 **By ID** 输入 `spreadsheetId`。
      * `spreadsheetId` 可以在 Google Sheets 的 URL 中找到：`https://docs.google.com/spreadsheets/d/spreadsheetId/edit#gid=0`。
    * **Sheet Containing Dataset**：选择要把评估结果写入的工作表。通常与你在 [Evaluation Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-evaluationtrigger/) 节点中选择的工作表相同。
      * 选择 **From list** 从下拉列表中选工作表标题，**By URL** 输入工作表的 URL，**By ID** 输入 `sheetId`，或 **By Name** 输入工作表标题。
      * `sheetId` 可以在 Google Sheets 的 URL 中找到：`https://docs.google.com/spreadsheets/d/aBC-123_xYz/edit#gid=sheetId`。

要写入数据表或 Google Sheets 的条目在 **Outputs** 部分定义。每个输出设置以下内容：

* **Name**：要写入评估结果的 Google Sheets 列名。
* **Value**：要写入 Google Sheets 的值。

### Set Metrics <a id="set-metrics"></a>

**Set Metrics** 操作包含 **Metrics to Return** 部分，用于定义要记录和跟踪的评估指标。指标结果可以在工作流的 **Evaluations** 标签页查看。

每个要记录的指标设置以下内容：

* **Name**：指标使用的名称。
* **Value**：要记录的数值。运行评估后，可以把前序节点的值拖放到这里。指标值必须是数字。

### Check If Evaluating <a id="check-if-evaluating"></a>

**Check If Evaluating** 操作没有任何参数。它提供分支输出连接点，让你可以根据当前执行是否为评估来有条件地执行逻辑。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Evaluation 节点的集成模板](https://n8n.io/integrations/evaluation)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

进一步了解 n8n 的评估，参见[评估文档](/build/integrate-ai/test-and-improve-ai-workflows/understand-why-to-test/)

n8n 为评估提供了触发器节点。更多信息参见 [Evaluation Trigger 节点文档](/integrations/builtin/core-nodes/n8n-nodes-base-evaluationtrigger/)。

常见疑问、问题及建议的解决方法，参见评估的[提示与常见问题](/build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues/)页面。
