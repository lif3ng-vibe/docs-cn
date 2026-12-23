---
title: Slack 通知
description: 连接一次 Slack 频道，然后选择接收周期性发现、单次警报，或两者都要。
slug: /proxy/lens/slack
---

# Slack 通知

{/* keep-version-note: This walkthrough covers the Lens UI preview, which ships independently of LiteLLM releases. */}

连接一个 Slack 频道，然后选择让它接收哪些 Lens 通知。**发现**（Findings）汇总调查在多次运行中发现的问题。**警报**（Alerts）针对匹配某条规则或模型信号的单个运行，例如提示注入（prompt injection）

![Settings 中显示 Slack 已连接，并有独立的 Configure findings 和 Configure alerts 按钮](/img/lens/slack-demo.png)

*Lens UI 预览的 Demo 数据。演示模式不会发送 Slack 消息*

## 连接你的频道

你需要 Lens 管理员权限，以及在目标 Slack 工作区中添加传入 webhook（incoming webhook）的权限。Lens 部署还需要配置好公开的 UI 地址，这样通知中的链接才能打开正确的页面

按照 [Slack 的设置指南](https://docs.slack.dev/messaging/sending-messages-using-incoming-webhooks/)创建一个传入 webhook，并选择目标频道。在 Lens 中，打开 **Settings > Integrations > Connect Slack**，粘贴 webhook URL，然后选择 **Save connection**

Lens 会加密存储这个 webhook。连接它并不会开启通知。保存之后，你应该会看到 **Slack connected** 和两个配置按钮

## 选择要发送的内容

**Configure findings** 会打开新发现的开关。它覆盖本 Lens 部署中所有智能体和团队的未解决问题发现。请使用一个在该范围内有权限的频道。消息包含问题标题、智能体、支撑运行数以及一个指向 Lens 的链接；捕获的提示词和响应都保留在 Lens 内。启用该开关时不会发送已有发现。Lens 0.13.0 仍会发送来自现有调查的新发现，但不再显示 Findings 页面。如果链接没有打开相关追踪记录，请打开 **Traces** 并搜索消息中提到的智能体。

**Configure alerts** 会打开带有 **Slack notifications** 面板的 **Signals**。选择要发送哪些模型信号并启用通知。已启用的规则使用同一条连接。在 [Signals](./alerts.md) 的 **Configure alerts** 下配置规则和模型信号

两个选项相互独立。更改警报投递不会开启或关闭发现。只有当 **Settings > Background analysis > Run analysis for** 设为 **Agent development only** 或 **Both experiences** 时，Lens 才会同时投递两者。要更改目标频道，选择 **Change connection** 并保存一个新的 webhook

## 检查投递

在警报的 Slack 设置中使用 **Send test alert** 来检查连接。然后验证一条新的符合条件的发现或警报是否到达了所选频道。只保存连接并不能证明 Slack 接收了消息

如果 Lens 显示发现设置为部署托管，那么在你在此处保存发现设置之前，这些通知会继续使用现有的服务器配置。有关按范围投递和重试行为，请参见[服务器端 Slack 配置](https://github.com/BerriAI/lens/blob/main/docs/slack.md)
