---
title: "编程式风格 execute 方法"
description: "节点基础文件的编程式风格 execute() 方法参考文档。"
---


节点基础文件的编程式风格 execute() 方法参考文档。

声明式与编程式风格的主要区别在于它们如何处理传入数据以及构建 API 请求。编程式风格需要一个 `execute()` 方法，由它读取传入的数据和参数，然后构建请求。声明式风格则使用 `operations` 对象中的 `routing` 键来处理请求。

`execute()` 方法会创建并返回一个 `INodeExecutionData` 实例。

:::caution
**成对条目**

你必须在返回的数据中包含输入与输出条目的配对信息。更多信息请参阅[成对条目](/connect/create-nodes/build-your-node/reference/item-linking/)。
:::

## 相关资源

* [基础文件](/connect/create-nodes/build-your-node/reference/base-files/)
* [结构](/connect/create-nodes/build-your-node/reference/base-files/structure/)
* [标准参数](/connect/create-nodes/build-your-node/reference/base-files/standard-parameters/)
* [声明式风格参数](/connect/create-nodes/build-your-node/reference/base-files/declarative-style-parameters/)
* [编程式风格参数](/connect/create-nodes/build-your-node/reference/base-files/programmatic-style-parameters/)

