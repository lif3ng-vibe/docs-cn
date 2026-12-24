---
title: "Boolean"
---


## *`Boolean`*.**`isEmpty()`** <a id="booleanisempty"></a>

**说明**：如果布尔值为 `false`、`null` 或 `undefined`，返回 `true`。如果布尔值为 `true`，返回 `false`。

:::caution
`isEmpty()` 不是判空检查。作用于布尔值时它会把 `false` 视为空，因此 `{{ $json.flag.isEmpty() }}` 对字段缺失和字段取值为 `false` 两种情况都返回 `true`。只想检测值缺失时，请直接比较，例如 `{{ $json.flag === null }}`，或者在 **If** 节点中使用 **exists** 运算符。
:::

**语法**：*`Boolean`*.isEmpty()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// bool = true
bool.isEmpty() // => false
```

```javascript
// bool = false
bool.isEmpty() // => true
```

```javascript
// bool = null
bool.isEmpty() // => true
```

## *`Boolean`*.**`isNotEmpty()`** <a id="booleanisnotempty"></a>

**说明**：如果布尔值为 `true`，返回 `true`。如果布尔值为 `false`、`null` 或 `undefined`，返回 `false`。它是 `isEmpty()` 的反向操作。

**语法**：*`Boolean`*.isNotEmpty()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// bool = true
bool.isNotEmpty() // => true
```

```javascript
// bool = false
bool.isNotEmpty() // => false
```

```javascript
// bool = null
bool.isNotEmpty() // => false
```

## *`Boolean`*.**`toNumber()`** <a id="booleantonumber"></a>

**说明**：把 `true` 转换为 1，把 `false` 转换为 0

**语法**：*`Boolean`*.toNumber()

**返回**：Number

**来源**：n8n 自定义功能

**示例**：

```javascript
true.toNumber() //=> 1
```

```javascript
false.toNumber() //=> 0
```

## *`Boolean`*.**`toString()`** <a id="booleantostring"></a>

**说明**：把 `true` 转换为字符串 'true'，把 `false` 转换为字符串 'false'

**语法**：*`Boolean`*.toString()

**返回**：String

**来源**：JavaScript 函数

**示例**：

```javascript
// bool = true
bool.toString() //=> 'true'
```

```javascript
// bool = false
bool.toString() //=> 'false'
```

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
