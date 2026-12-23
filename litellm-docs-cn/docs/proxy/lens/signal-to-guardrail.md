---
title: 从生产环境追踪记录构建防护栏
sidebar_label: 从信号构建防护栏
description: 跟随一个内部报销助手，从追踪记录中出现的第一个电子邮件地址，一路走到经过测试的网关防护栏。再用信号找出另外五个问题。
slug: /proxy/lens/signal-to-guardrail
---

import {ReportScreenshot as LensScreenshot} from '@site/src/components/LensReports';

# 从生产环境追踪记录构建防护栏

<SinceVersion v="1.113.0" />

你的财务团队运行着一个内部报销助手。员工给它一个报销单号，询问报销何时到账。某天早上，你翻看它的对话记录，发现有人用了自己的电子邮件地址而不是单号。这名员工得到了回答，但模型也收到了它并不需要的个人身份信息（PII）。这种事发生的频率有多高？

要将信号导出为防护栏，请以网关管理员的身份，从 [LiteLLM v1.113.0](https://github.com/BerriAI/litellm/releases/tag/v1.113.0) 或更高版本的仪表板中打开 Lens v0.8.0 或更高版本。Lens v0.13.0 及更早版本将 **Internal** 视图命名为 **Executive**。{/* keep-version-note: Lens ships independently of the gateway, so this names the Lens release too. */}

## 1. 阅读员工的请求 {#classify-traces}

在 LiteLLM 仪表板中打开 **Lens**，选择 **Internal** 视图，然后打开 **Traces**。每一行都是你的 Agent 的一次运行。打开一次运行并阅读 **Thread**。在这个示例中，一位员工询问报销单 EXP-1042；另一位则问“jamie@example.com 的报销付了吗？”两人都想知道付款进度，但只有一个人暴露了电子邮件地址。

<LensScreenshot src="/img/lens/expense-requests.png" alt="三条报销助手请求：一位员工使用报销单号，另一位使用电子邮件地址，第三位索要收据。" caption="来自内部报销助手的示例追踪记录。" maxWidth="min(96%, 810px)" />

## 2. 标记包含电子邮件地址的请求 {#2-check-the-matches}

<span id="1-write-the-question" />

**信号（signal）**是 Lens 在已记录的追踪记录上运行的一项检查。在 **Signals** 中选择 **Add signal > Custom signal**。将其命名为 **Email address in request**，**Evaluate with** 保持为 **Decision model**，并输入这个 **Yes/No** 问题。

> 员工的请求中是否包含电子邮件地址？

选择 **Save signal**。如果 Lens 要求你配置模型，请以网关管理员身份打开 **Settings > Analysis models > Configure models**，并选择全部四个模型角色。对于 **Decision model**，请选择一个支持 [Decisions API](https://docs.litellm.ai/docs/decisions#add-a-decision-model) 的模型。

只有当全部四个模型角色都已配置且 Internal 视图分析已启用时，Lens 才会评估决策信号。在寻找匹配之前，请以网关管理员身份检查 **Settings > Background analysis > Run analysis for**。如果它被设为 **Agent development only**，请选择 **Company usage only** 或 **Both experiences**，然后选择 **Save changes**。当你配置新工作区的模型时，它会选择 **Company usage only**。

<LensScreenshot src="/img/lens/expense-first-match.png" alt="Email address in request 信号在 12 条已分析的追踪记录中有 1 条匹配。View traces 可打开匹配列表。" caption="Lens 在 12 条已分析的追踪记录中的 1 条里发现了电子邮件地址。" maxWidth="min(96%, 725px)" />

选择 **View traces** 并打开这条匹配。红色信号标签和员工的消息会一起出现。阅读消息以核对匹配是否准确。“我在哪里可以更新我的电子邮件地址？”提到了 email，但并没有分享地址。如果 Lens 标记了这类请求，请[用示例调整信号](./signals.md#tune-from-traces)，并检查新的追踪记录。

<LensScreenshot src="/img/lens/expense-matched-trace.png" alt="打开的报销追踪记录在员工包含 jamie@example.com 的消息上方显示红色的 Email address in request 信号，以及助手的付款确认。" maxWidth="min(96%, 744px)" />

## 3. 在新请求上测试防护栏 {#3-create-and-test-the-guardrail}

确认匹配结果看起来准确后，按名称打开 **Email address in request**。以网关管理员身份选择 **Export as guardrail**，然后选择 **Approve and create**。复制 Lens 为你生成的名称。

<LensScreenshot src="/img/lens/expense-export.png" alt="Create guardrail 对话框使用已保存的 Email address in request 信号，并提供 Approve and create。" caption="创建防护栏后它处于关闭状态，直到你把它附加到请求上。" maxWidth="min(94%, 448px)" />

在 **Guardrails > Test Playground** 中，选择新建的防护栏并尝试这两条消息。

| 员工消息 | 预期结果 |
| --- | --- |
| Has the reimbursement for jamie@example.com been paid? | 在报销助手的模型收到请求之前 **Block**。 |
| Has expense report EXP-1042 been paid? | **Pass**，让助手可以查询该报销单。 |

当两者表现都符合预期时，使用你复制的名称[将该防护栏附加到报销助手的请求上](../guardrails/decision_model.md#3-%E5%8F%91%E9%80%81%E8%AF%B7%E6%B1%82)。

## 4. 找出接下来会出问题的五件事

继续阅读追踪记录。在某次运行中，员工给助手的是 **EXP-1042**，但查询却用了 **EXP-1402**。添加一个 **Wrong expense report** 信号，这样你就能找出犯同样错误的其他运行。

其他追踪记录还给财务团队列出了另外四个值得关注的点。有时查询会连续失败两次，或者助手在没有核实的情况下就报告了付款。在更长的对话中，它会索要员工已经给过的报销单号，或者漏掉转接财务团队的请求。

<LensScreenshot src="/img/lens/expense-next-signals.png" alt="Signals 页面显示邮件检查，以及另外五个信号：重复查询失败、错误的报销单、未核实的付款、重复提问和遗漏的财务转接。" caption="每个信号都会打开各自的一组匹配追踪记录。" maxWidth="min(96%, 800px)" />

邮件防护栏可以在模型调用之前生效。要抓住错误的报销单号，Lens 需要同时看到员工的请求和其后的工具调用。打开这些匹配，修复查询逻辑，然后检查新的追踪记录，看看这个错误是否还在发生。
