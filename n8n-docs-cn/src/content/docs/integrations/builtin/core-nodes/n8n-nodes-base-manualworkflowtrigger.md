---
title: "Manual Trigger"
---


了解如何在 n8n 中使用 Manual Trigger 节点。参考技术文档，把 Manual Trigger 节点集成到你的工作流中。

如果你想通过选择 **Execute Workflow** 来启动工作流，且不希望工作流有任何自动运行的方式，就可以使用此节点。

工作流总是需要一个触发器，也就是起始点。大多数工作流以触发器节点开头，由它响应外部事件，或由 [Schedule Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-scheduletrigger/) 按设定的定时触发。

对于没有自动触发器的工作流，Manual Trigger 节点可以充当其工作流触发器。

在以下情况下使用此触发器：

* 在添加某种自动触发器之前测试你的工作流。
* 不希望工作流自动运行时。

## 常见问题 <a id="common-issues"></a>

以下是 Manual Trigger 节点的常见错误和问题，以及解决或排查步骤。

### 一个工作流中只允许一个 “Manual Trigger” 节点 <a id="only-one-manual-trigger-node-is-allowed-in-a-workflow"></a>

如果你试图向已包含 Manual Trigger 节点的工作流中再添加一个 Manual Trigger 节点，就会显示此错误。

移除现有的 Manual Trigger，或编辑工作流，把该触发器连线到其他节点。
