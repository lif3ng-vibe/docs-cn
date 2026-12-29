---
title: "调试执行"
description: "如何把执行数据复制到当前工作流，以调试过往的执行。"
---


如何把执行数据复制到当前工作流，以调试过往的执行。

:::note
**功能可用性**

调试并重跑历史执行在以下环境可用：

* **n8n Cloud**：所有套餐
* **自托管**：Registered Community、Business、Enterprise
  :::

你可以把某次历史执行的数据加载到当前工作流中。这对调试失败的生产执行很有用：你可以查看一次失败的执行，修改工作流来修复问题，然后用那次执行的数据重跑。

## 加载数据 <a id="load-data"></a>

从某次历史执行加载数据的方法：

1. 在工作流中选择 **Executions** 标签页查看 **Executions** 列表。
2. 选择你想调试的执行。n8n 会根据工作流是成功还是失败显示不同的选项：
   * 失败的执行：选择 **Debug in editor**。
   * 成功的执行：选择 **Copy to editor**。
3. n8n 会把执行数据复制到当前工作流，并[固定这些数据](/build/work-with-data/pin-and-mock-data/)在工作流的第一个节点上。

:::note
**确认你保存了哪些执行**

**Executions** 列表里能看到哪些执行，取决于你的[工作流设置](/build/manage-workflows/configure-workflow-settings/)。
:::

## 相关资源

* [理解执行](/build/understand-workflows/understand-executions/)
* [手动、部分与生产执行](/build/understand-workflows/understand-executions/types-of-executions/)
* [查看全部执行](/build/understand-workflows/understand-executions/view-all-executions/)
* [查看单个工作流的执行](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)
* [自定义执行数据](/build/understand-workflows/understand-executions/customize-executions-data/)
* [流式返回实时响应](/build/understand-workflows/understand-executions/stream-real-time-responses/)
* [脏节点](/build/understand-workflows/understand-executions/understand-dirty-nodes/)

