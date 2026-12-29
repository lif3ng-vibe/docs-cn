---
title: litellm.agent() 的模型与路由
sidebar_label: 模型与路由
description: 为 litellm.agent() 选择模型，并通过 LiteLLM AI 网关或直接向提供商路由模型调用。
---

# `litellm.agent()` 的模型与路由

`model=` 遵循与 `litellm.completion` 相同的约定。带 `litellm_proxy/` 前缀的模型发往网关，其余模型经 LiteLLM SDK 直接调用。

## 网关模式 {#gateway-mode}

`model="litellm_proxy/coder"` 中的 `coder` 是网关上的一个模型组。网关地址与虚拟密钥来自调用上的 `api_base=` 与 `api_key=`，或来自 `LITELLM_PROXY_API_BASE` 与 `LITELLM_PROXY_API_KEY`。设置 `litellm.use_litellm_proxy = True` 后，即使不带前缀，所有调用也会发往网关。不带 base URL 或密钥的网关模型会在调用时抛 `ValueError`。负载均衡、回退与密钥上的速率限制都在网关侧生效。见[配合 LiteLLM AI 网关使用](./gateway.md)。

## SDK 模式 {#sdk-mode}

`model` 为任意 LiteLLM 模型字符串，提供商密钥在你的宿主机上读取，方式与 `litellm.completion` 相同。

```python
litellm.agent(Harness.CODEX, task, sandbox=box, model="bedrock/us.anthropic.claude-sonnet-4-5-20250929-v1:0")

litellm.agent(
    Harness.CLAUDE_CODE, task, sandbox=box,
    model="hosted_vllm/qwen3-coder",
    api_base="http://gpu-01:8000/v1",
)
```

SDK 模式下 `api_key=` 与 `api_base=` 作用于提供商。`model=None` 时，CLI 运行时使用它们自己的默认模型名。Tool Loop 要求显式传模型

## 本地模型端点

CLI harness 需要一个可调用的 HTTP 端点。每个会话开始时，`litellm.agent()` 会在 `127.0.0.1` 的随机端口上启动一个小型 Starlette 应用，让沙箱可以访问它，并把运行时指向它。

| Harness | 配置方式 | 路由 | 网关模式 | SDK 模式 |
|---|---|---|---|---|
| `CLAUDE_CODE` | `ANTHROPIC_BASE_URL` | `/v1/messages` | 转发给网关 | `litellm.anthropic.messages.acreate` |
| `CODEX` | `model_providers.litellm` | `/v1/responses` | 转发给网关 | `litellm.aresponses` |
| `OPENCODE` | `opencode.json` 里的 `litellm` 提供商 | `/v1/chat/completions` | 转发给网关 | `litellm.acompletion` |

运行时的 API 密钥是随机的每会话令牌。端点对其他令牌一律返回 401，会话关闭后令牌即失效。网关模式下，端点把令牌换你的虚拟密钥、附加 `x-litellm-tags: harness,<name>`、以 `x-litellm-spend-logs-metadata` 发送 `metadata=`，并把响应原样透传回来。

Deep Agents 与 Tool Loop 在你的进程内运行，不使用该端点：Deep Agents 使用 `ChatLiteLLM` 模型，Tool Loop 直接调用 `litellm.acompletion()`

## 成本与用量

`Result.usage` 含 `input_tokens`、`output_tokens`、`calls` 与 `total_tokens`，`Result.cost` 以美元计。`Session.cost` 为累计值。网关模式下成本取自网关的 `x-litellm-response-cost` 响应头，与网关花费日志一致；SDK 模式下由 LiteLLM 模型价格表计算，没有定价的模型记 0.0。
