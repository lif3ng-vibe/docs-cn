---
title: Tool Loop
sidebar_label: Tool Loop
---

# Tool Loop

`Harness.TOOL_LOOP` 在你的 Python 进程内运行一个最小的工具调用循环：调用 `litellm.acompletion()`、按你的 Python 函数签名校验工具参数、执行函数，再把结果回传给模型，直到它给出最终答案

## 安装

Tool Loop 只需要常规 `litellm` 包，没有额外的包或运行时二进制要装

## 使用你自己的 Python 工具

在 `tools=` 传入同步或异步 Python 函数，类型注解与 docstring 定义各工具的 schema。Tool Loop 在 worker 线程中运行同步函数，并 await 异步函数

```python
from typing import Literal

import litellm
from pydantic import BaseModel

from litellm import Harness, sandbox

def search_code(query: str, path: str = ".") -> list[str]:
    """Find matching lines in the repository."""
    ...

def read_file(path: str) -> str:
    """Read a text file from the repository."""
    ...

class Review(BaseModel):
    summary: str
    verdict: Literal["approve", "request_changes"]
    findings: list[str]

result = litellm.agent(
    Harness.TOOL_LOOP,
    "Review the changes in this repository. Search for relevant code, read files as needed, and return your findings.",
    sandbox=sandbox.local("./repo"),
    model="litellm_proxy/coder",
    tools=[search_code, read_file],
    output=Review,
)

print(result.output)
```

工具异常、未知工具名与非法参数会作为工具错误返回给模型，模型可以据此自我纠正或解释问题。工具调用按顺序执行

你的函数在运行 LiteLLM 的 Python 进程中执行，不在沙箱内。沙箱参数是通用智能体 API 的一部分所以要传，但文件或网络边界要靠你的工具自行强制

## 配合 LiteLLM AI 网关

网关模型组加 `litellm_proxy/` 前缀即可。请求走 LiteLLM 的 Chat Completions API 并携带 `harness,tool_loop` 标签；虚拟密钥由运行 Tool Loop 的 Python 进程使用

```python
result = litellm.agent(
    Harness.TOOL_LOOP,
    "Find the owner of the authentication module and summarize their recent changes.",
    sandbox=sandbox.local("./repo"),
    model="litellm_proxy/coder",
    tools=[search_code, read_file],
    metadata={"task": "code-review"},
)
```

不带前缀时，Tool Loop 经 LiteLLM SDK 调用提供商。用 `api_key=` 与 `api_base=` 传提供商凭据，或使用标准的提供商环境变量

## Completion 选项

用 `ToolLoopOptions` 给每次 `litellm.acompletion()` 调用附加关键字参数；harness 托管的模型与路由取值优先于 `completion_kwargs` 里的值

```python
import litellm
from litellm import Harness, ToolLoopOptions, sandbox

result = litellm.agent(
    Harness.TOOL_LOOP,
    "Summarize the latest changes.",
    sandbox=sandbox.local("./repo"),
    model="litellm_proxy/coder",
    tools=[search_code, read_file],
    options=ToolLoopOptions(
        completion_kwargs={"temperature": 0.2, "reasoning_effort": "high"}
    ),
)
```

`ToolLoopOptions` 是冻结的，默认空映射。循环支持经 `output=` 传 Pydantic 模型的结构化输出、`permissions="ask"` 审批，以及经 `session.history()` 的 OpenAI 格式对话历史

## 权限与限制

Tool Loop 支持 `permissions="full"` 与 `permissions="ask"`。ask 模式下，每次自定义工具调用都要经 `on_approval` 或流中的 `Approval` 事件审批

Tool Loop 不提供内置文件或 shell 工具、技能、会话恢复与 `disable_tools=`；任务需要的函数请在 `tools=` 里自行传入
