---
title: "在 Orca 中使用 Cursor CLI"
description: "在 Orca worktree 中运行 Cursor CLI——自动检测、实时智能体状态追踪、Chat UI 模型选择与套餐用量监控。"
source: "https://www.onorca.dev/docs/agents/cursor-cli"
---

Cursor CLI 是 Cursor 的命令行智能体。Orca 以一等支持运行它——可从下拉框启动、完整的 OSC 状态检测，退出后还有重启微标。

## 安装

1. 安装 Cursor CLI，按 [Cursor 文档](https://cursor.com/cli)操作。
2. 登录一次。
3. Orca 自动检测 `PATH` 上的 CLI。

## 启动

在下拉框中选择 **Cursor**。Orca 会以该 worktree 为作用域启动 CLI。Cursor 的 TUI 会发出 Orca 渲染智能体状态圆点所需的状态事件。

## 模型选择

在终端中，模型选择请在 Cursor CLI 内配置。在 [Chat UI](/agents/native-chat) 中，可从输入区选择一个模型及其可用的推理力度（effort）与 Fast 选项。Cursor Chat 使用你现有的 Cursor 登录；如果已登出，选择 **Sign in**（登录）执行登录流程。

Orca 还会基于你现有的 Cursor 登录，在状态栏和 **Settings → Accounts → Cursor** 中显示 Cursor 套餐用量。参见[用量与限流追踪](/agents/usage-tracking)。
