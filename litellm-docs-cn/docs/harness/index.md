---
title: LiteLLM SDK 中的 Agents
slug: /harness
sidebar_label: 概览
description: 用 Python 通过 litellm.agent()（包含在 LiteLLM SDK 中）运行智能体。选择 harness、流式读取结果，并跟踪用量与成本。
---

# LiteLLM SDK 中的 Agents

用 `litellm.agent()` 从 Python 运行 Claude Code、Codex、OpenCode、Pi、Deep Agents 或 Tool Loop。它与 `completion()` 同属一个 `litellm` 包。为每个任务挑选 harness 与模型，流式读取输出，并从结果里读取用量与成本。

从 [Agent 快速上手](./quickstart.md)开始，安装 SDK 和你选定的 harness，然后跑你的第一个任务。

:::info Beta
`litellm.agent()` 目前处于 beta 阶段。API 可能在版本之间发生变化。
:::

把模型调用经 LiteLLM AI 网关路由，各 harness 共享同一把虚拟密钥、同一组模型组与回退机制，并在同一处查看花费

```python title="fix_flaky.py"
import litellm
from litellm import Harness, sandbox

# LITELLM_PROXY_API_BASE 与 LITELLM_PROXY_API_KEY 指向你的网关
result = litellm.agent(
    Harness.CLAUDE_CODE,
    "Find why tests/test_router.py is flaky and fix it.",
    sandbox=sandbox.local("./repo"),
    model="litellm_proxy/claude",  # 网关上的一个模型组
)

print(result.text)
print(result.cost)         # 0.4137
for f in result.files:
    print(f.kind, f.path)  # modified tests/test_router.py
```

`litellm_proxy/` 前缀的语义与 `litellm.completion` 完全一致：请求发往 `LITELLM_PROXY_API_BASE` 指向的网关，虚拟密钥取自 `LITELLM_PROXY_API_KEY`，也可以用你显式传入的 `api_base=` 与 `api_key=`。要把同一个任务换到 Codex 上跑，只需把 `Harness.CLAUDE_CODE` 改成 `Harness.CODEX`。流式输出用 `litellm.agent(..., stream=True)`，异步用 `await litellm.aagent(...)`，多轮任务用 `litellm.agent_session()`。

代理配置、虚拟密钥、如何挑选 harness 以及按 harness 查看花费，见 [配合 LiteLLM AI 网关使用](./gateway.md)。不带前缀时模型会经 LiteLLM SDK 直接调用，见 [模型与路由](./models.md#sdk-mode)。

想在自己的任务上比较不同 harness 与模型，参见[评估 Agent](./evaluation.md)：定义带类型的任务与成功检查，独立试跑多次，比较通过率、成本与耗时。

## 支持的 harness

| Harness | 运行时 | 运行位置 |
|---|---|---|
| [`Harness.CLAUDE_CODE`](./claude_code.md) | Anthropic 的 Claude Code CLI | 你的沙箱 |
| [`Harness.CODEX`](./codex.md) | OpenAI 的 Codex CLI | 你的沙箱 |
| [`Harness.OPENCODE`](./opencode.md) | OpenCode CLI | 你的沙箱 |
| [`Harness.PI`](./pi.md) | Pi 编码智能体 CLI | 你的沙箱 |
| [`Harness.DEEPAGENTS`](./deepagents.md) | LangChain Deep Agents | 你的 Python 进程，工具作用于你的沙箱 |
| [`Harness.TOOL_LOOP`](./tool_loop.md) | LiteLLM 工具调用循环 | 你的 Python 进程，调用你的工具 |

完整能力对照表见 [支持的 harness](./supported.md)。

## 什么是 harness

harness 为你提供一种定义清晰的智能体回合执行方式，具体能力因 harness 而异。`litellm.agent()` 负责启动运行时、向其发送提示词，并把运行时的行为转换为带类型的 Python 事件。Tool Loop 会为你的 Python 函数处理模型工具调用，但不内置文件或 shell 工具

用 `litellm.completion` 你得到的是一次模型调用，循环要自己写；用 harness 你得到的是一个由别人负责维护的成品循环。想让编码智能体在一个仓库或容器里干活，就用 harness；需要对每次模型调用做精确控制时，用 `completion`。

## 工作原理

```mermaid
flowchart LR
    A[your code] -->|litellm.agent| B[litellm]
    B -->|launch + prompts| C[harness runtime<br/>inside sandbox]
    C -->|events| B
    C -->|model calls, session token| D[local model endpoint<br/>per session, on host]
    D -->|virtual key + harness tags| E[LiteLLM AI Gateway]
    E --> F[any provider]
```

每个会话开始时，`litellm.agent()` 会在宿主机上启动一个小型模型端点，并用该运行时自己的 base URL 设置（例如 Claude Code 的 `ANTHROPIC_BASE_URL`）把运行时指向它。运行时会拿到一个仅对该会话有效的随机令牌。端点把每个请求转发给网关，附带你的虚拟密钥并打上 `harness,<name>` 标签。你的虚拟密钥和任何提供商密钥都不会进入沙箱。

Deep Agents 与 Tool Loop 在你的进程内运行，不需要本地端点。Deep Agents 使用 `ChatLiteLLM` 模型，Tool Loop 则调用 `litellm.acompletion()`

## 核心概念

`Harness` 是受支持运行时的枚举。它是一个普通的 `Enum`，传入 `"codex"` 这类字符串会抛出 `TypeError`，并提示你改用 `Harness.CODEX`。

每次调用都必须传 `Sandbox`。CLI harness 在沙箱里运行，但进程内 harness 的 Python 工具跑在你自己的进程里，不会自动受沙箱限制。本版本要求 CLI 运行时的二进制文件已预先安装在沙箱内

`Session` 是一个带沙箱、工作目录与历史记录的存活运行时。`litellm.agent()` 为单回合打开一个会话，结束后即关闭；`litellm.agent_session()` 则让会话跨回合保持打开。

`Event` 是八个冻结 dataclass 之一：`Text`、`Reasoning`、`ToolCall`、`ToolResult`、`FileChange`、`Compaction`、`Approval` 与 `Done`。集合是封闭的，因此用 `match` 语句覆盖它可以做到穷尽。

## 安装

`litellm.agent()` 随常规 `litellm` 包发布，不为它新增任何依赖。你只需安装所用 harness 需要的部分，对照表见 [快速上手](./quickstart.md#1-install)。
