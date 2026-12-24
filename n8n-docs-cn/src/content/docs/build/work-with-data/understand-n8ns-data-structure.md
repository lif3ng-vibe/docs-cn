---
title: "理解 n8n 的数据结构"
---


理解 n8n 如何在节点之间构造和传递数据，是构建工作流的基础。本指南既介绍数据结构的格式，也介绍数据如何在你的工作流中流动。

## 数据结构 <a id="data-structure"></a>

在 n8n 中，节点之间传递的所有数据都是由对象组成的数组。它的结构如下：

```json
[
	{
		// For most data:
		// Wrap each item in another object, with the key 'json'
		"json": {
			// Example data
			"apple": "beets",
			"carrot": {
				"dill": 1
			}
		},
		// For binary data:
		// Wrap each item in another object, with the key 'binary'
		"binary": {
			// Example data
			"apple-picture": {
				"data": "....", // Base64 encoded binary data (required)
				"mimeType": "image/png", // Best practice to set if possible (optional)
				"fileExtension": "png", // Best practice to set if possible (optional)
				"fileName": "example.png", // Best practice to set if possible (optional)
			}
		}
	},
]
```

:::note
**省略 `json` 键和数组语法的情况**

从 0.166.0 开始，使用 Function 节点或 Code 节点时，如果缺少 `json` 键，n8n 会自动补上。必要时它还会自动把你的条目包进数组（`[]`）。这只在使用 Function 或 Code 节点时成立。构建自己的节点时，你仍然必须确保节点返回的数据带有 `json` 键。
:::

## 数据如何在节点内流动 <a id="how-data-flows-within-nodes"></a>

在工作流中连接节点后，数据会自动从一个节点传递到下一个节点。

节点会自动处理多个条目。当节点收到一个数据条目数组时，它会逐个处理每个条目，并对每一条执行配置的操作。

例如，如果你把 Trello 节点设置为 `Create-Card`，并创建一个用传入数据中名为 `name-input-value` 的属性来设置 `Name` 的表达式，节点会为每个条目创建一张卡片，且总是使用当前条目的 `name-input-value`。

例如，下面的输入会创建两张卡片，一张名为 `test1`，另一张名为 `test2`：

```json
[
	{
		"name-input-value": "test1"
	},
	{
		"name-input-value": "test2"
	}
]
```

## 理解拖放映射的是什么 <a id="understand-what-youre-mapping-with-drag-and-drop"></a>

数据映射映射的是字段路径，并加载字段的取值。例如，给定以下数据：

```js
[
	{
		"fruit": "apples",
		"color": "green"
	}
]
```

你可以把 **INPUT** 中的 **fruit** 拖放到想使用其取值的字段上，从而映射 `fruit`。这会创建表达式 `{{ $json.fruit }}`。当节点遍历输入条目时，该字段的取值会变成每个条目各自的 `fruit` 值。

## 理解嵌套数据 <a id="understand-nested-data"></a>

给定以下数据：

```js
[
  {
    "name": "First item",
    "nested": {
      "example-number-field": 1,
      "example-string-field": "apples"
    }
  },
  {
    "name": "Second item",
    "nested": {
      "example-number-field": 2,
      "example-string-field": "oranges"
    }
  }
]
```

n8n 会以表格形式显示它，如下所示，其中 `nested` 字段以粗体显示，表示它包含嵌套数据：

![示例数据的表格视图，nested 字段以粗体显示](/img/GF0YS5wbmc-nested-data.png)

## 相关资源

* [处理数据](/build/work-with-data/)
* [表达式与数据节点](/build/work-with-data/expressions-versus-data-nodes/)
* [数据引用](/build/work-with-data/reference-data/)
* [转换数据](/build/work-with-data/transform-data/)
* [过滤不需要的数据](/build/work-with-data/filter-out-unwanted-data/)
* [固定与模拟数据](/build/work-with-data/pin-and-mock-data/)
* [处理特殊数据类型](/build/work-with-data/handle-special-data-types/)
* [数据表](/build/work-with-data/data-tables/)
