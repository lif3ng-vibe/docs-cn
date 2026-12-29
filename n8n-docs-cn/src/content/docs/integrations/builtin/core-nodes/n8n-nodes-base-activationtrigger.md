---
title: "激活触发器（Activation Trigger）"
---


了解如何在 n8n 中使用 Activation Trigger 节点。参考技术文档，把 Activation Trigger 节点集成到你的工作流中。

当 n8n 或某个工作流触发事件时，Activation Trigger 节点会被触发。

:::caution
**功能可用性**

Activation Trigger 节点自 n8n 0.117.0 起已弃用，由两个新节点取代：[n8n Trigger 节点](/integrations/builtin/core-nodes/n8n-nodes-base-n8ntrigger/)和 [Workflow Trigger 节点](/integrations/builtin/core-nodes/n8n-nodes-base-workflowtrigger/)。更多细节请查看[破坏性变更](https://github.com/n8n-io/n8n/blob/master/packages/cli/BREAKING-CHANGES.md#01170)页面中的对应条目，另见[已弃用与版本化节点](/integrations/builtin/deprecated-nodes/)。
:::

:::note
**请注意**

如果想在某个工作流中使用 Activation Trigger 节点，直接把该节点添加到这个工作流即可，无需另建工作流。
:::

Activation Trigger 节点只会在它所在的工作流中触发。你可以用它触发一个工作流，以通知该工作流的状态。

## 节点参数 <a id="node-parameters"></a>

* Events
  * **Activation**：在工作流发布时运行
  * **Start**：在 n8n 启动或重启时运行
  * **Update**：在工作流处于已激活状态且被保存时运行

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Activation Trigger 节点的集成模板](https://n8n.io/integrations/activation-trigger)或[搜索全部模板](https://n8n.io/workflows/)
