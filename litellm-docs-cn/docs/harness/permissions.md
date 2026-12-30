---
title: litellm.agent() 的权限
sidebar_label: 权限
description: 为 litellm.agent() 选择权限模式，了解各 harness 如何强制执行读取、写入与命令访问。
---

# `litellm.agent()` 的权限

`permissions=` 接受一个模式，各 harness 会据此配置自己的权限行为。默认为 `"full"`。沙箱只限制在它内部运行的操作；Deep Agents 与 Tool Loop 的 Python 工具跑在你的进程里。请只传入可信的函数，并在函数内部强制执行其所需的额外访问规则

| 模式 | 读文件 | 改文件 | shell 与网络 |
|---|:-:|:-:|:-:|
| `"read-only"` | 是 | 否 | 否 |
| `"edit"` | 是 | 是 | 否 |
| `"full"`（默认） | 是 | 是 | 是 |

## 各 harness 的支持情况

如果你要求的模式某个 harness 无法执行，调用会在运行时启动前抛 `CapabilityUnsupported`，绝不会回退到更宽松的模式。

| Harness | `read-only` | `edit` | `full` |
|---|:-:|:-:|:-:|
| `CLAUDE_CODE` | 是 | 是 | 是 |
| `CODEX` | 是 | 否 | 是 |
| `OPENCODE` | 是 | 是 | 是 |
| `DEEPAGENTS` | 是 | 是 | 是 |
| `TOOL_LOOP` | 否 | 否 | 是 |

## 审批

API 还接受 `permissions="ask"` 配合 `on_approval` 回调，或流中的 `Approval` 事件。CLI harness 在本版本中不支持，会抛 `CapabilityUnsupported`；Deep Agents 与 Tool Loop 对自定义 Python 工具支持 ask 模式。依赖它之前先检查 `litellm.agent_capabilities(harness).tool_approval`

```python
from litellm.harness import Approval

def approve(a: Approval) -> bool:
    return a.tool == "bash" and a.input["command"].startswith("pytest")
```

无人应答的请求会被拒绝，回调抛异常的请求同样被拒绝。
