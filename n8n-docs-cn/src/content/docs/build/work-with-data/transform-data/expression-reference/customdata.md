---
title: "Customdata"
---


## `$execution.customData`.**`get()`** <a id="dollarexecutioncustomdataget"></a>

**说明**：返回存储在给定键下的自定义执行数据。[更多信息](/build/understand-workflows/understand-executions/customize-executions-data/)

**语法**：`$execution.customData`.get(key)

**返回**：String

**来源**：n8n 自定义功能

**参数**：

* `key` (String) - 存储数据所用的键（标识符）

**示例**：

```javascript
// Get the user's email (which was previously stored)
$execution.customData.get("user_email") //=> "me@example.com"
```

## `$execution.customData`.**`getAll()`** <a id="dollarexecutioncustomdatagetall"></a>

**说明**：返回当前执行中已设置的全部自定义数据键值对。[更多信息](/build/understand-workflows/understand-executions/customize-executions-data/)

**语法**：`$execution.customData`.getAll()

**返回**：Object

**来源**：n8n 自定义功能

**示例**：

```javascript
$execution.customData.getAll() //=> {"user_email": "me@example.com", "id": 1234}
```

## `$execution.customData`.**`set()`** <a id="dollarexecutioncustomdataset"></a>

**说明**：把自定义执行数据存储到指定键下。用它即可轻松按这些数据过滤执行。[更多信息](/build/understand-workflows/understand-executions/customize-executions-data/)

**语法**：`$execution.customData`.set(key, value)

**来源**：n8n 自定义功能

**参数**：

* `key` (String) - 存储数据所用的键（标识符）
* `value` (String) - 要存储的数据

**示例**：

```javascript
// Store the user's email, to easily retrieve all execs related to that user later
$execution.customData.set("user_email", "me@example.com")
```

## `$execution.customData`.**`setAll()`** <a id="dollarexecutioncustomdatasetall"></a>

**说明**：为执行设置多个自定义数据键值对。用它即可轻松按这些数据过滤执行。[更多信息](/build/understand-workflows/understand-executions/customize-executions-data/)

**语法**：`$execution.customData`.setAll(obj)

**来源**：n8n 自定义功能

**参数**：

* `obj` (Object) - 一个 JavaScript 对象，包含要设置的键值对数据

**示例**：

```javascript
$execution.customData.setAll({"user_email": "me@example.com", "id": 1234})
```

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
