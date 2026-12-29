---
title: litellm.agent() 支持的 harness
sidebar_label: 支持的 harness
description: 查看 litellm.agent() 支持哪些 harness，并比较各 harness 的运行时、会话与工具能力。
---

# `litellm.agent()` 支持的 harness

本版本支持六个 harness。每个都通过自己的编程接口驱动，绝不靠解析终端输出

```python
from enum import Enum

class Harness(Enum):
    CLAUDE_CODE = "claude_code"
    CODEX = "codex"
    OPENCODE = "opencode"
    PI = "pi"
    DEEPAGENTS = "deepagents"
    TOOL_LOOP = "tool_loop"
```

`Harness` 是普通的 `Enum`。`StrEnum` 成员会与其字符串相等，从而放过 `"codex"`；所以 `litellm.agent()` 与其他入口都用 `isinstance(harness, Harness)` 校验，不满足即抛 `TypeError`。

## 能力对照

| 能力 | Claude Code | Codex | OpenCode | Pi | Deep Agents | Tool Loop |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| 任意网关模型组 | 是 | 是 | 是 | 是 | 是 | 是 |
| 成本追踪 | 是 | 是 | 是 | 是 | 是 | 是 |
| 技能 | 是 | 是 | 是 | 是 | 是 | 否 |
| 结构化输出 | 是 | 是 | 是 | 是 | 是 | 是 |
| 挂起与恢复 | 是 | 是 | 是 | 是 | 是 | 否 |
| 内置工具过滤（`disable_tools=`） | 是 | 否 | 是 | 是 | 是 | 否 |
| 自定义 Python 工具（`tools=`） | 否 | 否 | 否 | 否 | 是 | 是 |
| 历史（`s.history()`） | 否 | 否 | 否 | 否 | 是 | 是 |
| 权限模式 | `read-only`, `edit`, `full` | `read-only`, `full` | `read-only`, `edit`, `full` | `read-only`, `edit`, `full` | `read-only`, `edit`, `full` | `ask`, `full` |

本版本中 CLI harness 不支持 `permissions="ask"` 交互审批。向 harness 要求它不支持的能力会在运行时启动前抛 `CapabilityUnsupported`，绝不会回退到更宽松的模式。同一张表也可以从代码读取。

```python
caps = litellm.agent_capabilities(Harness.CODEX)
caps.tool_filtering     # False
caps.permission_modes   # frozenset({'read-only', 'full'})
```

## 各自的驱动方式

| Harness | 驱动方式 | 与模型的对话协议 | 运行位置 | 沙箱内需要 |
|---|---|---|---|---|
| `CLAUDE_CODE` | `claude -p --output-format stream-json` | Anthropic Messages | 沙箱 | `claude` |
| `CODEX` | `codex exec --json` | OpenAI Responses | 沙箱 | `codex` |
| `OPENCODE` | `opencode run --format json` | OpenAI Chat Completions | 沙箱 | `opencode` |
| `PI` | `pi --mode json` | OpenAI Chat Completions | 沙箱 | `pi` |
| `DEEPAGENTS` | `deepagents` Python API | LangChain 对话模型 | 你的进程 | 无 |
| `TOOL_LOOP` | LiteLLM 工具循环 | OpenAI Chat Completions | 你的进程 | 无 |

本版本不代装运行时二进制：请放进沙箱镜像，`sandbox.local` 则放进你的 `PATH`。二进制缺失时抛 `HarnessInstallFailed` 并指明缺的是哪个。

每个 harness 都接受一个专属的类型化选项类，用于只对它有意义的设置；传其他 harness 的选项会抛 `OptionsMismatch`。

```python
from litellm import Harness, CodexOptions

litellm.agent(
    Harness.CODEX, task, sandbox=box,
    options=CodexOptions(reasoning_effort="high"),
)
```
