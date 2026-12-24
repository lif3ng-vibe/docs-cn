---
title: "处理日期与时间"
description: "用 Luxon 在 n8n 中处理日期和时间。"
---


用 Luxon 在 n8n 中处理日期和时间。

[Luxon](https://github.com/moment/luxon/) 是一个让日期和时间处理更轻松的 JavaScript 库。关于 Luxon 的完整用法，请参考 [Luxon 文档](https://moment.github.io/luxon/#/?id=luxon)。

n8n 在节点之间以字符串形式传递日期，所以你需要解析它们。Luxon 能让这件事变简单。

:::note
**Python 支持**

Luxon 是一个 JavaScript 库。n8n 创建的两个便捷[变量](#get-the-current-datetime-or-date)在 Code 节点使用 Python 时也可用，但功能受限：

* 你无法对这些变量执行 Luxon 操作。例如，Python 中没有 `$today.minus(...)` 的等价物。
* 通用的 Luxon 功能（例如[把日期字符串转换为 Luxon](#convert-date-string-to-luxon)）对 Python 用户不可用。
  :::

## n8n 中的日期与时间行为 <a id="date-and-time-behavior-in-n8n"></a>

请注意以下几点：

* 在工作流中，n8n 会在节点之间把日期和时间转换为字符串。对来自其他节点的日期时间做运算时，请记住这一点。
* 在 n8n 中推荐使用 Luxon 的 `DateTime()`。原生 JavaScript 的 `Date()` 与某些 n8n 功能不兼容。例如，它不会遵循[工作流专用时区](https://docs.n8n.io/workflows/settings/#timezone)。
* 用原生 JavaScript 可以用 `new Date('2019-06-23')` 把字符串转成日期。而在 Luxon 中，你必须使用显式声明格式的函数，例如 `DateTime.fromISO('2019-06-23')` 或 `DateTime.fromFormat("23-06-2019", "dd-MM-yyyy")`。

## 在 n8n 中设置时区 <a id="setting-the-timezone-in-n8n"></a>

Luxon 使用 n8n 的时区。这个值是以下三者之一：

* 默认值：`America/New York`
* 通过 `GENERIC_TIMEZONE` 环境变量为你的 n8n 实例设置的自定义时区
* 在工作流设置中为单个工作流配置的自定义时区

## 常见任务 <a id="common-tasks"></a>

本节提供一些常见操作的示例。更多示例和详细指导请参见 [Luxon 官方文档](https://moment.github.io/luxon/#/?id=luxon)。

### 获取当前日期时间或日期 <a id="get-the-current-datetime-or-date"></a>

使用 `$now` 和 `$today` 这两个 Luxon 对象获取当前时间或当天日期：

* `now`：包含当前时间戳的 Luxon 对象。等价于 `DateTime.now()`。
* `today`：包含当前时间戳并向下取整到"天"的 Luxon 对象。等价于 `DateTime.now().set({ hour: 0, minute: 0, second: 0, millisecond: 0 })`。

注意，这些变量转换为字符串时可能返回不同的时间格式：

**表达式（JavaScript）**


```javascript
{{$now}}
// n8n displays the ISO formatted timestamp
// For example 2022-03-09T14:02:37.065+00:00
{{"Today's date is " + $now}}
// n8n displays "Today's date is <unix timestamp>"
// For example "Today's date is 1646834498755"
```


**Code 节点（JavaScript）**


```javascript
$now
// n8n displays <ISO formatted timestamp>
// For example 2022-03-09T14:00:25.058+00:00
let rightNow = "Today's date is " + $now
// n8n displays "Today's date is <unix timestamp>"
// For example "Today's date is 1646834498755"
```


**Code 节点（Python）**


```python
_now
# n8n displays <ISO formatted timestamp>
# For example 2022-03-09T14:00:25.058+00:00
rightNow = "Today's date is " + str(_now)
# n8n displays "Today's date is <unix timestamp>"
# For example "Today's date is 1646834498755"
```


n8n 提供了内置的便捷函数，支持在表达式中对日期做数据变换。更多信息请参考[表达式参考](/build/work-with-data/transform-data/expression-reference/)。

### 把 JavaScript 日期转换为 Luxon <a id="convert-javascript-dates-to-luxon"></a>

要把原生 JavaScript 日期转换为 Luxon 日期：

* 在表达式中，使用 `.toDateTime()` 方法。例如 `{{ (new Date()).toDateTime() }}`。
* 在 Code 节点中，使用 `DateTime.fromJSDate()`。例如 `let luxondate = DateTime.fromJSDate(new Date())`。

### 把日期字符串转换为 Luxon <a id="convert-date-string-to-luxon"></a>

你可以把日期字符串和其他日期格式转换为 Luxon DateTime 对象。既可以从标准格式转换，也可以从任意字符串转换。

:::note
**Luxon DateTime 与 JavaScript Date 的区别**

用原生 JavaScript 可以用 `new Date('2019-06-23')` 把字符串转成日期。而在 Luxon 中，你必须使用显式声明格式的函数，例如 `DateTime.fromISO('2019-06-23')` 或 `DateTime.fromFormat("23-06-2019", "dd-MM-yyyy")`。
:::

#### 如果日期采用受支持的标准技术格式 <a id="if-you-have-a-date-in-a-supported-standard-technical-format"></a>

大多数日期使用 `fromISO()`。它会从 ISO 8601 字符串创建 Luxon DateTime。例如：

**表达式（JavaScript）**


```js
{{DateTime.fromISO('2019-06-23T00:00:00.00')}}
```


**Code 节点（JavaScript）**


```js
let luxonDateTime = DateTime.fromISO('2019-06-23T00:00:00.00')
```


Luxon 的 API 文档中有关于 [fromISO](https://moment.github.io/luxon/api-docs/index.html#datetimefromiso) 的更多信息。

Luxon 提供了一系列处理各种格式转换的函数。详情请参考 Luxon 的[技术格式解析](https://moment.github.io/luxon/#/parsing?id=parsing-technical-formats)指南。

#### 如果日期是采用非标准格式的字符串 <a id="if-you-have-a-date-as-a-string-that-doesnt-use-a-standard-format"></a>

使用 Luxon 的[临时解析（Ad-hoc parsing）](https://moment.github.io/luxon/#/parsing?id=ad-hoc-parsing)。做法是使用 `fromFormat()` 函数，提供字符串以及一组描述格式的[令牌（token）](https://moment.github.io/luxon/#/parsing?id=table-of-tokens)。

例如，n8n 的创立日期是 2019 年 6 月 23 日，格式为 `23-06-2019`。你想把它变成 Luxon 对象：

**表达式（JavaScript）**


```js
{{DateTime.fromFormat("23-06-2019", "dd-MM-yyyy")}}
```


**Code 节点（JavaScript）**


```js
let newFormat = DateTime.fromFormat("23-06-2019", "dd-MM-yyyy")
```


使用临时解析时，请注意 Luxon 关于[局限性](https://moment.github.io/luxon/#/parsing?id=limitations)的提示。如果结果不符合预期，可以试试他们的[调试](https://moment.github.io/luxon/#/parsing?id=debugging)指南。

### 获取今天之前或之后的 n 天 <a id="get-n-days-from-today"></a>

获取今天之前或之后的若干天。

**表达式（JavaScript）**

例如，你想让某个字段始终显示当前日期之前七天的日期。

在表达式编辑器中输入：

```js
{{$today.minus({days: 7})}}
```

在 2019 年 6 月 23 日，这会返回 `[Object: "2019-06-16T00:00:00.000+00:00"]`。

这个示例为了方便使用了 n8n 的自定义变量 `$today`。它等价于 `DateTime.now().set({ hour: 0, minute: 0, second: 0, millisecond: 0 }).minus({days: 7})`。


**Code 节点（JavaScript）**

例如，你想要一个包含当前日期之前七天日期的变量。

在代码编辑器中输入：

```js
let sevenDaysAgo = $today.minus({days: 7})
```

在 2019 年 6 月 23 日，这会返回 `[Object: "2019-06-16T00:00:00.000+00:00"]`。

这个示例为了方便使用了 n8n 的自定义变量 `$today`。它等价于 `DateTime.now().set({ hour: 0, minute: 0, second: 0, millisecond: 0 }).minus({days: 7})`。


更多详细信息和示例请参考：

* Luxon 的[日期运算指南](https://moment.github.io/luxon/#/math)
* 其 API 文档中的 [DateTime plus](https://moment.github.io/luxon/api-docs/index.html#datetimeplus) 和 [DateTime minus](https://moment.github.io/luxon/api-docs/index.html#datetimeminus)

### 创建人类可读的日期 <a id="create-human-readable-dates"></a>

在[获取今天之前或之后的 n 天](#get-n-days-from-today)中，示例获取了当前日期之前七天的日期，并返回为 `[Object: "yyyy-mm-dd-T00:00:00.000+00:00"]`（表达式）或 `yyyy-mm-dd-T00:00:00.000+00:00`（Code 节点）。要让输出更易读，可以使用 Luxon 的格式化函数。

例如，你希望包含日期的字段格式化为 DD/MM/YYYY，这样在 2019 年 6 月 23 日时会返回 `23/06/2019`。

下面这个表达式获取今天之前七天的日期，并把它转换为 DD/MM/YYYY 格式。

**表达式（JavaScript）**


```js
{{$today.minus({days: 7}).toLocaleString()}}
```


**Code 节点（JavaScript）**


```js
let readableSevenDaysAgo = $today.minus({days: 7}).toLocaleString()
```


你可以调整格式。例如：

**表达式（JavaScript）**


```js
{{$today.minus({days: 7}).toLocaleString({month: 'long', day: 'numeric', year: 'numeric'})}}
```

在 2019 年 6 月 23 日，这会返回 "16 June 2019"。


**Code 节点（JavaScript）**


```js
let readableSevenDaysAgo = $today.minus({days: 7}).toLocaleString({month: 'long', day: 'numeric', year: 'numeric'})
```

在 2019 年 6 月 23 日，这会返回 "16 June 2019"。


更多信息请参考 Luxon 的 [toLocaleString（面向人类的字符串）](https://moment.github.io/luxon/#/formatting?id=tolocalestring-strings-for-humans)指南。

### 获取两个日期之间的时间 <a id="get-the-time-between-two-dates"></a>

要获取两个日期之间的时间，请使用 Luxon 的 diffs 功能。它会用一个日期减去另一个日期，并返回一个时长。

例如，获取两个日期之间的月数：

**表达式（JavaScript）**


```js
{{DateTime.fromISO('2019-06-23').diff(DateTime.fromISO('2019-05-23'), 'months').toObject()}}
```

这会返回 `[Object: {"months":1}]`。


**Code 节点（JavaScript）**


```js
let monthsBetweenDates = DateTime.fromISO('2019-06-23').diff(DateTime.fromISO('2019-05-23'), 'months').toObject()
```

这会返回 `{"months":1}`。


更多信息请参考 Luxon 的 [Diffs](https://moment.github.io/luxon/#/math?id=diffs)。

### 一个更长的示例：距离圣诞节还有多少天？ <a id="a-longer-example-how-many-days-to-christmas"></a>

这个示例组合使用了多个 Luxon 特性，还用到了 JMESPath，并做一些基础的字符串处理。

场景：你想要一个到 12 月 25 日的倒计时。它每天都要告诉你距离圣诞节还有多少天，而且你不想每年更新它——它需要无缝适用于每一年。

**表达式（JavaScript）**


```js
{{"There are " + $today.diff(DateTime.fromISO($today.year + '-12-25'), 'days').toObject().days.toString().substring(1) + " days to Christmas!"}}
```


**Code 节点（JavaScript）**


```js
let daysToChristmas = "There are " + $today.diff(DateTime.fromISO($today.year + '-12-25'), 'days').toObject().days.toString().substring(1) + " days to Christmas!";
```


这段代码输出 `"There are <number of days> days to Christmas!"`。例如在 3 月 9 日，它会输出 "There are 291 days to Christmas!"。

对这段代码的详细解释：

* `{{` 和 `}}`：在表达式版本中，它们标记表达式的开始和结束。Code 节点版本不需要它们。
* `"There are "`：一个字符串。
* `+`：用于拼接两个字符串。
* `$today.diff()`：与[获取两个日期之间的时间](#get-the-time-between-two-dates)中的示例类似，但它使用的是 n8n 的自定义变量 `$today`。
* `DateTime.fromISO($today.year + '-12-25'), 'days'`：这部分先用 `$today.year` 取得当前年份，再把它连同月份和日期拼成 ISO 字符串，然后把整个 ISO 字符串转换为 Luxon DateTime 数据结构。它还告诉 Luxon 你想要以"天"为单位的时长。
* `toObject()` 把 diff() 的结果转换成更好用的对象。此时表达式返回 `[Object: {"days":-<number-of-days>}]`。例如在 3 月 9 日，返回 `[Object: {"days":-291}]`。
* `.days` 用 JMESPath 语法从对象中只取出天数。关于在 n8n 中使用 JMESPath 的更多信息，请参考我们的 [JMESPath](/build/work-with-data/handle-special-data-types/query-json-data/) 文档。这会得到距离圣诞节的天数，是一个负数。
* `.toString().substring(1)` 把数字转为字符串并去掉 `-`。
* `+ " days to Christmas!"`：另一个字符串，用 `+` 拼接到前一个字符串后面。

## 相关资源

* [处理特殊数据类型](/build/work-with-data/handle-special-data-types/)
* [处理文件与图片](/build/work-with-data/handle-special-data-types/work-with-files-and-images/)
* [查询 JSON 数据](/build/work-with-data/handle-special-data-types/query-json-data/)
