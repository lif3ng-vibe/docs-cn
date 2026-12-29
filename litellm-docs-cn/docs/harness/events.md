---
title: litellm.agent() 的流式事件
sidebar_label: 事件
description: 了解 litellm.agent() 流式输出的规范化事件：输出文本、工具调用、审批与回合完成。
---

# `litellm.agent()` 的流式事件

`litellm.agent(..., stream=True)` 产出八种事件。每个适配器把自己运行时的原生事件翻译成它们。

```python
from litellm.harness import (
    Text, Reasoning, ToolCall, ToolResult, FileChange, Compaction, Approval, Done,
)

for event in litellm.agent(Harness.CLAUDE_CODE, "Add type hints to utils.py", sandbox=box, model="litellm_proxy/coder", stream=True):
    match event:
        case Text(delta=d):
            print(d, end="")
        case Reasoning():
            pass
        case ToolCall(name=name, input=args):
            log.info("tool %s %s", name, args)
        case ToolResult(is_error=True, output=out):
            log.warning("tool failed: %s", out)
        case ToolResult():
            pass
        case FileChange(kind=kind, path=path):
            changed.append(path)
        case Compaction():
            pass
        case Approval() as a:
            a.allow() if a.tool == "read" else a.deny("read-only review")
        case Done(cost=cost):
            print(f"\n${cost:.4f}")
```

这个 `match` 没有写 `case _`：`Event` 是封闭联合，mypy 与 pyright 都能判定其穷尽性。

| 事件 | 字段 | 说明 |
|---|---|---|
| `Text` | `delta` | 助手文本，流式输出。 |
| `Reasoning` | `delta` | 仅当模型与 harness 都支持时才有。 |
| `ToolCall` | `id`, `name`, `native_name`, `input`, `builtin` | 你自己的 `tools=` 时 `builtin` 为 `False`。 |
| `ToolResult` | `id`, `output`, `is_error` | 与 `ToolCall.id` 配对。 |
| `FileChange` | `path`, `kind`, `diff` | `kind` 为 `"created"`、`"modified"` 或 `"deleted"`；`diff` 是 256 KB 以内文本文件的统一 diff，否则为 `None`。 |
| `Compaction` | `tokens_before`, `tokens_after` | 运行时对自己的历史做了摘要压缩。 |
| `Approval` | `tool`, `input`, `allow()`, `deny(reason)` | 仅来自支持工具审批的 harness。 |
| `Done` | `result`, `usage`, `cost`, `stop_reason` | 永远是最后一个事件，且恰好出现一次。 |

`FileChange` 事件来自每回合前后两次沙箱快照的差分，因此即使运行时没有把编辑报告为工具调用，改动也会出现。

## 工具名称 {#tool-names}

做同一件事的内置工具在所有 harness 上共享同一个 `name`，UI 代码不必按运行时分支处理。`native_name` 始终保留运行时的原始名称。

| `name` | Claude Code | Codex | OpenCode | Pi | Deep Agents | Tool Loop |
|---|---|---|---|---|---|---|
| `read` | `Read` | | `read` | `read` | `read_file` | |
| `write` | `Write` | | `write` | `write` | `write_file` | |
| `edit` | `Edit` | | `edit` | `edit` | `edit_file` | |
| `bash` | `Bash` | command execution | `bash` | `bash`, `powershell` | `execute` | |
| `glob` | `Glob` | | `glob` | `find` | `glob` | |
| `grep` | `Grep` | | `grep` | `grep` | `grep` | |
| `ls` | `LS` | | `list` | `ls` | `ls` | |
| `web_search` | `WebSearch` | web search | `webfetch` |  | | |

不在上表中的工具在 `name` 里保留原生名称。

## 流结果

```python
stream = litellm.agent(Harness.OPENCODE, prompt, sandbox=box, model="litellm_proxy/coder", stream=True)
for event in stream:
    render(event)
result = stream.result  # 与 Done 事件携带的 Result 相同
```
