---
title: "查询 JSON 数据"
description: "n8n 支持 JMESPath 库，简化 JSON 格式数据的处理。"
---


n8n 支持 JMESPath 库，简化 JSON 格式数据的处理。

[JMESPath](https://jmespath.org/) 是一种面向 JSON 的查询语言，可用于从 JSON 文档中提取和变换元素。关于 JMESPath 的完整用法，请参考 [JMESPath 文档](https://jmespath.org/tutorial.html)。

## `jmespath()` 方法 <a id="the-jmespath-method"></a>

n8n 提供了一个自定义方法 `jmespath()`。使用这个方法可以用 JMESPath 查询语言对 JSON 对象执行搜索。

基本语法是：

```js
$jmespath(object, searchString)
```

:::note
**仅限 JavaScript**

Python Code 节点不提供 `$jmespath()`。要在 Python 中得到同样的结果，请使用标准 Python 代码。下面的每个示例都附有 Python 版本。
:::

为了帮助理解这个方法在做什么，下面是等价的较长 JavaScript 写法：

```js
var jmespath = require('jmespath');
jmespath.search(object, searchString);
```

:::note
**表达式必须写成单行**

较长的代码示例无法在表达式中使用，因为表达式必须是单行的。
:::

`object` 是一个 JSON 对象，例如上一个节点的输出。`searchString` 是用 JMESPath 查询语言写的表达式。[JMESPath 规范](https://jmespath.org/specification.html#jmespath-specification)列出了受支持的表达式，它的[教程](https://jmespath.org/tutorial.html)和[示例](https://jmespath.org/examples.html)提供了可交互的例子。

:::caution
**搜索参数的顺序**

[JMESPath 规范](https://jmespath.org/specification.html#jmespath-specification)中的示例遵循 `search(searchString, object)` 的形式，而 n8n 使用的 [JMESPath JavaScript 库](https://github.com/jmespath/jmespath.js/)支持的却是 `search(object, searchString)`。这意味着使用 JMESPath 文档中的示例时，你可能需要调整搜索函数参数的顺序。
:::

## 常见任务 <a id="common-tasks"></a>

本节提供一些常见操作的示例。更多示例和详细指导请参见 [JMESPath 官方文档](https://jmespath.org/tutorial.html)。

尝试这些示例时，你需要把 Code 节点的**模式**（Mode）设为**每个条目运行一次**（Run Once for Each Item）。

### 使用投影把 JMESPath 表达式应用到元素集合上 <a id="apply-a-jmespath-expression-to-a-collection-of-elements-with-projections"></a>

来自 [JMESPath 投影文档](https://jmespath.org/tutorial.html#projections)：

> 投影（projection）是 JMESPath 的核心特性之一。用它可以把一个表达式应用到一个元素集合上。JMESPath 支持五种投影：
>
> * 列表投影（List Projections）
> * 切片投影（Slice Projections）
> * 对象投影（Object Projections）
> * 展平投影（Flatten Projections）
> * 过滤投影（Filter Projections）

下面的示例展示了列表投影、切片投影和对象投影的基本用法。关于每种投影类型的详细说明和更多示例，请参考 [JMESPath 投影文档](https://jmespath.org/tutorial.html#projections)。

给定来自 Webhook 节点的这份 JSON：

```js
[
  {
    "headers": {
      "host": "n8n.instance.address",
      ...
    },
    "params": {},
    "query": {},
    "body": {
      "people": [
        {
          "first": "James",
          "last": "Green"
        },
        {
          "first": "Jacob",
          "last": "Jones"
        },
        {
          "first": "Jayden",
          "last": "Smith"
        }
      ],
      "dogs": {
        "Fido": {
          "color": "brown",
          "age": 7
        },
        "Spot": {
          "color": "black and white",
          "age": 5
        }
      }
    }
  }
]

```

获取所有人的名字（first）[列表](https://jmespath.org/tutorial.html#list-and-slice-projections)：

**表达式（JavaScript）**


```js
{{$jmespath($json.body.people, "[*].first" )}}
// Returns ["James", "Jacob", "Jayden"]
```


**Code 节点（JavaScript）**


```js
let firstNames = $jmespath($json.body.people, "[*].first" )
return {firstNames};
/* Returns:
[
	{
		"firstNames": [
			"James",
			"Jacob",
			"Jayden"
		]
	}
]
*/
```


**Code 节点（Python）**


```python
people = _item["json"]["body"]["people"]
first_names = [person["first"] for person in people]
return {"firstNames": first_names}
"""
Returns:
[
 	{
		"firstNames": [
			"James",
			"Jacob",
			"Jayden"
		]
	}
]
"""
```


获取名字的[切片](https://jmespath.org/tutorial.html#list-and-slice-projections)：

**表达式（JavaScript）**


```js
{{$jmespath($json.body.people, "[:2].first")}}
// Returns ["James", "Jacob"]
```


**Code 节点（JavaScript）**


```js
let firstTwoNames = $jmespath($json.body.people, "[:2].first");
return {firstTwoNames};
/* Returns:
[
	{
		"firstNames": [
			"James",
			"Jacob",
			"Jayden"
		]
	}
]
*/
```


**Code 节点（Python）**


```python
people = _item["json"]["body"]["people"]
first_two_names = [person["first"] for person in people[:2]]
return {"firstTwoNames": first_two_names}
"""
Returns:
[
	{
		"firstTwoNames": [
		"James",
		"Jacob"
		]
	}
]
"""
```


使用[对象投影](https://jmespath.org/tutorial.html#object-projections)获取所有狗的年龄：

**表达式（JavaScript）**


```js
{{$jmespath($json.body.dogs, "*.age")}}
// Returns [7,5]
```


**Code 节点（JavaScript）**


```js
let dogsAges = $jmespath($json.body.dogs, "*.age");
return {dogsAges};
/* Returns:
[
	{
		"dogsAges": [
			7,
			5
		]
	}
]
*/
```


**Code 节点（Python）**


```python
dogs = _item["json"]["body"]["dogs"]
dogs_ages = [dog["age"] for dog in dogs.values()]
return {"dogsAges": dogs_ages}
"""
Returns:
[
	{
		"dogsAges": [
			7,
			5
		]
	}
]
"""
```


### 选择多个元素并创建新的列表或对象 <a id="select-multiple-elements-and-create-a-new-list-or-object"></a>

使用[多选（Multiselect）](https://jmespath.org/tutorial.html#multiselect)从 JSON 对象中选择元素，并把它们组合成新的列表或对象。

给定来自 Webhook 节点的这份 JSON：

```js
[
  {
    "headers": {
      "host": "n8n.instance.address",
      ...
    },
    "params": {},
    "query": {},
    "body": {
      "people": [
        {
          "first": "James",
          "last": "Green"
        },
        {
          "first": "Jacob",
          "last": "Jones"
        },
        {
          "first": "Jayden",
          "last": "Smith"
        }
      ],
      "dogs": {
        "Fido": {
          "color": "brown",
          "age": 7
        },
        "Spot": {
          "color": "black and white",
          "age": 5
        }
      }
    }
  }
]

```

使用多选列表获取名和姓，并创建同时包含两者的新列表：

**表达式（JavaScript）**


```js
{{$jmespath($json.body.people, "[].[first, last]")}}
// Returns [["James","Green"],["Jacob","Jones"],["Jayden","Smith"]]
```


**Code 节点（JavaScript）**


```js
let newList = $jmespath($json.body.people, "[].[first, last]");
return {newList};
/* Returns:
[
	{
		"newList": [
			[
				"James",
				"Green"
			],
			[
				"Jacob",
				"Jones"
			],
			[
				"Jayden",
				"Smith"
			]
		]
	}
]
*/
```


**Code 节点（Python）**


```python
people = _item["json"]["body"]["people"]
new_list = [[person["first"], person["last"]] for person in people]
return {"newList": new_list}
"""
Returns:
[
	{
		"newList": [
			[
				"James",
				"Green"
			],
			[
				"Jacob",
				"Jones"
			],
			[
				"Jayden",
				"Smith"
			]
		]
	}
]
"""
```


### 表达式中箭头函数的替代方案 <a id="an-alternative-to-arrow-functions-in-expressions"></a>

例如，让 Code 节点返回下面的代码来生成一些输入数据：

```js
return[
  {
    "json": {      
      "num_categories": "0",
      "num_products": "45",
      "category_id": 5529735,
      "parent_id": 1407340,
      "pos_enabled": 1,
      "pos_favorite": 0,
      "name": "HP",
      "description": "",
      "image": ""
    }
  },
  {
    "json": {
      "num_categories": "0",
      "num_products": "86",
      "category_id": 5529740,
      "parent_id": 1407340,
      "pos_enabled": 1,
      "pos_favorite": 0,
      "name": "Lenovo",
      "description": "",
      "image": ""
    }
  }  
]
```

你可以做类似这样的搜索："找出名称为 Lenovo 的条目，告诉我它的分类 ID。"

```js
{{ $jmespath($("Code").all(), "[?json.name=='Lenovo'].json.category_id") }}
```

## 相关资源

* [处理特殊数据类型](/build/work-with-data/handle-special-data-types/)
* [处理文件与图片](/build/work-with-data/handle-special-data-types/work-with-files-and-images/)
* [处理日期与时间](/build/work-with-data/handle-special-data-types/work-with-dates-and-times/)
