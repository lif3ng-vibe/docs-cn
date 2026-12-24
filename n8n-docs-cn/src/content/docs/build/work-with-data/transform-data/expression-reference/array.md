---
title: "Array"
---


## *`Array`*.**`append()`** <a id="arrayappend"></a>

**说明**：把新元素添加到数组末尾。类似 `push()`，但返回修改后的数组。建议改用展开语法（见示例）。

**语法**：*`Array`*.append(elem1, elem2?, ..., elemN?)

**返回**：Array

**来源**：n8n 自定义功能

**参数**：

* `elem1` (any) - 要追加的第一个元素
* `elem2` (any) - 可选 - 要追加的第二个元素
* `elemN` (any) - 可选 - 要追加的第 N 个元素

**示例**：

```javascript
// arr = ['forget', 'me']
arr.append('not') //=> arr = ['forget', 'me', 'not']
```

```javascript
// arr = [9, 0, 2]
arr.append(1, 0) //=> [9, 0, 2, 1, 0]

// Consider using spread syntax instead
[...arr, 1, 0]  //=> [9, 0, 2, 1, 0]
```

## *`Array`*.**`average()`** <a id="arrayaverage"></a>

**说明**：返回数组中数字的平均值。如果包含任何非数字元素则抛出错误。

**语法**：*`Array`*.average()

**返回**：Number

**来源**：n8n 自定义功能

**示例**：

```javascript
// arr = [12, 1, 5]
arr.average() //=> 6
```

## *`Array`*.**`chunk()`** <a id="arraychunk"></a>

**说明**：把数组拆分为由子数组组成的数组，每个子数组的长度为给定值。最后一个子数组存放剩余元素，因此可以更短。如果长度不是大于零的数字则抛出错误。

**语法**：*`Array`*.chunk(length)

**返回**：Array

**来源**：n8n 自定义功能

**参数**：

* `length` (Number) - 每个分片中的元素数量。使用大于零的整数。

**示例**：

```javascript
// arr = [1, 2, 3, 4, 5, 6]
arr.chunk(2) //=> [ [1,2], [3,4], [5,6] ]
```

```javascript
// arr = [1, 2, 3, 4, 5]
arr.chunk(2) //=> [ [1,2], [3,4], [5] ]
arr.chunk(10) //=> [ [1,2,3,4,5] ]
```

```javascript
// Split into three groups. Round the length up to get a whole number.
// arr = [1, 2, 3, 4, 5]
arr.chunk(Math.ceil(arr.length / 3)) //=> [ [1,2], [3,4], [5] ]
```

**各长度取值对应的结果**：

| `length`                                                          | 结果                                                                                                                                   |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 大于零的整数，例如 `2`                 | 每个分片含 `length` 个元素。最后一个分片存放剩余元素。                                                        |
| 等于或大于数组大小的数字                  | 一个包含全部元素的分片。                                                                                                  |
| `Infinity`                                                        | 一个包含全部元素的分片。                                                                                                  |
| 小数，例如 `2.5`                            | 分片大小不均匀。`[1, 2, 3, 4, 5].chunk(2.5)` 返回 `[ [1,2], [3,4,5] ]`。长度小于 `1` 时还会返回空分片。 |
| `0`、负数或 `NaN`                                  | 抛出错误。                                                                                                                         |
| 不是数字的取值，例如 `"2"`、`true` 或 `null` | 抛出错误。                                                                                                                         |
| 未传值                                                          | 抛出错误。                                                                                                                         |

对每个有效长度，空数组都会返回空数组。

:::caution
`chunk()` 不会对 小数长度做取整，也不会因此抛出错误。所有元素都会按原顺序保留在结果中，只是各分片的大小不一致。如果长度是计算出来的，请先取整，例如使用 `Math.ceil()`。

`chunk()` 不会把字符串转换为数字。如果长度来自字符串，请先转换，例如使用 [`toNumber()`](/build/work-with-data/transform-data/expression-reference/string/#stringtonumber)。
:::

当长度无效时，表达式会失败并报此错误：`chunk(): expected positive numeric arg, e.g. .chunk(5)`。

2.44.0 之前的 n8n 版本对负数或 `NaN` 不会抛出错误。

## *`Array`*.**`compact()`** <a id="arraycompact"></a>

**说明**：从数组中移除空值。`null`、`""` 和 `undefined` 都算作空值。

**语法**：*`Array`*.compact()

**返回**：Array

**来源**：n8n 自定义功能

**示例**：

```javascript
// arr = [2, null, 1, ""]
arr.compact() //=> [2, 1]
```

## *`Array`*.**`concat()`** <a id="arrayconcat"></a>

**说明**：把一个或多个数组连接到基础数组的末尾

**语法**：*`Array`*.concat(array2, array3?, ... arrayN?)

**返回**：Array

**来源**：JavaScript 函数

**参数**：

* `array2` (Array) - 要连接到基础数组末尾的第一个数组
* `array3` (Array) - 可选 - 要连接到基础数组末尾的第二个数组
* `arrayN` (Array) - 可选 - 要连接到基础数组末尾的第 N 个数组

**示例**：

```javascript
// arr1 = ['Nathan', 'Jan']
arr1.concat(['Steve', 'Bill']) // ['Nathan', 'Jan', 'Steve', 'Bill']
```

```javascript
// arr1 = [5, 4]
// arr2 = [100, 101]
// arr3 = ['a', 'b']
arr1.concat(arr2, arr3) // [5, 4, 100, 101, 'a', 'b']
```

## *`Array`*.**`difference()`** <a id="arraydifference"></a>

**说明**：比较两个数组。返回基础数组中不存在于 `otherArray` 的全部元素。

**语法**：*`Array`*.difference(otherArray)

**返回**：Array

**来源**：n8n 自定义功能

**参数**：

* `otherArray` (Array) - 与基础数组比较的数组

**示例**：

```javascript
// arr = [1, 2, 3]
arr.difference([2, 3]) //=> [1]
```

## *`Array`*.**`filter()`** <a id="arrayfilter"></a>

**说明**：返回只包含满足条件的元素的数组。条件是一个返回 `true` 或 `false` 的函数。

**语法**：*`Array`*.filter(function(element, index?, array?), thisValue?)

**返回**：Array

**来源**：JavaScript 函数

**参数**：

* `function()` (function) - 对每个数组元素运行的函数。如果它返回 `true`，该元素会被保留。建议使用[箭头函数写法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions)来节省篇幅。
* `element` (any) - 当前元素的值
* `index` (Number) - 可选 - 当前元素在数组中的位置（从 0 开始）
* `array` (Array) - 可选 - 正在处理的数组。很少用到。
* `thisValue` (any) - 可选 - 传给函数作为其 `this` 值的取值。很少用到。

**示例**：

```javascript
// Keep ages over 18 (using arrow function notation):
// ages = [12, 33, 16, 40]
ages.filter(age => (age > 18)) //=> [33, 40]
```

```javascript
// Keep names under 5 letters long (using arrow function notation):
// names = ['Nathan', 'Bob', 'Sebastian']
ages.filter(age => (age.length < 5)) //=> ["Bob"]

// Or using traditional function notation:
ages.filter(function(age){return age.length < 5}) //=> ["Bob"]
```

```javascript
// Keep numbers at odd indexes
// nums = [1, 7, 3, 10, 5]
ages.filter((num, index) => {return index%2 != 0}) //=> [7, 10]
```

## *`Array`*.**`find()`** <a id="arrayfind"></a>

**说明**：返回数组中第一个满足给定条件的元素。条件是一个返回 `true` 或 `false` 的函数。没有匹配时返回 `undefined`。

如果你需要全部匹配的元素，请使用 `filter()`。

**语法**：*`Array`*.find(function(element, index?, array?), thisValue?)

**返回**：any

**来源**：JavaScript 函数

**参数**：

* `function()` (function) - 对每个数组元素运行的函数。一旦它返回 `true`，就返回该元素。建议使用[箭头函数写法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions)来节省篇幅。
* `element` (any) - 当前元素的值
* `index` (Number) - 可选 - 当前元素在数组中的位置（从 0 开始）
* `array` (Array) - 可选 - 当前元素所在的数组。很少用到。
* `thisValue` (any) - 可选 - 传给函数作为其 `this` 值的取值。很少用到。

**示例**：

```javascript
// Find first age over 18 (using arrow function notation):
// ages = [12, 33, 16, 40]
ages.find(age => (age > 18)) //=> 33
```

```javascript
// Find first name under 5 letters long (using arrow function notation):
// names = ['Nathan', 'Bob', 'Sebastian']
ages.find(age => (age.length < 5)) //=> 'Bob'

// Or using traditional function notation:
ages.find(function(age){return age.length < 5}) //=> 'Bob'
```

## *`Array`*.**`first()`** <a id="arrayfirst"></a>

**说明**：返回数组的第一个元素

**语法**：*`Array`*.first()

**返回**：any

**来源**：n8n 自定义功能

**示例**：

```javascript
// arr = ['quick', 'brown', 'fox']
arr.first() //=> 'quick'
```

## *`Array`*.**`includes()`** <a id="arrayincludes"></a>

**说明**：如果数组包含指定元素则返回 `true`

**语法**：*`Array`*.includes(element, start?)

**返回**：Boolean

**来源**：JavaScript 函数

**参数**：

* `element` (any) - 要在数组中查找的值
* `start` (Number) - 可选 - 开始查找的索引

**示例**：

```javascript
// names = ["Bob", "Bill", "Nat"];
names.includes("Nat") //=> true
names.includes("Nathan") //=> false
```

## *`Array`*.**`indexOf()`** <a id="arrayindexof"></a>

**说明**：返回数组中第一个匹配元素的位置，找不到该元素时返回 -1。位置从 0 开始。

**语法**：*`Array`*.indexOf(element, start?)

**返回**：Number

**来源**：JavaScript 函数

**参数**：

* `element` (any) - 要查找的值
* `start` (Number) - 可选 - 开始查找的索引

**示例**：

```javascript
// names = ["Bob", "Bill", "Nat"];
names.indexOf("Nat") //=> 2
```

```javascript
// names = ["Bob", "Bill", "Nat"];
names.indexOf("Nathan") //=> -1
```

## *`Array`*.**`intersection()`** <a id="arrayintersection"></a>

**说明**：比较两个数组。返回基础数组中同样存在于另一个数组的全部元素。

**语法**：*`Array`*.intersection(otherArray)

**返回**：Array

**来源**：n8n 自定义功能

**参数**：

* `otherArray` (Array) - 与基础数组比较的数组

**示例**：

```javascript
// arr = [1, 2]
arr.intersection([2, 3]) //=> [2]
```

## *`Array`*.**`isEmpty()`** <a id="arrayisempty"></a>

**说明**：如果数组没有元素，或为 `null`、`undefined`，返回 `true`

**语法**：*`Array`*.isEmpty()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// arr = []
arr.isEmpty() //=> true
```

```javascript
// arr = ['quick', 'brown', 'fox']
arr.isEmpty() //=> false
```

## *`Array`*.**`isNotEmpty()`** <a id="arrayisnotempty"></a>

**说明**：如果数组至少有一个元素，返回 `true`

**语法**：*`Array`*.isNotEmpty()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
// arr = ['quick', 'brown', 'fox']
arr.isNotEmpty() //=> true
```

```javascript
// arr = []
arr.isNotEmpty() //=> false
```

## *`Array`*.**`join()`** <a id="arrayjoin"></a>

**说明**：把数组的全部元素合并为一个字符串，每个元素之间可以加可选的分隔符。

`split()` 的逆操作。

**语法**：*`Array`*.join(separator?)

**返回**：String

**来源**：JavaScript 函数

**参数**：

* `separator` (String) - 可选 - 插入在每个元素之间的字符

**示例**：

```javascript
// arr = ['Wind', 'Water', 'Fire']
a.join(" + ") //=> 'Wind + Water + Fire'
```

```javascript
// arr = ['Wind', 'Water', 'Fire']
a.join() //=> 'Wind,Water,Fire'
a.join("") //=> 'WindWaterFire'
```

## *`Array`*.**`last()`** <a id="arraylast"></a>

**说明**：返回数组的最后一个元素

**语法**：*`Array`*.last()

**返回**：any

**来源**：n8n 自定义功能

**示例**：

```javascript
// arr = ['quick', 'brown', 'fox']
arr.last() //=> 'fox'

```

## *`Array`*.**`length`** <a id="arraylength"></a>

**说明**：数组中元素的数量

**语法**：*`Array`*.length

**返回**：Number

**来源**：JavaScript 函数

**示例**：

```javascript
// names = ["Bob", "Bill", "Nat"];
names.length //=> 3
```

## *`Array`*.**`map()`** <a id="arraymap"></a>

**说明**：对原数组的每个元素应用一个函数，从而创建新数组

**语法**：*`Array`*.map(function(element, index?, array?), thisValue?)

**返回**：Array

**来源**：JavaScript 函数

**参数**：

* `function()` (function) - 对每个数组元素运行的函数。在新数组中，该函数的输出会取代对应的元素。建议使用[箭头函数写法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions)来节省篇幅。
* `element` (any) - 当前元素的值
* `index` (Number) - 可选 - 当前元素在数组中的位置（从 0 开始）
* `array` (Array) - 可选 - 当前元素所在的数组。很少用到。
* `thisValue` (any) - 可选 - 传给函数作为其 `this` 值的取值。很少用到。

**示例**：

```javascript
// Double all numbers (using arrow function notation):
// nums = [12, 33, 16]
nums.map(num => num*2) //=> [24, 66, 32]
```

```javascript
// Convert elements to uppercase (using arrow function notation):
// words = ['hello', 'old', 'chap']
words.map(word => word.toUpperCase()) //=> ['HELLO', 'OLD', 'CHAP']]

// Or using traditional function notation:
words.map(function(word){return word.toUpperCase()}) //=> ['HELLO', 'OLD', 'CHAP']]
```

## *`Array`*.**`max()`** <a id="arraymax"></a>

**说明**：返回数组中最大的数字。如果包含任何非数字元素则抛出错误。

**语法**：*`Array`*.max()

**返回**：Number

**来源**：n8n 自定义功能

**示例**：

```javascript
// arr = [1, 12, 5]
arr.max() //=> 12

```

## *`Array`*.**`mergeIntoObject()`** <a id="arraymergeintoobject"></a>

**说明**：通过合并每个元素的键值对，把两个对象数组合并为单个对象。如果两个数组长度不同，保留较长数组中的元素。

**语法**：*`Array`*.mergeIntoObject(otherArray)

**返回**：Object

**来源**：n8n 自定义功能

**参数**：

* `otherArray` (Array) - 要与基础数组合并的对象数组

**示例**：

```javascript
// arr = [{ name: 'Nathan' }, { age: 42 }]
arr.mergeIntoObject([{ city: 'Berlin' }]) //=> { name: 'Nathan', age: 42, city: 'Berlin' }
```

## *`Array`*.**`min()`** <a id="arraymin"></a>

**说明**：返回数组中最小的数字。如果包含任何非数字元素则抛出错误。

**语法**：*`Array`*.min()

**返回**：Number

**来源**：n8n 自定义功能

**示例**：

```javascript
// arr = [12, 1, 5]
arr.min() //=> 1
```

## *`Array`*.**`pluck()`** <a id="arraypluck"></a>

**说明**：返回一个数组，其中包含数组内每个对象中给定字段的值。忽略所有不是对象、或没有与给定字段名匹配的键的数组元素。如果你传入多个字段名，每个对象的取值顺序遵循其键的顺序，而不是字段名的顺序。

**语法**：*`Array`*.pluck(fieldName1?, fieldName2?, …)

**返回**：Array

**来源**：n8n 自定义功能

**参数**：

* `fieldName1` (String) - 可选 - 要读取其取值的第一个键
* `fieldName2` (String) - 可选 - 要读取其取值的第二个键

**示例**：

```javascript
// arr = [{'name':'Nathan','age':42},{'name':'Jan','city':'Berlin'}]
arr.pluck('name') //=> ["Nathan", "Jan"]
```

```javascript
// arr = [{'name':'Nathan','age':42},{'name':'Jan','city':'Berlin'}]
arr.pluck('age') //=> [42]
```

```javascript
// The values follow the key order of each Object
// arr = [{'age':42,'name':'Nathan'},{'name':'Jan','age':35}]
arr.pluck('name', 'age') //=> [[42, "Nathan"], ["Jan", 35]]
```

## *`Array`*.**`randomItem()`** <a id="arrayrandomitem"></a>

**说明**：从数组中随机返回一个元素

**语法**：*`Array`*.randomItem()

**返回**：any

**来源**：n8n 自定义功能

**示例**：

```javascript
// arr = ['quick', 'brown', 'fox']
arr.randomItem() //=> 'brown'
arr.randomItem() //=> 'quick'
```

## *`Array`*.**`reduce()`** <a id="arrayreduce"></a>

**说明**：对每个元素应用一个函数，把数组归约为单个值。该函数把当前元素与此前元素归约的结果相结合，产生新的结果。

**语法**：*`Array`*.reduce(function(prevResult, currentElem, currentIndex?, array?), initResult)

**来源**：JavaScript 函数

**参数**：

* `function()` (function) - 对每个数组元素运行的函数。它接收累加结果和当前元素，返回新的累加结果。建议使用[箭头函数写法](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions)来节省篇幅。
* `prevResult` (any) - 对此前元素应用函数后得到的累加结果。处理第一个元素时，它被设置为 `initResult`（未指定时为第一个数组元素）。
* `currentElem` (any) - 数组中当前正在处理的值
* `currentIndex` (Number) - 可选 - 当前元素在数组中的位置（从 0 开始）
* `array` (Array) - 可选 - 正在处理的数组。很少用到。
* `initResult` (any) - 可选 - prevResult 的初始值，在对第一个数组元素调用函数时使用。未指定时它被设置为第一个数组元素，并且第一次函数调用作用于第二个数组元素而不是第一个。

**示例**：

```javascript
// Sum numbers (using arrow function notation):
// nums = [12, 33, 16]
nums.reduce((result, num) => (result+num), 0) //=> 61
```

```javascript
// Join letters and uppercase (using arrow function notation):
// chars = ['a', 'b', 'c']
chars.reduce((result, char) => (result+char.toUpperCase()), '') //=> 'ABC'

// Or using traditional function notation:
chars.reduce(function(result, char){return result+char.toUpperCase()}, '') //=> 'ABC'
```

## *`Array`*.**`removeDuplicates()`** <a id="arrayremoveduplicates"></a>

**说明**：从数组中移除重复出现的元素

**语法**：*`Array`*.removeDuplicates(keys?)

**返回**：Array

**来源**：n8n 自定义功能

**参数**：

* `keys` (String) - 可选 - 用于对象数组。限定检查范围的键，或以逗号分隔的键列表。省略时检查全部键。

**示例**：

```javascript
// arr = ['quick', 'brown', 'quick']
arr.removeDuplicates() //=> ['quick', 'brown']
```

## *`Array`*.**`renameKeys()`** <a id="arrayrenamekeys"></a>

**说明**：更改数组中所有对象里匹配的键（字段名）。通过追加参数可一次重命名多个键，即 `from1, to1, from2, to2, ...`。

**语法**：*`Array`*.renameKeys(from, to)

**返回**：Array

**来源**：n8n 自定义功能

**参数**：

* `from` (String) - 要重命名的键
* `to` (String) - 新键名

**示例**：

```javascript
// arr = [{'name':'bob'},{'name':'meg'}]
arr.renameKeys('name', 'x') //=> [{"x": "bob"},{"x": "meg"}]]
```

## *`Array`*.**`reverse()`** <a id="arrayreverse"></a>

**说明**：反载数组中元素的顺序

**语法**：*`Array`*.reverse()

**返回**：Array

**来源**：JavaScript 函数

**示例**：

```javascript
// arr = ['dog', 'bites', 'man']
arr.reverse() //=> ['man', 'bites', 'dog']
```

## *`Array`*.**`slice()`** <a id="arrayslice"></a>

**说明**：返回数组的一部分，从 `start` 索引开始、到 `end` 索引为止（不含 `end`）。索引从 0 开始。

**语法**：*`Array`*.slice(start, end)

**返回**：Array

**来源**：JavaScript 函数

**参数**：

* `start` (Number) - 可选 - 开始的位置。位置从 0 开始。负数表示从数组末尾向前数。
* `end` (Number) - 可选 - 选取到的位置。位于 end 位置的元素不包含在内。负数表示从数组末尾向前选取。省略时一直提取到数组末尾。

**示例**：

```javascript
// arr = [1, 2, 3, 4, 5]
arr.slice(2, 4) //=> [3, 4]
```

```javascript
// arr = [1, 2, 3, 4, 5]
arr.slice(2) //=> [3, 4, 5]
```

```javascript
// arr = [1, 2, 3, 4, 5]
arr.slice(-2) //=> [4, 5]
```

## *`Array`*.**`smartJoin()`** <a id="arraysmartjoin"></a>

**说明**：从对象数组创建单个对象。数组中的每个对象为返回的对象提供一个字段。数组中的每个对象都必须包含一个以键名命名的字段和一个存放值的字段。

**语法**：*`Array`*.smartJoin(keyField, nameField)

**返回**：Object

**来源**：n8n 自定义功能

**参数**：

* `keyField` (String) - 每个对象中包含键名的字段
* `nameField` (String) - 每个对象中包含取值的字段

**示例**：

```javascript
// arr => [{'field':'age','value':2},{'field':'city','value':'Berlin'}]
arr.smartJoin('field','value') //=> {"age": 2, "city": "Berlin"}
```

## *`Array`*.**`sort()`** <a id="arraysort"></a>

**说明**：重新排列数组元素的顺序。按字母顺序排序字符串时无需参数。排序数字或对象时见示例。

**语法**：*`Array`*.sort(compareFunction(a, b)?)

**返回**：Array

**来源**：JavaScript 函数

**参数**：

* `compareFunction` (function) - 可选 - 比较两个数组元素并返回一个数字、指明谁排在前的函数：返回 < 0：`a` 排在 `b` 之前 返回 0：`a` 与 `b` 相等（保持原顺序） 返回 > 0：`b` 排在 `a` 之前

如果未指定函数，会把所有值转换为字符串，并按字符编码比较。

* `a` (any) - 函数中参与比较的第一个元素
* `b` (any) - 函数中参与比较的第二个元素

**示例**：

```javascript
// No need for a param when sorting strings
// arr = ['d', 'a', 'c', 'b']
arr.sort() //=> ['a', 'b', 'c', 'd']
```

```javascript
// To sort numbers, you must use a function
// arr = [4, 2, 1, 3]
arr.sort((a, b) => (a - b)) //=> [1, 2, 3, 4]

// Or using traditional function notation:
arr.sort(function(a, b){return a - b}) //=> [1, 2, 3, 4]
```

```javascript
// Sort in reverse alphabetical order
// arr = ['d', 'a', 'c', 'b']
arr.sort((a, b) => b.localeCompare(a)) //=> ['d', 'c', 'b', 'a']
```

```javascript
// Sort array of objects by a property
// arr = [{name:'Zak'}, {name:'Abe'}, {name:'Bob'}]
arr.sort((a, b) => a.name.localeCompare(b.name)) //=> [{name:'Abe'}, {name:'Bob'}, {name:'Zak'}]
```

## *`Array`*.**`sum()`** <a id="arraysum"></a>

**说明**：返回数组中所有数字的总和。如果包含任何非数字元素则抛出错误。

**语法**：*`Array`*.sum()

**返回**：Number

**来源**：n8n 自定义功能

**示例**：

```javascript
// arr = [12, 1, 5]
arr.sum() //=> 18
```

## *`Array`*.**`toJsonString()`** <a id="arraytojsonstring"></a>

**说明**：把数组转换为 JSON 字符串。与 JavaScript 的 `JSON.stringify()` 相同。

**语法**：*`Array`*.toJsonString()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
// obj = ['quick', 'brown', 'fox']
obj.toJsonString() //=> '["quick","brown","fox"]'
```

## *`Array`*.**`toSpliced()`** <a id="arraytospliced"></a>

**说明**：在给定位置添加和/或移除数组元素。

另见 `slice()` 和 `append()`。

**语法**：*`Array`*.toSpliced(start, deleteCount, elem1, ....., elemN)

**返回**：Array

**来源**：JavaScript 函数

**参数**：

* `start` (Number) - 添加或移除元素的索引（位置）。新元素会插入在该索引处的元素之前。负索引表示从数组末尾向前数。
* `deleteCount` (Number) - 可选 - 要移除的元素数量。省略时移除从 `start` 索引起的全部元素。
* `elem1` (any) - 可选 - 要添加的第一个新元素
* `elem2` (any) - 可选 - 要添加的第二个新元素
* `elemN` (any) - 可选 - 要添加的第 N 个新元素

**示例**：

```javascript
// Insert element at index 1
// months = ['Jan', 'Mar']
months.toSpliced(1, 0, "Feb") // ['Jan', 'Feb', 'Mar']
```

```javascript
// Delete 2 elements starting at index 1
// arr = ["don't", "make", "me", "do", "this"]
arr.toSpliced(1, 2) // ["don't", "do", "this"]
```

```javascript
// Replace 2 elements starting at index 1
// arr = ["don't", "be", "evil"]
arr.toSpliced(1, 2, 'eat', 'slugs') // ["don't", "eat", "slugs"]
```

## *`Array`*.**`toString()`** <a id="arraytostring"></a>

**说明**：把数组转换为以逗号分隔值的字符串。要使用其他分隔符，请改用 `join()`。

**语法**：*`Array`*.toString()

**返回**：String

**来源**：JavaScript 函数

**示例**：

```javascript
// words = ['make', 'my', 'day']
words.toString() //=> 'make,my,day'
```

## *`Array`*.**`union()`** <a id="arrayunion"></a>

**说明**：连接两个数组，然后去除重复项

**语法**：*`Array`*.union(otherArray)

**返回**：Array

**来源**：n8n 自定义功能

**参数**：

* `otherArray` (Array) - 与基础数组做并集的数组

**示例**：

```javascript
// arr = [1, 2]
arr.union([2, 3]) //=> [1, 2, 3]

```

## *`Array`*.**`unique()`** <a id="arrayunique"></a>

**说明**：从数组中移除重复元素

**语法**：*`Array`*.unique()

**返回**：Array

**来源**：n8n 自定义功能

**示例**：

```javascript
// arr = ['quick', 'brown', 'quick']
arr.unique() //=> ['quick', 'brown']
```

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
