---
title: "n8n Trigger"
---


了解如何在 n8n 中使用 n8n Trigger 节点。参考技术文档，把 n8n Trigger 节点集成到你的工作流中。

n8n Trigger 节点在包含此节点的工作流更新或发布时触发，或在 n8n 实例启动或重启时触发。此节点只响应自己所在工作流中的事件；其他工作流的变更不会触发它。

## 节点参数 <a id="node-parameters"></a>

节点包含一个参数，用于选择触发它的 **Events**。可从以下事件中选择：

* **Published Workflow Updated**：选择此事件后，包含此节点的工作流更新时节点触发。其他工作流的变更不会触发此节点。
* **Instance started**：选择此事件后，n8n 实例启动或重启时节点触发。
* **Workflow Published**：选择此事件后，包含此节点的工作流发布时节点触发。发布其他工作流不会触发此节点。

你可以选择其中一个或多个事件。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n Trigger 节点的集成模板](https://n8n.io/integrations/n8n-trigger)或[搜索全部模板](https://n8n.io/workflows/)
