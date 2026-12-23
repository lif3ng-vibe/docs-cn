---
title: 开发者视图
description: 在 Lens 开发者视图中查看一次智能体运行、用信号标记运行，并用保存的追踪记录测试改动。
slug: /proxy/lens/agent-development
---

import {ReportScreenshot as LensScreenshot} from '@site/src/components/LensReports';

# 开发者视图

{/* keep-version-note: This overview links existing Lens features that ship independently of the LiteLLM gateway. */}

在顶栏选择 **Developer**，打开 **Traces**。在下拉框中选择一个智能体并打开一次运行。查看消息、工具调用、延迟和成本，了解发生了什么。如果列表为空，可以打开 **Demo data** 探索示例，或[发送你的第一条追踪记录](./first-trace.md)。

<LensScreenshot src="/img/lens/traces-demo.png" alt="A captured support conversation in Thread view, with Steps available for detailed inspection." caption="A support agent run with Demo data on." maxWidth="min(94%, 800px)" />

所有能访问 Lens 的人都能看到 **Traces** 和 **Agents**。**Signals**、**Datasets**、**Evals** 和 **Model optimizations** 需要代理管理员或管理员查看者角色，而修改它们需要代理管理员。只有当[**Run analysis for**](./index.md#background-analysis) 设为 **Agent development only** 或 **Both experiences** 时，它们才能保存和运行。**Prompt Management** 同样需要代理管理员或管理员查看者角色（编辑和晋升需要代理管理员），且在任何后台分析模式下都可用。

## 标记要查看的运行

打开 **Signals** 并选择 **Configure alerts**。规则会标记超时时长或包含失败模型调用的运行。模型信号会检查捕获的内容是否满足你描述的条件，例如提示注入（prompt injection）。打开某个匹配项并选择 **Open trace**，即可查看其背后的运行。[设置你的第一个告警](./alerts.md#%E8%AE%BE%E7%BD%AE%E4%BD%A0%E7%9A%84%E7%AC%AC%E4%B8%80%E4%B8%AA%E5%91%8A%E8%AD%A6)

## 测试修复

把一次有代表性的运行保存到[数据集](./datasets.md)，加上你期望的响应，然后在修改提示词、工具或模型后[运行一次评估](./evals.md)。

| 如果你想…… | 打开 |
| --- | --- |
| 找出某个慢请求把时间花在了哪里 | [Traces](./traces.md#%E6%A3%80%E6%9F%A5%E8%AF%B7%E6%B1%82%E8%80%97%E6%97%B6) |
| 把匹配的运行发送到 Slack 频道 | [Slack 通知](./slack.md) |
| 无需重新部署即可对提示词版本化并晋升 | [Prompt Management](./prompt-management.md) |
| 对比各模型的质量、成本和延迟 | [Model optimizations](./model-optimizations.md) |
