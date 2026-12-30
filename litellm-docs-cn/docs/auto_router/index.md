---
title: Auto Router [附加组件]
sidebar_label: 概览
keywords: [autorouter, auto router, automatic model routing, llm auto router]
description: 使用提示词复杂度或你自己的规则为每个请求选择模型。可以在 Python 中起步，也可以在 LiteLLM 网关中配置 Auto Router。
---

import NavigationCards from '@site/src/components/NavigationCards';
import AutoRouterDiagram from '@site/src/components/AutoRouterDiagram';

Auto Router 为发往 LiteLLM 网关的每个请求选择由哪个模型处理。你的应用只需调用一个模型名；路由器根据提示词或你的路由规则，从你配置的模型中挑选。例如，可以把简单问题发给更便宜的模型，把更难的任务发给更强的模型。

想在 Python 应用或 Agent 中内置路由？请使用 [Autorouter SDK](/docs/autorouter_sdk)。

<AutoRouterDiagram />

每个层级用哪些模型由你决定。对每个请求，路由器会先选一个层级，再从该层级中挑一个模型。

## 在仪表板中配置

你需要一个已配置好模型、且你有权限添加模型的 LiteLLM 网关。还没有网关的话，先看[网关快速上手](/docs/proxy/quick_start)。

1. 打开 **Models + Endpoints**，切到 **Auto Router** 标签页，添加一个路由器。
2. 给它起个名字，比如 `smart-router`。点击 **Configure automatically**，它会根据你已部署的模型填好各层级，然后核对这些选择。
3. 用你应用里的一段提示词试跑 **Test Routing**，查看它选中的层级和模型。这一步只验证路由决策，不会实际调用被选中的模型；LLM 分类器仍可能产生费用。
4. 点击 **Add Auto Router** 保存。在你的应用发往网关的请求里，把 `model` 设为 `smart-router`。

回答由被选中的模型生成。切换流量之前，先用你应用里的几个任务试跑，把回答与成本同你现有的模型比较一番。

YAML、API 或 CLI 方式的配置见[管理员配置](/docs/auto_router/setup)。要从 Claude Code 或 Codex 使用路由器，参见[用户配置](/docs/auto_router/user_setup)。

想改变路由器挑选模型的方式，参见[自定义分类器](/docs/auto_router/optimize_classifier)。也可以[接入决策模型](/docs/auto_router/decision_classifiers)，包括 Jev、Nimble、Laya 或 Databricks `ai_decide`。

## 实测结果

| 结果 | 测量方式 | 延伸阅读 |
| --- | --- | --- |
| JEV：分类延迟中位数比 Haiku 快 5.43 倍，按注册价计算的分类器成本低 96.12% | 80 个人工编写的合成用例，三组成对重复，在统一固定评分标准下与人工预期层级的匹配率为 95.00% 对 73.75% | [JEV 对比](https://docs.litellm.ai/blog//blog/jev-auto-router-benchmark) |
| 成本降低 27% 的 Claude Opus-5 解题率 | Terminal-Bench 2.0 的 21 个任务子集，16/21 双方均解出 | [Terminal-Bench](https://docs.litellm.ai/blog//blog/auto-router-terminal-bench-benchmark) |
| Heuristic v2：比 v1 多解出 27% 的任务，单任务成本低 45% | 同一 21 个任务子集，无 LLM 分类器调用 | [Heuristic v2](https://docs.litellm.ai/blog//blog/heuristic-v2) |
| 便宜 74.5%，保持前沿模型 87.3% 的质量 | RouterArena，8,399 条评分查询 | [成本与质量](https://docs.litellm.ai/blog//blog/auto-router-cost-quality-benchmark) |
| 四个月节省 51.1%，共 12,249 美元 | 272,876 个生产请求，450+ 名用户 | [生产环境案例](https://docs.litellm.ai/blog//blog/auto-router-production-savings) |
| 比单纯缓存便宜 37% 到 69% | 五个数据集，含真实网关流量 | [提示词缓存](https://docs.litellm.ai/blog//blog/auto-router-prompt-caching-benchmark) |
| 88.1% 的响应与现有模型持平或更优 | 基于真实流量的影子评估（shadow evaluation），评审了 143 轮对话 | [影子评估](https://docs.litellm.ai/blog//blog/auto-router-shadow-evaluations) |

## 配置与评估

<NavigationCards
columns={3}
items={[
  {
    title: "管理员配置",
    description: "通过仪表板预设、Agent 技能、config.yaml 或 CLI 创建 Auto Router。",
    to: "/docs/auto_router/setup",
  },
  {
    title: "用户配置",
    description: "用 lite configure 接入 Claude Code 或 Codex，并在 Claude Code 中实时查看会话节省。",
    to: "/docs/auto_router/user_setup",
  },
  {
    title: "推荐配置",
    description: "1M 上下文、Anthropic、OpenAI、Gemini 与 Lite 阶梯配置的 config.yaml，外加基准测试与生产环境配置。",
    to: "/docs/auto_router/recommended_configurations",
  },
  {
    title: "公开基准测试",
    description: "Terminal-Bench 2.0、Heuristic v2、RouterArena、分类器上下文、生产环境案例与 Fusion。",
    to: "/docs/auto_router/benchmarks",
  },
  {
    title: "提示词缓存",
    description: "配置提示词缓存，并在请求切换模型时比较成本。",
    to: "/docs/auto_router/prompt_caching",
  },
  {
    title: "在你的流量上评估",
    description: "切换前先做影子评估，切换后核算节省。",
    to: "/docs/auto_router/evaluate",
  },
  {
    title: "OTEL 遥测",
    description: "在 Lens 或 OTLP 后端中追踪所选配置、路由原因、分类器失败与重试。",
    to: "/docs/auto_router/telemetry",
  },
  {
    title: "功能历史",
    description: "Auto Router 各功能随哪个版本发布，附稳定版 GitHub release 链接。",
    to: "/docs/auto_router/feature_history",
  },
  {
    title: "配置参考",
    description: "complexity_router_config 的每个键及其默认值。",
    to: "/docs/proxy/auto_routing",
  },
]}
/>

## 发布博文

- [Harness 感知路由](https://docs.litellm.ai/blog//blog/auto-router-harness-aware-classification)：Claude Code 与 Codex 的上下文处理、加密的委派任务，以及分类器日志
- [任务中途停滞升级](https://docs.litellm.ai/blog//blog/auto-router-stall-escalation)：请求卡在重试循环时升一个层级
- [Auto Router v2](https://docs.litellm.ai/blog//blog/autorouter-v2)：一个路由器同时覆盖复杂度、语义与自适应路由
- [一键预设与 Test Routing](https://docs.litellm.ai/blog//blog/auto-router-setup-and-testing)
- [节省标签页与按请求分类器成本](https://docs.litellm.ai/blog//blog/auto-router-spend-visibility)
- [分类器上下文与用量基准](https://docs.litellm.ai/blog//blog/auto-router-context-and-benchmarks)
- [影子评估](https://docs.litellm.ai/blog//blog/auto-router-shadow-evaluations)
- [上下文长度与模态路由](https://docs.litellm.ai/blog//blog/auto-router-more-routing-configurations)
