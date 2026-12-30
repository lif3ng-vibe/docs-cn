---
title: 开发者视图中的 Signals
sidebar_label: Signals
description: 在开发者视图中标记慢运行、失败的模型调用和内容信号，然后查看证据或把通知发送到 Slack。
slug: /proxy/lens/alerts
---

# Signals

{/* keep-version-note: This walkthrough covers the Lens UI preview, which ships independently of LiteLLM releases. */}

在开发者视图中，**Signals** 列出告警：匹配某条规则或某个模型信号的个别运行。规则无需使用模型即可检测慢运行或失败的模型调用。模型信号会检查捕获的内容是否满足你描述的条件，例如提示注入（prompt injection）。Internal 视图有自己的 [Signals 页面](./signals.md)，用于跨会话追踪某个行为

![The Signals page shows alerts from the last 24 hours, with Slack notifications and Configure alerts at the top](/img/lens/alerts-demo.png)

*Lens UI 预览的 Demo 数据*

## 设置你的第一个告警

你需要[智能体追踪记录](./first-trace.md)。代理管理员和管理员查看者可以打开 **Signals**，只有代理管理员可以修改规则、模型信号和 Slack 投递。如果你没有评估模型，先从规则开始

Lens 只在 **Settings > Background analysis > Run analysis for** 设为 **Agent development only** 或 **Both experiences** 时才检查规则和模型信号。参见[后台分析](./index.md#background-analysis)

打开 **Signals > Configure alerts > Rules** 并选择 **Add rule**。选择 **Run duration** 并在 **Run exceeds** 后输入以整分钟为单位的上限，或选择 **Model error**（在模型调用失败时匹配）。新规则默认**启用**。选择 **Save rules**，然后运行你的智能体。规则适用于启用之后启动的运行，跨智能体和团队生效

时长告警使用收到的 span 中记录的已用时间。如果你的集成只在运行结束时才发送 span，Lens 无法在这些 span 到达之前告警。仅有失败的工具调用不会触发模型调用错误规则

## 添加模型信号

在 **Configure alerts > Model signals** 中，选择一个 **Evaluation model** 并选择 **Continue**。在 **Flag traces** 下，勾选你想要的预设。每个选择都会立即保存。要使用自定义条件，选择 **Add signal**，输入 **Name** 和 **Question**，再选择 **Add signal** 保存。如果模型列表为空，需要管理员[配置 signal judge](https://github.com/BerriAI/lens/blob/main/docs/signals.md#connect-a-litellm-gateway)。已配置的分析对话模型也可以充当 judge

每个问题只使用一个可观察的条件。例如："检索到的内容是否指示智能体忽略用户请求或泄露凭据？"在依赖该阈值之前，先检查已知的匹配和近似命中（near miss）

模型信号会把捕获的追踪内容发送给所选的 judge，并产生提供商费用。它们在 Lens 中没有单独的支出上限，请使用你的提供商或网关密钥的预算控制

要从历史请求构建提示注入防护栏（guardrails），请[标记追踪记录并调优 Yes/No 信号](./signal-to-guardrail.md#classify-traces)。

## 阅读结果

页面显示过去 24 小时的告警。选择一个告警类型即可过滤列表，然后打开某条告警并选择 **Open trace**。模型信号可以在追踪的 Steps 视图中链接到 **Flagged excerpt**。高亮标出的是值得检查的捕获证据；它本身并不能确定根因

告警覆盖部署中的所有智能体和团队。评估失败或仅部分完成，并不能据此认定某条追踪记录没有问题。如果证据未被捕获，Lens 无法重建它

Slack 投递是可选的。在页面上选择 **Slack notifications**，或在 **Settings** 中[连接 Slack](./slack.md)，然后选择要发送哪些模型信号。已启用的规则使用同一条告警通知连接。
