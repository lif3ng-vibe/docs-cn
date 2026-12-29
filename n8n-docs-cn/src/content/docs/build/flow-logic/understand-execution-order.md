---
title: "理解执行顺序"
description: "在多分支工作流中，n8n 如何决定节点的执行顺序。"
---


在多分支工作流中，n8n 如何决定节点的执行顺序。

执行顺序是工作流[流程逻辑](/build/flow-logic/)的一部分，在工作流[分流成多个分支](/build/flow-logic/split-with-conditionals/)时最为关键。

n8n 的节点执行顺序取决于你使用的 n8n 版本：

* 对于 n8n 1.0 之前创建的工作流：n8n 先执行每个分支的第一个节点，再执行每个分支的第二个节点，依此类推。
* 对于 n8n 1.0 起创建的工作流：逐条分支依次执行，一条分支完成后才开始下一条。n8n 按分支在画布[^1]上的位置排序，从最上方到最下方。如果两条分支处于同一高度，则最左边的分支先执行。

你可以在[工作流设置](/build/manage-workflows/configure-workflow-settings/)中更改执行顺序。

## 相关资源

* [流程逻辑](/build/flow-logic/)
* [用条件分流](/build/flow-logic/split-with-conditionals/)
* [合并数据](/build/flow-logic/merge-data/)
* [循环](/build/flow-logic/loop/)
* [等待](/build/flow-logic/wait/)
* [把工作流拆分成更小的部分](/build/flow-logic/break-workflows-into-smaller-parts/)
* [转换为子工作流](/build/flow-logic/convert-to-sub-workflows/)
* [优雅地处理错误](/build/flow-logic/handle-errors-gracefully/)

[^1]: 画布（canvas）是 n8n 编辑器 UI 中搭建工作流的主界面。你通过在画布上添加并连接节点来组合出工作流。

