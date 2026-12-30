---
title: litellm.agent() 的错误
sidebar_label: 错误
description: 识别 litellm.agent() 抛出的各类异常，区分配置错误与时间、回合限制——后者会保留已完成的部分结果。
---

# `litellm.agent()` 的错误

配置问题会抛异常。你设置的限制（如 `timeout`、`max_turns`）会结束本回合并返回带 `stop_reason` 的 `Result`，已完成的部分工作得以保留。

下表中除 `TypeError` 与 `ValueError` 外，其余异常都是 `litellm.harness.HarnessError` 的子类。

| 异常 | 触发条件 | 抛出时机 |
|---|---|---|
| `TypeError` | `harness` 不是 `Harness` 成员。错误信息会提示你可能想用的成员 | 调用时 |
| `ValueError` | `litellm_proxy/` 模型未提供网关 base URL 或密钥 | 调用时 |
| `CapabilityUnsupported` | harness 做不到你要求的操作，例如 Codex 上的 `permissions="edit"`、Claude Code 上的 `tools=` | 运行时启动前 |
| `OptionsMismatch` | 传了其他 harness 的选项，或传了 LiteLLM 托管的原生配置键 | 调用时 |
| `HarnessInstallFailed` | 运行时二进制不在沙箱 `PATH` 上，或 Deep Agents 的依赖未安装 | 会话启动 |
| `SandboxError` | 沙箱启动、执行命令或访问宿主机失败 | 任意时刻 |
| `SessionClosed` | 对已关闭或已挂起的会话执行回合 | 回合开始 |
| `StateIncompatible` | `agent_resume()` 传入来自其他 harness 的状态或无法读取的版本 | 恢复时 |
| `OutputInvalid` | 最终答案未通过 `output=` 校验 | 回合结束 |

## 停止原因

| `stop_reason` | 含义 |
|---|---|
| `"done"` | 运行时完成了本回合 |
| `"max_turns"` | 达到 `max_turns` 次工具调用 |
| `"timeout"` | 回合运行超过 `timeout` 秒 |
| `"cancelled"` | 回合被取消 |
| `"runtime_error"` | 运行时进程自行退出；`Result.text` 保留其最后的 stderr 行 |

## 回合内的模型错误

回合内的提供商错误（如限流与 5xx 响应）不会抛出。运行时通常会自行重试；在网关上它们表现为花费日志里带 harness 标签的失败请求。

错误信息永远不包含你的虚拟密钥、提供商密钥或会话令牌。
