---
title: "Boolean"
---


## *`Boolean`*.**`isEmpty()`** <a id="booleanisempty"></a>

**Description:** Returns `true` if the boolean is `false`, `null`, or `undefined`. Returns `false` if the boolean is `true`.

:::caution
`isEmpty()` isn't a null check. On a boolean it treats `false` as empty, so `{{ $json.flag.isEmpty() }}` returns `true` for both a missing field and a field set to `false`. To test only for a missing value, compare directly, for example `{{ $json.flag === null }}`, or use the **exists** operator in the **If** node.
:::

**Syntax:** *`Boolean`*.isEmpty()

**Returns:** Boolean

**Source:** Custom n8n functionality

**Examples:**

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

**Description:** Returns `true` if the boolean is `true`. Returns `false` if the boolean is `false`, `null`, or `undefined`. This is the inverse of `isEmpty()`.

**Syntax:** *`Boolean`*.isNotEmpty()

**Returns:** Boolean

**Source:** Custom n8n functionality

**Examples:**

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

**Description:** Converts `true` to 1 and `false` to 0

**Syntax:** *`Boolean`*.toNumber()

**Returns:** Number

**Source:** Custom n8n functionality

**Examples:**

```javascript
true.toNumber() //=> 1
```

```javascript
false.toNumber() //=> 0
```

## *`Boolean`*.**`toString()`** <a id="booleantostring"></a>

**Description:** Converts `true` to the string ‘true’ and `false` to the string ‘false’

**Syntax:** *`Boolean`*.toString()

**Returns:** String

**Source:** JavaScript function

**Examples:**

```javascript
// bool = true
bool.toString() //=> 'true'
```

```javascript
// bool = false
bool.toString() //=> 'false'
```

## Related resources

* [Expression reference](/build/work-with-data/transform-data/expression-reference/)

