---
title: 用 litellm.agent_eval() 评估智能体
sidebar_label: 评估智能体
description: 用 litellm.agent_eval() 在可重复的任务上对比智能体 harness 与模型，并对成功率、成本与耗时打分。
---

import SinceVersion from '@site/src/components/SinceVersion';

# 用 `litellm.agent_eval()` 评估智能体

<SinceVersion v="1.112.0" />

用 `litellm.agent_eval()` 在你自己的任务上对比智能体 harness 与模型。用 `EvalTask` 定义工作内容及其成功判定，再用 `EvalTarget` 选择 harness 与模型，最后在记分卡中对比通过率、成本和耗时。

## 1. 配置你的 AI 网关

使用一把能调用两个模型组的 [LiteLLM AI 网关](./gateway.md)虚拟密钥（virtual key）。本示例把这两个模型组命名为 `model-a` 和 `model-b`，请替换成你自己的组名。两个目标都使用 Tool Loop，不需要安装 CLI 运行时。

在 Bash 或 Zsh 中，先设置网关的根 URL（不带 `/v1`），运行 `read` 后再输入你的虚拟密钥。终端会隐藏输入内容：

```bash
export LITELLM_PROXY_API_BASE=https://litellm.example.com
export LITELLM_PROXY_API_KEY
read -rs LITELLM_PROXY_API_KEY
```

如果你的密钥管理器已经设置了 `LITELLM_PROXY_API_KEY`，可以跳过 `read` 命令。要对比 Claude Code、Codex 这类 CLI harness，请按[快速上手](./quickstart.md#1-install)安装它们的依赖。

## 2. 定义任务与目标

把下面这份完整示例保存为 `evaluate_agents.py`。

每次评估调用都要选择一个沙箱工厂。本示例使用 `sandbox.local` 来运行可以在你的用户权限下执行的受信任任务。运行器每次尝试都会传给工厂一个全新的临时工作区。

```python title="evaluate_agents.py"
from pathlib import Path

import litellm
from litellm import EvalTarget, EvalTask, Harness, PredicateCheck, sandbox


tasks = [
    EvalTask(
        id="billing-ticket",
        prompt=(
            "Classify this ticket as billing, technical, or sales. "
            "Reply with only the category.\n"
            "Ticket: I was charged twice for my subscription."
        ),
        check=PredicateCheck(
            lambda result: result.text.strip().lower() == "billing"
        ),
    ),
    EvalTask(
        id="technical-ticket",
        prompt=(
            "Classify this ticket as billing, technical, or sales. "
            "Reply with only the category.\n"
            "Ticket: The app crashes whenever I upload a PDF."
        ),
        check=PredicateCheck(
            lambda result: result.text.strip().lower() == "technical"
        ),
    ),
]

targets = [
    EvalTarget(Harness.TOOL_LOOP, "litellm_proxy/model-a", label="model-a"),
    EvalTarget(Harness.TOOL_LOOP, "litellm_proxy/model-b", label="model-b"),
]

report = litellm.agent_eval(
    tasks=tasks,
    targets=targets,
    sandbox=sandbox.local,
    max_concurrency=2,
)

print(report.to_markdown())
Path("scorecard.json").write_text(report.to_json(), encoding="utf-8")
```

`PredicateCheck` 接收智能体的 `Result` 并返回布尔值。你可以检查最终答案、工具调用或结果的其他部分。判定函数可以是同步的，也可以是异步的。

每个目标可以使用不同的 harness、模型和 harness 专属的 `options`。用 label 在记分卡中标识每种组合。任务 ID 与解析后的目标 label 必须唯一。

## 3. 运行对比

在包含 `evaluate_agents.py` 的目录下运行：

```bash
python evaluate_agents.py
```

两个任务、两个目标共产生四次运行。在 `model-a` 与 `model-b` 的汇总里，确认每个目标有两次尝试。一个既返回了预期类别、又以 `done` 停止的目标，会有 `2/2` 的通过记录。`scorecard.json` 可用于你自己的分析。

设置 `trials=3` 可以让每个任务与目标重复三次，本示例随即产生十二次运行。

只有当智能体以 `stop_reason="done"` 停止且判定通过时，这次运行才算通过。判定失败或达到轮次上限会得到 `fail`。配置失败、运行时错误、超时和被取消的智能体运行会产生 `error` 行，其余运行继续进行。智能体没有以 `done` 收尾时，运行器不会评分。取消整个套件会停止执行并触发清理。

## 4. 查看结果

直接读取带类型的汇总或单次运行，无需解析 Markdown：

```python
from litellm import EvalStatus

for summary in report.summaries:
    print(summary.target, summary.pass_rate, summary.cost)

for run in report.runs:
    if run.status is not EvalStatus.PASS:
        print(run.task_id, run.target, run.trial, run.detail)
```

把这段代码加在 `evaluate_agents.py` 中评估调用之后。

通过率等于通过次数除以计划运行次数，其中包含 error。成本总额包含来自失败运行的已知用量。把某个成本总额当作完整数字之前，先检查 `metrics_complete`；值为 false 表示部分用量或成本不可得。

平均耗时涵盖工作区准备、配置、智能体执行、评分和清理。它与套件总时长要分开比较，因为多次运行可能重叠。

智能体成本与评审（judge）成本分列对比。JSON 导出包含结果数据和标识符，但不包含认证配置、Python 可调用对象和原始事件。

运行器会在模型请求上附加 `agent_eval_suite`、`agent_eval_run`、`agent_eval_task`、`agent_eval_target` 和 `agent_eval_trial` 元数据。传入 `metadata={"experiment": "support-routing"}` 可以加上你自己的标签。借助这些标识符，可以在现有的网关日志中关联请求。花费日志落库需要网关已有的数据库配置。

## 异步执行

在异步函数或 notebook 中，用 `aagent_eval()` 配合相同的任务与目标：

```python
report = await litellm.aagent_eval(
    tasks=tasks,
    targets=targets,
    sandbox=sandbox.local,
    max_concurrency=2,
)

print(report.to_markdown())
```

## 用模型给写作或研究类任务评分

用 `JudgeCheck` 按评分细则（rubric）打分。选择一个支持 JSON 输出的评审模型。评审会收到任务提示词、答案和上报的文件改动，以及你的评分细则。它可以给文件 diff 打分，但不能读取工作区里的其他文件。

```python
from litellm import EvalTask, JudgeCheck

writing_task = EvalTask(
    id="support-reply",
    prompt=(
        "Write a reply to a customer who was charged twice. "
        "Explain that support will investigate without promising a refund."
    ),
    check=JudgeCheck(
        model="litellm_proxy/judge",
        rubric=(
            "The reply acknowledges the duplicate charge, gives a clear next "
            "step and does not guarantee a refund."
        ),
        timeout=30,
    ),
)
```

把 `writing_task` 加进 `tasks`，并允许你的虚拟密钥调用 `judge` 模型组。除了智能体运行之外，还要为这些调用预留预算。

评审给出有效的否定结论会得到 `fail`。评审请求失败或结论无效会得到 `error`。

## 评估会改动文件的任务

任务需要初始文件时，把项目目录作为 `workspace` 传入。每次尝试都会拿到一份副本，智能体在副本上修改，运行器会排除 `.git` 元数据，让 Git 状态与源目录互不影响。

`workspace` 必须是真实目录。运行器在创建沙箱之前会拒绝复制项目中的符号链接，包括项目内部的链接和失效链接；用作工作区根目录的符号链接同样会被拒绝。

创建一个带 bug 的 `calculator/calc.py`：

```python title="calculator/calc.py"
def add(a, b):
    return a - b
```

用下面的示例替换 `evaluate_agents.py` 中的任务与目标。先按[快速上手](./quickstart.md#1-install)安装 CLI 运行时，并使用你的密钥可用的模型组。

```python
from pathlib import Path

from litellm import CommandCheck, EvalTarget, EvalTask, Harness

tasks = [
    EvalTask(
        id="fix-calculator",
        prompt="Fix calc.py so add(a, b) returns the sum of a and b.",
        workspace=Path(__file__).resolve().parent / "calculator",
        check=CommandCheck(
            [
                "python",
                "-c",
                "from calc import add; "
                "assert add(2, 3) == 5; "
                "assert add(-2, 2) == 0",
            ],
            timeout=30,
        ),
    ),
]

targets = [
    EvalTarget(Harness.CLAUDE_CODE, "litellm_proxy/claude"),
    EvalTarget(Harness.CODEX, "litellm_proxy/gpt"),
]
```

用 `CommandCheck` 在智能体结束后于同一个沙箱里运行评分命令，退出码为 0 即通过。本示例把断言放在评估脚本里、复制出的项目之外。用任务的 `setup` 命令可以在智能体启动前安装依赖。

Tool Loop 没有内置文件或 shell 工具。本示例请使用编码类 harness。调用方提供的 Python 工具在 SDK 进程内以该进程的权限执行。

## 选择沙箱与执行限制

两个评估函数都要求显式传入 `sandbox` 工厂。可以在你的用户权限下运行的受信任任务，传 `sandbox=sandbox.local` 即可；CLI harness 则建议用容器隔离运行时及其依赖。

用容器执行时，传入一个接收每次尝试全新工作区的工厂：

```python
from litellm import sandbox

report = litellm.agent_eval(
    tasks=tasks,
    targets=targets,
    sandbox=lambda workspace: sandbox.docker(
        "my-eval-runtime:latest",
        mounts={str(workspace): "/workspace"},
        workdir="/workspace",
    ),
)
```

把 `my-eval-runtime:latest` 换成你自己构建的镜像，其中要包含所需的 CLI 运行时和项目依赖。Docker 必须处于运行状态。沙箱契约见[沙箱](./sandboxes.md)。

| 选项 | 默认值 | 含义 |
|---|---|---|
| `sandbox` | 必填 | 工厂，接收每次尝试的全新工作区并返回一个沙箱 |
| `trials` | `1` | 每个任务与目标的独立尝试次数 |
| `max_concurrency` | `1` | 并发尝试数，包括配置与评分 |
| `timeout` | `300` | 每次智能体执行允许的秒数 |
| `setup_timeout` | `120` | 每次尝试的配置阶段允许的秒数 |
| `CommandCheck.timeout` | `30` | 评分命令允许的秒数 |
| `JudgeCheck.timeout` | `30` | 评审请求允许的秒数 |
| `max_turns` | `None` | 智能体已有的轮次上限，按工具调用事件计数而非模型调用 |

运行器会在每次尝试后关闭沙箱并删除临时工作区。文件改动和判定详情可在记分卡里查看，或导出为 JSON。

## 排查一次运行

| 现象 | 下一步 |
|---|---|
| 导入 `agent_eval` 失败 | 该 API 尚未发布。等某个版本包含它之后，再运行这些示例。 |
| 缺少某个 CLI 运行时 | 在本地环境或容器镜像中安装该 harness。 |
| 工作区报错提到符号链接 | `workspace` 使用真实目录，并把链接替换成任务所需的文件或目录。 |
| 网关拒绝了某个目标 | 检查它的模型组名称，以及虚拟密钥允许的模型。 |
| 运行超时 | 查看停止原因和判定详情，再相应调整执行或评分的超时时间。 |
| 智能体跑完了但运行失败 | 检查评分结果。智能体回合正常结束不代表任务成功。 |

带类型的评估输入与输出见 [API 参考](./api_reference.md#evaluations)。
