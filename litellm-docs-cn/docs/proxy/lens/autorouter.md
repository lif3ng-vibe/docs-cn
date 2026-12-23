---
title: 从你的流量构建自动路由器
sidebar_label: 构建自动路由器
description: 利用 Lens 会话中的工作类型，创建一个能为每条新用户消息路由的 LiteLLM 模型。
---

import {ReportScreenshot as LensScreenshot} from '@site/src/components/LensReports';

# 从你的流量构建自动路由器

{/* keep-version-note: This workflow is available in Lens 0.13.0, which ships independently of the gateway. */}

如果一个团队同时用 Claude Opus 做摘要和代码评审，Lens 可以建议摘要改用 Haiku，而代码评审继续留在 Opus 上。你的团队只需调用一个模型名称，就能同时覆盖这两类任务。

## 创建路由器

1. 从你的 [LiteLLM 网关](./deployment/litellm.md)打开 **Lens**。在 **Internal**（内部）视图中，打开 **Work** 并选择 **Work type**，再选定要使用的团队和日期范围。
2. 选择 **Export as Autorouter**。只有当所选范围包含带难度评分的会话时，该按钮才会出现。如果 **Work** 处于锁定状态，请先[配置分析模型](./work.md#%E9%80%89%E6%8B%A9%E5%B7%A5%E4%BD%9C%E7%B1%BB%E5%88%AB)。
3. 检查 **Router name** 和 **Model family**。Lens 会按每个工作类型的平均难度为其建议一个模型，你可以把任意一行改成网关所服务的其他模型。**Expected savings** 会把所选会话的实际花费，与它们在建议模型上的预估花费进行对比。
4. 要让该团队的密钥能够调用这个路由器，请为对应团队保留 **Add this model to team** 的勾选状态。在拥有添加模型权限的情况下，选择 **Create autorouter**，Lens 会确认 **Autorouter created**。在 **Demo data** 中，你可以按相同步骤操作而不会真正创建网关模型。

<LensScreenshot src="/img/lens/work-autorouter-demo.png" alt="The Engineering team's export dialog maps code reviews to Claude Opus and summaries to Claude Haiku. Each row has a model selector." caption="Demo traffic for the Engineering team." maxWidth="min(96%, 810px)" />

## Lens 如何评定难度

Lens 在为[工作拆解](./work.md)分析某个会话时，**Decision model** 会在同一次调用中回答两个问题：该会话属于哪种工作类型，以及这类工作对 AI 模型而言做对有多难。模型评定的是工作本身最难部分的难度，而不是会话运行了多久、调用了多少次工具，或者完成得怎么样。它使用下面这套五级量表。

| 评分 | 级别 | 含义 |
| --- | --- | --- |
| 1 | Trivial | 任何小模型都能做对，例如查询、格式转换、信息抽取或单个机械步骤。 |
| 2 | Easy | 小模型通常能做对。一个边界清晰、规格明确、方法常规的独立任务。 |
| 3 | Moderate | 需要一个能力不错的通用模型。包含多个相互依赖的步骤或数据来源，方法已知但需要一定判断。 |
| 4 | Hard | 需要一个强模型。开放式的诊断、设计或分析，方法需要自行推敲，较弱的模型容易出错。 |
| 5 | Very hard | 只有最强的推理模型才能稳定完成。跨多个文件、系统或数据来源的新颖推理，且正确性约束十分微妙。 |

评分是按概率加权的级别值，所以一个被模型判定为 Moderate 和 Hard 各占一半的会话，评分就是 3.5。对每个工作类型，导出对话框会把所选会话的平均评分显示为 **Avg difficulty**，这个平均值会从所选 **Model family** 中挑出四个模型之一。

| Avg difficulty | Tier | Anthropic | OpenAI | Gemini |
| --- | --- | --- | --- | --- |
| 低于 2 | Low | `claude-haiku-latest` | `gpt-luna-latest` | `gemini-flash-lite-latest` |
| 2 到低于 3 | Medium | `claude-sonnet-latest` | `gpt-terra-latest` | `gemini-flash-latest` |
| 3 到低于 4 | High | `claude-opus-latest` | `gpt-sol-latest` | `gemini-pro-latest` |
| 4 及以上 | Very high | `claude-fable-latest` | `gpt-astra-latest` | `gemini-pro-latest` |

这些是 LiteLLM 的 `latest` 别名，网关会把每个别名解析为该系列中最新的模型。让所有层级保持在同一个系列中，意味着一段对话很少会切换模型。如果你的网关不提供某个层级对应的模型，可以自行给那一行挑一个。用于处理清单外工作类型请求的回退模型，取的是所有行按会话数加权的平均难度对应的层级。

路由器本身不会在请求时评定难度。它只把每条新用户消息分类到某个工作类型，因此 Lens 在历史会话上测得的难度，决定了这条消息会被送往哪个模型。

## 使用路由器

把现有网关请求中的 `model` 设置为 **Router name**，例如 `lens-engineering`。路由器会按工作类型对每条新用户消息分类，并发送给匹配的模型。清单外工作类型的请求则使用回退模型。

要在 LiteLLM 仪表板中检查某个提示词的路由结果，打开 **Models + Endpoints > Auto Router**，选中该路由器，然后使用 **Test Routing**。[Auto Router 配置](/docs/auto_router/setup)
