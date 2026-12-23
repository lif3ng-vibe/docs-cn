---
title: AI 用量与效率
description: 从公司总览开始，沿着 AI 花费一路下钻到团队、工作类型、模型以及具体会话。
slug: /proxy/lens/company-usage
---

import {ReportScreenshot as LensScreenshot} from '@site/src/components/LensReports';

# AI 用量与效率 {#company-usage}

{/* keep-version-note: Lens ships independently of the LiteLLM gateway. */}

**我的团队在哪类工作上花钱最多？** 从团队的总花费出发，一路追到具体会话。打开 **Demo data** 即可用示例流量试一遍。

## 1. 选择要查看谁的用量

在 **Internal**（内部）视图中，打开 **Overview**。仪表板默认展示过去 7 天的已记录花费、会话数、Token 数和缓存输入占比。用日期选择器可以调整时间范围。网关管理员和管理员查看者可以打开 **All users**，改选某个团队或某个人。其他用户只能看到自己的用量。

<LensScreenshot src="/img/lens/company-usage-demo.png" alt="The company Overview shows recorded spend, usage by team, and the work types behind it with Demo data on." maxWidth="min(100%, 960px)" />

要看到自己的真实数据，请关闭 **Demo data**，并[把 Lens 连接到你的网关](./deployment/litellm.md)。在管理员选择 **Set up models** 并配好四个分析模型之前，**Overview** 只会列出最近的追踪记录，而 **Work**、**Insights** 和 **Potential Skills** 会保持锁定。要记录编码会话，请按 [Codex](./coding-agents.md#codex)、[Claude Code](./coding-agents.md#claude-code) 或 [OpenCode](./coding-agents.md#opencode) 的配置步骤操作。

## 2. 找到花费背后的工作

打开 **Work**，选择 **Work type** 和 **Spend**。各行会按所选度量从大到小排序。切换到 **Tokens** 或 **Sessions**，可以看出同一类别是否也占用了大部分用量。选择 **Model** 则可以对比各模型。

例如，某个团队在技术文档上花费最多，而实际运行的分类会话数量更多。[查看工作拆解并选择分类](./work.md)

## 3. 打开会话

选择一个工作类型，即可打开与之对应的 **Traces**。Lens 会沿用同一个团队和日期范围。打开某个会话，即可查看它的消息、模型调用、工具调用和已记录成本。对某条开销特别大的会话，**Overview > Highest-spend sessions** 可以直接定位到它。[阅读一条追踪记录](./traces.md#%E6%A3%80%E6%9F%A5%E4%B8%80%E6%AC%A1%E8%BF%90%E8%A1%8C)

[Insights](./insights.md) 会列出所选范围和时段内的预估节省金额。展开某条建议并选择 **View supporting traces**，即可看到哪些会话构成了这个估算。

要复用人们在多个会话中重复的工作流程，可以在 [Potential Skills](./potential-skills.md) 中查看建议的技能及其支撑追踪记录。

要追踪某个跨会话反复出现的行为，可以打开 [Signals](./signals.md)，并选择某个信号旁的 **View traces**。管理员还可以[把决策信号转化为防护栏](./signal-to-guardrail.md)
