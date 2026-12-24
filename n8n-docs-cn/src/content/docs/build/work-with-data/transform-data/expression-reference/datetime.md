---
title: "Datetime"
---


## *`DateTime`*.**`day`** <a id="datetimeday"></a>

**说明**：一个月中的第几天（1-31）

**语法**：*`DateTime`*.day

**返回**：Number

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.day //=> 30
```

## *`DateTime`*.**`diffTo()`** <a id="datetimediffto"></a>

**说明**：以给定的单位返回两个 DateTime 之间的差值

`diffTo()` 的 `unit` 可接受这些取值：

* 复数形式 `years`、`quarters`、`months`、`weeks`、`days`、`hours`、`minutes`、`seconds` 和 `milliseconds`。
* 单数形式 `year`、`month`、`week`、`day`、`hour`、`minute`、`second` 和 `millisecond`。`diffTo()` 不接受 `quarter`。

单位名称区分大小写。其他取值都属于不支持的单位，大多数不支持的单位会触发 `Unsupported unit` 错误。

部分不支持的单位不会触发错误。使用 `weekday`、`weekNumber`、`yearDayNumber`、空字符串或 `null` 时，表达式返回 `undefined`。

**语法**：*`DateTime`*.diffTo(otherDateTime, unit)

**返回**：Number

**来源**：n8n 自定义功能

**参数**：

* `otherDateTime` (String|DateTime) - 要从基础 DateTime 中减去的时刻。可以是 ISO 日期字符串或 Luxon DateTime。
* `unit` (String|Array) - 可选 - 返回结果所用的单位或单位数组。可取值：`years`、`months`、`weeks`、`days`、`hours`、`minutes`、`seconds`、`milliseconds`。

**示例**：

```javascript
// dt1 = "2024-03-30T18:49:07.234".toDateTime()
dt1.diffTo('2025-01-01', 'days') //=> 276.21
```

```javascript
// dt1 = "2024-03-30T18:49:07.234".toDateTime()
// dt2 = "2025-01-01T00:00:00.000".toDateTime()
dt1.diffTo(dt2, ['months', 'days']) //=> {'months':, 'days':}
```

```javascript
// dt1 = "2024-03-30T18:49:07.234".toDateTime()
dt1.diffTo('2025-01-01', 'fortnight') //=> Error: Unsupported unit 'fortnight'
```

```javascript
// dt1 = "2024-03-30T18:49:07.234".toDateTime()
// No error for this unsupported unit
dt1.diffTo('2025-01-01', 'weekday') //=> undefined
```

```javascript
Note: should support both day and days, etc.
```

## *`DateTime`*.**`diffToNow()`** <a id="datetimedifftonow"></a>

**说明**：以给定的单位返回当前时刻与该 DateTime 之间的差值。要得到文字形式的表示，请改用 `toRelative()`。

`diffToNow()` 的 `unit` 可接受与 [`diffTo()`](#datetimediffto) 相同的取值，并且以同样的方式处理不支持的单位。

**语法**：*`DateTime`*.diffToNow(unit)

**返回**：Number

**来源**：n8n 自定义功能

**参数**：

* `unit` (String|Array) - 可选 - 返回结果所用的单位或单位数组。可取值：`years`、`months`、`weeks`、`days`、`hours`、`minutes`、`seconds`、`milliseconds`。

**示例**：

```javascript
// dt = "2023-03-30T18:49:07.234".toDateTime()
dt.diffToNow('days') //=> 371.9
```

```javascript
// dt = "2023-03-30T18:49:07.234".toDateTime()
dt.diffToNow(['months', 'days']) //=> {"months":12, "days":5.9}
```

```javascript
Note: should support both day and days, etc.
```

## *`DateTime`*.**`endOf()`** <a id="datetimeendof"></a>

**说明**：把 DateTime 向上取整到某个单位的末尾，例如月末

**语法**：*`DateTime`*.endOf(unit, opts)

**返回**：DateTime

**类型**：Luxon

**参数**：

* `unit` (String) - 要取整到其末尾的单位。可取 `year`、`quarter`、`month`、`week`、`day`、`hour`、`minute`、`second` 或 `millisecond`。
* `opts` (Object) - 可选 - 包含影响输出选项的对象。可设置的属性：`useLocaleWeeks`（布尔值）：计算一周起点时是否使用区域设置。默认为 false。

**示例**：

```javascript
// dt = "2024-03-20T18:49".toDateTime()
dt.endOf('month') //=> 2024-03-31T23:59
```

## *`DateTime`*.**`equals()`** <a id="datetimeequals"></a>

**说明**：如果两个 DateTime 表示完全相同的时刻且处于同一时区，返回 `true`。要做宽松一些的比较，请使用 `hasSame()`。

**语法**：*`DateTime`*.equals(other)

**返回**：Boolean

**类型**：Luxon

**参数**：

* `other` (DateTime) - 要比较的另一个 DateTime

**示例**：

```javascript
// dt1 = "2024-03-20T18:49+01:00".toDateTime()
// dt2 = "2024-03-20T19:49+02:00".toDateTime()
dt1.equals(dt2) //=> false
```

## *`DateTime`*.**`extract()`** <a id="datetimeextract"></a>

**说明**：以数字形式提取日期或时间的某一部分，例如月份。要提取文字形式的名称，见 `format()`。

**语法**：*`DateTime`*.extract(unit?)

**返回**：Number

**来源**：n8n 自定义功能

**参数**：

* `unit` (String) - 可选 - 要返回的日期或时间部分。可取：`year`、`month`、`week`、`day`、`hour`、`minute`、`second`

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.extract('month') //=> 3
```

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.extract('hour') //=> 18
```

## *`DateTime`*.**`format()`** <a id="datetimeformat"></a>

**说明**：按指定格式把 DateTime 转换为字符串。[格式化指南](https://moment.github.io/luxon/#/formatting?id=table-of-tokens)。对于常见格式，`toLocaleString()` 可能更简单。

**语法**：*`DateTime`*.format(fmt)

**返回**：String

**来源**：n8n 自定义功能

**参数**：

* `fmt` (String) - 返回字符串的[格式](https://moment.github.io/luxon/#/formatting?id=table-of-tokens)

**示例**：

```javascript
// dt = "2024-04-30T18:49".toDateTime()
dt.format('dd/LL/yyyy') //=> '30/04/2024'
```

```javascript
// dt = "2024-04-30T18:49".toDateTime()
dt.format('dd LLL yy') //=> '30 Apr 24'
dt.setLocale('fr').format('dd LLL yyyy') //=> '30 avr. 2024'
dt.format("HH 'hours and' mm 'minutes'") //=> '18 hours and 49 minutes'
```

:::caution
**Code 节点中不可用**

`format()` 是 n8n 在表达式编辑器中为 Luxon `DateTime` 对象添加的自定义扩展。Code 节点中不存在这个方法，因为 Code 节点的脚本运行在未经修改的原生 Luxon 上。在那里调用它会抛出 `... .format is not a function`。

请改用 Luxon 原生的 [`toFormat()`](https://moment.github.io/luxon/api-docs/index.html#datetimetoformat)：

```javascript
// In the Code node
DateTime.now().toFormat('dd/LL/yyyy'); //=> '30/04/2024'
```

这一限制适用于本页所有标注 **来源：n8n 自定义功能** 的方法：它们在表达式（例如 Set 节点）中可用，但在 Code 节点中可能不可用。这一区别的更多信息见[内置方法与变量](/build/code-in-n8n/use-built-in-shortcuts/)。
:::

## *`DateTime`*.**`hasSame()`** <a id="datetimehassame"></a>

**说明**：如果两个 DateTime 在指定单位上完全相同，返回 `true`。比较时会忽略时区（只比较本地时间），因此如有需要请先使用 `toUTC()`。

**语法**：*`DateTime`*.hasSame(otherDateTime, unit)

**返回**：Boolean

**类型**：Luxon

**参数**：

* `otherDateTime` (DateTime) - 要比较的另一个 DateTime
* `unit` (String) - 检查相同性所用的时间单位。可取 `year`、`quarter`、`month`、`week`、`day`、`hour`、`minute`、`second` 或 `millisecond`。

**示例**：

```javascript
// dt1 = "2024-03-20".toDateTime()
// dt2 = "2024-03-18".toDateTime()
dt1.hasSame(dt2, 'month') //=> true
```

```javascript
// dt1 = "1982-03-20".toDateTime()
// dt2 = "2024-03-18".toDateTime()
dt1.hasSame(dt2, 'month') //=> false
```

## *`DateTime`*.**`hour`** <a id="datetimehour"></a>

**说明**：一天中的第几小时（0-23）

**语法**：*`DateTime`*.hour

**返回**：Number

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.hour //=> 18
```

## *`DateTime`*.**`isBetween()`** <a id="datetimeisbetween"></a>

**说明**：如果该 DateTime 位于指定的两个时刻之间，返回 `true`

**语法**：*`DateTime`*.isBetween(date1, date2)

**返回**：Boolean

**来源**：n8n 自定义功能

**参数**：

* `date1` (String|DateTime) - 基础 DateTime 必须晚于的时刻。可以是 ISO 日期字符串或 Luxon DateTime。
* `date2` (String|DateTime) - 基础 DateTime 必须早于的时刻。可以是 ISO 日期字符串或 Luxon DateTime。

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.isBetween('2020-06-01', '2025-06-01') //=> true
```

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.isBetween('2020', $now) //=> true
```

## *`DateTime`*.**`isEmpty()`** <a id="datetimeisempty"></a>

**说明**：对所有 DateTime 都返回 `false`。对 `null` 或 `undefined` 返回 `true`。

**语法**：*`DateTime`*.isEmpty()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// dt = '2023-03-30T18:49:07.234'.toDateTime()
dt.isEmpty() // => false
```

```javascript
// dt = null
dt.isEmpty() // => true
```

## *`DateTime`*.**`isInDST`** <a id="datetimeisindst"></a>

**说明**：该 DateTime 是否处于夏令时

**语法**：*`DateTime`*.isInDST

**返回**：Boolean

**类型**：Luxon

## *`DateTime`*.**`isNotEmpty()`** <a id="datetimeisnotempty"></a>

**说明**：对所有 DateTime 都返回 `true`。对 `null` 或 `undefined` 返回 `false`。

**语法**：*`DateTime`*.isNotEmpty()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// dt = '2023-03-30T18:49:07.234'.toDateTime()
dt.isNotEmpty() // => true
```

```javascript
// dt = null
dt.isNotEmpty() // => false
```

## *`DateTime`*.**`locale`** <a id="datetimelocale"></a>

**说明**：DateTime 的区域设置（locale），例如 'en-GB'。格式化 DateTime 时会用到该设置。

**语法**：*`DateTime`*.locale

**返回**：String

**类型**：Luxon

**示例**：

```javascript
$now.locale //=> 'en-US'
```

## *`DateTime`*.**`millisecond`** <a id="datetimemillisecond"></a>

**说明**：一秒中的第几毫秒（0-999）

**语法**：*`DateTime`*.millisecond

**返回**：Number

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49:07.234".toDateTime()
dt.millisecond //=> 234
```

## *`DateTime`*.**`minus()`** <a id="datetimeminus"></a>

**说明**：从 DateTime 中减去给定的时间段

**语法**：*`DateTime`*.minus(n, unit?)

**返回**：DateTime

**来源**：n8n 自定义功能

**参数**：

* `n` (Number|Object) - 要减去的单位数量。也可以使用 Luxon 的 [Duration](https://moment.github.io/luxon/api-docs/index.html#duration) 对象一次减去多个单位。
* `unit` (String) - 可选 - 数字的单位。可取：`years`、`months`、`weeks`、`days`、`hours`、`minutes`、`seconds`、`milliseconds`

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.minus(7, 'days') //=> 2024-03-23T18:49
```

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.minus(4, 'years') //=> 2020-03-30T18:49
```

:::note
**Code 节点**：Luxon 原生的 `DateTime.prototype.minus()` 在 Code 节点中同样存在，但只接受单个 [Duration 形态的对象](https://moment.github.io/luxon/api-docs/index.html#datetimeminus)（例如 `dt.minus({ days: 7 })`），不支持本页 n8n 专属的 `(n, unit)` 简写。在 Code 节点中传入 `dt.minus(7, 'days')` 不会报错，但也不会减去 7 天——如果在那里使用这种签名，请仔细核对结果。
:::

## *`DateTime`*.**`minute`** <a id="datetimeminute"></a>

**说明**：一小时中的第几分钟（0-59）

**语法**：*`DateTime`*.minute

**返回**：Number

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.minute //=> 49
```

## *`DateTime`*.**`month`** <a id="datetimemonth"></a>

**说明**：月份（1-12）

**语法**：*`DateTime`*.month

**返回**：Number

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.month //=> 3
```

## *`DateTime`*.**`monthLong`** <a id="datetimemonthlong"></a>

**说明**：月份的文字全称，例如 'October'。未指定区域设置时，默认使用系统区域设置。

**语法**：*`DateTime`*.monthLong

**返回**：String

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.monthLong //=> 'March'
```

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.setLocale('de-DE').monthLong //=> 'März'
```

## *`DateTime`*.**`monthShort`** <a id="datetimemonthshort"></a>

**说明**：月份的文字缩写，例如 'Oct'。未指定区域设置时，默认使用系统区域设置。

**语法**：*`DateTime`*.monthShort

**返回**：String

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.monthShort //=> 'Mar'
```

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.setLocale('de-DE').monthShort //=> 'Mär'
```

## *`DateTime`*.**`plus()`** <a id="datetimeplus"></a>

**说明**：给 DateTime 加上给定的时间段

**语法**：*`DateTime`*.plus(n, unit?)

**返回**：DateTime

**来源**：n8n 自定义功能

**参数**：

* `n` (Number|Object) - 要加上的单位数量。也可以使用 Luxon 的 [Duration](https://moment.github.io/luxon/api-docs/index.html#duration) 对象一次加上多个单位。
* `unit` (String) - 可选 - 数字的单位。可取：`years`、`months`、`weeks`、`days`、`hours`、`minutes`、`seconds`、`milliseconds`

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.plus(7, 'days') //=> 2024-04-06T18:49
```

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.plus(4, 'years') //=> 2028-03-30T18:49
```

:::note
**Code 节点**：Luxon 原生的 `DateTime.prototype.plus()` 在 Code 节点中同样存在，但只接受单个 [Duration 形态的对象](https://moment.github.io/luxon/api-docs/index.html#datetimeplus)（例如 `dt.plus({ days: 7 })`），不支持本页 n8n 专属的 `(n, unit)` 简写。在 Code 节点中传入 `dt.plus(7, 'days')` 不会报错，但也不会加上 7 天。如果在那里使用这种签名，请仔细核对结果。
:::

## *`DateTime`*.**`quarter`** <a id="datetimequarter"></a>

**说明**：一年中的第几季度（1-4）

**语法**：*`DateTime`*.quarter

**返回**：Number

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.quarter //=> 1
```

## *`DateTime`*.**`second`** <a id="datetimesecond"></a>

**说明**：一分钟中的第几秒（0-59）

**语法**：*`DateTime`*.second

**返回**：Number

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49:07.234".toDateTime()
dt.second //=> 7
```

## *`DateTime`*.**`set()`** <a id="datetimeset"></a>

**说明**：为 DateTime 的指定单位赋新值。要对 DateTime 取整，另见 `startOf()` 和 `endOf()`。

**语法**：*`DateTime`*.set(values)

**返回**：DateTime

**类型**：Luxon

**参数**：

* `values` (Object) - 一个对象，包含要设置的单位及其对应取值。可用的键有 `year`、`month`、`day`、`hour`、`minute`、`second` 和 `millisecond`。

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.set({year:1982, month:10}) //=> 1982-10-20T18:49
```

## *`DateTime`*.**`setLocale()`** <a id="datetimesetlocale"></a>

**说明**：设置区域设置，它决定 DateTime 的语言与格式。生成 DateTime 的文字表示时很有用，例如配合 `format()` 或 `toLocaleString()` 使用。

**语法**：*`DateTime`*.setLocale(locale)

**返回**：DateTime

**类型**：Luxon

**参数**：

* `locale` (String) - 要设置的区域设置，例如英式英语用 'en-GB'，巴西葡萄牙语用 'pt-BR'。[列表（非官方）](https://www.localeplanet.com/icu/)

**示例**：

```javascript
$now.setLocale('de-DE').toLocaleString({'dateStyle':'long'}) //=> 5. Oktober 2024
```

```javascript
$now.setLocale('fr-FR').toLocaleString({'dateStyle':'long'}) //=> 5 octobre 2024
```

## *`DateTime`*.**`setZone()`** <a id="datetimesetzone"></a>

**说明**：把 DateTime 转换到给定时区。除非在选项中指定，DateTime 仍表示同一时刻。另见 `toLocal()` 和 `toUTC()`。

**语法**：*`DateTime`*.setZone(zone, opts)

**返回**：DateTime

**类型**：Luxon

**参数**：

* `zone` (String) - 可选 - 时区标识符，格式可以是 'America/New\_York'、'UTC+3'，或字符串 'local'、'utc'
* `opts` (Object) - 可选 - 影响输出的选项。可设置的属性：`keepCalendarTime`（布尔值）：是否保持时间不变、只更改偏移量。默认为 false。

**示例**：

```javascript
// dt = "2024-01-01T00:00:00.000+02:00".toDateTime()
dt.setZone('America/Buenos_aires') //=> 2023-12-31T19:00:00.000-03:00
```

```javascript
// dt = "2024-01-01T00:00:00.000+02:00".toDateTime()
dt.setZone('UTC+7') //=> 2024-01-01T05:00:00.000+07:00
```

## *`DateTime`*.**`startOf()`** <a id="datetimestartof"></a>

**说明**：把 DateTime 向下取整到某个单位的起点，例如月初

**语法**：*`DateTime`*.startOf(unit, opts)

**返回**：DateTime

**类型**：Luxon

**参数**：

* `unit` (String) - 要取整到其起点的单位。可取 `year`、`quarter`、`month`、`week`、`day`、`hour`、`minute`、`second` 或 `millisecond`。
* `opts` (Object) - 可选 - 包含影响输出选项的对象。可设置的属性：`useLocaleWeeks`（布尔值）：计算一周起点时是否使用区域设置。默认为 false。

**示例**：

```javascript
// dt = "2024-03-20T18:49".toDateTime()
dt.startOf('month') //=> 2024-03-01T00:00
```

## *`DateTime`*.**`toISO()`** <a id="datetimetoiso"></a>

**说明**：返回符合 ISO 8601 标准的 DateTime 字符串表示

**语法**：*`DateTime`*.toISO(opts)

**返回**：String

**类型**：Luxon

**参数**：

* `opts` (Object) - 可选 - 配置选项。更多信息见 [Luxon 文档](https://moment.github.io/luxon/api-docs/index.html#datetimetoiso)。

**示例**：

```javascript
$now.toISO() //=> 2024-04-05T18:44:55.525+02:00
```

## *`DateTime`*.**`toLocal()`** <a id="datetimetolocal"></a>

**说明**：把 DateTime 转换为工作流的本地时区。除非在参数中指定，DateTime 仍表示同一时刻。工作流的时区可在工作流设置中配置。

**语法**：*`DateTime`*.toLocal()

**返回**：DateTime

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-01-01T00:00:00.000Z".toDateTime()
dt.toLocal() //=> 2024-01-01T01:00:00.000+01:00, if time zone is Europe/Berlin
```

## *`DateTime`*.**`toLocaleString()`** <a id="datetimetolocalestring"></a>

**说明**：返回表示 DateTime 的本地化字符串，即与其区域设置相对应的语言和格式。未指定时默认使用系统区域设置。

**语法**：*`DateTime`*.toLocaleString(formatOpts)

**返回**：String

**类型**：Luxon

**参数**：

* `formatOpts` (Object) - 可选 - 渲染的配置选项。完整列表见 [Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat#parameters)。默认渲染短日期。

**示例**：

```javascript
$now.toLocaleString() //=> '4/30/2024'
$now.toLocaleString({'dateStyle':'medium', 'timeStyle':'short'}) //=> 'Apr 30, 2024, 10:00 PM'
// (if in US English locale)
```

```javascript
$now.setLocale('de-DE').toLocaleString() //=> '30.4.2024'
```

```javascript
$now.toLocaleString({'dateStyle':'short'}) //=> '4/30/2024'
$now.toLocaleString({'dateStyle':'medium'}) //=> 'Apr 30, 2024'
$now.toLocaleString({'dateStyle':'long'}) //=> 'April 30, 2024'
$now.toLocaleString({'dateStyle':'full'}) //=> 'Tuesday, April 30, 2024'
// (if in US English locale)
```

```javascript
$now.toLocaleString({'year':'numeric', 'month':'numeric', 'day':'numeric'}) //=> '4/30/2024'
$now.toLocaleString({'year':'2-digit', 'month':'2-digit', 'day':'2-digit'}) //=> '04/30/24'
$now.toLocaleString({'month':'short', 'weekday':'short', 'day':'numeric'}) //=> 'Tue, Apr 30'
$now.toLocaleString({'month':'long', 'weekday':'long', 'day':'numeric'}) //=> 'Tuesday, April 30'
// (if in US English locale)
```

```javascript
$now.toLocaleString({'timeStyle':'short'}) //=> '10:00 PM'
$now.toLocaleString({'timeStyle':'medium'}) //=> '10:00:58 PM'
$now.toLocaleString({'timeStyle':'long'}) //=> '10:00:58 PM GMT+2'
$now.toLocaleString({'timeStyle':'full'}) //=> '10:00:58 PM Central European Summer Time'
// (if in US English locale)
```

```javascript
$now.toLocaleString({'hour':'numeric', 'minute':'numeric', hourCycle:'h24'}) //=> '22:00'
$now.toLocaleString({'hour':'2-digit', 'minute':'2-digit', hourCycle:'h12'}) //=> '10:00 PM'
// (if in US English locale)
```

## *`DateTime`*.**`toMillis()`** <a id="datetimetomillis"></a>

**说明**：返回以毫秒为单位的 Unix 时间戳（自 1970 年 1 月 1 日起经过的毫秒数）

**语法**：*`DateTime`*.toMillis()

**返回**：Number

**类型**：Luxon

**示例**：

```javascript
$now.toMillis() //=> 1712334324677
```

## *`DateTime`*.**`toRelative()`** <a id="datetimetorelative"></a>

**说明**：返回相对于当前时间的文字表示，例如 'in two days'。默认向下取整。

**语法**：*`DateTime`*.toRelative(options)

**返回**：String

**类型**：Luxon

**参数**：

* `options` (Object) - 可选 - 影响输出的选项。可设置的属性：`unit` = 默认使用的单位（`years`、`months`、`days` 等）。`locale` = 使用的语言与格式（例如 `de`、`fr`）

**示例**：

```javascript
$now.plus(1, 'day').toRelative() //=> "in 1 day"
```

```javascript
$now.plus(1, 'day').toRelative({unit:'hours'}) //=> "in 24 hours"
```

```javascript
$now.plus(1, 'day').toRelative({locale:'es'}) //=> "dentro de 1 día"
```

## *`DateTime`*.**`toSeconds()`** <a id="datetimetoseconds"></a>

**说明**：返回以秒为单位的 Unix 时间戳（自 1970 年 1 月 1 日起经过的秒数）

**语法**：*`DateTime`*.toSeconds()

**返回**：Number

**类型**：Luxon

**示例**：

```javascript
$now.toSeconds() //=> 1712334442.372
```

## *`DateTime`*.**`toString()`** <a id="datetimetostring"></a>

**说明**：返回 DateTime 的字符串表示。与 `toISO()` 类似。要使用更多格式化选项，见 `format()` 或 `toLocaleString()`。

**语法**：*`DateTime`*.toString()

**返回**：string

**类型**：Luxon

**示例**：

```javascript
$now.toString() //=> 2024-04-05T18:44:55.525+02:00
```

## *`DateTime`*.**`toUTC()`** <a id="datetimetoutc"></a>

**说明**：把 DateTime 转换到 UTC 时区。除非在参数中指定，DateTime 仍表示同一时刻。转换到其他时区请使用 `setZone()`。

**语法**：*`DateTime`*.toUTC(offset, opts)

**返回**：DateTime

**类型**：Luxon

**参数**：

* `offset` (Number) - 可选 - 相对 UTC 的偏移量，单位为分钟
* `opts` (Object) - 可选 - 包含影响输出选项的对象。可设置的属性：`keepCalendarTime`（布尔值）：是否保持时间不变、只更改偏移量。默认为 false。

**示例**：

```javascript
// dt = "2024-01-01T00:00:00.000+02:00".toDateTime()
dt.toUTC() //=> 2023-12-31T22:00:00.000Z
```

## *`DateTime`*.**`weekday`** <a id="datetimeweekday"></a>

**说明**：一周中的第几天。1 表示周一，7 表示周日。

**语法**：*`DateTime`*.weekday

**返回**：Number

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.weekday //=> 6
```

## *`DateTime`*.**`weekdayLong`** <a id="datetimeweekdaylong"></a>

**说明**：星期几的文字全称，例如 'Wednesday'。未指定区域设置时，默认使用系统区域设置。

**语法**：*`DateTime`*.weekdayLong

**返回**：String

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.weekdayLong //=> 'Saturday'
```

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.setLocale('de-DE').weekdayLong //=> 'Samstag'
```

## *`DateTime`*.**`weekdayShort`** <a id="datetimeweekdayshort"></a>

**说明**：星期几的文字缩写，例如 'Wed'。未指定区域设置时，默认使用系统区域设置。

**语法**：*`DateTime`*.weekdayShort

**返回**：String

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.weekdayShort //=> 'Sat'
```

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.setLocale('fr-FR').weekdayShort //=> 'sam.'
```

## *`DateTime`*.**`weekNumber`** <a id="datetimeweeknumber"></a>

**说明**：一年中的第几周（约 1-52）

**语法**：*`DateTime`*.weekNumber

**返回**：Number

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.weekNumber //=> 13
```

## *`DateTime`*.**`year`** <a id="datetimeyear"></a>

**说明**：年份

**语法**：*`DateTime`*.year

**返回**：Number

**类型**：Luxon

**示例**：

```javascript
// dt = "2024-03-30T18:49".toDateTime()
dt.year //=> 2024
```

## *`DateTime`*.**`zone`** <a id="datetimezone"></a>

**说明**：与该 DateTime 关联的时区

**语法**：*`DateTime`*.zone

**返回**：Object

**类型**：Luxon

**示例**：

```javascript
$now.zone //=> {"zoneName": "Europe/Berlin", "valid": true}
```

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
