---
title: "Root"
---


## **`$()`** <a id="dollar"></a>

**说明**：返回指定节点的数据

**语法**：$(nodeName)

**返回**：NodeData

**来源**：n8n 自定义功能

**参数**：

* `nodeName` (String) - 要读取其数据的节点名称

## **`$binary`** <a id="dollarbinary"></a>

**说明**：返回当前节点当前条目的全部二进制输入数据。`$input.item.binary` 的简写。

**语法**：**`$binary`**

**返回**：Array

**来源**：n8n 自定义功能

## **`$execution`** <a id="dollarexecution"></a>

**说明**：读取或设置当前执行的元数据

**语法**：**`$execution`**

**返回**：ExecData

**来源**：n8n 自定义功能

## **`$fromAI()`** <a id="dollarfromai"></a>

**说明**：当需要由大语言模型提供节点参数的取值时使用。建议提供描述以获得更好的结果。

**语法**：$fromAI(key, description?, type?, defaultValue?)

**返回**：any

**来源**：n8n 自定义功能

**参数**：

* `key` (String) - 要获取的字段名。只能包含字母、数字、下划线和连字符。
* `description` (String) - 可选 - 用于让模型更清楚地了解它应该返回什么
* `type` (String) - 可选 - 要返回值的类型。可取 `string`、`number`、`boolean`、`json`、`date`、`datetime`。默认为 `string`。
* `defaultValue` (any) - 可选 - 模型未返回该键时使用的取值

**示例**：

```javascript
// Ask the model to provide a name, and use it here
$fromAI('name')
```

```javascript
// Ask the model to provide the age of the person (as a number with a default value of 18), and use it here
$fromAI('age', 'The age of the person', 'number', 18)
```

```javascript
// Ask the model to provide a boolean signifying whether the person is a student (with default value false), and use it here
$fromAI('isStudent', 'Is the person a student', 'boolean', false)
```

## **`$if()`** <a id="dollarif"></a>

**说明**：根据 `condition` 返回两个值之一。与 JavaScript 中的 `?` 运算符类似。

**语法**：$if(condition, valueIfTrue, valueIfFalse)

**返回**：any

**来源**：n8n 自定义功能

**参数**：

* `condition` (Boolean) - 要做的判断。求值结果应为 `true` 或 `false`
* `valueIfTrue` (any) - 条件为真时返回的值
* `valueIfFalse` (any) - 条件为假时返回的值

**示例**：

```javascript
// Return "Good day" if time is before 5pm, otherwise "Good evening"
$if($now.hour < 17, "Good day", "Good evening")
```

```javascript
// $if() calls can be combined:
// Return "Good morning" if time is before 10am, "Good day" it's before 5pm, otherwise "Good evening"
$if($now.hour < 10, "Good morning", $if($now.hour < 17, "Good day", "Good evening"))
```

## **`$ifEmpty()`** <a id="dollarifempty"></a>

**说明**：第一个参数不为空时返回它，否则返回第二个参数。以下取值算作空：`""`、`[]`、`{}`、`null`、`undefined`

**语法**：$ifEmpty(value, valueIfEmpty)

**返回**：any

**来源**：n8n 自定义功能

**参数**：

* `value` (any) - 只要不为空就返回的值
* `valueIfEmpty` (any) - `value` 为空时返回的值

**示例**：

```javascript
"Hi " + $ifEmpty(name, "there") // e.g. "Hi Nathan" or "Hi there"
```

## **`$input`** <a id="dollarinput"></a>

**说明**：当前节点的输入数据

**语法**：**`$input`**

**返回**：NodeData

**来源**：n8n 自定义功能

## **`$itemIndex`** <a id="dollaritemindex"></a>

**说明**：当前正在处理的条目在输入条目列表中的位置

**语法**：**`$itemIndex`**

**返回**：Number

**来源**：n8n 自定义功能

## **`$jmespath()`** <a id="dollarjmespath"></a>

**说明**：使用 [JMESPath](/build/code-in-n8n/use-built-in-shortcuts/jmespath/) 表达式从对象（或对象数组）中提取数据。查询复杂嵌套对象时很有用。表达式无效时返回 `undefined`。

**语法**：$jmespath(obj, expression)

**返回**：any

**来源**：n8n 自定义功能

**参数**：

* `obj` (Object|Array) - 要从中读取数据的对象或对象数组
* `expression` (String) - 定义要从对象读取哪些数据的 [JMESPath 表达式](https://jmespath.org/examples.html)

**示例**：

```javascript
data = {
  "people": [
    {
      "age": 20,
      "other": "foo",
      "name": "Bob"
    },
    {
      "age": 25,
      "other": "bar",
      "name": "Fred"
    },
    {
      "age": 30,
      "other": "baz",
      "name": "George"
    }
  ]
}

// Get all names, in an array
{{ $jmespath(data, '[*].name') }} //=> ["Bob", "Fred", "George"]

// Get the names and ages of everyone under 20
$jmespath(data, '[?age > `20`].[name, age]') //=> [ ["Fred",25], ["George",30] ]

// Get the name of the first person under 20
$jmespath($json.people, '[?age > `20`].name | [0]') //=> Fred
```

```javascript
data = {
    "reservations": [
      {
        "id": 1,
        "guests": [
          {
            "name": "Nathan",
            "requirements": {
              "room": "double",
              "meal": "vegetarian"
            }
          },
          {
            "name": "Meg",
            "requirements": {
              "room": "single"
            }
          }
        ]
      },
      {
        "id": 2,
        "guests": [
          {
            "name": "Lex",
            "requirements": {
              "room": "double"
            }
          }
        ]
      }
    ]
  }

// Get the names of all the guests in each reservation that require a double room
$jmespath(data, 'reservations[].guests[?requirements.room==`double`].name')
```

## **`$json`** <a id="dollarjson"></a>

**说明**：返回当前节点当前条目的 JSON 输入数据。`$input.item.json` 的简写。[更多信息](/build/work-with-data/understand-n8ns-data-structure/)

**语法**：**`$json`**

**返回**：Object

**来源**：n8n 自定义功能

## **`$max()`** <a id="dollarmax"></a>

**说明**：返回给定数字中的最大值

**语法**：$max(num1, num2, …, numN)

**返回**：Number

**来源**：n8n 自定义功能

**参数**：

* `num1` (Number) - 参与比较的第一个数字
* `num2` (Number) - 参与比较的第二个数字

## **`$min()`** <a id="dollarmin"></a>

**说明**：返回给定数字中的最小值

**语法**：$min(num1, num2, …, numN)

**返回**：Number

**来源**：n8n 自定义功能

**参数**：

* `num1` (Number) - 参与比较的第一个数字
* `num2` (Number) - 参与比较的第二个数字

## **`$nodeVersion`** <a id="dollarnodeversion"></a>

**说明**：当前节点的版本（显示在节点设置面板底部）

**语法**：**`$nodeVersion`**

**返回**：String

**来源**：n8n 自定义功能

## **`$now`** <a id="dollarnow"></a>

**说明**：表示当前时刻的 DateTime。

使用工作流的时区（可在工作流设置中修改）。

**语法**：**`$now`**

**返回**：DateTime

**来源**：n8n 自定义功能

## **`numberList()`**

**说明**：返回从 `start` 到 `end`、步长为 1 的数字数组。数组同时包含这两个数字。如果 `start` 大于 `end`，数组按倒序排列。

`start` 与 `end` 的差必须是整数。如果不是整数，或缺少取值、取值不是数字，`numberList()` 不会报错，表达式返回 `undefined`。

**语法**：numberList(start, end)

**返回**：Array

**来源**：n8n 自定义功能

**参数**：

* `start` (Number) - 数组中的第一个数字
* `end` (Number) - 数组中的最后一个数字

**示例**：

```javascript
numberList(1, 5) //=> [1, 2, 3, 4, 5]
```

```javascript
numberList(5, 1) //=> [5, 4, 3, 2, 1]
```

```javascript
numberList(1.5, 3.5) //=> [1.5, 2.5, 3.5]
```

```javascript
// No error when the difference isn't a whole number
numberList(1.5, 5.7) //=> undefined
```

## **`$pageCount`** <a id="dollarpagecount"></a>

**说明**：节点已获取的结果页数。仅在 "HTTP Request" 节点中可用。

**语法**：**`$pageCount`**

**返回**：Number

**来源**：n8n 自定义功能

## **`$parameter`** <a id="dollarparameter"></a>

**说明**：当前节点的配置设置。即你在该节点的 UI 中填写的参数（例如它的操作）。

**语法**：**`$parameter`**

**返回**：NodeParams

**来源**：n8n 自定义功能

## **`$prevNode`** <a id="dollarprevnode"></a>

**说明**：当前输入来源节点的相关信息。

在 "Merge" 节点中，总是使用第一个输入连接器。

**语法**：**`$prevNode`**

**返回**：PrevNodeData

**来源**：n8n 自定义功能

## **`$request`** <a id="dollarrequest"></a>

**说明**：该节点上一次运行期间发送的请求对象。仅在 "HTTP Request" 节点中可用。

**语法**：**`$request`**

**返回**：Object

**来源**：n8n 自定义功能

## **`$response`** <a id="dollarresponse"></a>

**说明**：最近一次 HTTP 调用返回的响应。仅在 "HTTP Request" 节点中可用。

**语法**：**`$response`**

**返回**：HTTPResponse

**来源**：n8n 自定义功能

## **`$runIndex`** <a id="dollarrunindex"></a>

**说明**：当前节点执行中本轮运行的索引。从 0 开始。

**语法**：**`$runIndex`**

**返回**：Number

**来源**：n8n 自定义功能

## **`$secrets`** <a id="dollarsecrets"></a>

**说明**：来自[外部密钥存储库](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-secrets/)的密钥（如已配置）。密钥值永远不会展示给用户。仅在凭据字段中可用。

**语法**：**`$secrets`**

**返回**：Object

**来源**：n8n 自定义功能

## **`$today`** <a id="dollartoday"></a>

**说明**：表示当天开始时刻（午夜）的 DateTime。

使用实例的时区（除非在工作流设置中覆盖）。

**语法**：**`$today`**

**返回**：DateTime

**来源**：n8n 自定义功能

## **`$vars`** <a id="dollarvars"></a>

**说明**：工作流可用的[变量](/build/code-in-n8n/define-custom-variables/)

**语法**：**`$vars`**

**返回**：Object

**来源**：n8n 自定义功能

## **`$workflow`** <a id="dollarworkflow"></a>

**说明**：当前工作流的相关信息

**语法**：**`$workflow`**

**返回**：WorkflowData

**来源**：n8n 自定义功能

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
