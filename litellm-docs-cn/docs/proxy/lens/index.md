---
slug: /proxy/lens
title: LiteLLM Lens
description: Lens 是 LiteLLM 的追踪产品。在开发者视图中检查智能体运行，在内部视图中按团队和工作类型掌握 AI 花费。
image: /img/lens/company-usage-demo.png
---

import {ReportScreenshot as LensScreenshot} from '@site/src/components/LensReports';
import {LensHero} from '@site/blog/litellm_lens_launch/LensHero';

# LiteLLM Lens

:::info Beta
Lens 处于 [Beta](https://docs.litellm.ai/docs/development_stages) 阶段。
:::

Lens 是 LiteLLM 网关之上的智能分析层。[配置追踪](./first-trace.md)，把智能体运行和编码会话连同消息、模型调用、工具调用、耗时与成本一起记录为[追踪记录](https://docs.litellm.ai/docs/proxy/lens/traces)。借助这些追踪记录，你可以排查失败、对比改动，并把经验落到实处。与 LiteLLM 连接后，Lens 会在你现有权限范围内按用户和团队展示花费，把模型调用与网关花费日志对齐，并支持管理员把追踪记录中发现的行为转化为网关防护栏（guardrail）。

<LensHero />

Lens 用两种视图呈现同一批追踪记录。**Developer**（开发者）视图面向构建智能体的人，**Internal**（内部）视图面向需要了解公司如何使用 AI 及其成本的人。你可以随时通过顶栏[在两者之间切换](#change-workspaces)。

<span id="feature-guides" />

## 开发者视图

查看智能体做了什么，保存重要的运行，并针对它们测试改动。该视图默认打开 **Traces** 页面。[开发者视图指南](https://docs.litellm.ai/docs/proxy/lens/agent-development)

<LensScreenshot src="/img/lens/evals-demo.png" alt="An eval run shows its verdict, the result of each test case, and the recorded conversation for the selected case." maxWidth="min(94%, 960px)" />

**[发送第一条追踪记录](./first-trace.md)。** 打开 **Agents > Connect agent**，选择你的框架，然后运行一次智能体。

**[检查一次运行](https://docs.litellm.ai/docs/proxy/lens/traces)。** 在 **Thread** 中阅读对话，再打开 **Steps**，查看每次模型调用和工具调用的输入、输出与耗时。

**[用信号标记运行](https://docs.litellm.ai/docs/proxy/lens/alerts)。** 在 **Signals** 中，你可以标记超出时长限制、模型调用失败，或符合你所描述条件（例如提示注入）的运行。

**[管理与发布提示词](https://docs.litellm.ai/docs/proxy/lens/prompt-management)。** 把提示词与模型设置一起做版本管理，测试草稿版本，并在不重新部署应用的情况下上线或回滚。

**[用评估测试改动](https://docs.litellm.ai/docs/proxy/lens/evals)。** 把有代表性的运行保存到[数据集](https://docs.litellm.ai/docs/proxy/lens/datasets)，补上你期望的响应，然后在改动提示词、工具或模型之后重跑相同的用例。

**[对比模型](https://docs.litellm.ai/docs/proxy/lens/model-optimizations)。** 在更换智能体的默认模型之前，先在它真实的任务上对比回答质量、成本和延迟。

<span id="how-lens-works" />

## 内部视图

了解各团队如何使用 AI、钱花在了哪里。从公司整体花费入手，下钻到背后的工作内容，再打开能解释这一切的具体会话。该视图默认打开 **Overview** 页面。[AI 用量与效率指南](https://docs.litellm.ai/docs/proxy/lens/company-usage)

<LensScreenshot src="/img/lens/company-usage-demo.png" alt="The company dashboard shows daily AI spend, a breakdown by work type, and usage by team." maxWidth="min(94%, 960px)" />

**[从花费追到工作](https://docs.litellm.ai/docs/proxy/lens/company-usage)。** 在 **Overview** 中选择一个团队或成员，用 **Work** 按成本比较各类活动，再打开某个分类查看对应追踪记录。

**[在 Insights 中挖掘节省空间](https://docs.litellm.ai/docs/proxy/lens/insights)。** 查看某项改动可能节省多少成本，并检查估算背后的会话。

**[把重复性工作流变成技能](https://docs.litellm.ai/docs/proxy/lens/potential-skills)。** 审阅人们在多个会话中重复执行的步骤，并下载团队可复用的技能。

**[从信号生成防护栏](https://docs.litellm.ai/docs/proxy/lens/signal-to-guardrail)。** 在已记录的追踪记录中找到某种行为，核对其匹配结果，然后用同一个问题在网关中筛查新请求。

想在这里看到你的第一个编码会话，请[连接编码智能体](./coding-agents.md)，运行一个任务，然后打开 **Traces**。

## 开始使用

**[把 Lens 接入你的网关](./deployment/litellm.md)**，即可在现有 LiteLLM 权限范围内按用户和团队查看花费。网关管理员还可以把追踪信号转化为防护栏。

<span id="try-lens-locally" />

如果想先用示例会话体验 Lens，请按照[独立 Docker 快速上手](./deployment/local.md)操作，并开启 **Demo data**。

## 切换视图 {#change-workspaces}

无论是在独立部署的 Lens 还是网关内嵌的 Lens 中，都可以在顶栏选择 **Developer** 或 **Internal**。Lens 会在浏览器中记住你的选择。范围下拉框会随视图变化：开发者视图按智能体过滤，内部视图按团队或成员过滤。侧边栏的文档链接同样随视图变化：在开发者视图中打开[开发者视图指南](https://docs.litellm.ai/docs/proxy/lens/agent-development)，在内部视图中打开 [AI 用量指南](https://docs.litellm.ai/docs/proxy/lens/company-usage)。

## 后台分析 {#background-analysis}

两个视图都会读取已记录的追踪记录，这一步不需要模型。工作类型、Potential Skills 和决策信号则来自分析模型。由管理员决定哪些分析可以调用模型：打开 **Settings > Background analysis**，把 **Run analysis for** 设为 **Company usage only**、**Agent development only** 或 **Both experiences**，然后点击 **Save changes**。该选择对工作区内的所有人生效。

这项设置也决定了每个视图能保存什么。选择 **Company usage only** 时，Lens 会拒绝在开发者视图中修改信号、数据集、评估和模型优化，并提示 **Enable developer analysis in workspace Settings**。选择 **Agent development only** 时，Lens 会停止在内部视图中分类工作、起草 Potential Skills 和评估决策信号。要同时使用两个视图，请选择 **Both experiences**。

全新安装时两者均未启用。在内部视图中配置好四个分析模型后，会启用 **Company usage only**。从旧版本升级而来、且已有追踪密钥或信号设置的安装，则以 **Agent development only** 启动。
