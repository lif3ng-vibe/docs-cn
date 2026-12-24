---
title: "Get number of items returned by last node"
---


To get the number of items returned by the previous node:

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

The output will be similar to the following.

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

The output will be similar to the following.

```json
[
	{
		"results": 8
	}
]
```


## Related resources

* [Code node cookbook](/build/code-in-n8n/cookbook/code-node/)
* [Get the binary data buffer](/build/code-in-n8n/cookbook/code-node/get-the-binary-data-buffer/)
* [Output to the browser console](/build/code-in-n8n/cookbook/code-node/output-to-the-browser-console/)

