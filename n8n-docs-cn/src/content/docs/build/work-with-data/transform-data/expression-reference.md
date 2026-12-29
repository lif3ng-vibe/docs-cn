---
title: "表达式参考"
---


以下是一些常用表达式。更完整的列表见下文。

## 本节内容

* [Array](/build/work-with-data/transform-data/expression-reference/array/)：处理数组的方法。
* [BinaryFile](/build/work-with-data/transform-data/expression-reference/binaryfile/)：二进制文件数据的属性。
* [Boolean](/build/work-with-data/transform-data/expression-reference/boolean/)：处理布尔值的方法。
* [CustomData](/build/work-with-data/transform-data/expression-reference/customdata/)：读取与设置自定义执行数据的方法。
* [Date](/build/work-with-data/transform-data/expression-reference/date/)：转换 JavaScript Date 的方法。
* [DateTime](/build/work-with-data/transform-data/expression-reference/datetime/)：处理 Luxon DateTime 的方法与属性。
* [ExecData](/build/work-with-data/transform-data/expression-reference/execdata/)：当前执行的属性。
* [HTTPResponse](/build/work-with-data/transform-data/expression-reference/httpresponse/)：最近一次 HTTP 调用响应的属性。
* [Item](/build/work-with-data/transform-data/expression-reference/item/)：当前条目的属性。
* [NodeInputData](/build/work-with-data/transform-data/expression-reference/nodeinputdata/)：读取当前节点输入的方法。
* [NodeOutputData](/build/work-with-data/transform-data/expression-reference/nodeoutputdata/)：读取节点输出的方法。
* [Number](/build/work-with-data/transform-data/expression-reference/number/)：处理数字的方法。
* [Object](/build/work-with-data/transform-data/expression-reference/object/)：处理对象的方法。
* [PrevNodeData](/build/work-with-data/transform-data/expression-reference/prevnodedata/)：描述输入来源节点的属性。
* [Root](/build/work-with-data/transform-data/expression-reference/root/)：顶层变量与辅助函数，例如 `$json` 和 `$now`。
* [String](/build/work-with-data/transform-data/expression-reference/string/)：处理字符串的方法。
* [WorkflowData](/build/work-with-data/transform-data/expression-reference/workflowdata/)：当前工作流的属性。

| 类别                           | 表达式                        | 说明                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------ | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 访问当前输入条目数据 | `$json`                           | 当前条目的 JSON 数据                                                                                                                                                                                                                                                                                                                                                     |
|                                | `$json.fieldName`                 | 当前条目的某个字段                                                                                                                                                                                                                                                                                                                                                         |
|                                | `$binary`                         | 当前条目的二进制数据                                                                                                                                                                                                                                                                                                                                                       |
| 访问先前节点数据      | `$("NodeName").first()`           | 某个节点中的第一个条目                                                                                                                                                                                                                                                                                                                                                              |
|                                | `$("NodeName").item`              | 某个节点的关联条目。更多信息见[条目关联](/build/work-with-data/reference-data/link-data-items/)。                                                                                                                                                                                                                                       |
|                                | `$("NodeName").all()`             | 某个节点的全部条目                                                                                                                                                                                                                                                                                                                                                               |
|                                | `$("NodeName").last()`            | 某个节点中的最后一个条目                                                                                                                                                                                                                                                                                                                                                               |
| 日期/时间                      | `$now`                            | 当前日期和时间                                                                                                                                                                                                                                                                                                                                                             |
|                                | `$today`                          | 今天的日期                                                                                                                                                                                                                                                                                                                                                                      |
|                                | `$now.toFormat("yyyy-MM-dd")`     | 把当前日期格式化为字符串                                                                                                                                                                                                                                                                                                                                                   |
| 条件判断                   | `$if(condition, "true", "false")` | 辅助函数：条件为真或假时返回对应的值                                                                                                                                                                                                                                                                                                            |
|                                | `condition ? true : false`        | 三元运算符：条件为真返回一个值，为假返回另一个值                                                                                                                                                                                                                                                                                                      |
|                                | `$ifEmpty(value, defaultValue)`   | 辅助函数：接收两个参数，先检测第一个参数是否为空，然后返回第一个参数（不为空时）或第二个参数（第一个参数为空时）。以下情况第一个参数算作空：`undefined`、`null`、空字符串 `''`、`value.length` 返回 `false` 的数组，以及 `Object.keys(value).length` 返回 `false` 的对象 |
| 字符串方法                 | `text.toUpperCase()`              | 转换为大写                                                                                                                                                                                                                                                                                                                                                              |
|                                | `text.toLowerCase()`              | 转换为小写                                                                                                                                                                                                                                                                                                                                                              |
|                                | `text.includes("foo")`            | 检查文本是否包含搜索词                                                                                                                                                                                                                                                                                                                                                |
|                                | `text.extractEmail()`             | 从文本中提取邮箱                                                                                                                                                                                                                                                                                                                                                           |
| 数组方法                  | `array.length`                    | 获取数组长度                                                                                                                                                                                                                                                                                                                                                                  |
|                                | `array.join(", ")`                | 用逗号作为分隔符连接数组元素                                                                                                                                                                                                                                                                                                                                     |
|                                | `array.filter(x => x <= 20)`      | 按过滤条件筛选数组的元素                                                                                                                                                                                                                                                                                                                            |
|                                | `array.map(x => x.id)`            | 转换数组的元素                                                                                                                                                                                                                                                                                                                                                       |

浏览下面的表格，按方法所作用的数据类型查找方法。点击方法名即可阅读它的详细文档。

## Array <a id="array"></a>

* [*`Array`*.**`append(elem1, elem2?, ..., elemN?)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayappend)

  把新元素添加到数组末尾。类似 `push()`，但返回修改后的数组。建议改用展开语法（见示例）。
* [*`Array`*.**`average()`**](/build/work-with-data/transform-data/expression-reference/array/#arrayaverage)

  返回数组中数字的平均值。如果包含任何非数字元素则抛出错误。
* [*`Array`*.**`chunk(length)`**](/build/work-with-data/transform-data/expression-reference/array/#arraychunk)

  把数组拆分为由子数组组成的数组，每个子数组的长度为给定值
* [*`Array`*.**`compact()`**](/build/work-with-data/transform-data/expression-reference/array/#arraycompact)

  从数组中移除空值。`null`、`""` 和 `undefined` 都算作空值。
* [*`Array`*.**`concat(array2, array3?, ... arrayN?)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayconcat)

  把一个或多个数组连接到基础数组的末尾
* [*`Array`*.**`difference(otherArray)`**](/build/work-with-data/transform-data/expression-reference/array/#arraydifference)

  比较两个数组。返回基础数组中不存在于 `otherArray` 的全部元素。
* [*`Array`*.**`filter(function(element, index?, array?), thisValue?)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayfilter)

  返回只包含满足条件的元素的数组。条件是一个返回 `true` 或 `false` 的函数。
* [*`Array`*.**`find(function(element, index?, array?), thisValue?)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayfind)

  返回数组中第一个满足给定条件的元素。条件是一个返回 `true` 或 `false` 的函数。没有匹配时返回 `undefined`。

如果你需要全部匹配的元素，请使用 `filter()`。

* [*`Array`*.**`first()`**](/build/work-with-data/transform-data/expression-reference/array/#arrayfirst)

  返回数组的第一个元素
* [*`Array`*.**`includes(element, start?)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayincludes)

  如果数组包含指定元素则返回 `true`
* [*`Array`*.**`indexOf(element, start?)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayindexof)

  返回数组中第一个匹配元素的位置，找不到该元素时返回 -1。位置从 0 开始。
* [*`Array`*.**`intersection(otherArray)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayintersection)

  比较两个数组。返回基础数组中同样存在于另一个数组的全部元素。
* [*`Array`*.**`isEmpty()`**](/build/work-with-data/transform-data/expression-reference/array/#arrayisempty)

  如果数组没有元素，或为 `null`、`undefined`，返回 `true`
* [*`Array`*.**`isNotEmpty()`**](/build/work-with-data/transform-data/expression-reference/array/#arrayisnotempty)

  如果数组至少有一个元素，返回 `true`
* [*`Array`*.**`join(separator?)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayjoin)

  把数组的全部元素合并为一个字符串，每个元素之间可以加可选的分隔符。

`split()` 的逆操作。

* [*`Array`*.**`last()`**](/build/work-with-data/transform-data/expression-reference/array/#arraylast)

  返回数组的最后一个元素
* [*`Array`*.**`length`**](/build/work-with-data/transform-data/expression-reference/array/#arraylength)

  数组中元素的数量
* [*`Array`*.**`map(function(element, index?, array?), thisValue?)`**](/build/work-with-data/transform-data/expression-reference/array/#arraymap)

  对原数组的每个元素应用一个函数，从而创建新数组
* [*`Array`*.**`max()`**](/build/work-with-data/transform-data/expression-reference/array/#arraymax)

  返回数组中最大的数字。如果包含任何非数字元素则抛出错误。
* [*`Array`*.**`min()`**](/build/work-with-data/transform-data/expression-reference/array/#arraymin)

  返回数组中最小的数字。如果包含任何非数字元素则抛出错误。
* [*`Array`*.**`pluck(fieldName1?, fieldName2?, …)`**](/build/work-with-data/transform-data/expression-reference/array/#arraypluck)

  返回一个数组，其中包含数组内每个对象中给定字段的值。忽略所有不是对象、或没有与给定字段名匹配的键的数组元素。
* [*`Array`*.**`randomItem()`**](/build/work-with-data/transform-data/expression-reference/array/#arrayrandomitem)

  从数组中随机返回一个元素
* [*`Array`*.**`reduce(function(prevResult, currentElem, currentIndex?, array?), initResult)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayreduce)

  对每个元素应用一个函数，把数组归约为单个值。该函数把当前元素与此前元素归约的结果相结合，产生新的结果。
* [*`Array`*.**`removeDuplicates(keys?)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayremoveduplicates)

  从数组中移除重复出现的元素
* [*`Array`*.**`renameKeys(from, to)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayrenamekeys)

  更改数组中所有对象里匹配的键（字段名）。通过追加参数可一次重命名多个键，即 `from1, to1, from2, to2, ...`。
* [*`Array`*.**`reverse()`**](/build/work-with-data/transform-data/expression-reference/array/#arrayreverse)

  反载数组中元素的顺序
* [*`Array`*.**`slice(start, end)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayslice)

  返回数组的一部分，从 `start` 索引开始、到 `end` 索引为止（不含 `end`）。索引从 0 开始。
* [*`Array`*.**`smartJoin(keyField, nameField)`**](/build/work-with-data/transform-data/expression-reference/array/#arraysmartjoin)

  从对象数组创建单个对象。数组中的每个对象为返回的对象提供一个字段。数组中的每个对象都必须包含一个以键名命名的字段和一个存放值的字段。
* [*`Array`*.**`sort(compareFunction(a, b)?)`**](/build/work-with-data/transform-data/expression-reference/array/#arraysort)

  重新排列数组元素的顺序。按字母顺序排序字符串时无需参数。排序数字或对象时见示例。
* [*`Array`*.**`sum()`**](/build/work-with-data/transform-data/expression-reference/array/#arraysum)

  返回数组中所有数字的总和。如果包含任何非数字元素则抛出错误。
* [*`Array`*.**`toJsonString()`**](/build/work-with-data/transform-data/expression-reference/array/#arraytojsonstring)

  把数组转换为 JSON 字符串。与 JavaScript 的 `JSON.stringify()` 相同。
* [*`Array`*.**`toSpliced(start, deleteCount, elem1, ....., elemN)`**](/build/work-with-data/transform-data/expression-reference/array/#arraytospliced)

  在给定位置添加和/或移除数组元素。

另见 `slice()` 和 `append()`。

* [*`Array`*.**`toString()`**](/build/work-with-data/transform-data/expression-reference/array/#arraytostring)

  把数组转换为以逗号分隔值的字符串。要使用其他分隔符，请改用 `join()`。
* [*`Array`*.**`union(otherArray)`**](/build/work-with-data/transform-data/expression-reference/array/#arrayunion)

  连接两个数组，然后去除重复项
* [*`Array`*.**`unique()`**](/build/work-with-data/transform-data/expression-reference/array/#arrayunique)

  从数组中移除重复元素

## BinaryFile <a id="binaryfile"></a>

* [`binaryFile`.**`directory`**](/build/work-with-data/transform-data/expression-reference/binaryfile/#binaryfiledirectory)

  文件所在目录的路径。可用于区分不同目录下的同名文件。如果 n8n 配置为把文件存入自身数据库，则不会设置该属性。
* [`binaryFile`.**`fileExtension`**](/build/work-with-data/transform-data/expression-reference/binaryfile/#binaryfilefileextension)

  文件名后附带的后缀（例如 `txt`）
* [`binaryFile`.**`fileName`**](/build/work-with-data/transform-data/expression-reference/binaryfile/#binaryfilefilename)

  文件名，含扩展名
* [`binaryFile`.**`fileSize`**](/build/work-with-data/transform-data/expression-reference/binaryfile/#binaryfilefilesize)

  表示文件大小的字符串
* [`binaryFile`.**`fileType`**](/build/work-with-data/transform-data/expression-reference/binaryfile/#binaryfilefiletype)

  表示文件类型的字符串，例如 `image`。对应 MIME 类型的第一部分。
* [`binaryFile`.**`id`**](/build/work-with-data/transform-data/expression-reference/binaryfile/#binaryfileid)

  文件的唯一 ID。当文件存储在磁盘或 S3 等存储服务中时，用它来标识文件。
* [`binaryFile`.**`mimeType`**](/build/work-with-data/transform-data/expression-reference/binaryfile/#binaryfilemimetype)

  表示文件内容格式的字符串，例如 `image/jpeg`

## Boolean <a id="boolean"></a>

* [*`Boolean`*.**`isEmpty()`**](/build/work-with-data/transform-data/expression-reference/boolean/#booleanisempty)

  如果布尔值为 `false`、`null` 或 `undefined`，返回 `true`。如果布尔值为 `true`，返回 `false`。
* [*`Boolean`*.**`isNotEmpty()`**](/build/work-with-data/transform-data/expression-reference/boolean/#booleanisnotempty)

  如果布尔值为 `true`，返回 `true`。如果布尔值为 `false`、`null` 或 `undefined`，返回 `false`。它是 `isEmpty()` 的反向操作。
* [*`Boolean`*.**`toNumber()`**](/build/work-with-data/transform-data/expression-reference/boolean/#booleantonumber)

  把 `true` 转换为 1，把 `false` 转换为 0
* [*`Boolean`*.**`toString()`**](/build/work-with-data/transform-data/expression-reference/boolean/#booleantostring)

  把 `true` 转换为字符串 'true'，把 `false` 转换为字符串 'false'

## CustomData <a id="customdata"></a>

* [`$execution.customData`.**`get(key)`**](/build/work-with-data/transform-data/expression-reference/customdata/#dollarexecutioncustomdataget)

  返回存储在给定键下的自定义执行数据。[更多信息](/build/understand-workflows/understand-executions/customize-executions-data/)
* [`$execution.customData`.**`getAll()`**](/build/work-with-data/transform-data/expression-reference/customdata/#dollarexecutioncustomdatagetall)

  返回当前执行中已设置的全部自定义数据键值对。[更多信息](/build/understand-workflows/understand-executions/customize-executions-data/)
* [`$execution.customData`.**`set(key, value)`**](/build/work-with-data/transform-data/expression-reference/customdata/#dollarexecutioncustomdataset)

  把自定义执行数据存储到指定键下。用它即可轻松按这些数据过滤执行。[更多信息](/build/understand-workflows/understand-executions/customize-executions-data/)
* [`$execution.customData`.**`setAll(obj)`**](/build/work-with-data/transform-data/expression-reference/customdata/#dollarexecutioncustomdatasetall)

  为执行设置多个自定义数据键值对。用它即可轻松按这些数据过滤执行。[更多信息](/build/understand-workflows/understand-executions/customize-executions-data/)

## Date <a id="date"></a>

* [*`Date`*.**`toDateTime()`**](/build/work-with-data/transform-data/expression-reference/date/#datetodatetime)

  把 JavaScript Date 转换为 Luxon DateTime。转换后的 DateTime 包含相同的信息，但更易于操作。

## DateTime <a id="datetime"></a>

* [*`DateTime`*.**`day`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeday)

  一个月中的第几天（1-31）
* [*`DateTime`*.**`diffTo(otherDateTime, unit)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimediffto)

  以给定的单位返回两个 DateTime 之间的差值
* [*`DateTime`*.**`diffToNow(unit)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimedifftonow)

  以给定的单位返回当前时刻与该 DateTime 之间的差值。要得到文字形式的表示，请改用 `toRelative()`。
* [*`DateTime`*.**`endOf(unit, opts)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeendof)

  把 DateTime 向上取整到某个单位的末尾，例如月末
* [*`DateTime`*.**`equals(other)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeequals)

  如果两个 DateTime 表示完全相同的时刻且处于同一时区，返回 `true`。要做宽松一些的比较，请使用 `hasSame()`。
* [*`DateTime`*.**`extract(unit?)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeextract)

  以数字形式提取日期或时间的某一部分，例如月份。要提取文字形式的名称，见 `format()`。
* [*`DateTime`*.**`format(fmt)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeformat)

  按指定格式把 DateTime 转换为字符串。[格式化指南](https://moment.github.io/luxon/#/formatting?id=table-of-tokens)。对于常见格式，`toLocaleString()` 可能更简单。
* [*`DateTime`*.**`hasSame(otherDateTime, unit)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimehassame)

  如果两个 DateTime 在指定单位上完全相同，返回 `true`。比较时会忽略时区（只比较本地时间），因此如有需要请先使用 `toUTC()`。
* [*`DateTime`*.**`hour`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimehour)

  一天中的第几小时（0-23）
* [*`DateTime`*.**`isBetween(date1, date2)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeisbetween)

  如果该 DateTime 位于指定的两个时刻之间，返回 `true`
* [*`DateTime`*.**`isEmpty()`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeisempty)

  对所有 DateTime 都返回 `false`。对 `null` 或 `undefined` 返回 `true`。
* [*`DateTime`*.**`isInDST`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeisindst)

  该 DateTime 是否处于夏令时
* [*`DateTime`*.**`isNotEmpty()`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeisnotempty)

  对所有 DateTime 都返回 `true`。对 `null` 或 `undefined` 返回 `false`。
* [*`DateTime`*.**`locale`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimelocale)

  DateTime 的区域设置（locale），例如 'en-GB'。格式化 DateTime 时会用到该设置。
* [*`DateTime`*.**`millisecond`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimemillisecond)

  一秒中的第几毫秒（0-999）
* [*`DateTime`*.**`minus(n, unit?)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeminus)

  从 DateTime 中减去给定的时间段
* [*`DateTime`*.**`minute`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeminute)

  一小时中的第几分钟（0-59）
* [*`DateTime`*.**`month`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimemonth)

  月份（1-12）
* [*`DateTime`*.**`monthLong`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimemonthlong)

  月份的文字全称，例如 'October'。未指定区域设置时，默认使用系统区域设置。
* [*`DateTime`*.**`monthShort`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimemonthshort)

  月份的文字缩写，例如 'Oct'。未指定区域设置时，默认使用系统区域设置。
* [*`DateTime`*.**`plus(n, unit?)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeplus)

  给 DateTime 加上给定的时间段
* [*`DateTime`*.**`quarter`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimequarter)

  一年中的第几季度（1-4）
* [*`DateTime`*.**`second`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimesecond)

  一分钟中的第几秒（0-59）
* [*`DateTime`*.**`set(values)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeset)

  为 DateTime 的指定单位赋新值。要对 DateTime 取整，另见 `startOf()` 和 `endOf()`。
* [*`DateTime`*.**`setLocale(locale)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimesetlocale)

  设置区域设置，它决定 DateTime 的语言与格式。生成 DateTime 的文字表示时很有用，例如配合 `format()` 或 `toLocaleString()` 使用。
* [*`DateTime`*.**`setZone(zone, opts)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimesetzone)

  把 DateTime 转换到给定时区。除非在选项中指定，DateTime 仍表示同一时刻。另见 `toLocal()` 和 `toUTC()`。
* [*`DateTime`*.**`startOf(unit, opts)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimestartof)

  把 DateTime 向下取整到某个单位的起点，例如月初
* [*`DateTime`*.**`toISO(opts)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimetoiso)

  返回符合 ISO 8601 标准的 DateTime 字符串表示
* [*`DateTime`*.**`toLocal()`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimetolocal)

  把 DateTime 转换为工作流的本地时区。除非在参数中指定，DateTime 仍表示同一时刻。工作流的时区可在工作流设置中配置。
* [*`DateTime`*.**`toLocaleString(formatOpts)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimetolocalestring)

  返回表示 DateTime 的本地化字符串，即与其区域设置相对应的语言和格式。未指定时默认使用系统区域设置。
* [*`DateTime`*.**`toMillis()`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimetomillis)

  返回以毫秒为单位的 Unix 时间戳（自 1970 年 1 月 1 日起经过的毫秒数）
* [*`DateTime`*.**`toRelative(options)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimetorelative)

  返回相对于当前时间的文字表示，例如 'in two days'。默认向下取整。
* [*`DateTime`*.**`toSeconds()`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimetoseconds)

  返回以秒为单位的 Unix 时间戳（自 1970 年 1 月 1 日起经过的秒数）
* [*`DateTime`*.**`toString()`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimetostring)

  返回 DateTime 的字符串表示。与 `toISO()` 类似。要使用更多格式化选项，见 `format()` 或 `toLocaleString()`。
* [*`DateTime`*.**`toUTC(offset, opts)`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimetoutc)

  把 DateTime 转换到 UTC 时区。除非在参数中指定，DateTime 仍表示同一时刻。转换到其他时区请使用 `setZone()`。
* [*`DateTime`*.**`weekday`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeweekday)

  一周中的第几天。1 表示周一，7 表示周日。
* [*`DateTime`*.**`weekdayLong`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeweekdaylong)

  星期几的文字全称，例如 'Wednesday'。未指定区域设置时，默认使用系统区域设置。
* [*`DateTime`*.**`weekdayShort`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeweekdayshort)

  星期几的文字缩写，例如 'Wed'。未指定区域设置时，默认使用系统区域设置。
* [*`DateTime`*.**`weekNumber`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeweeknumber)

  一年中的第几周（约 1-52）
* [*`DateTime`*.**`year`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeyear)

  年份
* [*`DateTime`*.**`zone`**](/build/work-with-data/transform-data/expression-reference/datetime/#datetimezone)

  与该 DateTime 关联的时区

## ExecData <a id="execdata"></a>

* [`$exec`.**`customData`**](/build/work-with-data/transform-data/expression-reference/execdata/#dollarexeccustomdata)

  设置与读取自定义执行数据（例如用于过滤执行）。你也可以用 "Execution Data" 节点完成同样的操作。[更多信息](/build/understand-workflows/understand-executions/customize-executions-data/)
* [`$exec`.**`id`**](/build/work-with-data/transform-data/expression-reference/execdata/#dollarexecid)

  当前工作流执行的 ID
* [`$exec`.**`mode`**](/build/work-with-data/transform-data/expression-reference/execdata/#dollarexecmode)

  可取 3 个值之一：`test`（表示执行由点击 n8n 中的按钮触发）或 `production`（表示执行被自动触发）。运行工作流测试时使用 `evaluation`。
* [`$exec`.**`resumeFormUrl`**](/build/work-with-data/transform-data/expression-reference/execdata/#dollarexecresumeformurl)

  访问由 ["Wait" 节点](/integrations/builtin/core-nodes/n8n-nodes-base-wait/)生成的表单所用的 URL。
* [`$exec`.**`resumeUrl`**](/build/work-with-data/transform-data/expression-reference/execdata/#dollarexecresumeurl)

  恢复在 ["Wait" 节点](/integrations/builtin/core-nodes/n8n-nodes-base-wait/)处等待的工作流所要调用的 Webhook URL。

## HTTPResponse <a id="httpresponse"></a>

* [`$response`.**`body`**](/build/work-with-data/transform-data/expression-reference/httpresponse/#dollarresponsebody)

  最近一次 HTTP 调用响应对象的 body。仅在 "HTTP Request" 节点中可用
* [`$response`.**`headers`**](/build/work-with-data/transform-data/expression-reference/httpresponse/#dollarresponseheaders)

  最近一次 HTTP 调用返回的 headers。仅在 "HTTP Request" 节点中可用。
* [`$response`.**`statusCode`**](/build/work-with-data/transform-data/expression-reference/httpresponse/#dollarresponsestatuscode)

  最近一次 HTTP 调用返回的 HTTP 状态码。仅在 "HTTP Request" 节点中可用。
* [`$response`.**`statusMessage`**](/build/work-with-data/transform-data/expression-reference/httpresponse/#dollarresponsestatusmessage)

  关于请求状态的可选消息。仅在 "HTTP Request" 节点中可用。

## Item <a id="item"></a>

* [`$item`.**`binary`**](/build/work-with-data/transform-data/expression-reference/item/#dollaritembinary)

  返回条目包含的所有二进制数据
* [`$item`.**`json`**](/build/work-with-data/transform-data/expression-reference/item/#dollaritemjson)

  返回条目包含的 JSON 数据。[更多信息](/build/work-with-data/understand-n8ns-data-structure/)

## NodeInputData <a id="nodeinputdata"></a>

* [`$input`.**`all(branchIndex?, runIndex?)`**](/build/work-with-data/transform-data/expression-reference/nodeinputdata/#dollarinputall)

  返回当前节点输入条目组成的数组
* [`$input`.**`first(branchIndex?, runIndex?)`**](/build/work-with-data/transform-data/expression-reference/nodeinputdata/#dollarinputfirst)

  返回当前节点的第一个输入条目
* [`$input`.**`item`**](/build/work-with-data/transform-data/expression-reference/nodeinputdata/#dollarinputitem)

  返回当前正在处理的输入条目
* [`$input`.**`last(branchIndex?, runIndex?)`**](/build/work-with-data/transform-data/expression-reference/nodeinputdata/#dollarinputlast)

  返回当前节点的最后一个输入条目
* [`$input`.**`params`**](/build/work-with-data/transform-data/expression-reference/nodeinputdata/#dollarinputparams)

  当前节点的配置设置。即你在配置节点时在节点内填写的参数（例如它的操作）。

## NodeOutputData <a id="nodeoutputdata"></a>

* [`$()`.**`all(branchIndex?, runIndex?)`**](/build/work-with-data/transform-data/expression-reference/nodeoutputdata/#dollarall)

  返回该节点输出条目组成的数组
* [`$()`.**`first(branchIndex?, runIndex?)`**](/build/work-with-data/transform-data/expression-reference/nodeoutputdata/#dollarfirst)

  返回该节点输出的第一个条目
* [`$()`.**`isExecuted`**](/build/work-with-data/transform-data/expression-reference/nodeoutputdata/#dollarisexecuted)

  节点已执行则为 `true`，否则为 `false`
* [`$()`.**`item`**](/build/work-with-data/transform-data/expression-reference/nodeoutputdata/#dollaritem)

  返回匹配的条目，即用于在当前节点中生成当前条目的那个条目。[更多信息](/build/work-with-data/reference-data/link-data-items/)
* [`$()`.**`itemMatching(currentItemIndex?)`**](/build/work-with-data/transform-data/expression-reference/nodeoutputdata/#dollaritemmatching)

  返回匹配的条目，即用于在当前节点中生成指定索引处条目的那个条目。[更多信息](/build/work-with-data/reference-data/link-data-items/)
* [`$()`.**`last(branchIndex?, runIndex?)`**](/build/work-with-data/transform-data/expression-reference/nodeoutputdata/#dollarlast)

  返回该节点输出的最后一个条目
* [`$()`.**`params`**](/build/work-with-data/transform-data/expression-reference/nodeoutputdata/#dollarparams)

  指定节点的配置设置。即你在该节点的 UI 中填写的参数（例如它的操作）。

## Number <a id="number"></a>

* [*`Number`*.**`abs()`**](/build/work-with-data/transform-data/expression-reference/number/#numberabs)

  返回数字的绝对值，即去掉负号
* [*`Number`*.**`ceil()`**](/build/work-with-data/transform-data/expression-reference/number/#numberceil)

  把数字向上取整到下一个整数
* [*`Number`*.**`floor()`**](/build/work-with-data/transform-data/expression-reference/number/#numberfloor)

  把数字向下取整到最近的整数
* [*`Number`*.**`format(locale?, options?)`**](/build/work-with-data/transform-data/expression-reference/number/#numberformat)

  返回表示该数字的格式化字符串。适用于按特定语言或货币进行格式化。与 [`Intl.NumberFormat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat) 相同。
* [*`Number`*.**`isEmpty()`**](/build/work-with-data/transform-data/expression-reference/number/#numberisempty)

  如果数字为 `0`、`NaN`、`null` 或 `undefined`，返回 `true`。对其他所有数字返回 `false`。
* [*`Number`*.**`isEven()`**](/build/work-with-data/transform-data/expression-reference/number/#numberiseven)

  如果数字是偶数，返回 `true`。如果数字不是整数则抛出错误。
* [*`Number`*.**`isInteger()`**](/build/work-with-data/transform-data/expression-reference/number/#numberisinteger)

  如果数字是整数，返回 `true`
* [*`Number`*.**`isNotEmpty()`**](/build/work-with-data/transform-data/expression-reference/number/#numberisnotempty)

  除 `0` 和 `NaN` 外的所有数字都返回 `true`。如果数字为 `0`、`NaN`、`null` 或 `undefined`，返回 `false`。它是 `isEmpty()` 的反向操作。
* [*`Number`*.**`isOdd()`**](/build/work-with-data/transform-data/expression-reference/number/#numberisodd)

  如果数字是奇数，返回 `true`。如果数字不是整数则抛出错误。
* [*`Number`*.**`round(decimalPlaces?)`**](/build/work-with-data/transform-data/expression-reference/number/#numberround)

  返回四舍五入到最近整数（或指定小数位数）的数字
* [*`Number`*.**`toBoolean()`**](/build/work-with-data/transform-data/expression-reference/number/#numbertoboolean)

  把数字转换为布尔值。`0` 变为 `false`；其余都变为 `true`。
* [*`Number`*.**`toDateTime(format?)`**](/build/work-with-data/transform-data/expression-reference/number/#numbertodatetime)

  把数字时间戳转换为 DateTime。如果时间戳不是毫秒格式，必须指定其格式。使用 n8n（或工作流设置）中的时区。
* [*`Number`*.**`toLocaleString(locales?, options?)`**](/build/work-with-data/transform-data/expression-reference/number/#numbertolocalestring)

  返回表示该数字的本地化字符串，即与其区域设置相对应的语言和格式。未指定时默认使用系统区域设置。
* [*`Number`*.**`toString(radix?)`**](/build/work-with-data/transform-data/expression-reference/number/#numbertostring)

  把数字转换为简单的文本表示。要使用更多格式化选项，见 `toLocaleString()`。

## Object <a id="object"></a>

* [*`Object`*.**`compact()`**](/build/work-with-data/transform-data/expression-reference/object/#objectcompact)

  移除所有取值为空的字段，即值为 `null` 或 `""` 的字段
* [*`Object`*.**`hasField(name)`**](/build/work-with-data/transform-data/expression-reference/object/#objecthasfield)

  如果存在名为 `name` 的字段，返回 `true`。只检查顶层键。比较区分大小写。
* [*`Object`*.**`isEmpty()`**](/build/work-with-data/transform-data/expression-reference/object/#objectisempty)

  如果对象没有设置任何键（字段），或为 `null`、`undefined`，返回 `true`
* [*`Object`*.**`isNotEmpty()`**](/build/work-with-data/transform-data/expression-reference/object/#objectisnotempty)

  如果对象至少设置了一个键（字段），返回 `true`
* [*`Object`*.**`keepFieldsContaining(value)`**](/build/work-with-data/transform-data/expression-reference/object/#objectkeepfieldscontaining)

  移除所有取值与给定 `value` 没有任何部分匹配的字段。比较区分大小写。非字符串字段总是被移除。
* [*`Object`*.**`keys()`**](/build/work-with-data/transform-data/expression-reference/object/#objectkeys)

  返回包含对象全部字段名（键）的数组。与 JavaScript 的 `Object.keys(obj)` 相同。
* [*`Object`*.**`merge(otherObject)`**](/build/work-with-data/transform-data/expression-reference/object/#objectmerge)

  把两个对象合并为一个。如果某个键（字段名）同时存在于两个对象中，使用第一个（基础）对象的值。
* [*`Object`*.**`removeField(key)`**](/build/work-with-data/transform-data/expression-reference/object/#objectremovefield)

  从对象中移除一个字段。与 JavaScript 的 `delete` 相同。
* [*`Object`*.**`removeFieldsContaining(value)`**](/build/work-with-data/transform-data/expression-reference/object/#objectremovefieldscontaining)

  移除所有取值与给定 `value` 存在部分匹配的键（字段）。比较区分大小写。非字符串字段总是被保留。
* [*`Object`*.**`toJsonString()`**](/build/work-with-data/transform-data/expression-reference/object/#objecttojsonstring)

  把对象转换为 JSON 字符串。与 JavaScript 的 `JSON.stringify()` 类似。
* [*`Object`*.**`urlEncode()`**](/build/work-with-data/transform-data/expression-reference/object/#objecturlencode)

  由对象的键和值生成 URL 参数字符串。仅支持顶层键。
* [*`Object`*.**`values()`**](/build/work-with-data/transform-data/expression-reference/object/#objectvalues)

  返回包含对象全部字段取值的数组。与 JavaScript 的 `Object.values(obj)` 相同。

## PrevNodeData <a id="prevnodedata"></a>

* [**`name`**](/build/work-with-data/transform-data/expression-reference/prevnodedata/#name)

  当前输入来源节点的名称。

如果节点有多个输入连接器（例如 "Merge" 节点），总是使用当前节点的第一个输入连接器。

* [**`outputIndex`**](/build/work-with-data/transform-data/expression-reference/prevnodedata/#outputindex)

  当前输入来源输出连接器的索引。当前一个节点有多个输出时使用（例如 "If" 或 "Switch" 节点）。

如果节点有多个输入连接器（例如 "Merge" 节点），总是使用当前节点的第一个输入连接器。

* [**`runIndex`**](/build/work-with-data/transform-data/expression-reference/prevnodedata/#runindex)

  生成当前输入的前一个节点的运行轮次。

如果节点有多个输入连接器（例如 "Merge" 节点），总是使用当前节点的第一个输入连接器。

## Root <a id="root"></a>

* [**`$(nodeName)`**](/build/work-with-data/transform-data/expression-reference/root/#dollar)

  返回指定节点的数据
* [**`$binary`**](/build/work-with-data/transform-data/expression-reference/root/#dollarbinary)

  返回当前节点当前条目的全部二进制输入数据。`$input.item.binary` 的简写。
* [**`$execution`**](/build/work-with-data/transform-data/expression-reference/root/#dollarexecution)

  读取或设置当前执行的元数据
* [**`$fromAI(key, description?, type?, defaultValue?)`**](/build/work-with-data/transform-data/expression-reference/root/#dollarfromai)

  当需要由大语言模型提供节点参数的取值时使用。建议提供描述以获得更好的结果。
* [**`$if(condition, valueIfTrue, valueIfFalse)`**](/build/work-with-data/transform-data/expression-reference/root/#dollarif)

  根据 `condition` 返回两个值之一。与 JavaScript 中的 `?` 运算符类似。
* [**`$ifEmpty(value, valueIfEmpty)`**](/build/work-with-data/transform-data/expression-reference/root/#dollarifempty)

  第一个参数不为空时返回它，否则返回第二个参数。以下取值算作空：`""`、`[]`、`{}`、`null`、`undefined`
* [**`$input`**](/build/work-with-data/transform-data/expression-reference/root/#dollarinput)

  当前节点的输入数据
* [**`$itemIndex`**](/build/work-with-data/transform-data/expression-reference/root/#dollaritemindex)

  当前正在处理的条目在输入条目列表中的位置
* [**`$jmespath(obj, expression)`**](/build/work-with-data/transform-data/expression-reference/root/#dollarjmespath)

  使用 [JMESPath](/build/code-in-n8n/use-built-in-shortcuts/jmespath/) 表达式从对象（或对象数组）中提取数据。查询复杂嵌套对象时很有用。表达式无效时返回 `undefined`。
* [**`$json`**](/build/work-with-data/transform-data/expression-reference/root/#dollarjson)

  返回当前节点当前条目的 JSON 输入数据。`$input.item.json` 的简写。[更多信息](/build/work-with-data/understand-n8ns-data-structure/)
* [**`$max(num1, num2, …, numN)`**](/build/work-with-data/transform-data/expression-reference/root/#dollarmax)

  返回给定数字中的最大值
* [**`$min(num1, num2, …, numN)`**](/build/work-with-data/transform-data/expression-reference/root/#dollarmin)

  返回给定数字中的最小值
* [**`$nodeVersion`**](/build/work-with-data/transform-data/expression-reference/root/#dollarnodeversion)

  当前节点的版本（显示在节点设置面板底部）
* [**`$now`**](/build/work-with-data/transform-data/expression-reference/root/#dollarnow)

  表示当前时刻的 DateTime。

使用工作流的时区（可在工作流设置中修改）。

* [**`numberList(start, end)`**](/build/work-with-data/transform-data/expression-reference/root/#numberlist)

  返回从 `start` 到 `end`、步长为 1 的数字数组
* [**`$pageCount`**](/build/work-with-data/transform-data/expression-reference/root/#dollarpagecount)

  节点已获取的结果页数。仅在 "HTTP Request" 节点中可用。
* [**`$parameter`**](/build/work-with-data/transform-data/expression-reference/root/#dollarparameter)

  当前节点的配置设置。即你在该节点的 UI 中填写的参数（例如它的操作）。
* [**`$prevNode`**](/build/work-with-data/transform-data/expression-reference/root/#dollarprevnode)

  当前输入来源节点的相关信息。

在 "Merge" 节点中，总是使用第一个输入连接器。

* [**`$request`**](/build/work-with-data/transform-data/expression-reference/root/#dollarrequest)

  该节点上一次运行期间发送的请求对象。仅在 "HTTP Request" 节点中可用。
* [**`$response`**](/build/work-with-data/transform-data/expression-reference/root/#dollarresponse)

  最近一次 HTTP 调用返回的响应。仅在 "HTTP Request" 节点中可用。
* [**`$runIndex`**](/build/work-with-data/transform-data/expression-reference/root/#dollarrunindex)

  当前节点执行中本轮运行的索引。从 0 开始。
* [**`$secrets`**](/build/work-with-data/transform-data/expression-reference/root/#dollarsecrets)

  来自[外部密钥存储库](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-secrets/)的密钥（如已配置）。密钥值永远不会展示给用户。仅在凭据字段中可用。
* [**`$today`**](/build/work-with-data/transform-data/expression-reference/root/#dollartoday)

  表示当天开始时刻（午夜）的 DateTime。

使用实例的时区（除非在工作流设置中覆盖）。

* [**`$vars`**](/build/work-with-data/transform-data/expression-reference/root/#dollarvars)

  工作流可用的[变量](/build/code-in-n8n/define-custom-variables/)
* [**`$workflow`**](/build/work-with-data/transform-data/expression-reference/root/#dollarworkflow)

  当前工作流的相关信息

## String <a id="string"></a>

* [*`String`*.**`base64Encode()`**](/build/work-with-data/transform-data/expression-reference/string/#stringbase64decode)

  把纯文本转换为 base64 编码的字符串
* [*`String`*.**`base64Encode()`**](/build/work-with-data/transform-data/expression-reference/string/#stringbase64encode)

  把 base64 编码的字符串转换为纯文本
* [*`String`*.**`concat(string1, string2?, ..., stringN?)`**](/build/work-with-data/transform-data/expression-reference/string/#stringconcat)

  把一个或多个字符串连接到基础字符串的末尾。也可以使用 `+` 运算符（见示例）。
* [*`String`*.**`extractDomain()`**](/build/work-with-data/transform-data/expression-reference/string/#stringextractdomain)

  如果字符串是邮箱地址或 URL，返回其域名（找不到时返回 `undefined`）。

如果字符串还包含其他内容，请先尝试 `extractEmail()` 或 `extractUrl()`。

* [*`String`*.**`extractEmail()`**](/build/work-with-data/transform-data/expression-reference/string/#stringextractemail)

  提取字符串中找到的第一个邮箱。找不到时返回 `undefined`。
* [*`String`*.**`extractUrl()`**](/build/work-with-data/transform-data/expression-reference/string/#stringextracturl)

  提取字符串中找到的第一个 URL。找不到时返回 `undefined`。只能识别完整 URL，例如以 `http` 开头的 URL。
* [*`String`*.**`extractUrlPath()`**](/build/work-with-data/transform-data/expression-reference/string/#stringextracturlpath)

  返回 URL 的路径，不含查询字符串和片段。无法把字符串解析为 URL 时返回 `undefined`。

如果字符串还包含其他内容，请先尝试 `extractUrl()`。

* [*`String`*.**`hash(algo?)`**](/build/work-with-data/transform-data/expression-reference/string/#stringhash)

  返回用给定算法哈希后的字符串。未指定时默认使用 md5。
* [*`String`*.**`includes(searchString, start?)`**](/build/work-with-data/transform-data/expression-reference/string/#stringincludes)

  如果字符串包含 `searchString`，返回 `true`。区分大小写。
* [*`String`*.**`indexOf(searchString, start?)`**](/build/work-with-data/transform-data/expression-reference/string/#stringindexof)

  返回 `searchString` 在基础字符串中首次出现的索引（位置），找不到时返回 -1。区分大小写。
* [*`String`*.**`isDomain()`**](/build/work-with-data/transform-data/expression-reference/string/#stringisdomain)

  如果字符串是一个域名，返回 `true`
* [*`String`*.**`isEmail()`**](/build/work-with-data/transform-data/expression-reference/string/#stringisemail)

  如果整个字符串就是一个邮箱地址，返回 `true`
* [*`String`*.**`isEmpty()`**](/build/work-with-data/transform-data/expression-reference/string/#stringisempty)

  如果字符串没有字符，或为 `null`、`undefined`，返回 `true`
* [*`String`*.**`isNotEmpty()`**](/build/work-with-data/transform-data/expression-reference/string/#stringisnotempty)

  如果字符串至少有一个字符，返回 `true`
* [*`String`*.**`isNumeric()`**](/build/work-with-data/transform-data/expression-reference/string/#stringisnumeric)

  如果字符串表示一个数字，返回 `true`
* [*`String`*.**`isUrl()`**](/build/work-with-data/transform-data/expression-reference/string/#stringisurl)

  如果字符串是一个有效的 URL，返回 `true`
* [*`String`*.**`length`**](/build/work-with-data/transform-data/expression-reference/string/#stringlength)

  字符串中的字符数。大多数 emoji 算作两个字符。
* [*`String`*.**`match(regexp)`**](/build/work-with-data/transform-data/expression-reference/string/#stringmatch)

  用[正则表达式](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)匹配字符串。返回包含第一个匹配的数组；如果正则表达式中设置了 `g` 标志，则返回所有匹配。没有匹配时返回 `null`。

  如果只是检查文本是否存在，建议改用 `includes()`。

* [*`String`*.**`parseJson()`**](/build/work-with-data/transform-data/expression-reference/string/#stringparsejson)

  返回该字符串表示的 JavaScript 对象或值；字符串不是有效的 JSON 时返回 `undefined`。不支持单引号 JSON。
* [*`String`*.**`quote(mark?)`**](/build/work-with-data/transform-data/expression-reference/string/#stringquote)

  给字符串加上引号，并转义字符串中已有的引号。构造 JSON、SQL 等内容时很有用。
* [*`String`*.**`removeMarkdown()`**](/build/work-with-data/transform-data/expression-reference/string/#stringremovemarkdown)

  移除字符串中的全部 Markdown 格式。同时移除 HTML 标签。
* [*`String`*.**`removeTags()`**](/build/work-with-data/transform-data/expression-reference/string/#stringremovetags)

  从字符串中移除标签，例如 HTML 或 XML 标签
* [*`String`*.**`replace(pattern, replacement)`**](/build/work-with-data/transform-data/expression-reference/string/#stringreplace)

  返回把第一次出现的 `pattern` 替换为 `replacement` 后的字符串。

  要替换全部出现位置，请改用 `replaceAll()`。

* [*`String`*.**`replaceAll(pattern, replacement)`**](/build/work-with-data/transform-data/expression-reference/string/#stringreplaceall)

  返回把所有出现的 `pattern` 都替换为 `replacement` 后的字符串
* [*`String`*.**`replaceSpecialChars()`**](/build/work-with-data/transform-data/expression-reference/string/#stringreplacespecialchars)

  把字符串中的特殊字符替换为最接近的 ASCII 字符
* [*`String`*.**`search(regexp)`**](/build/work-with-data/transform-data/expression-reference/string/#stringsearch)

  返回模式在字符串中首次出现的索引（位置），找不到时返回 -1。模式用[正则表达式](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)指定。要用文本代替，见 `indexOf()`。
* [*`String`*.**`slice(start, end?)`**](/build/work-with-data/transform-data/expression-reference/string/#stringslice)

  在给定位置提取字符串的一个片段。更高级的提取见 `match()`。
* [*`String`*.**`split(separator?, limit?)`**](/build/work-with-data/transform-data/expression-reference/string/#stringsplit)

  把字符串拆分为子字符串数组。每次拆分都在 `separator` 处进行，分隔符不会包含在输出中。

  对数组使用 `join()` 的逆操作。

* [*`String`*.**`startsWith(searchString, start?)`**](/build/work-with-data/transform-data/expression-reference/string/#stringstartswith)

  如果字符串以 `searchString` 开头，返回 `true`。区分大小写。
* [*`String`*.**`substring(start, end?)`**](/build/work-with-data/transform-data/expression-reference/string/#stringsubstring)

  在给定位置提取字符串的一个片段。更高级的提取见 `match()`。
* [*`String`*.**`toBoolean()`**](/build/work-with-data/transform-data/expression-reference/string/#stringtoboolean)

  把字符串转换为布尔值。`0`、`false` 和 `no` 解析为 `false`，其余解析为 `true`。不区分大小写。
* [*`String`*.**`toDateTime()`**](/build/work-with-data/transform-data/expression-reference/string/#stringtodatetime)

  把字符串转换为 DateTime。便于做进一步转换。支持的字符串格式有 ISO 8601、HTTP、RFC2822、SQL 以及以毫秒为单位的 Unix 时间戳。

  要解析其他格式，请使用 [`DateTime.fromFormat()`](https://moment.github.io/luxon/api-docs/index.html#datetimefromformat)。

* [*`String`*.**`toJsonString()`**](/build/work-with-data/transform-data/expression-reference/string/#stringtojsonstring)

  为把字符串插入 JSON 对象做准备。转义所有引号和特殊字符（例如换行符），并给字符串加上引号。

  与 JavaScript 的 `JSON.stringify()` 相同。

* [*`String`*.**`toLowerCase()`**](/build/work-with-data/transform-data/expression-reference/string/#stringtolowercase)

  把字符串中的所有字母转换为小写
* [*`String`*.**`toNumber()`**](/build/work-with-data/transform-data/expression-reference/string/#stringtonumber)

  把表示数字的字符串转换为数字。如果字符串不是以有效的数字开头则抛出错误。
* [*`String`*.**`toSentenceCase()`**](/build/work-with-data/transform-data/expression-reference/string/#stringtosentencecase)

  把字符串的大小写改为句首大写格式。每句的首字母大写，其余字母小写。
* [*`String`*.**`toSnakeCase()`**](/build/work-with-data/transform-data/expression-reference/string/#stringtosnakecase)

  把字符串的格式改为蛇形命名（snake case）。空格和连字符替换为 `_`，符号被移除，所有字母变为小写。
* [*`String`*.**`toTitleCase()`**](/build/work-with-data/transform-data/expression-reference/string/#stringtotitlecase)

  把字符串的大小写改为标题格式。每个单词的首字母大写，其余保持不变。短介词和连词不大写（例如 'a'、'the'）。
* [*`String`*.**`toUpperCase()`**](/build/work-with-data/transform-data/expression-reference/string/#stringtoupper)

  把字符串中的所有字母转换为大写
* [*`String`*.**`trim()`**](/build/work-with-data/transform-data/expression-reference/string/#stringtrim)

  移除字符串两端的空白字符。空白字符包括换行符、制表符、空格等。
* [*`String`*.**`urlDecode(allChars?)`**](/build/work-with-data/transform-data/expression-reference/string/#stringurldecode)

  解码 URL 编码的字符串。把所有 `%XX` 形式的字符编码替换为对应的字符。
* [*`String`*.**`urlEncode(allChars?)`**](/build/work-with-data/transform-data/expression-reference/string/#stringurlencode)

  编码字符串，使其可用于 URL。空格和特殊字符替换为 `%XX` 形式的编码。

## WorkflowData <a id="workflowdata"></a>

* [`$workflow`.**`active`**](/build/work-with-data/transform-data/expression-reference/workflowdata/#dollarworkflowactive)

  工作流是否已激活
* [`$workflow`.**`id`**](/build/work-with-data/transform-data/expression-reference/workflowdata/#dollarworkflowid)

  工作流 ID。也可以在工作流的 URL 中找到。
* [`$workflow`.**`name`**](/build/work-with-data/transform-data/expression-reference/workflowdata/#dollarworkflowname)

  工作流的名称，显示在编辑器顶部

## 相关资源

* [转换数据](/build/work-with-data/transform-data/)
* [转换数据的方法](/build/work-with-data/transform-data/approaches-for-transforming-data/)
* [用于数据转换的表达式](/build/work-with-data/transform-data/expressions-for-data-transformation/)
