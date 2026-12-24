---
title: "面向节点创作者的条目关联"
---


:::note
**仅适用于程序化风格的节点**

本指南适用于程序化风格的节点。如果你使用声明式风格，n8n 会自动为你处理成对条目（paired items）。
:::

使用 n8n 的条目关联功能，可以访问当前条目之前的条目中的数据。n8n 需要知道某个输出条目来自哪个输入条目。如果缺少这一信息，其他节点中的表达式可能会失效。作为节点开发者，你必须确保节点返回的所有条目都支持这一机制。

这适用于程序化节点（包括触发器节点）。构建声明式风格的节点时，你无需考虑条目关联。节点风格的更多信息请参考[选择你的节点构建方式](/connect/create-nodes/plan-your-node/choose-a-node-building-style/)。

先阅读[条目关联概念](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)，其中提供了条目关联的概念性概述，以及 n8n 可以自动处理关联的场景细节。

如果你需要手动处理条目关联，可以通过在节点返回的每个条目上设置 `pairedItem` 来实现：

```typescript
// Use the pairedItem information of the incoming item
newItem = {
	"json": { . . . },
	"pairedItem": {
		"item": item.pairedItem,
		// Optional: choose the input to use
		// Set this if your node combines multiple inputs
		"input": 0
};

// Or set the index manually
newItem = {
		"json": { . . . }
		"pairedItem": {
			"item": i,
			// Optional: choose the input to use
			// Set this if your node combines multiple inputs
			"input": 0
		},
};
```

## 相关资源

* [链接数据条目](/build/work-with-data/reference-data/link-data-items/)
* [条目如何在各工作流之间建立关联](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)
* [在 Code 节点中访问关联条目](/build/work-with-data/reference-data/link-data-items/accessing-linked-items-in-the-code-node/)
* [在 Code 节点中保留关联关系](/build/work-with-data/reference-data/link-data-items/preserving-linking-in-the-code-node/)
* [条目关联错误](/build/work-with-data/reference-data/link-data-items/item-linking-errors/)
