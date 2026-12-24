---
title: "Filter"
---


本文档介绍 n8n（一个工作流自动化平台）中的 Filter 节点，包含使用指引与示例链接。

根据条件过滤条目。如果条目满足条件，Filter 节点会把它传递给输出连线的下一个节点；如果不满足条件，Filter 节点会在输出中省略该条目。

## 节点参数 <a id="node-parameters"></a>

创建过滤用的比较 **Conditions**。

* 用数据类型下拉框选择条件的数据类型和比较操作类型。例如，要过滤某个特定日期之后的日期，选择 **Date & Time > is after**。
* 条件中要输入的字段和值会随你选择的数据类型和比较而变化。各数据类型的完整比较列表参见[可用的数据类型比较](#available-data-type-comparisons)。

选择 **Add condition** 来创建更多条件。

### 组合条件 <a id="combining-conditions"></a>

你可以选择在以下情况下保留条目：

* 满足全部条件时：创建两个或更多条件，并在条件之间的下拉框中选择 **AND**。
* 满足任一条件时：创建两个或更多条件，并在条件之间的下拉框中选择 **OR**。

你无法混用 AND 和 OR 规则。

## 节点选项 <a id="node-options"></a>

* **Ignore Case**：是否忽略字母大小写（开启），还是区分大小写（关闭）。
* **Less Strict Type Validation**：是否让 n8n 根据你选择的运算符尝试转换值类型（开启），还是不转换（关闭）。当节点报 "wrong type:" 错误时，请开启此项。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Filter 集成模板](https://n8n.io/integrations/filter)或[搜索全部模板](https://n8n.io/workflows/)

### 可用的数据类型比较 <a id="available-data-type-comparisons"></a>

#### String <a id="string"></a>

字符串数据类型支持以下比较：

* exists
* does not exist
* is empty
* is not empty
* is equal to
* is not equal to
* contains
* does not contain
* starts with
* does not start with
* ends with
* does not end with
* matches regex
* does not match regex

#### Number <a id="number"></a>

数字数据类型支持以下比较：

* exists
* does not exist
* is empty
* is not empty
* is equal to
* is not equal to
* is greater than
* is less than
* is greater than or equal to
* is less than or equal to

#### Date & Time <a id="date-and-time"></a>

日期与时间数据类型支持以下比较：

* exists
* does not exist
* is empty
* is not empty
* is equal to
* is not equal to
* is after
* is before
* is after or equal to
* is before or equal to

#### Boolean <a id="boolean"></a>

布尔数据类型支持以下比较：

* exists
* does not exist
* is empty
* is not empty
* is true
* is false
* is equal to
* is not equal to

#### Array <a id="array"></a>

数组数据类型支持以下比较：

* exists
* does not exist
* is empty
* is not empty
* contains
* does not contain
* length equal to
* length not equal to
* length greater than
* length less than
* length greater than or equal to
* length less than or equal to

#### Object <a id="object"></a>

对象数据类型支持以下比较：

* exists
* does not exist
* is empty
* is not empty
