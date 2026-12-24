---
title: "执行类型"
description: "手动执行、部分执行与自动执行有何区别。"
---


手动执行、部分执行与自动执行有何区别。

n8n 手动执行工作流（点击**执行工作流**按钮）与自动执行（工作流**已发布**后由事件或定时触发）之间存在一些重要差异。

## 手动执行 <a id="manual-executions"></a>

手动执行让你可以直接在画布[^1]上运行工作流来测试工作流逻辑。这类执行是"临时性"的：只有在你手动点击**执行工作流**按钮时才会运行。

手动执行支持你边构建边迭代测试，顺着流程逻辑查看数据变换，从而降低构建工作流的难度。你可以通过提供不同的输入条目、修改节点选项，来测试条件分支、数据格式化变更以及循环行为。

:::note
**固定执行数据**

手动执行时，你可以使用[固定数据](/build/work-with-data/pin-and-mock-data/)功能来"固定"或"冻结"某个节点的输出数据。你也可以选择编辑这份固定数据。

在后续运行中，n8n 不会真正执行被固定的节点，而是直接代入固定数据并继续顺着流程逻辑运行。这样你就能在不接触可变数据、不重复调用外部服务的情况下进行迭代。生产执行会忽略所有固定数据。
:::

## 部分执行 <a id="partial-executions"></a>

在**编辑器**（Editor）标签页中点击工作流底部的**执行工作流**按钮，会手动运行整个工作流。你也可以执行部分执行来只运行工作流中的特定步骤。部分执行是仅运行工作流节点子集的手动执行。

要执行部分执行，先选中一个节点，打开它的详情视图，再点击**执行步骤**（Execute step）。这会执行该节点以及为其填充输入数据所需的所有前置节点。你还可以在工作流链路中临时禁用某些节点，避免在构建阶段与这些服务交互。

当你需要更新某个节点的逻辑时，部分执行尤其有用，因为它允许你用相同的输入数据重新执行该节点。

### 部分执行故障排查 <a id="troubleshooting-partial-executions"></a>

运行部分执行时可能遇到的常见问题包括：

> 目标节点未连接到任何触发器。部分执行需要触发器。

当你在工作流尚未连接触发器的情况下尝试执行部分执行时，就会出现这条错误信息。手动执行（包括部分执行）会在可行范围内尽量模拟生产执行，其中一项要求就是必须有触发器节点来描述工作流逻辑应在何时执行。

要绕过这个问题，请把一个触发器节点与你要执行的节点一起连接到工作流。多数情况下，[手动触发器](/integrations/builtin/core-nodes/n8n-nodes-base-manualworkflowtrigger/)是最简单的选择。

> 请执行整个工作流，而不是单个节点。（现有执行数据过大。）

对分支数量很多的工作流执行部分执行时，可能出现这个错误。部分执行需要以全量执行所不需要的方式向 n8n 后端发送数据和工作流逻辑；当工作流超出这些消息允许的最大尺寸时，就会报这个错。

要绕过这个问题，可以在运行部分执行时使用[Limit 节点](/integrations/builtin/core-nodes/n8n-nodes-base-limit/)来限制节点输出。等工作流按预期运行后，再在启用生产执行前禁用或删除 Limit 节点。

## 生产执行 <a id="production-executions"></a>

生产执行指触发事件或定时计划自动运行工作流时的执行。在[付费套餐](https://n8n.io/pricing/)中，生产执行会计入你的执行配额。关于哪些计入、哪些不计入，请参考[执行如何计入配额](/build/understand-workflows/understand-executions/#how-executions-count-towards-quotas)。

要配置生产执行，你必须挂载一个[触发器节点](#user-content-fn-2)[^2]（除[手动触发器](/integrations/builtin/core-nodes/n8n-nodes-base-manualworkflowtrigger/)外的任何触发器都可以），并使用**发布**（Publish）按钮[发布工作流](/build/understand-workflows/save-and-publish-workflows/)。发布后，只要触发条件出现，工作流就会自动执行。

与手动执行不同，生产执行的执行流程不会显示在工作流的编辑器标签页中。你可以在工作流的**执行**（Executions）标签页里，按照你的[工作流设置](/build/manage-workflows/configure-workflow-settings/)查看这些执行。在那里，你可以借助[编辑器中调试](/build/understand-workflows/understand-executions/debug-executions/)功能来排查问题。

## 相关资源

* [理解执行](/build/understand-workflows/understand-executions/)
* [查看所有执行](/build/understand-workflows/understand-executions/view-all-executions/)
* [查看单个工作流的执行](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)
* [调试并重跑历史执行](/build/understand-workflows/understand-executions/debug-executions/)
* [自定义执行数据](/build/understand-workflows/understand-executions/customize-executions-data/)
* [流式传输实时响应](/build/understand-workflows/understand-executions/stream-real-time-responses/)
* [脏节点](/build/understand-workflows/understand-executions/understand-dirty-nodes/)

[^1]: 画布是 n8n 编辑器 UI 中构建工作流的主界面。你在画布上添加并连接节点，从而组合出工作流。

[^2]: 触发器节点是一种特殊节点，负责在满足特定条件时执行工作流。所有生产工作流都至少需要一个触发器来决定工作流何时运行。
