---
title: "Summarize"
---


本文介绍 n8n（一个工作流自动化平台）中的 Summarize 节点，包含使用指引和示例链接。

用 Summarize 节点把多个条目聚合到一起，方式类似于 Excel 的数据透视表。

## 节点参数 <a id="node-parameters"></a>

### Fields to Summarize <a id="fields-to-summarize"></a>

用这些字段定义你希望如何汇总输入数据。

* **Aggregation**：选择对指定字段使用的聚合方法。可选值包括：
  * **Append**：追加
    * 选择此选项后，需要决定是否开启 **Include Empty Values**。
  * **Average**：计算输入数据的数值平均值。
  * **Concatenate**：把输入数据中的多个值拼接在一起。
    * 选择此选项后，需要决定是否开启 **Include Empty Values**。
    * **Separator**：选择要在拼接值之间插入的分隔符。
  * **Count**：统计输入数据中值的总数。
  * **Count Unique**：统计输入数据中不重复值的数量。
  * **Max**：找出输入数据中的最大数值。
  * **Min**：找出输入数据中的最小数值。
  * **Sum**：把输入数据中的数值相加。
* **Field**：输入要执行聚合的字段名。

### Fields to Split By <a id="fields-to-split-by"></a>

输入要按其拆分汇总结果的输入字段名（类似 group by 语句）。这样可以根据其他字段中的值得到分组的汇总结果。

例如，输入数据包含 `Sales Rep` 和 `Deal Amount` 两列，并且我们对 `Deal Amount` 字段做 **Sum** 运算，那么可以按 `Sales Rep` 拆分，得到每个销售代表的 **Sum** 合计。

要按多个字段拆分，输入以逗号分隔的字段列表。

## 节点选项 <a id="node-options"></a>

### Continue if Field Not Found <a id="continue-if-field-not-found"></a>

默认情况下，如果任何条目中都不存在某个 **Field to Summarize**，节点会抛出错误。使用此选项可以改为继续执行并返回一个空条目（开关打开），或保持默认的报错行为（开关关闭）。

### Disable Dot Notation <a id="disable-dot-notation"></a>

默认情况下，n8n 启用点号表示法，以 `parent.child` 的格式引用子字段。使用此选项可以禁用点号表示法（开关打开）或继续使用点号（开关关闭）。

### Output Format <a id="output-format"></a>

选择输出的格式。如果你使用了 **Fields to Split By**，推荐使用此选项。

* **Each Split in a Separate Item**：为每个拆分出的字段生成一个单独的输出条目。
* **All Splits in a Single Item**：生成一个列出所有拆分字段的单个条目。

## Ignore items without valid fields to group by <a id="ignore-items-without-valid-fields-to-group-by"></a>

设置是否忽略不包含 **Fields to Split By** 的输入条目（开关打开则忽略，关闭则不忽略）。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Summarize 节点的集成模板](https://n8n.io/integrations/summarize)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

进一步了解 n8n 工作流中的[数据结构与数据流](/build/work-with-data/)。
