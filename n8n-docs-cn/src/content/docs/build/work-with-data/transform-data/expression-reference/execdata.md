---
title: "Execdata"
---


## `$exec`.**`customData`** <a id="dollarexeccustomdata"></a>

**说明**：设置与读取自定义执行数据（例如用于过滤执行）。你也可以用 "Execution Data" 节点完成同样的操作。[更多信息](/build/understand-workflows/understand-executions/customize-executions-data/)

**语法**：`$exec`.`$exec`.**`customData`**

**返回**：CustomData

**来源**：n8n 自定义功能

## `$exec`.**`id`** <a id="dollarexecid"></a>

**说明**：当前工作流执行的 ID

**语法**：`$exec`.`$exec`.**`id`**

**返回**：String

**来源**：n8n 自定义功能

## `$exec`.**`mode`** <a id="dollarexecmode"></a>

**说明**：可取 3 个值之一：`test`（表示执行由点击 n8n 中的按钮触发）或 `production`（表示执行被自动触发）。运行工作流测试时使用 `evaluation`。

**语法**：`$exec`.`$exec`.**`mode`**

**返回**：String

**来源**：n8n 自定义功能

## `$exec`.**`resumeFormUrl`** <a id="dollarexecresumeformurl"></a>

**说明**：访问由 ["Wait" 节点](/integrations/builtin/core-nodes/n8n-nodes-base-wait/)生成的表单所用的 URL。

**语法**：`$exec`.`$exec`.**`resumeFormUrl`**

**返回**：String

**来源**：n8n 自定义功能

## `$exec`.**`resumeUrl`** <a id="dollarexecresumeurl"></a>

**说明**：恢复在 ["Wait" 节点](/integrations/builtin/core-nodes/n8n-nodes-base-wait/)处等待的工作流所要调用的 Webhook URL。

**语法**：`$exec`.`$exec`.**`resumeUrl`**

**返回**：String

**来源**：n8n 自定义功能

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
