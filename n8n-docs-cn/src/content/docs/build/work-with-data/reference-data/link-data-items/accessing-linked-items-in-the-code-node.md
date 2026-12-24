---
title: "在 Code 节点中访问关联条目"
description: "How to use \\`(\"\\<node-name>\").itemMatching(currentNodeinputIndex)\\`"
---


How to use \`("\<node-name>").itemMatching(currentNodeinputIndex)\`

节点输入数据中的每个条目都链接回先前节点中生成它所用的那些条目。当你需要取回比紧邻的前一个节点更早的关联条目时，这一点非常有用。

要访问工作流中更早的关联条目，请使用 `("<node-name>").itemMatching(currentNodeinputIndex)`。

举个例子，假设有一个工作流执行以下操作：

1. Customer Datastore 节点生成示例数据：

   ```json
   [
   	{
   		"id": "23423532",
   		"name": "Jay Gatsby",
   		"email": "gatsby@west-egg.com",
   		"notes": "Keeps asking about a green light??",
   		"country": "US",
   		"created": "1925-04-10"
   	},
   	{
   		"id": "23423533",
   		"name": "José Arcadio Buendía",
   		"email": "jab@macondo.co",
   		"notes": "Lots of people named after him. Very confusing",
   		"country": "CO",
   		"created": "1967-05-05"
   	},
   	...
   ]
   ```
2. Edit Fields 节点对数据做简化：

   ```json
   [
   	{
   		"name": "Jay Gatsby"
   	},
   	{
   		"name": "José Arcadio Buendía"
   	},
       ...
   ]
   ```
3. Code 节点把邮箱地址恢复到对应的人：

   ```json
   [
   	{
   		"name": "Jay Gatsby",
   		"restoreEmail": "gatsby@west-egg.com"
   	},
   	{
   		"name": "José Arcadio Buendía",
   		"restoreEmail": "jab@macondo.co"
   	},
   	...
   ]
   ```

Code 节点使用的代码如下：

**JavaScript**


```js
for(let i=0; i<$input.all().length; i++) {
	$input.all()[i].json.restoreEmail = $('Customer Datastore (n8n training)').itemMatching(i).json.email;
}
return $input.all();
```


**Python**


```python
for i,item in enumerate(_input.all()):
	_input.all()[i].json.restoreEmail = _('Customer Datastore (n8n training)').itemMatching(i).json.email

return _input.all();
```


你可以在 [n8n website | itemMatching usage example](https://n8n.io/workflows/1966-itemmatching-usage-example/) 查看并下载该示例工作流。

## 相关资源

* [链接数据条目](/build/work-with-data/reference-data/link-data-items/)
* [条目如何在各工作流之间建立关联](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)
* [在 Code 节点中保留关联关系](/build/work-with-data/reference-data/link-data-items/preserving-linking-in-the-code-node/)
* [条目关联错误](/build/work-with-data/reference-data/link-data-items/item-linking-errors/)
* [面向节点创作者的条目关联](/build/work-with-data/reference-data/link-data-items/item-linking-for-node-creators/)
