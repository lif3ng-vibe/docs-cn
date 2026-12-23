---
title: "Codex"
description: "使用 LiteLLM Lens plugin for Codex 插件，把你的个人 Codex 会话发送到 LiteLLM Lens。"
slug: "/proxy/lens/coding-agents/codex"
sidebar_label: "Codex"
custom_edit_url: "https://github.com/BerriAI/litellm-lens-example/edit/main/codex/README.md"
mdx:
  format: md
---

<!-- Generated from BerriAI/litellm-lens-example/codex/README.md at 2038bf88cecef0ed0fcce91cf79efb0794e8fdb5. Edit the source README. -->

# Codex

使用 [LiteLLM Lens plugin for Codex](https://github.com/BerriAI/litellm-lens-plugins/tree/main/codex) 插件，把你的个人 Codex 会话发送到 [LiteLLM Lens](/docs/proxy/lens)。该插件同时支持 Codex 桌面版和 CLI，并把每个会话（chat）作为一条追踪记录发送到 Lens。你的模型登录状态和模型端点都保持不变。

## 前提条件

你需要 macOS 或 Linux 上支持插件的 Codex 版本、Python 3.11 或更高版本，以及一套正在运行的 [Lens 安装](/docs/proxy/lens/deployment)。配置时需要一个地址和一个密钥。使用独立 Lens 时，请使用你的 Lens 地址和一个专用的 Lens 追踪密钥；可在 **Agents > Connect agent** 中[创建追踪密钥](/docs/proxy/lens/first-trace#connect-your-agent)。如果你的 Codex 模型调用本来就走一个已接入 Lens 的 LiteLLM 网关，请使用网关地址和 Codex 已在使用的 LiteLLM 密钥。如果无法自行创建，请向管理员申请一个追踪密钥。 <!-- keep-python-version: Codex plugin prerequisite -->

## 配置

在运行 Codex 的那台计算机上安装插件：

```bash
codex plugin marketplace add BerriAI/litellm-lens-plugins
codex plugin add litellm-lens@berriai-lens
```

新开一个 Codex 会话并发送：

```text
Use lens-setup to connect my Codex chats to LiteLLM Lens.
```

在 macOS 上，Codex 会打开一个私有的 Terminal 配置窗口。在 Linux 上，Codex 会打印一条 `bash .../scripts/run.sh setup` 命令；请在自己的终端中运行它。输入你的地址，在隐藏输入处输入密钥，并将 `codex` 用作 Agent 名称。不要把密钥粘贴到 Codex 提示符中。确认开始记录后，再新开一个会话，让它的钩子（hooks）加载。[Lens 编码 Agent 配置指南](/docs/proxy/lens/coding-agents#codex)涵盖了这两条路径以及插件会记录哪些内容。

## 验证追踪记录

从你的项目里运行一个任务：

```bash
codex exec "Reply with exactly: Lens Codex telemetry check."
```

在独立 Lens 中打开 **Traces**，或在 LiteLLM 中打开 **Lens > Traces**，并按 **codex** 过滤。每个会话是一条追踪记录，会在每一轮完成或中断后更新。

## 故障排查

如果找不到会话，可以向 Codex 询问 `Use lens-setup to show recording status.`，并检查地址和密钥：网关地址要配 LiteLLM 密钥，Lens 地址要配 Lens 追踪密钥。只有配置之后的活动才会被记录，而且在配置时已经打开的会话需要新开一个会话，钩子才会加载。插件会记录什么、有哪些限制，参见[插件的覆盖范围与隐私说明](https://github.com/BerriAI/litellm-lens-plugins/tree/main/codex#what-youll-see)。
