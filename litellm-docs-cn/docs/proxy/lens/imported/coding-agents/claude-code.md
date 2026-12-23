---
title: "Claude Code"
description: "使用 LiteLLM Lens plugin for Claude Code 插件，把你的个人 Claude Code 会话发送到 LiteLLM Lens。"
slug: "/proxy/lens/coding-agents/claude-code"
sidebar_label: "Claude Code"
custom_edit_url: "https://github.com/BerriAI/litellm-lens-example/edit/main/claude-code/README.md"
mdx:
  format: md
---

<!-- Generated from BerriAI/litellm-lens-example/claude-code/README.md at 2038bf88cecef0ed0fcce91cf79efb0794e8fdb5. Edit the source README. -->

# Claude Code

使用 [LiteLLM Lens plugin for Claude Code](https://github.com/BerriAI/litellm-lens-plugins/tree/main/claude-code) 插件，把你的个人 Claude Code 会话发送到 [LiteLLM Lens](/docs/proxy/lens)。该插件会读取 Claude Code 本来就会写下的会话记录（transcript），并把每个会话作为一条追踪记录发送到 Lens。你的模型登录状态和模型端点都保持不变。

## 前提条件

你需要 macOS 或 Linux 上的 Claude Code、`PATH` 中可用的 Python 3.10 或更高版本，以及一套正在运行的 [Lens 安装](/docs/proxy/lens/deployment)。插件需要一个地址和一个密钥。如果你的 Claude Code 模型调用本来就走一个已接入 Lens 的 LiteLLM 网关，请使用网关地址和 Claude Code 已在使用的 LiteLLM 密钥。使用独立 Lens 时，请使用你的 Lens 地址和一个专用的 Lens 追踪密钥；可在 **Agents > Connect agent** 中[创建追踪密钥](/docs/proxy/lens/first-trace#connect-your-agent)。如果无法自行创建，请向管理员申请一个追踪密钥。 <!-- keep-python-version: Claude Code plugin prerequisite -->

## 配置

安装插件时传入你的地址，以及保存密钥的环境变量。本示例使用独立 Lens：

```bash
export LITELLM_TRACING_KEY="<paste your Lens tracing key>"

claude plugin marketplace add BerriAI/litellm-lens-plugins
claude plugin install litellm-lens@berriai-lens \
  --config lens_url="http://localhost:4318" --config lens_key="$LITELLM_TRACING_KEY"
```

走网关时，用 `$ANTHROPIC_BASE_URL` 和 `$ANTHROPIC_AUTH_TOKEN` 代替 Lens 地址和追踪密钥。Claude Code 会把密钥保存在它的安全存储中。请重启已经打开的 Claude Code 会话，让它们加载插件。[Lens 编码 Agent 配置指南](/docs/proxy/lens/coding-agents#claude-code)涵盖了这两条路径、插件会发送哪些内容，以及插件无法运行的机器上的遥测回退方案。

## 验证追踪记录

运行一个任务：

```bash
claude -p "Reply with exactly: Lens plugin check."
```

在独立 Lens 中打开 **Traces**，或在 LiteLLM 中打开 **Lens > Traces**，并按 **claude-code** 过滤。该会话是一条追踪记录，其中包含提示词、回复、工具调用和模型调用。

## 故障排查

如果找不到会话，请检查 `python3` 是否在 `PATH` 中，并查看 `~/.claude/plugins/data/litellm-lens-berriai-lens` 下的 `last_error.txt`。其中出现 `401` 或 `403` 说明密钥与地址不匹配：网关地址要配 LiteLLM 密钥，Lens 地址要配 Lens 追踪密钥。当 `CLAUDE_CODE_ENABLE_TELEMETRY` 和 `CLAUDE_CODE_ENHANCED_TELEMETRY_BETA` 同时设置时，插件不会发送任何数据，因此请移除这两项设置才能用插件记录。重新安装不会改变已保存的地址或密钥；要修改它们，请先运行 `claude plugin uninstall litellm-lens@berriai-lens`。
