---
title: "流程逻辑"
description: "如何在 n8n 工作流中表达逻辑。"
---


如何在 n8n 工作流中表达逻辑。

n8n 允许你在工作流中表达复杂的逻辑。

## 本节内容 <a id="in-this-section"></a>

* [用条件拆分](/build/flow-logic/split-with-conditionals/)：用 IF 和 Switch 节点把条目路由到不同分支。
* [合并数据](/build/flow-logic/merge-data/)：把多条数据流重新合并为一条。
* [循环](/build/flow-logic/loop/)：重复执行某个操作，直到满足条件或所有条目处理完毕。
* [等待](/build/flow-logic/wait/)：暂停工作流的执行，之后再恢复。
* [理解执行顺序](/build/flow-logic/understand-execution-order/)：了解 n8n 如何决定多分支工作流中哪个分支先运行。
* [把工作流拆分成更小的部分](/build/flow-logic/break-workflows-into-smaller-parts/)：从一个工作流调用另一个工作流，构建模块化、类似微服务的工作流。
* [转换为子工作流](/build/flow-logic/convert-to-sub-workflows/)：把现有工作流的一部分改造成可复用的子工作流。
* [妥善处理错误](/build/flow-logic/handle-errors-gracefully/)：配置错误工作流来响应执行失败。

## 相关板块 <a id="related-sections"></a>

你需要对 n8n 中的[数据](/build/work-with-data/)有一些了解，包括[数据结构](/build/work-with-data/understand-n8ns-data-structure/)和[节点内的数据流动](/build/work-with-data/understand-n8ns-data-structure/#how-data-flows-within-nodes)。

构建逻辑时，你会用到 n8n 的[核心节点](/integrations/builtin/core-nodes/)，包括：

* 拆分：[IF](/integrations/builtin/core-nodes/n8n-nodes-base-if/) 和 [Switch](/integrations/builtin/core-nodes/n8n-nodes-base-switch/)。
* 合并：[Merge](/integrations/builtin/core-nodes/n8n-nodes-base-merge/)、[Compare Datasets](/integrations/builtin/core-nodes/n8n-nodes-base-comparedatasets/) 和 [Code](/integrations/builtin/core-nodes/n8n-nodes-base-code/)。
* 循环：[IF](/integrations/builtin/core-nodes/n8n-nodes-base-if/) 和 [Loop Over Items](/integrations/builtin/core-nodes/n8n-nodes-base-splitinbatches/)。
* 等待：[Wait](/integrations/builtin/core-nodes/n8n-nodes-base-wait/)。
* 创建子工作流：[Execute Workflow](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/) 和 [Execute Workflow Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflowtrigger/)。
* 错误处理：[Stop And Error](/integrations/builtin/core-nodes/n8n-nodes-base-stopanderror/) 和 [Error Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-errortrigger/)。

## 相关资源

* [构建](/build/readme/)
* [理解工作流](/build/understand-workflows/)
* [构建并管理智能体](/build/build-and-manage-agents/)
* [构建工作流的方式](/build/ways-of-building-workflows/)
* [管理工作流](/build/manage-workflows/)
* [处理数据](/build/work-with-data/)
* [n8n 中的代码](/build/code-in-n8n/)
* [集成 AI](/build/integrate-ai/)
* [键盘快捷键](/build/keyboard-shortcuts/)
