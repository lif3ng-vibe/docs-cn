---
title: litellm.agent() 的工具与技能
sidebar_label: 工具与技能
description: 配置调用 litellm.agent() 时 harness 可用的内置工具、自定义工具与技能。
---

# `litellm.agent()` 的工具与技能

## 关闭内置工具

```python
litellm.agent(Harness.CLAUDE_CODE, task, sandbox=box, model="litellm_proxy/coder", disable_tools=["web_search", "bash"])
```

使用[事件](./events.md#tool-names)里的归一化名称。Codex 无法过滤自己的内置工具，因此在该 harness 上会抛 `CapabilityUnsupported`。

## 自定义工具

Deep Agents 与 Tool Loop 支持自定义 Python 工具。它们就是在你的进程内运行的普通函数

```python
from typing import Literal

def lookup_owner(path: str) -> str:
    """Return the CODEOWNERS entry for a file path."""
    return codeowners.match(path)

async def open_ticket(title: str, body: str, severity: Literal["low", "high"]) -> str:
    """File a ticket in the tracker. Returns the ticket URL."""
    return await tracker.create(title=title, body=body, severity=severity)

litellm.agent(
    Harness.DEEPAGENTS,
    "Triage the failing test and file a ticket.",
    tools=[lookup_owner, open_ticket],
    sandbox=box,
    model="litellm_proxy/coder",
)
```

类型注解与 docstring 会成为工具的 schema。同步函数在 worker 线程中运行，异步函数会被 await。给 Claude Code、Codex、OpenCode 或 Pi 传 `tools=` 会抛 `CapabilityUnsupported`

## 技能

技能是一个包含 `SKILL.md` 及其所需文件的本地文件夹。传入文件夹路径，适配器会把每个文件夹复制到运行时查找技能的位置。

```python
litellm.agent(Harness.CLAUDE_CODE, "Ship the fix.", sandbox=box, model="litellm_proxy/coder", skills=["./skills/release-checklist"])
```

| Harness | 安装位置 |
|---|---|
| `CLAUDE_CODE` | 工作目录下的 `.claude/skills/<name>/` |
| `CODEX` | `$CODEX_HOME/skills/<name>/` |
| `OPENCODE` | 工作目录下的 `.opencode/skill/<name>/` |
| `DEEPAGENTS` | 直接传给智能体 |
| `TOOL_LOOP` | 不支持 |

技能在会话启动时复制一次。
