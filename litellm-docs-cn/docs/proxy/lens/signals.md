---
title: Internal 视图中的 Signals
sidebar_label: Signals
description: 按记录的指标或一个是非问题标记会话，检查匹配的追踪记录，并把决策信号转化为网关防护栏。
---

# Signals

{/* keep-version-note: Lens ships independently of the LiteLLM gateway. */}

在 Internal 视图中，打开 **Signals** 即可查看哪些会话匹配某条规则。选择信号旁边的 **View traces**，可以在你设定的日期范围和用户或团队维度上检查匹配项。选择信号名称可查看其定义。开发者视图有自己的 [Signals 页面](./alerts.md)，用于对单个智能体运行进行告警

## 添加信号

工作区管理员可以选择 **Add signal**，然后挑选一个预设或 **Custom signal**。为它命名，并在 **Evaluate with** 下选择 Lens 用什么方式检查它

| 选择 | 用途 | 示例 |
| --- | --- | --- |
| **Metadata rule** | 针对步骤错误、工具调用次数、输入 Token 数或输出 Token 数的阈值。Lens 直接检查记录到的数值 | 要找出工具反复失败的会话，选择 **Step errors** 并将 **At least** 设为 **2** |
| **Decision model** | 一个关于会话中发生了什么的是非问题。它使用 **Settings > Analysis models** 中设置的 **Decision model** | "用户是否要求把客户联系方式分享到外部？" |

选择 **Save signal**。在 Lens 分析完这些会话之后，打开几个匹配项看看。要调整规则，选择它的名称进行编辑，然后再次保存

## 用示例调优信号 {#tune-from-traces}

在 Internal 视图中，打开 **Signals**，在现有决策信号旁选择 **Tune**，或选择 **Tune from traces** 新建一个。在开发者视图中，管理员可以打开 **Signals > Configure alerts > Model signals** 并选择 **Tune from traces**，也可以打开一个现有信号并在其中选择 **Tune from traces**。调优会使用一个分析对话模型来撰写问题。

对于 **Yes/No** 信号，至少选择一条应当匹配的追踪记录和一条应当通过的追踪记录。把每条标注为 **Yes** 或 **No**，然后选择 **Tune signal**。Lens 会起草一个问题、为示例打分，并为匹配选定一个截断值。检查其中的不一致之处，并在选择 **Save signal** 之前用 **Try fresh traces** 检查你尚未标注过的示例。你还可以调优 Choice 和 Score 信号。导出防护栏要求使用 Yes/No。

## 把信号用作防护栏

要筛查新的网关请求，先从一种你能在传入消息中识别出的行为入手。你可以自己撰写一个是非问题，也可以让 Lens 根据你标注的追踪记录拟合出一个。[从信号构建防护栏](./signal-to-guardrail.md)
