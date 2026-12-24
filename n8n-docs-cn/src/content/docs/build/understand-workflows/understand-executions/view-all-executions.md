---
title: "查看所有执行"
description: "查看并过滤所有工作流的所有执行。"
---


查看并过滤所有工作流的所有执行。

要查看 n8n 实例中的**全部执行**，请进入**概览**（Overview）页面，然后点击执行（Executions）标签页。这里会显示你有权访问的所有工作流的全部执行。

如果你的 n8n 实例支持**项目**（project），你还可以查看自己有权访问的项目内的执行标签页。这里只会显示指定项目内工作流的执行。

:::note
**已删除的工作流**

删除工作流时，n8n 会同时删除它的执行历史。因此你无法查看已删除工作流的执行。
:::

## 过滤执行 <a id="filter-executions"></a>

你可以对执行列表进行过滤：

1. 在**概览**页面或某个**项目**中，选择**执行**（Executions）标签页打开列表。
2. 选择**过滤器**（Filters）。
3. 设置你的过滤条件。可以按以下维度过滤：
   * **工作流**（Workflows）：选择全部工作流，或某个具体的工作流名称。
   * **状态**（Status）：从**失败**（Failed）、**运行中**（Running）、**成功**（Success）或**等待中**（Waiting）中选择。
   * **执行开始时间**（Execution start）：查看在给定时间内开始的执行。
   * **保存的自定义数据**（Saved custom data）：这是你在工作流中用 Code 节点创建的数据。输入键和值进行过滤。关于如何添加自定义数据，请参考[自定义执行数据](/build/understand-workflows/understand-executions/customize-executions-data/)。

:::note
**功能可用性**

自定义执行数据在以下版本可用：

* **n8n Cloud**：Pro、企业版（Enterprise）
* **自托管**：注册社区版（Registered Community）、企业版（Enterprise）
  :::

## 重试失败的工作流 <a id="retry-failed-workflows"></a>

如果工作流执行失败，你可以重试该执行。要重试失败的工作流：

1. 在**概览**页面或某个**项目**中，选择**执行**（Executions）标签页打开列表。
2. 在要重试的执行上，选择**重试执行**（Retry execution）<img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="选项菜单图标" data-size="line">。
3. 选择以下任一选项来重试执行：
   * **用当前已保存的工作流重试**（Retry with currently saved workflow）：在你对工作流做出修改后，可以选择此选项，用上一次执行的执行数据运行修改后的工作流。
   * **用原始工作流重试**（Retry with original workflow）：如果你不想修改工作流，可以选择此选项，用上一次执行的执行数据按原工作流重试执行。

### 重试时会运行什么

节点失败后，重试会从已保存的执行状态继续，而不是从触发器重新开始整个工作流：

* n8n 会保留已完成节点运行的结果。例如，如果工作流先添加了一行、随后在发送消息时失败，重试失败的消息节点时不会重复之前的添加行操作。
* 失败的节点会再次收到它已保存的输入，并处理每一个条目，包括它在失败前已经处理过的条目。例如，一个节点在失败前已发出部分消息，重试时这些消息会被再次发出。重试前，请先检查目标应用中该节点已处理过的条目。要让重试更安全，请使用更新已有记录而非新建记录的操作，例如 Google Sheets 节点中的**追加或更新行**（Append or Update Row）、Postgres 节点中的**插入或更新**（Insert or Update）。
* 如果失败节点是**执行子工作流**（Execute Sub-workflow）节点，重试会从头开始重新运行整个子工作流。
* **用原始工作流重试**会按执行发生时的工作流状态运行。如果你为了修复失败而改过工作流，请选择**用当前已保存的工作流重试**。你的修改只会作用于尚未完成的节点：已完成的节点保留其已保存的结果。两种选项在重试运行时都会加载你的凭据，所以如果你只是修复了凭据，**用原始工作流重试**就已经会用上修复。
* 每次重试都是一次新的执行。如果重试失败，原始执行和失败的重试都会显示重试选项。只重试其中之一：两者都重试可能对同一数据重复执行操作。为避免多余的重试失败，请先修复原因再重试。
* 已成功的执行无法重试，即使它的结果不符合你的预期。例如，**If** 节点可能把所有条目都送进了 false 分支。此时可用**复制到编辑器**（Copy to editor）把已保存的数据固定到当前工作流的第一个节点，然后重新运行工作流。这次运行会重复执行第一个节点之后的每个节点，包括添加行、发送消息等操作。可用范围与操作步骤请参考[调试并重跑历史执行](/build/understand-workflows/understand-executions/debug-executions/)。
* 只有在 n8n 仍保存着该执行时才能重试。如果工作流的[保存失败的生产执行](/build/manage-workflows/configure-workflow-settings/#save-failed-production-executions)设置是**不保存**（Do not save），n8n 就不会保存失败的生产执行。关于 n8n 保留执行的时长，自托管实例请参考[执行数据](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/)，n8n Cloud 请参考[管理你的数据](/deploy/use-n8n-cloud/configure-cloud/manage-your-data/)。

## 把历史执行的数据加载到当前工作流 <a id="load-data-from-previous-executions-into-your-current-workflow"></a>

你可以把上一次工作流的数据重新加载回画布。更多信息请参考[调试执行](/build/understand-workflows/understand-executions/debug-executions/)。

## 相关资源

* [理解执行](/build/understand-workflows/understand-executions/)
* [手动执行、部分执行与生产执行](/build/understand-workflows/understand-executions/types-of-executions/)
* [查看单个工作流的执行](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)
* [调试并重跑历史执行](/build/understand-workflows/understand-executions/debug-executions/)
* [自定义执行数据](/build/understand-workflows/understand-executions/customize-executions-data/)
* [流式传输实时响应](/build/understand-workflows/understand-executions/stream-real-time-responses/)
* [脏节点](/build/understand-workflows/understand-executions/understand-dirty-nodes/)
