---
title: 用 Lens CLI 对比模型、运行框架与智能体
sidebar_label: CLI 演练
description: 在你自己的任务上评估模型、运行框架与自定义智能体。
slug: /proxy/lens/cli
---

# 用 Lens CLI 对比模型、运行框架与智能体

在你自己的任务上评估模型、运行框架（harness）与自定义智能体。

![一次真实的 Lens CLI 运行，带有 Lens 原生标志以及每个模型和运行框架的进度](/img/lens/cli/progress.webp)

一次真实运行的过程。下面的演练使用它自己的任务集和配置

{/* keep-version-note: This tutorial targets an unreleased Lens CLI and LiteLLM agent-evaluation preview, not a published package. */}

:::info 预览

本演练需要支持 LiteLLM 智能体评估的私有 CLI 预览版；目前尚未提供公开的软件包版本

:::

## 1. 连接你的模型与智能体

使用一个已有的预览环境，以及一台[已启用 Lens 的 LiteLLM 网关](./deployment/litellm.md)。确认 `lens run --help` 的输出中列出 `--trials`。本示例对比 Tool Loop 和 Codex，因此 PATH 中还必须能找到 `codex` 可执行文件

```bash
lens run --help
codex --version
```

把 <a href="/examples/lens-cli/evals.py" download>evals.py</a> 和 <a href="/examples/lens-cli/tasks.csv" download>tasks.csv</a> 下载到同一个目录。这份配置包含真实的模型调用、明确的通过检查，以及一个自定义的 `EvalAgent`

设置好网关根地址（不带 `/v1`），并把 `model-a` 和 `model-b` 替换为你网关 **Model Management** 页面上精确的 **Public Model Name** 取值。在 Bash 或 Zsh 中，输入一个有权调用这些模型的虚拟密钥（virtual key）：

```bash
export LITELLM_PROXY_API_BASE="https://gateway.example.com"
read -rs LITELLM_PROXY_API_KEY
export LITELLM_PROXY_API_KEY
export LENS_MODEL_A="litellm_proxy/model-a"
export LENS_MODEL_B="litellm_proxy/model-b"
```

这份配置会通过 Tool Loop 和 Codex 对比这两个模型，外加你的自定义智能体：

```python
targets = [
    EvalTarget(Harness.TOOL_LOOP, MODEL_A, label="fast/tool_loop"),
    EvalTarget(Harness.CODEX, MODEL_A, label="fast/codex"),
    EvalTarget(Harness.TOOL_LOOP, MODEL_B, label="accurate/tool_loop"),
    EvalTarget(Harness.CODEX, MODEL_B, label="accurate/codex"),
    MyAgent("my-agent"),
]
```

把下载文件中的 `MyAgent.run` 替换为你自己智能体的执行代码。每次尝试的状态要保存在 `run` 内部，因为多次尝试可能并发运行。当某个网关别名没有本地价格映射时，自定义智能体会保留它的回答和用量，并把成本报告为未知。其他[受支持的运行框架](/docs/harness)还包括 Claude Code、OpenCode、Pi 和 Deep Agents，它们各自带有自己的运行时依赖

## 2. 用每份配置跑相同的任务

在下载目录中运行：

```bash
lens run tasks.csv --config evals.py --trials 2
```

三张支持工单会在四个模型/运行框架组合以及你的自定义智能体上各运行两次：共 30 次尝试，API 费用照常产生。请根据你智能体的实际工作调整任务和成功检查

![录得的 Lens CLI 预览报告，对比各模型与运行框架的结果](/img/lens/cli/results.webp)

另取一套任务集录得的预览报告。示例下载使用的是上面的配置；你的结果取决于你的任务、模型和智能体

## 3. 对比质量、成本与失败

在按成本或延迟做选择之前，先读懂 **PASS**、**FAIL** 和 **ERR**。推荐结果会在与最高通过率相差五个百分点以内、指标完整且至少通过一例的配置中，选出每个通过用例成本最低的那个

![录得的 Lens CLI 预览图表，对比成本与通过率](/img/lens/cli/cost-quality.webp)

越靠上、越靠左，代表花更少的钱通过更多用例。在更改默认选择之前，先检查失败案例。做决策时应使用更大、更具代表性的数据集

## 4. 在 Lens 中打开录得的调用

让这次对比经由你已启用 Lens 的网关发出，以捕获模型调用，然后打开 **Lens > Traces**，查看最近的请求、提示词、响应和花费。完整的智能体与工具轨迹需要[智能体追踪配置](./first-trace.md)；CLI 会把报告保存在 `.lens/runs` 中，而不会上传

![Lens Traces 界面示例，用于打开一次运行并查看其详情](/img/lens/traces-list-demo.png)

Lens UI 示例截图，并非上文对比中的追踪记录

### 把网关数据集带入下一次运行

在 Lens 的 **Developer**（开发者）视图中，打开 **Datasets**，进入你的数据集，选定一个固定修订版，然后点击 **Export JSONL**。把它保存为 `dataset.jsonl`，与示例文件放在同一目录

下载 <a href="/examples/lens-cli/dataset_to_csv.py" download>dataset_to_csv.py</a>，然后运行：

```bash
python dataset_to_csv.py && \
  lens run gateway-tasks.csv --config evals.py --trials 2
```

转换器会保留消息、预期结果和完整的用例元数据。这个分类器把对话当作提示词文本读取，并要求提供预期的支持工单类别。先在 Lens 中修正未评分的用例，导出新的修订版后再重试。对于其他智能体任务，请重新接好你的工具和状态，并替换指令与通过检查。在对比各配置期间，修订版要保持固定
