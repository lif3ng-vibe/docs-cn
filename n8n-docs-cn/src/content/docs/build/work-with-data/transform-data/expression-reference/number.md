---
title: "Number"
---


## *`Number`*.**`abs()`** <a id="numberabs"></a>

**说明**：返回数字的绝对值，即去掉负号

**语法**：*`Number`*.abs()

**返回**：Number

**来源**：n8n 自定义功能

**示例**：

```javascript
// x = -1.7
x.abs() //=> 1.7
```

## *`Number`*.**`ceil()`** <a id="numberceil"></a>

**说明**：把数字向上取整到下一个整数

**语法**：*`Number`*.ceil()

**返回**：Number

**来源**：n8n 自定义功能

**示例**：

```javascript
// x = 1.234
x.ceil() //=> 2
```

## *`Number`*.**`floor()`** <a id="numberfloor"></a>

**说明**：把数字向下取整到最近的整数

**语法**：*`Number`*.floor()

**返回**：Number

**来源**：n8n 自定义功能

**示例**：

```javascript
// x = 1.234
x.floor() //=> 1
```

## *`Number`*.**`format()`** <a id="numberformat"></a>

**说明**：返回表示该数字的格式化字符串。适用于按特定语言或货币进行格式化。与 [`Intl.NumberFormat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat) 相同。

**语法**：*`Number`*.format(locale?, options?)

**返回**：String

**来源**：n8n 自定义功能

**参数**：

* `locale` (String) - 可选 - 用于格式化数字的[区域设置标签](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl#locales_argument)，例如 `fr-FR`、`en-GB`、`pr-BR`
* `options` (Object) - 可选 - 数字格式化的配置选项。<a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat" target="_blank">更多信息</a>

**示例**：

```javascript
// number = 123456.789;
number.format('de-DE') //=> 123.456,789
```

```javascript
// number = 123456.789;
number.format('de-DE', {'style': 'currency', 'currency': 'EUR'}) //=> 123.456,79 €
```

## *`Number`*.**`isEmpty()`** <a id="numberisempty"></a>

**说明**：如果数字为 `0`、`NaN`、`null` 或 `undefined`，返回 `true`。对其他所有数字返回 `false`。

:::caution
`isEmpty()` 不是判空检查。作用于数字时它会把 `0` 视为空，因此 `{{ $json.count.isEmpty() }}` 对字段缺失和字段取值为 `0` 两种情况都返回 `true`。只想检测值缺失时，请直接比较，例如 `{{ $json.count === null }}`，或者在 **If** 节点中使用 **exists** 运算符。
:::

**语法**：*`Number`*.isEmpty()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// num = 10
num.isEmpty() // => false
```

```javascript
// num = 0
num.isEmpty() // => true
```

```javascript
// num = null
num.isEmpty() // => true
```

## *`Number`*.**`isEven()`** <a id="numberiseven"></a>

**说明**：如果数字是偶数，返回 `true`。如果数字不是整数则抛出错误。

**语法**：*`Number`*.isEven()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// number = 33
number.isEven() //=> false
```

## *`Number`*.**`isInteger()`** <a id="numberisinteger"></a>

**说明**：如果数字是整数，返回 `true`

**语法**：*`Number`*.isInteger()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// number = 4
number.isInteger() //=> true
```

```javascript
// number = 4.12
number.isInteger() //=> false
```

## *`Number`*.**`isNotEmpty()`** <a id="numberisnotempty"></a>

**说明**：除 `0` 和 `NaN` 外的所有数字都返回 `true`。如果数字为 `0`、`NaN`、`null` 或 `undefined`，返回 `false`。它是 `isEmpty()` 的反向操作。

**语法**：*`Number`*.isNotEmpty()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// num = 10
num.isNotEmpty() // => true
```

```javascript
// num = 0
num.isNotEmpty() // => false
```

```javascript
// num = null
num.isNotEmpty() // => false
```

## *`Number`*.**`isOdd()`** <a id="numberisodd"></a>

**说明**：如果数字是奇数，返回 `true`。如果数字不是整数则抛出错误。

**语法**：*`Number`*.isOdd()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// number = 33
number.isOdd() //=> true
```

## *`Number`*.**`round()`** <a id="numberround"></a>

**说明**：返回四舍五入到最近整数（或指定小数位数）的数字

**语法**：*`Number`*.round(decimalPlaces?)

**返回**：Number

**来源**：n8n 自定义功能

**参数**：

* `decimalPlaces` (Number) - 可选 - 要保留的小数位数

**示例**：

```javascript
// number = 1.256
number.round() //=> 1
```

```javascript
// number = 1.256
number.round(1) //=> 1.3
number.round(2) //=> 1.26
```

## *`Number`*.**`toBoolean()`** <a id="numbertoboolean"></a>

**说明**：把数字转换为布尔值。`0` 变为 `false`；其余都变为 `true`。

**语法**：*`Number`*.toBoolean()

**来源**：n8n 自定义功能

**示例**：

```javascript
// number = 12
number.toBoolean() //=> true
```

```javascript
// number = 0
number.toBoolean() //=> false
```

## *`Number`*.**`toDateTime()`** <a id="numbertodatetime"></a>

**说明**：把数字时间戳转换为 DateTime。如果时间戳不是毫秒格式，必须指定其格式。使用 n8n（或工作流设置）中的时区。

**语法**：*`Number`*.toDateTime(format?)

**返回**：DateTime

**来源**：n8n 自定义功能

**参数**：

* `format` (String) - 可选 - 要转换的时间戳类型。可选项有 `ms`（以毫秒为单位的 Unix 时间戳）、`s`（以秒为单位的 Unix 时间戳）或 `excel`（自 1900 年起的天数）。

**示例**：

```javascript
// ts = 1708695471
ts.toDateTime('s') //=> 2024-02-23T14:37:51+01:00
```

```javascript
// ts = 1708695471000
ts.toDateTime('ms') //=> 2024-02-23T14:37:51+01:00
```

```javascript
// ts = 45345
ts.toDateTime('excel') //=> 2024-02-23T01:00:00+01:00
```

## *`Number`*.**`toLocaleString()`** <a id="numbertolocalestring"></a>

**说明**：返回表示该数字的本地化字符串，即与其区域设置相对应的语言和格式。未指定时默认使用系统区域设置。

**语法**：*`Number`*.toLocaleString(locales?, options?)

**返回**：String

**来源**：JavaScript 函数

**参数**：

* `locales` (String|Array) - 可选 - 要设置的区域设置，例如英式英语用 'en-GB'，巴西葡萄牙语用 'pt-BR'。参见[完整列表](https://www.localeplanet.com/icu/)（非官方）。也接受区域设置数组。未指定时默认使用系统区域设置。
* `options` (Object) - 可选 - 包含[格式化选项](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat#parameters)的对象

**示例**：

```javascript
// num = 500000.125
num.toLocaleString() //=> '500,000.125' (if in US English locale)
```

```javascript
// num = 500000.125
num.toLocaleString('fr-FR') //=> '500 000,125'
```

```javascript
// num = 500000.125
num.toLocaleString('fr-FR', {style:'currency', currency:'EUR'}) //=> '500 000,13 €'
```

## *`Number`*.**`toString()`** <a id="numbertostring"></a>

**说明**：把数字转换为简单的文本表示。要使用更多格式化选项，见 `toLocaleString()`。

**语法**：*`Number`*.toString(radix?)

**返回**：String

**来源**：JavaScript 函数

**参数**：

* `radix` (Number) - 可选 - 要使用的进制。必须是 2 到 36 之间的整数。例如进制 `2` 为二进制，进制 `16` 为十六进制。

**示例**：

```javascript
// num = 500000.125
num.toString() //=> '500000.125'
```

```javascript
// num = 500000.125
num.toString(16) //=> '7a120.2'
```

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
