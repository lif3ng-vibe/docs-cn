---
title: "用条件分流"
description: "使用 If 和 Switch 把工作流分成多条路径"
---


使用 If 和 Switch 把工作流分成多条路径

你可以在 n8n 工作流中用 **IF** 或 **Switch** 节点添加条件逻辑，它会把一条分支拆成多条，例如根据问题是否紧急来分流。

分流使用 [IF](/integrations/builtin/core-nodes/n8n-nodes-base-if/) 或 [Switch](/integrations/builtin/core-nodes/n8n-nodes-base-switch/) 节点，把单分支工作流变成多分支工作流。这是 n8n [流程逻辑](/build/flow-logic/)的关键一环。

对比这两个工作流：

![示意图：对比线性的问题报告工作流与按紧急程度和支持套餐分流的工作流](/img/bG93LnBuZw-single-multi-branch-workflow.png)

第一个工作流是线性的：用户提交一个问题（bug），工作流给支持团队发邮件。第二个工作流的开头相同，但会根据用户是否将问题标记为紧急而分流，然后再按用户的支持套餐再次分流。

这就是 n8n 中分流与条件节点的威力。

具体用法请参阅 [IF](/integrations/builtin/core-nodes/n8n-nodes-base-if/) 或 [Switch](/integrations/builtin/core-nodes/n8n-nodes-base-switch/) 的文档。

分流之后，你可以[把各分支重新合并](/build/flow-logic/merge-data/)。多分支工作流的[执行顺序](/build/flow-logic/understand-execution-order/)取决于你在画布上如何排布各分支。

## 相关资源

* [流程逻辑](/build/flow-logic/)
* [合并数据](/build/flow-logic/merge-data/)
* [循环](/build/flow-logic/loop/)
* [等待](/build/flow-logic/wait/)
* [理解执行顺序](/build/flow-logic/understand-execution-order/)
* [把工作流拆分成更小的部分](/build/flow-logic/break-workflows-into-smaller-parts/)
* [转换为子工作流](/build/flow-logic/convert-to-sub-workflows/)
* [优雅地处理错误](/build/flow-logic/handle-errors-gracefully/)

