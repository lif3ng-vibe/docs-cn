---
title: "等待"
description: "如何让工作流执行中途等待。"
---


如何让工作流执行中途等待。

等待（wait）让你可以在工作流执行中途将其暂停，之后从暂停处带着相同的数据继续运行。当你需要限制对某个服务的调用速率，或者等待外部事件完成时，这很有用。你可以等待指定的时长，也可以等到某个 Webhook 触发。等待是 n8n [流程逻辑](/build/flow-logic/)的一部分，在需要放慢批处理速度时配合[循环](/build/flow-logic/loop/)使用效果很好，也可以作为跨节点多次执行进行[合并](/build/flow-logic/merge-data/)的一部分。

让工作流等待需要使用 [Wait](/integrations/builtin/core-nodes/n8n-nodes-base-wait/) 节点。具体用法请参阅该节点的文档。

n8n 提供了一个展示基本示例的工作流模板：[速率限制与等待外部事件](https://n8n.io/workflows/1749-rate-limiting-and-waiting-for-external-events/)。

## 相关资源

* [流程逻辑](/build/flow-logic/)
* [用条件分流](/build/flow-logic/split-with-conditionals/)
* [合并数据](/build/flow-logic/merge-data/)
* [循环](/build/flow-logic/loop/)
* [理解执行顺序](/build/flow-logic/understand-execution-order/)
* [把工作流拆分成更小的部分](/build/flow-logic/break-workflows-into-smaller-parts/)
* [转换为子工作流](/build/flow-logic/convert-to-sub-workflows/)
* [优雅地处理错误](/build/flow-logic/handle-errors-gracefully/)

