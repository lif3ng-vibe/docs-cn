---
title: "条目关联"
---


:::note
**仅限程序化风格节点**

本指南适用于程序化风格节点。如果你使用声明式风格，n8n 会自动为你处理条目的配对。
:::

使用 n8n 的条目关联（item linking）来访问当前条目之前的条目中的数据。n8n 需要知道某个输出条目来自哪个输入条目。如果缺少这一信息，其他节点中的表达式可能会失效。作为节点开发者，你必须确保节点返回的所有条目都支持这一点。

这适用于程序化节点（包括触发器节点）。构建声明式风格节点时不需要考虑条目关联。关于节点风格的更多信息，请参阅[选择节点构建方式](/connect/create-nodes/plan-your-node/choose-a-node-building-style/)。

请先阅读[条目关联概念](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)，它对条目关联做了概念性概述，并详细说明了 n8n 可以自动处理关联的场景。

如果需要手动处理条目关联，可以通过在节点返回的每个条目上设置 `pairedItem` 来实现：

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

* [节点构建参考](/connect/create-nodes/build-your-node/reference/)
