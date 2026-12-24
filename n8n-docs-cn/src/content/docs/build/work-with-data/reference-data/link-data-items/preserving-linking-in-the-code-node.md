---
title: "在 Code 节点中保留关联关系"
---


引用先前节点时，你需要知道该用哪个条目。条目关联解决的正是这个问题。大多数节点会自动把每个输出条目链接到一个输入条目，形成一条条目链，你可以沿着它回溯，访问之前的条目。这一主题更深入的概念性概述请参考[条目关联概念](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)。本文聚焦于实际用法示例。

使用 Code 节点时，如果之后要在工作流中使用 `$("<node-name>").item`，某些场景下你需要手动提供条目关联信息。这些场景只在你有多个输入条目时才适用。对单个条目，n8n 会自动处理条目关联。

这些场景是当你：

* 添加新条目：新条目没有链接到任何输入。
* 返回全新条目。
* 想手动控制条目关联。

其余场景由 [n8n 的自动条目关联](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)处理。

要控制条目关联，请在返回数据时设置 `pairedItem`。例如，链接到索引 0 的条目：

```js
[
	{
		"json": {
			. . . 
		},
		// The index of the input item that generated this output item
		"pairedItem": 0
	}
]
```

#### `pairedItem` 用法示例 <a id="paireditem-usage-example"></a>

假设有如下输入数据：

```json
[
  {
    "id": "23423532",
    "name": "Jay Gatsby"
  },
  {
    "id": "23423533",
    "name": "José Arcadio Buendía"
  },
  {
    "id": "23423534",
    "name": "Max Sendak"
  },
  {
    "id": "23423535",
    "name": "Zaphod Beeblebrox"
  },
  {
    "id": "23423536",
    "name": "Edmund Pevensie"
  }
]
```

用它生成只包含名称、并附带一段新数据的新条目：

```js
newItems = [];
for(let i=0; i<items.length; i++){
  newItems.push(
    {
    "json":
      {
        "name": items[i].json.name,
				"aBrandNewField": "New data for item " + i
      }
    }
  )
}

return newItems;
```

`newItems` 是一个不含 `pairedItem` 的条目数组。这意味着无法从这些条目回溯到生成它们所用的条目。

加上 `pairedItem` 对象：

```js
newItems = [];
for(let i=0; i<items.length; i++){
  newItems.push(
    {
      "json":
        {
          "name": items[i].json.name,
					"aBrandNewField": "New data for item " + i
        },
      "pairedItem": i
    }    
  )
}
return newItems;
```

现在每个新条目都链接到创建它所用的条目。

## 相关资源

* [链接数据条目](/build/work-with-data/reference-data/link-data-items/)
* [条目如何在各工作流之间建立关联](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)
* [在 Code 节点中访问关联条目](/build/work-with-data/reference-data/link-data-items/accessing-linked-items-in-the-code-node/)
* [条目关联错误](/build/work-with-data/reference-data/link-data-items/item-linking-errors/)
* [面向节点创作者的条目关联](/build/work-with-data/reference-data/link-data-items/item-linking-for-node-creators/)
