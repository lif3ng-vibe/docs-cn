---
title: "Object"
---


## *`Object`*.**`compact()`** <a id="objectcompact"></a>

**说明**：移除所有取值为空的字段（`null`、`undefined`、`"nil"`、`""`、空对象和空数组）。同时压缩嵌套对象。在每一层都把嵌套数组转换为以索引为键的对象。

**语法**：*`Object`*.compact()

**返回**：Object

**来源**：n8n 自定义功能

**示例**：

```javascript
// obj = {'x':null, 'y':2, 'z':''}
obj.compact() //=> {'y':2}

// Nested objects are compacted too
// obj = {'name':'Nathan', 'address':{'city':'Berlin', 'zip':null}}
obj.compact() //=> {'name':'Nathan', 'address':{'city':'Berlin'}}

// Nested arrays become objects with index keys
// obj = {'tags':['new', 'vip']}
obj.compact() //=> {'tags':{'0':'new', '1':'vip'}}

// Arrays inside arrays become objects too
// obj = {'teams':[['Ana', 'Ben'], ['Cleo']]}
obj.compact() //=> {'teams':{'0':{'0':'Ana', '1':'Ben'}, '1':{'0':'Cleo'}}}
```

## *`Object`*.**`hasField()`** <a id="objecthasfield"></a>

**说明**：如果存在名为 `name` 的字段，返回 `true`。只检查顶层键。比较区分大小写。

**语法**：*`Object`*.hasField(name)

**返回**：Boolean

**来源**：n8n 自定义功能

**参数**：

* `name` (String) - 要查找的键名

**示例**：

```javascript
// obj = {'name':'Nathan', 'age':42}
obj.hasField('name') //=> true
```

```javascript
// obj = {'name':'Nathan', 'age':42}
obj.hasField('Name') //=> false
obj.hasField('inventedField') //=> false
```

## *`Object`*.**`isEmpty()`** <a id="objectisempty"></a>

**说明**：如果对象没有设置任何键（字段），或为 `null`、`undefined`，返回 `true`

**语法**：*`Object`*.isEmpty()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// obj = {'name': 'Nathan'}
obj.isEmpty() //=> false
```

```javascript
// obj = {}
obj.isEmpty() //=> true
```

## *`Object`*.**`isNotEmpty()`** <a id="objectisnotempty"></a>

**说明**：如果对象至少设置了一个键（字段），返回 `true`

**语法**：*`Object`*.isNotEmpty()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// obj = {'name': 'Nathan'}
obj.isNotEmpty() //=> true
```

```javascript
// obj = {}
obj.isNotEmpty() //=> false
```

## *`Object`*.**`keepFieldsContaining()`** <a id="objectkeepfieldscontaining"></a>

**说明**：移除所有取值与给定 `value` 没有任何部分匹配的字段。比较区分大小写。非字符串字段总是被移除。

**语法**：*`Object`*.keepFieldsContaining(value)

**返回**：Object

**来源**：n8n 自定义功能

**参数**：

* `value` (String) - 取值必须包含的文本，才能被保留

**示例**：

```javascript
// obj = {'name': 'Mr Nathan', 'city':'hanoi', age: 42 }
obj.keepFieldsContaining('Nathan') //=> {'name': 'Mr Nathan'}
```

```javascript
// obj = {'name': 'Mr Nathan', 'city':'hanoi', age: 42 }
obj.keepFieldsContaining('nathan') //=> {}
obj.keepFieldsContaining('han') //=> {'name': 'Mr Nathan', 'city':'hanoi'}
```

## *`Object`*.**`keys()`** <a id="objectkeys"></a>

**说明**：返回包含对象全部字段名（键）的数组。与 JavaScript 的 `Object.keys(obj)` 相同。

**语法**：*`Object`*.keys()

**返回**：Array

**来源**：n8n 自定义功能

**示例**：

```javascript
// obj = {'name': 'Mr Nathan', age: 42 }
obj.keys() //=> ['name', 'age']
```

## *`Object`*.**`merge()`** <a id="objectmerge"></a>

**说明**：把两个对象合并为一个。如果某个键（字段名）同时存在于两个对象中，使用第一个（基础）对象的值。

**语法**：*`Object`*.merge(otherObject)

**返回**：Object

**来源**：n8n 自定义功能

**参数**：

* `otherObject` (Object) - 要与基础对象合并的对象。

**示例**：

```javascript
// obj1 = {'name':'Nathan', 'age': 42}
// obj2 = {'name':'Jan', 'city': 'hanoi'}
obj1.merge(obj2) //=> {'name':'Jan', 'city': 'hanoi', 'age':42}
```

## *`Object`*.**`removeField()`** <a id="objectremovefield"></a>

**说明**：从对象中移除一个字段。与 JavaScript 的 `delete` 相同。

**语法**：*`Object`*.removeField(key)

**返回**：Object

**来源**：n8n 自定义功能

**参数**：

* `key` (String) - 要移除的字段名

**示例**：

```javascript
// obj = {'name':'Nathan', 'city':'hanoi'}
obj.removeField('name') //=> {'city':'hanoi'}
```

## *`Object`*.**`removeFieldsContaining()`** <a id="objectremovefieldscontaining"></a>

**说明**：移除所有取值与给定 `value` 存在部分匹配的键（字段）。比较区分大小写。非字符串字段总是被保留。

**语法**：*`Object`*.removeFieldsContaining(value)

**返回**：Object

**来源**：n8n 自定义功能

**参数**：

* `value` (String) - 取值必须包含的文本，才会被移除

**示例**：

```javascript
// obj = {'name': 'Mr Nathan', 'city':'hanoi', age: 42}
obj.removeFieldsContaining('Nathan') //=> {'city':'hanoi', age: 42}
```

```javascript
// obj = {'name': 'Mr Nathan', 'city':'hanoi', age: 42}
obj.removeFieldsContaining('han') //=> {age: 42}
obj.removeFieldsContaining('nathan') //=> {'name': 'Mr Nathan', 'city':'hanoi', age: 42}
```

## *`Object`*.**`toJsonString()`** <a id="objecttojsonstring"></a>

**说明**：把对象转换为 JSON 字符串。与 JavaScript 的 `JSON.stringify()` 类似。

**语法**：*`Object`*.toJsonString()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
// obj = {'name':'Nathan', age:42}
obj.toJsonString() //=> '{"name":"Nathan","age":42}'

```

## *`Object`*.**`urlEncode()`** <a id="objecturlencode"></a>

**说明**：由对象的键和值生成 URL 参数字符串。仅支持顶层键。

**语法**：*`Object`*.urlEncode()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
// obj = {'name':'Mr Nathan', 'city':'hanoi'}
obj.urlEncode() //=> 'name=Mr+Nathan&city=hanoi'
```

## *`Object`*.**`values()`** <a id="objectvalues"></a>

**说明**：返回包含对象全部字段取值的数组。与 JavaScript 的 `Object.values(obj)` 相同。

**语法**：*`Object`*.values()

**返回**：Array

**来源**：n8n 自定义功能

**示例**：

```javascript
// obj = {'name': 'Mr Nathan', age: 42 }
obj.values() //=> ['Mr Nathan', 42]
```

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
