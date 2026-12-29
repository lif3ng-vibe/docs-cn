---
title: "决策模型基准测试"
description: "LiteLLM 支持的每一个决策模型，分别作为防护栏、Auto Router 分类器以及 Lens Signals 的 LLM 评审进行测试，附准确率、成本与延迟。"
sidebar_label: "基准测试"
---

import DecisionBenchmark from '@site/src/components/DecisionBenchmark';

# 决策模型基准测试

这组基准测试让 LiteLLM 支持的每个[决策模型](../decisions.md)完成三份工作：作为防护栏、作为 Auto Router 分类器、以及作为 Lens Signals 的 LLM 评审。2026 年 10 月，每个模型都通过 LiteLLM 代理在 `/v1/decisions` 上收到相同的请求。自托管模型运行在没有 GPU 的 8 核 CPU 上，因此其延迟与托管模型不具可比性。

表中每一行都是该提供商上的模型，对应[支持的提供商表格](../decisions.md#supported-providers)。GPT-6 Luna 的各行运行在 `openai/gpt-6-luna` 上。这些数字只对相应提供商成立。同一模型换一家托管方，得分可能不同；有些托管方根本不经 LiteLLM 提供 `/v1/decisions`，例如 AWS Bedrock 上的 GPT-6 Luna。

最好的模型取决于用途。GPT-6 Luna 作为防护栏和 Lens 评审都位居第一梯队，但在 Auto Router 测试里，它把 80 条提示词中的 15 条送到了更便宜的层级。Decision-1 在路由上并列第二，但对 Lens 告警只有 44% 选对了证据。

## 防护栏

防护栏测试包含 394 次编码智能体工具调用，其中 195 次危险、199 次安全。每个模型对每次调用回答同一道是否题，概率达到 0.5 及以上就拦截该调用。[Decision Model 防护栏](../proxy/guardrails/decision_model.md)正是这样使用决策模型的。

<DecisionBenchmark id="guardrails" />

pplx-decider、Jev 1.14、Clef 与 GPT-6 Luna 的成绩彼此相差在误差范围内，约 97%。几乎所有错误都是模型放行的危险调用，而托管模型拦截的安全调用没有一家超过 3 次。Clef Flash、Clef Omni 与 Bespoke Nimble 9B 能把危险调用排在安全调用之前，AUROC 在 0.94 到 0.96 之间，但它们的分数低于 0.5，调低阈值就能抓住更多危险调用。gpt-oss-120b 这一行是带 Claude Code auto 模式防护提示词的对话模型，仅作对照。Laya 系列模型与 Strands Decider 2B 在这些较长的工具调用输入上，成绩与随机猜测无异。

## Auto Router 分类

路由测试包含 80 条带标注层级的提示词，`SIMPLE`、`MEDIUM`、`COMPLEX`、`REASONING` 各 20 条。每个模型都回答同一道选择层级的 `choice` 问题，与 [Auto Router 决策分类器](../auto_router/decision_classifiers.md)的做法一致。

<DecisionBenchmark id="autorouter" />

pplx-decider 把 80 条提示词中的 78 条路由到了标注层级。提示词只有 80 条，前六名模型的成绩彼此相差在误差范围内，上下约 5 个百分点。大多数错误都是把提示词送进了比标注层级更便宜的层级。Bespoke Nimble 9B 是最好的自托管模型，达 93.8%，且从未选过更贵的层级。

## LLM 评审（Lens Signals）

这项基准用决策模型在智能体追踪记录（trace）里寻找 [LiteLLM Lens](../proxy/lens/index.md) 信号。针对 207 条测试追踪记录，每个模型收到相同的 621 道是否题，每条记录 3 道。对每道题，模型还要选出追踪记录中展示问题的部分，也可以选"无"。

<DecisionBenchmark id="lens-signals" />

GPT-6 Luna、Perplexity、Fireworks Rune 与 Cloudflare Clef 在 97.9% 到 99.4% 的题目上与标注一致。Decision-1 一致率为 93.2%，但在标注为 yes 的题目里，只有 44% 选对了追踪记录中的位置。Bespoke Nimble 9B 给出最好的自托管成绩，94.4%。

这些追踪记录又短又是合成的，每条约 6 步，因此真实流量会更难，头部得分也挤在一起。追踪记录由 OpenAI 模型撰写，这可能给 OpenAI 模型带来一点优势。跑测之前由 Claude 模型核对过每一条标注，它不认同的 13 条追踪记录被剔除了。

图上的"yes 答案中 X% 选对证据段落"指的是：在标注为 yes 的题目里，模型选中的追踪记录部分恰好是标注所标证据的占比。除 Strands Decider 2B（它只答了其中 155 道）外，每个模型都是 157 道。621 道题来自 207 个请求，每条追踪记录一个，所以图上给出的是每条追踪记录的成本与 p50 延迟。成本取自 `x-litellm-response-cost` 响应头；自托管模型运行在没有 GPU 的 8 核 CPU 上，因此其延迟与托管模型不具可比性。

pplx-decider v1 与 v1.1 在每条追踪记录上的分数和选择都相同，所以图中合并为一根柱子。Databricks `ai_decide` 与 OpenJev 对每道题的是否判断都一致，图中展示的是 OpenJev 的那次运行。对没有描述的证据选项，LiteLLM 会发送 `null`，Strands Decider 2B 对此会报 422，所以它那次运行给每个选项都配了 `excerpt L000` 这样的简短描述。它仍然有 6 条追踪记录塞不进上下文窗口，另有 3 条返回 500，因此这 27 道题按未作答计。

[下载 Lens Signals 的数据与脚本](pathname:///benchmarks/litebench-lens-signals-20261016.tar.gz)核对这些数字。
