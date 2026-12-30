---
title: litellm.agent() API 参考
sidebar_label: API 参考
description: 查阅 litellm.agent() 及其异步与会话变体的 Python 函数、选项与返回类型。
---

# `litellm.agent()` API 参考

各入口函数都挂在顶层 `litellm` 模块上，与 `litellm.completion` 并列。每个入口都有一个加 `a` 前缀的异步版本。

```python
import litellm
from litellm import (
    Harness,
    ClaudeCodeOptions,
    CodexOptions,
    OpenCodeOptions,
    PiOptions,
    DeepAgentsOptions,
    ToolLoopOptions,
    sandbox,
)
from litellm.harness import Text, ToolCall, FileChange, Done, Result, State
```

## 函数

| 函数 | 异步 | 返回值 |
|---|---|---|
| `litellm.agent(harness, prompt, *, sandbox, **options)` | `aagent` | `Result` |
| `litellm.agent(harness, prompt, *, sandbox, stream=True, **options)` | `aagent(..., stream=True)` | `EventStream` |
| `litellm.agent_session(harness, *, sandbox, **options)` | `aagent_session` | `Session` |
| `litellm.agent_resume(state, *, sandbox)` | `aagent_resume` | `Session` |
| `litellm.agent_capabilities(harness)` | | `Capabilities` |
| `litellm.agent_eval(tasks, targets, *, sandbox, **options)` | `aagent_eval` | `EvalScorecard` |

## 评估

评估所需的输入与输出类型都可以从顶层包导入。配置方法与完整演练见[评估 Agent](./evaluation.md)。该 API 依赖尚未发布的 SDK 实现，追踪于 [#52143](https://github.com/BerriAI/litellm/issues/52143)。

```python
from litellm import (
    CommandCheck,
    EvalScorecard,
    EvalStatus,
    EvalTarget,
    EvalTask,
    JudgeCheck,
    PredicateCheck,
)
```

| 类型 | 字段 |
|---|---|
| `EvalTask` | `id`、`prompt`，必填 `check`，可选 `workspace`、`files`、`setup` |
| `EvalTarget` | `harness`、`model`，可选 `label`、harness 专属的 `options`、自定义 `tools` |
| `CommandCheck` | 参数序列 `command`，可选 `timeout=30` |
| `PredicateCheck` | 同步或异步布尔 `predicate`，接收 Agent 的 `Result` |
| `JudgeCheck` | `rubric`、显式指定的裁判 `model`，可选 `timeout=30` |
| `EvalScorecard` | `suite_id`、`runs`，派生的 `summaries`、`to_markdown()`、`to_json()` |
| `EvalRun` | `run_id`、`task_id`、`target`、从 1 起计的 `trial`、`status`，可选的 Agent `result`、可选 `check`、`duration`、`detail` |
| `EvalStatus` | `PASS`、`FAIL`、`ERROR` |

`agent_eval()` 与 `aagent_eval()` 都要求仅限关键字形式的 `sandbox` 参数。传入类型为 `Callable[[Path], Sandbox]` 的工厂；运行器会为每次尝试用一个全新的临时工作区调用它。对可信任务，可用 `sandbox=sandbox.local` 以你当前用户的权限运行。

可选参数包括 `trials=1`、`max_concurrency=1`、`max_turns=None`、`timeout=300`、`setup_timeout=120`、`metadata`、`api_base` 和 `api_key`。

只有当 Agent 结果的 `stop_reason="done"` 且其检查通过时，该次运行才算通过。汇总通过率的分母包含出错行。Agent 与裁判的用量和成本分开统计，指标不完整时带 `metrics_complete=False`。

## 选项

所有选项均为仅限关键字参数，只有 `sandbox` 是必填。

```python
def agent(
    harness: Harness,
    prompt: str,
    *,
    sandbox: Sandbox,
    model: str | None = None,                # "litellm_proxy/<group>" 走网关，否则为任意 LiteLLM 模型
    api_key: str | None = None,              # 网关虚拟密钥，SDK 模式下为提供商密钥
    api_base: str | None = None,             # 网关根地址（不带 /v1），SDK 模式下为提供商地址
    stream: bool = False,
    instructions: str | None = None,
    tools: Sequence[Callable[..., Any]] = (),
    skills: Sequence[str | os.PathLike] = (),
    disable_tools: Sequence[str] = (),
    permissions: Literal["read-only", "ask", "edit", "full"] = "full",
    on_approval: Callable[[Approval], bool | Awaitable[bool]] | None = None,
    output: type[BaseModel] | None = None,
    max_turns: int | None = None,
    timeout: float | None = None,
    metadata: Mapping[str, Any] | None = None,   # 以 x-litellm-spend-logs-metadata 发送
    options: (
        ClaudeCodeOptions
        | CodexOptions
        | OpenCodeOptions
        | PiOptions
        | DeepAgentsOptions
        | ToolLoopOptions
        | None
    ) = None,
    install: bool = False,                   # 运行时必须已装进沙箱
) -> Result | EventStream: ...
```

## `Result`

```python
@dataclass(frozen=True)
class Result:
    text: str
    output: BaseModel | None
    files: list[FileChange]
    events: list[Event]
    usage: Usage            # input_tokens, output_tokens, calls, total_tokens
    cost: float
    stop_reason: Literal["done", "max_turns", "timeout", "cancelled", "runtime_error"]
    session_id: str
```

## `Session`

| 成员 | 说明 |
|---|---|
| `cost: float` | 跨回合累计的花费 |
| `run(prompt)` / `arun(prompt)` | 执行一个回合，返回 `Result` |
| `stream(prompt)` / `astream(prompt)` | 执行一个回合，返回 `EventStream` |
| `history()` | 以 OpenAI 格式消息返回运行时的对话记录（Deep Agents 与 Tool Loop） |
| `detach()` | 挂起运行时并保留沙箱，返回 `State` |
| `stop()` | 停止运行时但保持可恢复，返回 `State` |
| `close()` / `aclose()` | 停止会话拥有的所有资源 |

## `EventStream`

`Event` 的迭代器（`aagent(..., stream=True)` 返回异步迭代器）。耗尽后 `.result` 保存 `Result`。

## `State`

`state.dumps()` 返回 `bytes`，`State.loads(data)` 返回一个 `State`，`state.harness` 标明它属于哪个 harness。其中不含任何凭据。

## `Capabilities`

```python
@dataclass(frozen=True)
class Capabilities:
    structured_output: bool
    tool_approval: bool
    tool_filtering: bool
    history: bool
    custom_tools: bool
    skills: bool
    resume: bool
    permission_modes: frozenset[str]
```
