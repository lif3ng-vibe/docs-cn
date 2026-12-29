---
title: litellm.agent() 的会话
sidebar_label: 会话
description: 使用 litellm.agent_session() 让工作目录与对话历史跨多个智能体回合保持存活。
---

# `litellm.agent()` 的会话

会话让工作目录与对话历史跨回合保持存活。`litellm.agent()` 为单回合创建会话，结束后关闭；需要多回合时用 `litellm.agent_session()`

## 多回合

```python
with litellm.agent_session(Harness.CODEX, sandbox=box, model="litellm_proxy/coder") as s:
    s.run("Install dev deps.")
    s.run("Run the router unit tests and summarize failures.")
    r = s.run("Fix the first failure. Keep the diff small.")
    print(s.cost)  # 跨所有回合的累计值
```

传给 `agent_session()` 的选项作用于每个回合。

## 结束会话

| 方法 | 运行时 | 沙箱 | 可恢复 |
|---|---|---|---|
| `s.close()` | 已停止 | 会话自建则关闭 | 否 |
| `s.detach()` 返回 `State` | 挂起 | 保持运行 | 是 |
| `s.stop()` 返回 `State` | 已停止 | 会话自建则关闭 | 是 |

离开 `with` 块时会调用 `close()`，除非你已经调用过 `detach()` 或 `stop()`。沙箱是你自己传入的，则归你所有。

## 跨进程

对支持恢复的 harness，`State` 保存 harness、其原生会话 id、工作目录与模型，永不保存凭据。`state.dumps()` 返回可存到任意位置的 bytes

```python title="app.py"
from litellm import Harness
from litellm.harness import State

@app.post("/chat/{chat_id}")
async def chat(chat_id: str, msg: str):
    raw = await redis.get(f"harness:{chat_id}")
    box = sandbox.docker("my-agents:latest", name=f"chat-{chat_id}")

    if raw:
        s = await litellm.aagent_resume(State.loads(raw), sandbox=box)
    else:
        s = await litellm.aagent_session(Harness.CLAUDE_CODE, sandbox=box, model="litellm_proxy/coder")

    async with s:
        r = await s.arun(msg)
        await redis.set(f"harness:{chat_id}", (await s.adetach()).dumps())
    return {"text": r.text, "cost": r.cost}
```

状态来自其他 harness 或无法读取时，`agent_resume()` 会抛 `StateIncompatible`。Tool Loop 不支持恢复

## 历史

```python
messages = s.history()  # OpenAI 格式消息
```

本版本中 Deep Agents 与 Tool Loop 支持历史。其余 harness 上 `history()` 会抛 `CapabilityUnsupported`。Tool Loop 在同一会话内停止再启动后仍保留其 OpenAI 格式消息，但不支持挂起再恢复
