---
title: "输出到浏览器控制台"
description: "如何使用 console.log() 或 print()"
---


如何使用 console.log() 或 print()

你可以在 Code 节点中使用 `console.log()` 或 `print()`，帮助编写和调试代码。

关于如何打开浏览器控制台，请参阅 [Balsamiq 的这篇指南](https://balsamiq.com/support/faqs/browserconsole/)。

## console.log（JavaScript） <a id="consolelog-javascript"></a>

关于 `console.log()` 的技术细节，请参阅 [MDN 开发者文档](https://developer.mozilla.org/en-US/docs/Web/API/Console/log)。

例如，把下面的代码复制进一个 Code 节点，然后打开控制台并运行该节点：

```js
let a = "apple";
console.log(a);
```

## print（Python） <a id="print-python"></a>

关于 `print()` 的技术细节，请参阅 [Real Python 的指南](https://realpython.com/python-print/)。

例如，将 Code 节点的 **Language**（语言）设为 **Python**，把下面的代码复制进节点，然后打开控制台并运行该节点：

```python
a = "apple"
print(a)
```

### 打印节点数据 <a id="printing-node-data"></a>

`_items` 和 `_item` 是标准的 Python 对象，所以可以直接打印：

```python
print(_items)
```

:::note
**`type()` 不可用**

Python Code 节点默认禁用了一些内置函数，其中包括 `type()`。完整列表以及自托管时如何修改，请参阅[任务运行器环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/task-runners/)。
:::

## 相关资源

* [Code 节点 Cookbook](/build/code-in-n8n/cookbook/code-node/)
* [获取上一个节点返回的条目数量](/build/code-in-n8n/cookbook/code-node/get-number-of-items-returned-by-last-node/)
* [获取二进制数据缓冲区](/build/code-in-n8n/cookbook/code-node/get-the-binary-data-buffer/)
