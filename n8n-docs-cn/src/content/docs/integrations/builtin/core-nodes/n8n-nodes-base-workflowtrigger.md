---
title: "Workflow Trigger"
---


了解如何在 n8n 中使用 Workflow Trigger 节点。参考技术文档，把 Workflow Trigger 节点集成到你的工作流中。

工作流被更新或激活时，Workflow Trigger 节点会被触发。

:::caution
**功能可用性**

Workflow Trigger 节点自 n8n 1.64.0 起已弃用。n8n 把其功能移到了 [n8n Trigger 节点](/integrations/builtin/core-nodes/n8n-nodes-base-n8ntrigger/)。更多信息参见[已弃用与版本化节点](/integrations/builtin/deprecated-nodes/)。
:::

:::note
**请注意**

如果要在某个工作流中使用 Workflow Trigger 节点，把该节点添加到这个工作流即可，无需单独创建工作流。
:::

Workflow Trigger 节点只会在它所在的工作流中被触发。可以用它触发工作流，通知该工作流的状态。

## 节点参数 <a id="node-parameters"></a>

节点只有一个参数，用于选择触发它的 **Events**。可从以下事件中选择：

* **Active Workflow Updated**：选择此事件后，此工作流被更新时节点触发。
* **Workflow Activated**：选择此事件后，此工作流被激活时节点触发。

可以只选其一，也可以两个都选。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Workflow Trigger 节点的集成模板](https://n8n.io/integrations/workflow-trigger)或[搜索全部模板](https://n8n.io/workflows/)
