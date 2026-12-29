---
title: "获取二进制数据缓冲区"
---


二进制数据缓冲区（binary data buffer）包含工作流处理过的全部二进制文件数据。如果你想对二进制数据执行操作，就需要访问它，例如：

* 操作数据：例如为 CSV 文件添加列标题。
* 在计算中使用数据：例如基于它计算哈希值。
* 复杂的 HTTP 请求：例如在文件上传的同时发送其他格式的数据。

:::note
**Python 中不可用**

使用 Python 时不支持 `getBinaryDataBuffer()`。
:::

你可以使用 n8n 的 \`getBinaryDataBuffer()\` 函数访问缓冲区：

```js
/* 
* itemIndex: number. The index of the item in the input data.
* binaryPropertyName: string. The name of the binary property. 
* The default in the Read/Write File From Disk node is 'data'. 
*/
let binaryDataBufferItem = await this.helpers.getBinaryDataBuffer(itemIndex, binaryPropertyName);
```

例如：

```js
let binaryDataBufferItem = await this.helpers.getBinaryDataBuffer(0, 'data');
// Returns the data in the binary buffer for the first input item
```

请始终使用 `getBinaryDataBuffer()` 函数，避免使用直接访问缓冲区的旧方法，例如用 `items[0].binary.data.data` 这样的表达式去取值。

## 相关资源

* [Code 节点 Cookbook](/build/code-in-n8n/cookbook/code-node/)
* [获取上一个节点返回的条目数量](/build/code-in-n8n/cookbook/code-node/get-number-of-items-returned-by-last-node/)
* [输出到浏览器控制台](/build/code-in-n8n/cookbook/code-node/output-to-the-browser-console/)
