---
title: "用于数据转换的表达式"
---


在 n8n 中任何支持表达式的地方，都可以使用表达式转换函数。

不过，如果你的主要目标是只用表达式转换数据、不做其他操作，请使用 **Edit Fields (Set)** 节点。这个节点专为数据转换设计，提供了简洁的界面，可以：

* 添加以表达式取值的新字段
* 使用转换函数修改现有字段值
* 移除或重命名字段

这样能把数据转换与业务逻辑分开，让工作流更清晰、更易理解和维护。

**最佳实践**：不要在多个节点的多个参数里堆叠复杂表达式，先用 Edit Fields 把数据准备好，再把转换后的数据传给后续节点。

要在 UI 中构建表达式，把字段切换到表达式模式，然后从 **INPUT** 面板把一个值拖进字段，或者直接输入表达式。

![把字段切换到 Expression 模式，再从 INPUT 面板拖入一个值来构建表达式](/img/RG90LmdpZg-expressiondot.gif)

更多信息与示例见[表达式参考](/build/work-with-data/transform-data/expression-reference/)。

### 示例：从 Webhook body 中获取数据 <a id="example-get-data-from-webhook-body"></a>

设想这样一个场景：你有一个 Webhook 触发器，通过 Webhook body 接收数据。你想提取其中一部分数据，在工作流里使用。

你的 Webhook 数据大致如下：

```json
[
  {
    "headers": {
      "host": "n8n.instance.address",
      ...
    },
    "params": {},
    "query": {},
    "body": {
      "name": "Jim",
      "age": 30,
      "city": "New York"
    }
  }
]
```

在工作流的下一个节点里，你只想取 `city` 的值。可以使用以下表达式：

```js
{{$json.body.city}}
```

这个表达式：

1. 使用 n8n 的自定义 `$json` 变量访问传入的 JSON 格式数据。
2. 找到 `city` 的值（本例中为 "New York"）。注意，本例使用 JMESPath 语法查询 JSON 数据。这个表达式也可以写成 `{{$json['body']['city']}}`。

### 在凭据中使用表达式 <a id="using-expressions-in-credentials"></a>

凭据字段中同样可以使用表达式。当你用表达式引用数据时（例如 `{{$json.body.city}}` 或 `{{ $('Webhook').item.json.headers.authorization }}`），n8n 会在当前工作流执行的上下文中对表达式求值。

这意味着：

* 凭据中的表达式可以访问当前执行上下文中可用的数据，包括来自先前节点的数据。
* 每次工作流执行都有自己独立的数据上下文。
* 表达式按执行求值，不同执行之间不共享数据。

例如，如果 Webhook 节点收到一个访问令牌，而你在凭据字段中用表达式引用它，该值会使用这次具体工作流运行的执行数据来解析。

## 示例：把较长的 JavaScript 作为表达式编写 <a id="example-writing-longer-javascript-as-expressions"></a>

你可以在表达式中做变量赋值或多条语句之类的操作，但需要用立即调用函数表达式（IIFE）的语法把代码包起来。

下面的代码使用 Luxon 日期时间库计算两个日期之间相差的月数。我们把代码同时包在表达式的花括号和 IIFE 语法中。

```js
{{(()=>{
  let end = DateTime.fromISO('2017-03-13');
  let start = DateTime.fromISO('2017-02-13');
  let diffInMonths = end.diff(start, 'months');
  return diffInMonths.toObject();
})()}}
```

## 常见问题 <a id="common-issues"></a>

以下是与[表达式](/build/work-with-data/expressions-versus-data-nodes/)相关的一些常见错误与问题，以及解决或排查它们的步骤。

### 条目 0 中的 "JSON Output" 包含无效 JSON <a id="the-json-output-in-item-0-contains-invalid-json"></a>

当你使用 JSON 模式但没有提供有效的 JSON 对象时，会出现这个错误。根据 JSON 对象的问题所在，该错误有时会显示为 `The 'JSON Output' in item 0 does not contain a valid JSON object`。

要解决它，请确保你提供的代码是有效的 JSON：

* 用 [JSON 校验器](https://jsonlint.com/)检查 JSON。
* 检查 JSON 对象是否引用了未定义的输入数据。当传入数据并不总是包含相同字段时，就可能出现这种情况。

### 无法为表达式获取数据 <a id="cant-get-data-for-expression"></a>

当 n8n 无法取回表达式引用的数据时，会出现这个错误。通常是因为前一个节点还没有运行过。

这个错误的另一种形式是 `Referenced node is unexecuted`。此时，错误的完整文本会以下列格式告诉你具体是哪个节点没有执行：

> An expression references the node '\<node-name>', but it hasn't been executed yet. Either change the expression, or re-wire your workflow to make sure that node executes first.

排查时，先测试工作流到该节点为止的部分。

对于使用 JavaScript 或其他自定义代码的节点，你可以在使用某个节点的值之前，先检查它是否已执行：

```javascript
$("<node-name>").isExecuted
```

举个例子，下面这个 JSON 引用了输入数据的参数。如果你在没有把它连接到其他节点的情况下测试这一步，就会显示这个错误：

```javascript
{
  "my_field_1": {{ $input.params }}
}
```

### 语法无效 <a id="invalid-syntax"></a>

当你使用的表达式存在语法错误时，会出现这个错误。

例如，下面 JSON 中的表达式末尾多了一个句点，会导致语法无效错误：

```jsx
{
  "my_field_1": "value",
  "my_field_2": {{ $('If').item.json. }}
}
```

要解决这个错误，请检查你的[表达式语法](/build/work-with-data/expressions-versus-data-nodes/)，确保它符合预期的格式。

## 相关资源

* [转换数据](/build/work-with-data/transform-data/)
* [转换数据的方法](/build/work-with-data/transform-data/approaches-for-transforming-data/)
* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
