---
title: "发现"
description: "找出反复出现的 Agent 问题，查看支撑证据的追踪记录，并告诉 Lens 哪些问题需要关注。"
slug: /proxy/lens/findings
---

# 发现

:::warning 在 Lens 0.13.0 中已移除
[Lens 0.13.0](https://github.com/BerriAI/lens/releases/tag/v0.13.0) 已从开发者视图中移除 **Findings**，指向它的链接会打开 **Traces**。本页适用于 Lens 0.12.0 及更早版本。
:::

{/* keep-version-note: This walkthrough covers the Lens UI preview, which ships independently of LiteLLM releases. */}

发现（Findings）会汇总调查在你 Agent 的多次运行中发现的问题。每条发现都会说明发生了什么、给出建议的修复方式，并链接到捕获的证据。对于匹配特定规则或信号的个别运行，请使用[警报（Alerts）](./alerts.md)。

![一条支持 Agent 的发现，带有建议的转接以及受影响追踪记录的图表](/img/lens/findings-demo.png)

*来自 Lens UI 预览的演示数据*

## 获取你的第一条发现

你需要管理员权限、[Agent 追踪记录](./first-trace.md)以及一个分析模型。打开 **Settings > Models & analysis** 检查连接状态。如果没有可用模型，请按照[配置分析模型](https://github.com/BerriAI/lens/blob/main/docs/analysis.md)操作。分析会把选中的追踪内容发送给该模型，并产生提供商费用。

模型连接之后，Lens 会为每个尚未被调查覆盖的 Agent 创建一个每日调查。首次运行会等待最近 24 小时内积累 10 条符合条件的生产环境追踪记录，评估流量不计入。已有调查保持其原有调度不变。

打开 **Findings** 并选择你的 Agent。列表上方的细条显示调查的状态和下次运行时间。**Run now** 会以已保存的设置立即开始一次审查。**Settings** 允许你修改预期行为、检查项、模型、调度或月度预算。

选中 **All agents** 时，选择 **View all investigations** 可以查看每条调查及其历史。选中单个 Agent 时，在调度栏中选择 **History**。自定义审查和历史运行请参见[调查](./investigations.md)。

## 审阅一条发现

选择一条发现，阅读 **Summary** 和 **Suggested fix**。**Frequency** 显示抽样追踪记录中受影响的比例，它并不是对全部生产运行的度量。打开示例旁的 **View span**，可以在原始追踪记录中查看被引用的步骤。

修复问题后，选择 **Mark resolved**。如果该行为是有意为之，请在 **What should Lens remember?** 下加以说明，并选择 **This is expected**。Lens 会在之后对同一调查的审查中使用这条反馈。

侧边栏徽标会统计未读发现，最多显示为 **9+**。打开一条发现会在当前浏览器中将其标记为已读。已读状态并不代表问题已解决。

## 如果没有任何内容出现

检查结果上方的 **Showing**：Agent 的选择会作用于本页。正在等待追踪记录的 Agent 需要更多符合条件的活动。配置警告需要管理员检查 **Models & analysis**。如果某次审查完成但没有产生发现，可以打开它的历史查看它审查了什么；列表为空并不意味着审查失败。

要在频道中接收新发现，请[连接 Slack](./slack.md)。
