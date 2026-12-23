---
title: 画像
description: 查看 Agent 处理的各项任务，比较它们的用量与花费，按工作类型、模型和结果追踪 token 流向，并从已记录的运行中发现类别。
slug: /proxy/lens/profiles
---

# 画像

:::warning 在 Lens 0.13.0 中已移除
[Lens 0.13.0](https://github.com/BerriAI/lens/releases/tag/v0.13.0) 已从开发者视图中移除 **Profiles**，指向它的链接会打开 **Traces**。本页适用于 Lens 0.12.0 及更早版本。
:::

{/* keep-version-note: This walkthrough covers the Lens UI preview, which ships independently of LiteLLM releases. */}

画像（Profiles）会按 Agent 所处理的任务对其运行进行分组。你可以用它查看哪些任务占了最多的运行次数或花费，再逐个检查每个模型部署的请求数、成本和延迟。

![支持 Agent 的画像，任务类别按运行次数排序](/img/lens/profiles-demo.png)

*来自 Lens UI 预览的演示数据*

## 查看 Agent 的任务

你需要先[记录 Agent 追踪记录](./first-trace.md)。打开 **Profiles**，在中央下拉框或侧边栏中选择一个 Agent。选择时间范围，然后按 **Runs** 或 **Spend** 对细分数据排序。

如果你的追踪记录已经记录了 `task_category` 或 `scenario`，Lens 无需配置模型即可直接使用这些值。打开某个类别可以查看它的描述、按模型细分的用量以及最近的运行。选择一条运行即可查看其追踪记录。**Investigate these runs** 会预先选好该 Agent、画像和回溯范围来准备一次调查，但不会开始分析。

成本需要匹配到网关的计费记录。缺失的成本会显示为不可用或部分可用，而不是零。

## 查看 token 流向

**Token flow** 以从左到右的图展示一个 Agent 的用量：总量、每个请求所属的工作类型、为它服务的模型部署，以及请求是成功完成还是出错。如果该 Agent 还没有类别，此标签页会提供 **Enable with defaults**，它会在你的网关上创建八种工作类型，并开始用一个对话模型对新运行进行分类。

![支持 Agent 的 Token flow，总量流入八种工作类型，再流入三个模型，最后是完成或出错的结果](/img/lens/token-flow-demo.png)

*来自 Lens UI 预览的演示数据*

按照 [Token flow 演练](./token-flow.md)操作，可以开启该功能、自定义工作类型、在 token 和成本之间切换、按 harness 筛选、打开某个工作类型背后的运行，并预览导出结果。

## 从追踪记录中发现类别

任务发现是可选功能。代理管理员需要一个已连接的 LiteLLM 网关，并提供三个可用模型：用于发现的对话模型、一个嵌入模型，以及用于分类的 Decisions 模型。服务器连接要求请参见 [Profile 模型配置](https://github.com/BerriAI/lens/blob/main/docs/task-profiles.md#enhanced-discovery)。

在 **Profiles > Task discovery** 中选择并保存模型。选择一个日期范围，其中至少包含 20 条尚未记录类别的符合条件的运行。将样本大小设在 20 到 500 之间，然后选择 **Discover categories**。统计运行数或保存模型都不会调用模型；开始发现才会。

审阅得到的类别，然后选择 **Start classifying new runs**。你也可以对发现范围内的运行进行分类。否则较早的运行会保持 **Unclassified** 状态。发现和分类会把捕获的内容发送给所配置的模型，并产生提供商费用。

## 理解各个视图

**Breakdown** 包含每一条计入的运行。**Token flow** 覆盖同样的运行，以 token 计量。**Similarity map** 只绘制保存了嵌入位置的那部分发现样本。已记录的类别和后续的分类中，都可能存在没有图上位置的运行。

部署热力图比较的是请求数、平均成本和 p95 延迟，它不会评判回答质量。这方面的比较请使用 [Model optimizations](./model-optimizations.md)。

**Not configured** 表示发现尚未启用。**Unclassified** 表示某条运行没有保存的类别归属。**Unknown** 表示它不属于任何启用的类别，或者缺少可供分类的请求。如果发现无法开始，请扩大时间范围或发送更多未分类的运行，然后选择 **Refresh count**。
