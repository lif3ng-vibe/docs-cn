---
title: "获取上一个节点返回的条目数量"
---


要获取上一个节点返回的条目数量：

**JavaScript**


```js
if (Object.keys(items[0].json).length === 0) {
return [
	{
		json: {
			results: 0,
		}
	}
]
}
return [
	{
		json: {
			results: items.length,
		}
	}
];
```

输出结果类似如下。

```json
[
	{
		"results": 8
	}
]
```


**Python**


```python
if len(items[0].json) == 0:
	return [
		{
			"json": {
				"results": 0,
			}
		}
	]
else:
	return [
		{
			"json": {
				"results": len(items),
			}
		}
	]
```

输出结果类似如下。

```json
[
	{
		"results": 8
	}
]
```


## 相关资源

* [Code 节点 Cookbook](/build/code-in-n8n/cookbook/code-node/)
* [获取二进制数据缓冲区](/build/code-in-n8n/cookbook/code-node/get-the-binary-data-buffer/)
* [输出到浏览器控制台](/build/code-in-n8n/cookbook/code-node/output-to-the-browser-console/)
