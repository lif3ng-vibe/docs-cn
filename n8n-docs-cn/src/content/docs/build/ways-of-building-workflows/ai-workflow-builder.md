---
title: "使用 AI Workflow Builder"
description: "用自然语言描述你的目标，来创建、完善和调试工作流。"
---


用自然语言描述你的目标，来创建、完善和调试工作流。

AI Workflow Builder 让你可以用自然语言描述自己的目标，来创建、完善和调试工作流。

它负责工作流构建的全过程，包括节点选择、摆放和配置，从而缩短构建可用工作流所需的时间。

关于 AI Workflow Builder 的定价和可用性详情，请查看 [n8n 套餐与定价](https://n8n.io/pricing/)。

## 使用构建器 <a id="working-with-the-builder"></a>

1. **描述你的工作流**：选择一个示例提示词，或用自然语言描述你的需求。
2. **关注构建进度**：构建器会通过多个阶段提供实时反馈。
3. **检查并完善生成的工作流**：检查所需的凭据和其他参数。用提示词继续完善工作流。

   ![AI Workflow Builder 面板，显示一个已生成的工作流和一个用于完善它的对话输入框](/img/ZGVyLnBuZw-ai-workflow-builder.png)

### 可在构建器中使用的命令 <a id="commands-you-can-run-in-the-builder"></a>

* `/clear`：清除 LLM 的上下文，让你从零开始

## 理解额度 <a id="understanding-credits"></a>

### 额度如何计算 <a id="how-credits-work"></a>

你每向构建器发送一条要求它创建或修改工作流的消息，都算作一次**交互**（interaction），对应一**额度**（credit）。

✅ **计入交互**

* 发送消息以创建新工作流
* 要求构建器修改现有工作流
* 工作流构建完成后，点击构建器窗口中的**执行并完善**（Execute and refine）按钮

❌ **不计入交互**

* 失败或生成出错的消息
* 你点击停止按钮手动中止的请求

### 获取更多额度 <a id="getting-more-credits"></a>

如果你已用完当月额度，可以升级到更高的套餐。

套餐与定价详情请查看 [n8n 套餐与定价](https://n8n.io/pricing/)。

## AI 模型与数据处理 <a id="ai-model-and-data-handling"></a>

以下数据会发送给 LLM：

* 你为创建、完善或调试工作流而提供的文本提示词
* 节点定义、参数和连线，以及当前的工作流定义
* 使用构建器时已加载的任何模拟执行数据

以下数据不会发送：

* 你使用的任何凭据的详情
* 该工作流的历史执行记录
