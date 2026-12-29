---
title: "日期与时间（Date & Time）"
---


本文介绍 n8n（一个工作流自动化平台）中的 Date & Time 节点，包含使用指引和示例链接。

Date & Time 节点用于处理日期和时间数据，并将其转换为不同的格式。

:::note
**时区设置**

该节点依赖时区设置。n8n 使用以下二者之一：

1. 工作流时区（如果已设置）。更多信息参见 [Workflow settings](/build/manage-workflows/configure-workflow-settings/)。
2. n8n 实例时区（如果未设置工作流时区）。自托管实例的默认值为 `America/New York`。n8n Cloud 会在实例所有者注册时尝试检测其时区，检测不到则回退为 GMT。自托管用户可以用[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization/)修改实例设置；n8n Cloud 实例所有者可以在 n8n Cloud 控制台中[更改实例时区](/deploy/use-n8n-cloud/configure-cloud/set-your-timezone/)。
   :::

:::note
**其他节点中的日期与时间**

你可以在 Code 节点以及任意节点的表达式中处理日期和时间。n8n 支持 Luxon，帮助你在 JavaScript 中处理日期和时间。更多信息参见[用 Luxon 处理日期与时间](/build/work-with-data/handle-special-data-types/work-with-dates-and-times/)。
:::

## 操作 <a id="operations"></a>

* **Add to a Date**：给日期加上指定的时间量。
* **Extract Part of a Date**：提取日期的一部分，如年、月或日。
* **Format a Date**：用预设选项或自定义表达式把日期转换为新格式。
* **Get Current Date**：获取当前日期，并可选择是否包含当前时间。适合用于触发其他流程和条件逻辑。
* **Get Time Between Dates**：以指定单位计算两个日期之间的时间量。
* **Round a Date**：把日期向上或向下取整到所选的单位，如月、日或小时。
* **Subtract From a Date**：从日期中减去指定的时间量。

每个操作各自的参数和选项见下文对应小节。

## Add to a Date <a id="add-to-a-date"></a>

用以下参数为此操作配置节点：

* **Date to Add To**：输入要更改的日期。
* **Time Unit to Add**：为 **Duration** 参数选择时间单位。
* **Duration**：输入要加到日期上的时间单位数量。
* **Output Field Name**：输入输出新日期的字段名。

### Add to a Date 选项 <a id="add-to-a-date-options"></a>

此操作只有一个选项：**Include Input Fields**。要把所有输入字段都包含进输出，就打开此选项；关闭时只输出 **Output Field Name** 及其内容。

## Extract Part of a Date <a id="extract-part-of-a-date"></a>

用以下参数为此操作配置节点：

* **Date**：输入要取整或提取部分的日期。
* **Part**：选择要提取的日期部分。可选：
  * **Year**
  * **Month**
  * **Week**
  * **Day**
  * **Hour**
  * **Minute**
  * **Second**
* **Output Field Name**：输入输出所提取日期部分的字段名。

### Extract Part of a Date 选项 <a id="extract-part-of-a-date-options"></a>

此操作只有一个选项：**Include Input Fields**。要把所有输入字段都包含进输出，就打开此选项；关闭时只输出 **Output Field Name** 及其内容。

## Format a Date <a id="format-a-date"></a>

用以下参数为此操作配置节点：

* **Date**：输入要格式化的日期。
* **Format**：选择要把日期转换成的格式。可选：
  * **Custom Format**：用 Luxon 的[特殊标记](https://moment.github.io/luxon/#/formatting?id=table-of-tokens)输入自定义格式。标记区分大小写。
  * **MM/DD/YYYY**：对于 `4 September 1986`，格式化为 `09/04/1986`。
  * **YYYY/MM/DD**：对于 `4 September 1986`，格式化为 `1986/09/04`。
  * **MMMM DD YYYY**：对于 `4 September 1986`，格式化为 `September 04 1986`。
  * **MM-DD-YYYY**：对于 `4 September 1986`，格式化为 `09-04-1986`。
  * **YYYY-MM-DD**：对于 `4 September 1986`，格式化为 `1986-09-04`。
* **Output Field Name**：输入输出格式化日期的字段名。

### Format a Date 选项 <a id="format-a-date-options"></a>

此操作包含以下选项：

* **Include Input Fields**：要把所有输入字段都包含进输出，就打开此选项；关闭时只输出 **Output Field Name** 及其内容。
* **From Date Format**：如果节点无法正确识别 **Date** 的格式，在这里输入该 **Date** 的格式，让节点能正确处理。格式用 Luxon 的[特殊标记](https://moment.github.io/luxon/#/formatting?id=table-of-tokens)书写。标记区分大小写。
* **Use Workflow Timezone**：选择使用输入数据的时区（关闭）还是工作流时区（开启）。

## Get Current Date <a id="get-current-date"></a>

用以下参数为此操作配置节点：

* **Include Current Time**：选择包含当前时间（开启）还是把时间设为午夜（关闭）。
* **Output Field Name**：输入输出当前日期的字段名。

### Get Current Date 选项 <a id="get-current-date-options"></a>

此操作包含以下选项：

* **Include Input Fields**：要把所有输入字段都包含进输出，就打开此选项；关闭时只输出 **Output Field Name** 及其内容。
* **Timezone**：设置要使用的时区。留空时，节点使用 n8n 实例的时区。

:::note
**+00:00 时区**

+00:00 时区请使用 `GMT`。
:::

## Get Time Between Dates <a id="get-time-between-dates"></a>

用以下参数为此操作配置节点：

* **Start Date**：输入要比较的较早日期。
* **End Date**：输入要比较的较晚日期。
* **Units**：选择计算时间间隔所用的单位，可以选多个。可选：
  * **Year**
  * **Month**
  * **Week**
  * **Day**
  * **Hour**
  * **Minute**
  * **Second**
  * **Millisecond**
* **Output Field Name**：输入输出计算所得时间间隔的字段名。

### Get Time Between Dates 选项 <a id="get-time-between-dates-options"></a>

Get Time Between Dates 操作包含 **Include Input Fields** 选项和 **Output as ISO String** 选项。关闭后者时，你选择的每个单位会各自返回一个时间差计算结果，例如：

```
timeDifference
years : 1
months : 3
days : 13
```

打开 **Output as ISO String** 选项后，节点会把输出格式化为单个 ISO 时长字符串，例如：`P1Y3M13D`。

ISO 时长格式的形式为 `P<n>Y<n>M<n>DT<n>H<n>M<n>S`，`<n>` 是其后单位对应的数字。

* P = 周期（时长），所有 ISO 时长字符串都以它开头。
* Y = 年
* M = 月
* W = 周
* D = 日
* T = 日期与时间之间的分隔符，用于避免月和分钟混淆
* H = 小时
* M = 分钟
* S = 秒

毫秒没有自己的单位，而是以小数秒表示。例如 2.1 毫秒写作 `0.0021S`。

## Round a Date <a id="round-a-date"></a>

用以下参数为此操作配置节点：

* **Date**：输入要取整的日期。
* **Mode**：选择 **Round Down** 还是 **Round Up**。
* **To Nearest**：选择取整到的单位。可选：
  * **Year**
  * **Month**
  * **Week**
  * **Day**
  * **Hour**
  * **Minute**
  * **Second**
* **Output Field Name**：输入输出取整后日期的字段名。

### Round a Date 选项 <a id="round-a-date-options"></a>

此操作只有一个选项：**Include Input Fields**。要把所有输入字段都包含进输出，就打开此选项；关闭时只输出 **Output Field Name** 及其内容。

## Subtract From a Date <a id="subtract-from-a-date"></a>

用以下参数为此操作配置节点：

* **Date to Subtract From**：输入要从中减去时间的日期。
* **Time Unit to Subtract**：为要减去的 **Duration** 数量选择单位。
* **Duration**：输入要从 **Date to Subtract From** 中减去的时间单位数量。
* **Output Field Name**：输入输出结果日期的字段名。

### Subtract From a Date 选项 <a id="subtract-from-a-date-options"></a>

此操作只有一个选项：**Include Input Fields**。要把所有输入字段都包含进输出，就打开此选项；关闭时只输出 **Output Field Name** 及其内容。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Date & Time 节点的集成模板](https://n8n.io/integrations/date-and-time)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

Date & Time 节点使用 [Luxon](https://moment.github.io/luxon)。你也可以在 [Code](/build/code-in-n8n/using-the-code-node/) 节点和[表达式](/build/work-with-data/expressions-versus-data-nodes/)中使用 Luxon。更多信息参见[用 Luxon 处理日期与时间](/build/work-with-data/handle-special-data-types/work-with-dates-and-times/)。

### 支持的日期格式 <a id="supported-date-formats"></a>

n8n 支持 [Luxon 支持的所有日期格式](https://moment.github.io/luxon/#/formatting?id=table-of-tokens)。标记区分大小写。
