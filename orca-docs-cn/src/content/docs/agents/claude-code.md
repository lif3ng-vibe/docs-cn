---
title: "在 Orca 中使用 Claude Code"
description: "在 Orca 中运行 Anthropic 的 Claude Code——自动设置 ~/.claude、实时用量追踪、一键账号热切换与子智能体对话记录导航。"
source: "https://www.onorca.dev/docs/agents/claude-code"
---

Claude Code 是 Anthropic 的智能体 CLI。Orca 将其作为一等终端智能体运行，提供账号感知的会话启动、用量追踪和账号热切换。

## 安装

1. 安装 Claude Code（`npm i -g @anthropic-ai/claude-code`，或按 Anthropic 文档操作）。
2. 在任意终端登录一次。
3. Orca 会自动识别 `~/.claude`——无需额外配置。

## 启动

在任意 worktree 中打开一个终端，在智能体下拉框中选择 **Claude Code**。Orca 会以该 worktree 为工作目录启动它，并装上一个状态行钩子，发出 Orca 用于渲染状态圆点的 OSC 标题事件。

## 用量与限流

Orca 通过你现有的 Claude Code 登录从 Anthropic 获取 Claude 用量，在状态栏显示当前用量以及距离限流的接近程度。参见[用量与限流追踪](/agents/usage-tracking)。

## 账号热切换

Orca 支持多个 Claude 账号，并可一键在它们之间切换，与 Codex 的流程一致。即使有正在运行的 Claude 会话，切换账号也能进行——Orca 会用一道护栏挡住进行中的切换，避免触发重叠的身份验证刷新。切换会保留你共享的 MCP 服务器登录状态，因此切换后无需重新对 MCP 服务器进行身份验证。参见[热切换 Codex 账号](/agents/codex-hot-swap)——Claude 的流程与之完全同形。

## 子智能体与团队

后台子智能体和 Agent Teams 队友可以在 worktree 智能体列表和[智能体仪表盘](/model/agents-sessions#智能体仪表盘)中，以主智能体下方可展开的子行形式显示。选中一个子项即可在主终端中查看其对话记录，再选中父项即可返回；一个眼睛图标会标出当前显示的对话记录。当 Claude 状态钩子可用时，此导航默认开启。如果你希望主终端始终留在视野内，可以在 **Settings → Agents → Claude subagent navigation**（设置 → 智能体 → Claude 子智能体导航）下将其关闭。更改此设置后，请启动一个全新的 Claude 会话。

## 钩子与记忆

Claude Code 支持按仓库配置的钩子和记忆文件。Orca 在[智能体钩子与记忆](/agents/hooks-memory)中呈现这些能力。
