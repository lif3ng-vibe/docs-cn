---
title: litellm.agent() 的结构化输出
sidebar_label: 结构化输出
description: 向 litellm.agent() 传入 Pydantic 模型，校验最终答案并从结果中读取带类型的数据。
---

# `litellm.agent()` 的结构化输出

把 Pydantic 模型作为 `output=` 传入。运行时照常工作，最终答案会被校验进 `result.output`。

```python
from typing import Literal
from pydantic import BaseModel

class Review(BaseModel):
    verdict: Literal["approve", "request_changes"]
    issues: list[str]

r = litellm.agent(
    Harness.CLAUDE_CODE,
    "Review the staged diff.",
    output=Review,
    permissions="read-only",
    sandbox=box,
    model="litellm_proxy/coder",
)
r.output.verdict  # "request_changes"
```

| Harness | schema 的执行方式 |
|---|---|
| `CLAUDE_CODE` | 指示模型以一个符合 schema 的 JSON 对象作答，然后校验 |
| `CODEX` | Codex 原生的 `--output-schema` |
| `OPENCODE` | 指示模型以一个符合 schema 的 JSON 对象作答，然后校验 |
| `DEEPAGENTS` | `create_deep_agent(response_format=Review)` |
| `TOOL_LOOP` | `litellm.acompletion(response_format=Review)` |

校验失败时调用会抛 `OutputInvalid`。异常携带 `.raw`（模型原文）与 `.result`（回合的其余部分），工作不会丢失。
