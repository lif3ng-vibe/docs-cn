---
title: "getWorkflowStaticData"
---


该方法用于访问工作流静态数据。

:::note
**考虑使用数据表**

如果要在多次执行之间持久化数据，可以考虑使用[数据表](/build/work-with-data/data-tables/)。它们在测试执行中也能工作，而且不需要 Code 节点。请参阅[改用数据表](#use-a-data-table-instead)。

静态数据是一项实验性功能：

* 测试工作流时无法使用静态数据。工作流必须已发布，并由触发器[^1]或 Webhook 调用，才能保存静态数据。
* 在高频工作流执行场景下，该功能的表现可能不稳定。
  :::

你可以把数据直接保存在工作流里。这些数据应当很小。

举个例子：你可以保存上次从 RSS 源或数据库处理的条目的时间戳。它始终返回一个对象。随后你可以在该对象上读取、删除或设置属性。当工作流执行成功时，n8n 会自动检查数据是否发生变化，并在必要时保存。

静态数据分为两类：全局（global）和节点（node）。全局静态数据在整个工作流中是同一份，工作流里的每个节点都能访问它。节点静态数据则是每个节点独有的，只有设置它的节点才能再次读取。

静态数据只能在 JavaScript Code 节点中使用，Python Code 节点不提供该功能。

全局数据示例：

```javascript
// Get the global workflow static data
const workflowStaticData = $getWorkflowStaticData('global');

// Access its data
const lastExecution = workflowStaticData.lastExecution;

// Update its data
workflowStaticData.lastExecution = new Date().getTime();

// Delete data
delete workflowStaticData.lastExecution;
```

节点数据示例：

```javascript
// Get the static data of the node
const nodeStaticData = $getWorkflowStaticData('node');

// Access its data
const lastExecution = nodeStaticData.lastExecution;

// Update its data
nodeStaticData.lastExecution = new Date().getTime();

// Delete data
delete nodeStaticData.lastExecution;
```

## 模板与示例 <a id="templates-and-examples"></a>

**可导入的工作流模板**：[在 n8n 模板库查看](https://api.n8n.io/workflows/templates/2538)


## 改用数据表 <a id="use-a-data-table-instead"></a>

[数据表](/build/work-with-data/data-tables/)无需 Code 节点就能在 n8n 内部存储数据，而且在测试工作流时数据依然保留。

要在数据表中存储一个标记（例如最后处理的条目）：

1. 在工作流开头添加一个 [Data Table 节点](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/rows/)，使用 **Get row**（获取行）操作读取已存储的值。
2. 在后续节点中用表达式引用该值，例如 `{{ $('Get row').item.json.lastExecution }}`。
3. 在工作流末尾再添加一个 Data Table 节点，使用 **Upsert row**（插入或更新行）操作写入新值。

与静态数据不同，你无法在表达式或 Code 节点中直接读取数据表的值。请先用 Data Table 节点读取该行，然后引用该节点的输出。

## 相关资源

* [内置方法与变量示例](/build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/)

[^1]: 触发器节点是一种特殊节点，负责在某些条件满足时执行工作流。所有生产工作流都至少需要一个触发器来决定工作流何时运行。
