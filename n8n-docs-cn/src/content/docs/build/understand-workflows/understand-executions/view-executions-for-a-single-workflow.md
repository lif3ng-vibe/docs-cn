---
title: "查看单个工作流的执行"
description: "查看并过滤当前在画布上打开的工作流的所有执行。"
---


查看并过滤当前在画布上打开的工作流的所有执行。

工作流中的**执行**（Executions）列表会显示该工作流的所有执行。

:::note
**已删除的工作流**

删除工作流时，n8n 会同时删除它的执行历史。因此你无法查看已删除工作流的执行。
:::

:::note
**执行历史与工作流历史**

不要把执行列表与[工作流历史](/build/manage-workflows/view-change-history/)混为一谈。

执行是工作流的运行记录。通过执行列表，你可以查看工作流当前版本的历史运行情况，并把历史执行复制到编辑器中，在当前工作流里[调试并重跑历史执行](/build/understand-workflows/understand-executions/debug-executions/)。

工作流历史则是工作流的过往版本：例如，某个版本使用了不同的节点，或设置了不同的参数。
:::

## 查看单个工作流的执行 <a id="view-executions-for-a-single-workflow"></a>

在工作流中，选择顶部菜单的**执行**（Executions）标签页，即可预览该工作流的所有执行。

:::note
**使用终端用户凭据的执行**

当某次执行使用了[终端用户凭据](/administer/manage-credentials/end-user-credentials/)时，只有其关联账号运行了该节点的用户才能看到这个节点的数据。对包括管理员在内的其他人来说，输出都会被脱敏。
:::

## 过滤执行 <a id="filter-executions"></a>

你可以对执行列表进行过滤。

1. 在工作流中，选择**执行**（Executions）。
2. 选择**过滤器**（Filters）。
3. 设置你的过滤条件。可以按以下维度过滤：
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

1. 打开**执行**（Executions）列表。
2. 在要重试的工作流执行上，选择**刷新**（Refresh）<img src="/img/ZXNoLnBuZw-refresh.png" alt="刷新图标" data-size="line">。
3. 选择以下任一选项来重试执行：
   * **用当前已保存的工作流重试**（Retry with currently saved workflow）：在你对工作流做出修改后，可以选择此选项，用上一次执行的执行数据运行修改后的工作流。
   * **用原始工作流重试**（Retry with original workflow）：如果你不想修改工作流，可以选择此选项，用上一次执行的执行数据按原工作流重试执行。

## 相关资源

* [理解执行](/build/understand-workflows/understand-executions/)
* [手动执行、部分执行与生产执行](/build/understand-workflows/understand-executions/types-of-executions/)
* [查看所有执行](/build/understand-workflows/understand-executions/view-all-executions/)
* [调试并重跑历史执行](/build/understand-workflows/understand-executions/debug-executions/)
* [自定义执行数据](/build/understand-workflows/understand-executions/customize-executions-data/)
* [流式传输实时响应](/build/understand-workflows/understand-executions/stream-real-time-responses/)
* [脏节点](/build/understand-workflows/understand-executions/understand-dirty-nodes/)
