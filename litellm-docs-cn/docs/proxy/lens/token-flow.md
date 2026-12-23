---
title: Token 流向
description: 为智能体开启工作类型，然后从总量出发，沿工作类型和模型一路追踪 Token 或成本，直到完成或出错的请求。
slug: /proxy/lens/profiles/token-flow
---

# Token 流向

:::warning[在 Lens 0.13.0 中已移除]
[Lens 0.13.0](https://github.com/BerriAI/lens/releases/tag/v0.13.0) 已从开发者视图中移除承载 Token 流向的 **Profiles**，指向它的链接会打开 **Traces**。本页适用于 Lens 0.12.0 及更早版本。
:::

{/* keep-version-note: This walkthrough covers the Lens UI preview, which ships independently of LiteLLM releases. */}

Token 流向为智能体回答一个问题：Token 都去了哪里。它把用量从左到右画出来：从总量开始，经过每个请求所属的工作类型和为它服务的模型部署，最后到请求是完成还是出错。本页会介绍如何开启它、如何阅读图示，以及如何下钻到图背后的运行

![支持智能体的 Token 流向图：总量流入八个工作类型，再到三个模型，最后到完成或出错两种结果](/img/lens/token-flow-demo.png)

*Lens UI 预览的 Demo 数据*

## 开始之前

你需要该智能体的[已记录追踪记录](./first-trace.md)。开启工作类型还需要一位代理管理员，以及已连接的 LiteLLM 网关上的一个对话模型，Lens 用它来给运行分类。不需要任务发现模型或嵌入模型

如果该智能体已经在[画像](./profiles.md)中有了已记录或已发现的类别，可直接跳到[阅读图示](https://docs.litellm.ai/docs/proxy/lens/token-flow#read-the-diagram)；Token 流向会把那些类别用作它的工作类型

## 开启 Token 流向

打开 **Profiles**，选择该智能体，并选定一个时间范围。选择 **Token flow** 标签页，然后选择 **Enable with defaults**

![设置前的 Token flow 标签页，带有 Enable with defaults 和 Customize](/img/lens/token-flow-setup.png)

**Enable with defaults** 会创建八个工作类型，并开始给新运行分类：编码与功能开发、故障排查、缺陷修复、事故处置、Slack 回复、数据分析、演示与文档，以及行政事务。按钮下方的一行文字会标明将用于分类的模型

如果想从自己的清单出发，在启用前选择 **Customize**。重命名或改写任意工作类型，删除不适用的，用 **Add work type** 新增，选定 **Classification model**，然后选择 **Enable token flow**。这些描述就是模型在给运行归类时读到的内容，所以请用平实的语句写清楚什么内容属于该类型

![Customize 表单：每个工作类型都有名称和描述，以及分类模型](/img/lens/token-flow-customize.png)

Lens 会根据每个新运行第一条请求的前 1500 个字符来分类。这段文本会通过你的网关发送给分类模型，并产生提供商费用。在你启用之前的运行会保持 **Unclassified**，等待结果的运行计入 pending，因此图会随着新流量的到来逐步补全

## 阅读图示

从左到右阅读各列：**Total**、**Work type**、**Model**、**Outcome**。每列把占比最大的条目排在最前，条带的宽度就是它占总量的比例。图上方的卡片给出所选范围内的总 Token 数、已知花费、请求数以及完成占比

悬停某个节点或条带，会高亮经过它的所有路径。悬停某个工作类型会显示哪些模型为它服务以及其中出错的比例；悬停 **Errored** 会显示这些失败来自哪些工作类型和模型

图下方的表格列出每个工作类型的占比、输入 Token 数、输出 Token 数、请求数和出错占比。当你需要某个条带背后的具体数字时，就用它

## 在 Token 与成本之间切换

**Measure** 会在 **Tokens**（输入加输出）和 **Cost**（网关记录的花费）之间切换图示。使用更便宜模型的工作类型，按成本计算的占比会比按 Token 计算的更小，所以在决定优化哪里之前，两者都要看一下。没有匹配计费记录的请求不会计入成本

![Measure 设为 Cost 时的 Token 流向图，显示每个工作类型占已记录花费的比例](/img/lens/token-flow-cost.png)

## 按 harness 过滤

当追踪记录中带有 harness 信息时，**Harness** 可以把图收窄到单个 harness，例如某一个编码智能体。选择 **All harnesses** 可回到完整视图。如果所选 harness 在该范围内没有用量，标签页会说明这一点，并提供 **Clear harness filter**

## 打开工作类型背后的运行

在图或表格中选择一个工作类型，或选择它的某个条带，即可打开 **Classified runs**。列表会显示每条匹配的运行及其模型、Token 数和成本。选择一条运行，可以查看 Lens 是根据什么对它分类的：首条用户提示词的有界预览、工具名称、分类器的置信度及其理由，然后打开它的追踪记录查看完整运行

当某个占比出乎意料时，用它来核查。如果运行被归入了错误的工作类型，选择 **Customize work types** 并收紧名称和描述

## 预览导出

**Export** 标签页把同样的用量展示为每个请求一条富化事件，包含它的工作类型、模型、结果、Token 数和成本。在 **OTLP logs**、**Webhook** 和 **S3** 之间切换，查看每个目的地对应的负载，并把事件下载为 NDJSON，导入现有的仪表板

这只是演示数据上的预览。Lens 尚未把这些事件投递到任何目的地

![Export 标签页：一条富化用量事件的 OTLP 日志负载以及 NDJSON 下载](/img/lens/token-flow-export.png)

## 请求如何计数

Token 流向对每条网关请求只计数一次，即使它被导出多次也是如此，并会排除属于其他智能体或与其他智能体共享的请求。只要请求的任意一次调用以错误状态结束，它就是 **Errored**；这一结果并不说明工作是否被合并、关闭或采纳。较长的时间范围可能只包含部分数据，如果是这样，标签页会加以说明

API 路由和计数规则请参见 [Token flow 参考](https://github.com/BerriAI/lens/blob/main/docs/task-profiles.md#token-flow)
