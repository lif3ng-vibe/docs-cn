---
title: 项目介绍（README）
description: claude-code-best-practice 中文版总览——核心概念、技巧与窍门、工作流、安装与关注渠道。非官方翻译。
---
<!-- 来源:README.zh-CN.md(S1 营销页全译,commit acb55998);引用路径已根绝对化 -->

从 vibe coding 到 agentic engineering——多加练习，让 Claude 臻于完美

![updated with Claude Code](https://img.shields.io/badge/updated_with_Claude_Code-Dec%2016%2C%202026%209%3A39%20AM%20PKT-white?style=flat&labelColor=555) <a href="https://github.com/shanraisshan/claude-code-best-practice/stargazers"><img src="https://img.shields.io/github/stars/shanraisshan/claude-code-best-practice?style=flat&label=%E2%98%85&labelColor=555&color=white" alt="GitHub Stars"></a><br>

[![最佳实践](/!/tags/best-practice.svg)](/best-practice/claude-subagents) [![已实现](/!/tags/implemented.svg)](/implementation/claude-subagents-implementation) [![编排工作流](/!/tags/orchestration-workflow.svg)](/orchestration-workflow/orchestration-workflow) [![Claude](/!/tags/claude.svg)](https://code.claude.com/docs) [![Boris](/!/tags/boris-cherny.svg)](#-技巧与窍门84) [![社区](/!/tags/community.svg)](#-关注渠道) ![点击下方徽章查看对应源内容](/!/tags/click-badges.svg)<br>
<img src="/!/tags/a.svg" height="14"> = 智能体 · <img src="/!/tags/c.svg" height="14"> = 命令 · <img src="/!/tags/s.svg" height="14"> = 技能

<p align="center">
  <img src="/!/claude-jumping.svg" alt="Claude Code 吉祥物跳跃" width="120" height="100"><br>
  <a href="https://github.com/trending"><img src="/!/root/github-trending-day.svg" alt="GitHub Trending 当日第一仓库"></a>
</p>

<p align="center">
  <img src="/!/root/supported-label.svg" alt="赞助商：" height="34">&nbsp;&nbsp;<a href="https://disrupt.com/?utm_source=github&utm_campaign=shayan_claude_code_best_practice"><img src="/!/root/supported-disrupt.svg" alt="Disrupt.com — Ventures Reimagined" height="34"></a>&nbsp;&nbsp;<a href="https://www.articos.com/?utm_source=github&utm_medium=sponsorship&utm_campaign=shayan_claude_code_best_practice"><img src="/!/root/supported-articos.svg" alt="Articos — Synthetic user research" height="34"></a>
</p>

<p align="center">
  <img src="/!/root/boris-slider.gif" alt="Boris Cherny 谈 Claude Code" width="600"><br>
  Boris Cherny 发于 X（<a href="https://x.com/bcherny/status/2007179832300581177">推文 1</a> · <a href="https://x.com/bcherny/status/2017742741636321619">推文 2</a> · <a href="https://x.com/bcherny/status/2021699851499798911">推文 3</a>）
</p>

> [!TIP]
> 阅读 [**使用指南**](#how-to-use) 一节，充分利用本仓库的价值。

## 🧠 核心概念

| 特性 | 位置 | 说明 |
|---------|----------|-------------|
| <img src="/!/tags/a.svg" height="14"> [**子代理（Subagents）**](https://code.claude.com/docs/en/sub-agents) | `.claude/agents/<name>.md` | [![最佳实践](/!/tags/best-practice.svg)](/best-practice/claude-subagents) [![已实现](/!/tags/implemented.svg)](/implementation/claude-subagents-implementation) |
| <img src="/!/tags/c.svg" height="14"> [**命令（Commands）**](https://code.claude.com/docs/en/commands) | `.claude/commands/<name>.md` | [![最佳实践](/!/tags/best-practice.svg)](/best-practice/claude-commands) [![已实现](/!/tags/implemented.svg)](/implementation/claude-commands-implementation) |
| <img src="/!/tags/s.svg" height="14"> [**技能（Skills）**](https://code.claude.com/docs/en/skills) | `.claude/skills/<name>/SKILL.md` | [![最佳实践](/!/tags/best-practice.svg)](/best-practice/claude-skills) [![已实现](/!/tags/implemented.svg)](/implementation/claude-skills-implementation) [官方技能](https://github.com/anthropics/skills/tree/main/skills) · [Monorepo 技能](/reports/claude-skills-for-larger-mono-repos) |
| [**工作流（Workflows）**](https://code.claude.com/docs/en/common-workflows) | [`.claude/commands/weather-orchestrator.md`](https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/.claude/commands/weather-orchestrator.md) | [![编排工作流](/!/tags/orchestration-workflow.svg)](/orchestration-workflow/orchestration-workflow) |
| [**钩子（Hooks）**](https://code.claude.com/docs/en/hooks) | `.claude/hooks/` | [![最佳实践](/!/tags/best-practice.svg)](https://github.com/shanraisshan/claude-code-hooks) [![已实现](/!/tags/implemented.svg)](https://github.com/shanraisshan/claude-code-hooks) [指南](https://code.claude.com/docs/en/hooks-guide) |
| [**MCP 服务器**](https://code.claude.com/docs/en/mcp) | `.claude/settings.json`, `.mcp.json` | [![最佳实践](/!/tags/best-practice.svg)](/best-practice/claude-mcp) [![已实现](/!/tags/implemented.svg)](.mcp.json) |
| [**插件（Plugins）**](https://code.claude.com/docs/en/plugins/overview) | 可分发的包 | [市场](https://code.claude.com/docs/en/plugins/anthropic-marketplaces) · [创建市场](https://code.claude.com/docs/en/plugins/create-marketplace) · [Mods](https://code.claude.com/docs/en/plugins/mods/overview) |
| [**设置（Settings）**](https://code.claude.com/docs/en/settings) | `.claude/settings.json` | [![最佳实践](/!/tags/best-practice.svg)](/best-practice/claude-settings) [![已实现](/!/tags/implemented.svg)](.claude/settings.json) [权限](https://code.claude.com/docs/en/permissions) · [模型配置](https://code.claude.com/docs/en/model-config) · [输出风格](https://code.claude.com/docs/en/output-styles) · [沙箱](https://code.claude.com/docs/en/sandboxing) · [快捷键](https://code.claude.com/docs/en/keybindings) · [Auto 模式配置](https://code.claude.com/docs/en/auto-mode-config) |
| [**状态栏（Status Line）**](https://code.claude.com/docs/en/statusline) | `.claude/settings.json` | [![最佳实践](/!/tags/best-practice.svg)](https://github.com/shanraisshan/claude-code-status-line) [![已实现](/!/tags/implemented.svg)](.claude/settings.json) |
| [**记忆（Memory）**](https://code.claude.com/docs/en/memory) | `CLAUDE.md`, `.claude/rules/`, `~/.claude/rules/`, `~/.claude/projects/<project>/memory/` | [![最佳实践](/!/tags/best-practice.svg)](/best-practice/claude-memory) [![已实现](/!/tags/implemented.svg)](/claude-md) [自动记忆](https://code.claude.com/docs/en/memory) · [自动记忆深入解析](/reports/claude-agent-memory) · [规则](https://code.claude.com/docs/en/memory#organize-rules-with-claude/rules/) |
| [**检查点（Checkpointing）**](https://code.claude.com/docs/en/checkpointing) | 自动（文件编辑追踪） |  |
| [**会话（Sessions）**](https://code.claude.com/docs/en/sessions) | `--resume`, `--continue`, `/resume`, `/branch` |  |
| [**上下文窗口**](https://code.claude.com/docs/en/context-window) | `/compact`, `/clear`, `/context` |  |
| [**CLI 启动参数**](https://code.claude.com/docs/en/cli-reference) | `claude [flags]` | [![最佳实践](/!/tags/best-practice.svg)](/best-practice/claude-cli-startup-flags) [交互模式](https://code.claude.com/docs/en/interactive-mode) · [环境变量](https://code.claude.com/docs/en/env-vars) |
| **AI 术语** | | [![最佳实践](/!/tags/best-practice.svg)](https://github.com/shanraisshan/claude-code-codex-cursor-gemini/blob/main/reports/ai-terms.md) |
| [**最佳实践**](https://code.claude.com/docs/en/best-practices) | | [提示词工程](https://github.com/anthropics/prompt-eng-interactive-tutorial) · [扩展 Claude Code](https://code.claude.com/docs/en/features-overview) |
| [**提示词库**](https://code.claude.com/docs/en/prompt-library) | |  |

### 🔥 最新特性

| 特性 | 位置 | 说明 |
|---------|----------|-------------|
| [**Ultrareview**](https://code.claude.com/docs/en/ultrareview) ![beta](/!/tags/beta.svg) | `/code-review ultra`, `claude ultrareview [target]` | [任务跟踪](https://code.claude.com/docs/en/ultrareview#track-a-running-review) |
| [**Devcontainers**](https://code.claude.com/docs/en/devcontainer) | `.devcontainer/` |  |
| [**Channels**](https://code.claude.com/docs/en/channels) ![beta](/!/tags/beta.svg) | `--channels`, 插件方式 | [参考](https://code.claude.com/docs/en/channels-reference) |
| [**无闪烁模式（No Flicker Mode）**](https://code.claude.com/docs/en/fullscreen) ![beta](/!/tags/beta.svg) | `/tui fullscreen`, `CLAUDE_CODE_NO_FLICKER=1` | [![最佳实践](/!/tags/best-practice.svg)](https://x.com/bcherny/status/2039421575422980329) |
| [**自动模式（Auto Mode）**](https://code.claude.com/docs/en/permission-modes#eliminate-permission-prompts-with-auto-mode) | `--permission-mode auto`, `Shift+Tab` | [![最佳实践](/!/tags/best-practice.svg)](https://x.com/claudeai/status/2036503582166393240) [博客](https://claude.com/blog/auto-mode) |
| [**Power-ups**](/best-practice/claude-power-ups) | `/powerup` | [![最佳实践](/!/tags/best-practice.svg)](/best-practice/claude-power-ups) |
| [**快速模式（Fast Mode）**](https://code.claude.com/docs/en/fast-mode) ![beta](/!/tags/beta.svg) | `/fast`, `"fastMode": true` |  |
| [**Advisor**](https://code.claude.com/docs/en/advisor) ![beta](/!/tags/beta.svg) | `/advisor`, `advisorModel`, `--advisor` | [博客](https://claude.com/blog/the-advisor-strategy) |
| [**Code Mode**](https://code.claude.com/docs/en/code-mode) ![beta](/!/tags/beta.svg) | `CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1` |  |
| [**计算机操作（Computer Use）**](https://code.claude.com/docs/en/computer-use) ![beta](/!/tags/beta.svg) | `computer-use` MCP 服务器 | [桌面端](https://code.claude.com/docs/en/desktop#let-claude-use-your-computer) |
| [**Agent SDK**](https://code.claude.com/docs/en/agent-sdk/overview) | `npm` / `pip` 包 | [快速上手](https://code.claude.com/docs/en/agent-sdk/quickstart) · [示例](https://github.com/anthropics/claude-agent-sdk-demos) |
| [**Ralph Wiggum 循环**](https://github.com/anthropics/claude-code/tree/main/plugins/ralph-wiggum) | 插件 | [![最佳实践](/!/tags/best-practice.svg)](https://github.com/ghuntley/how-to-ralph-wiggum) [![已实现](/!/tags/implemented.svg)](https://github.com/shanraisshan/ralph-wiggum-self-evolving-loop) |
| [**Chrome**](https://code.claude.com/docs/en/chrome) | `--chrome`, 浏览器扩展 | [![最佳实践](/!/tags/best-practice.svg)](/reports/claude-in-chrome-v-chrome-devtools-mcp) |
| [**Claude Code Web 版**](https://code.claude.com/docs/en/claude-code-on-the-web) ![beta](/!/tags/beta.svg) | `claude.ai/code` | [Routines](https://code.claude.com/docs/en/routines) |
| [**项目（Projects）**](https://code.claude.com/docs/en/claude-projects) ![beta](/!/tags/beta.svg) | `claude.ai/code`, 桌面应用 |  |
| [**Artifacts**](https://code.claude.com/docs/en/artifacts) | `/share`, `Artifact` 工具 |  |
| [**Slack**](https://code.claude.com/docs/en/slack) | 在 Slack 中 `@Claude` | [Claude Tag](https://code.claude.com/docs/en/claude-tag) |
| [**代码审查（Code Review）**](https://code.claude.com/docs/en/code-review) | GitHub App（托管） | [![最佳实践](/!/tags/best-practice.svg)](https://x.com/claudeai/status/2031088171262554195) [博客](https://claude.com/blog/code-review) [本地 /code-review](https://code.claude.com/docs/en/code-review-local) · [Claude Ship](https://code.claude.com/docs/en/claude-ship) · [PR Steward](https://code.claude.com/docs/en/pr-steward) · [审批](https://code.claude.com/docs/en/approvals) · [/ship](https://code.claude.com/docs/en/ship-command) |
| [**GitHub Actions**](https://code.claude.com/docs/en/github-actions) | `.github/workflows/` | [GitLab CI/CD](https://code.claude.com/docs/en/gitlab-ci-cd) |
| [**远程控制（Remote Control）**](https://code.claude.com/docs/en/remote-control) | `/remote-control`, `/rc` | [![最佳实践](/!/tags/best-practice.svg)](https://x.com/noahzweben/status/2032533699116355819) [无头模式](https://code.claude.com/docs/en/headless) |
| [**深链接（Deep Links）**](https://code.claude.com/docs/en/deep-links) | `claude-cli://open?repo=…&q=…` |  |
| [**动态工作流（Dynamic Workflows）**](https://code.claude.com/docs/en/workflows) | `/workflows`, `ultracode` 关键词, `/effort ultracode`, `.claude/workflows/` | [深度研究](https://code.claude.com/docs/en/workflows#run-a-bundled-workflow) |
| [**智能体团队（Agent Teams）**](https://code.claude.com/docs/en/agent-teams) ![beta](/!/tags/beta.svg) | 内置（环境变量） | [![最佳实践](/!/tags/best-practice.svg)](https://x.com/bcherny/status/2019472394696683904) [![已实现](/!/tags/implemented.svg)](/implementation/claude-agent-teams-implementation) |
| [**智能体视图（Agent View）**](https://code.claude.com/docs/en/agent-view) ![beta](/!/tags/beta.svg) | `claude agents`, `--bg`, `/bg` |  |
| [**跨会话消息（Cross-Session Messaging）**](https://code.claude.com/docs/en/cross-session-messaging) | `SendMessage`, `ListAgents`, `/list-agents` |  |
| [**定时任务（Scheduled Tasks）**](https://code.claude.com/docs/en/scheduled-tasks) | `/loop`, `/schedule`, cron 工具 | [![最佳实践](/!/tags/best-practice.svg)](https://x.com/bcherny/status/2030193932404150413) [![已实现](/!/tags/implemented.svg)](/implementation/claude-scheduled-tasks-implementation) [桌面端定时任务](https://code.claude.com/docs/en/desktop-scheduled-tasks) · [发布公告](https://x.com/noahzweben/status/2036129220959805859) |
| [**Routines**](https://code.claude.com/docs/en/routines) ![beta](/!/tags/beta.svg) | `claude.ai/code/routines`, `/schedule` | [桌面端任务](https://code.claude.com/docs/en/desktop-scheduled-tasks) |
| [**任务（Tasks）**](/reports/claude-global-vs-project-settings#tasks-system) | `/tasks`, `~/.claude/tasks/` | [![最佳实践](/!/tags/best-practice.svg)](/reports/claude-global-vs-project-settings) [Ultrareview 跟踪](https://code.claude.com/docs/en/ultrareview#track-a-running-review) |
| [**Goal**](https://code.claude.com/docs/en/goal) | `/goal <condition>`, `/goal clear` | [![已实现](/!/tags/implemented.svg)](/implementation/claude-goal-implementation) |
| [**语音输入（Voice Dictation）**](https://code.claude.com/docs/en/voice-dictation) | `/voice` | [![最佳实践](/!/tags/best-practice.svg)](https://x.com/trq212/status/2028628570692890800) |
| [**内置技能（Bundled Skills）**](https://code.claude.com/docs/en/skills#bundled-skills) | `/code-review`, `/batch` | [![最佳实践](/!/tags/best-practice.svg)](https://x.com/bcherny/status/2027534984534544489) |
| [**Git Worktrees**](https://code.claude.com/docs/en/worktrees) | `--worktree`/`-w`, `.worktreeinclude`, `EnterWorktree`/`ExitWorktree`, `isolation: "worktree"`, `WorktreeCreate`/`WorktreeRemove` 钩子 | [![最佳实践](/!/tags/best-practice.svg)](https://x.com/bcherny/status/2025007393290272904) |

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>
<a id="orchestration-workflow"></a>

## <a href="orchestration-workflow/orchestration-workflow.md"><img src="/!/tags/orchestration-workflow-hd.svg" alt="编排工作流"></a>

编排工作流的实现细节见 [orchestration-workflow](/orchestration-workflow/orchestration-workflow)：<img src="/!/tags/c.svg" height="14"> **命令** → <img src="/!/tags/a.svg" height="14"> **智能体** → <img src="/!/tags/s.svg" height="14"> **技能** 模式。


<p align="center">
  <img src="/orchestration-workflow/orchestration-workflow.svg" alt="Command Skill Agent 架构流程" width="100%">
</p>

<p align="center">
  <img src="/orchestration-workflow/orchestration-workflow.gif" alt="编排工作流演示" width="600">
</p>

![使用方法](/!/tags/how-to-use.svg)

```bash
claude
/weather-orchestrator
```

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>

## ⚙️ 开发工作流

所有主流工作流都收敛到同一个架构模式：**研究（Research）→ 规划（Plan）→ 执行（Execute）→ 审查（Review）→ 交付（Ship）**

| 名称 | ★ | 工作流 | <img src="/!/tags/a.svg" height="14"> | <img src="/!/tags/c.svg" height="14"> | <img src="/!/tags/s.svg" height="14"> |
|------|---|----------|---|---|---|
| [Matt Pocock Skills](https://github.com/mattpocock/skills) | 348k | <img src="https://img.shields.io/badge/grill--me-ddf4ff" alt="grill-me" align="middle"> → <img src="https://img.shields.io/badge/grill--with--docs-ddf4ff" alt="grill-with-docs" align="middle"> → <img src="https://img.shields.io/badge/to--spec-ddf4ff" alt="to-spec" align="middle"> → <img src="https://img.shields.io/badge/to--tickets-ddf4ff" alt="to-tickets" align="middle"> → <img src="https://img.shields.io/badge/tdd-fff3b0" alt="tdd" align="middle"> → <img src="https://img.shields.io/badge/implement-fff3b0" alt="implement" align="middle"> → <img src="https://img.shields.io/badge/code--review-fff3b0" alt="code-review" align="middle"> → <img src="https://img.shields.io/badge/pr-ddf4ff" alt="pr" align="middle"> → <img src="https://img.shields.io/badge/improve--codebase--architecture-ddf4ff" alt="improve-codebase-architecture" align="middle"> | 0 | 0 | 40 |
| [Superpowers](https://github.com/obra/superpowers) | 339k | <img src="https://img.shields.io/badge/brainstorming-ddf4ff" alt="brainstorming" align="middle"> → <img src="https://img.shields.io/badge/writing--plans-ddf4ff" alt="writing-plans" align="middle"> → <img src="https://img.shields.io/badge/using--git--worktrees-ddf4ff" alt="using-git-worktrees" align="middle"> → <img src="https://img.shields.io/badge/subagent--driven--development-ddf4ff" alt="subagent-driven-development" align="middle"> → <img src="https://img.shields.io/badge/test--driven--development-fff3b0" alt="test-driven-development" align="middle"> → <img src="https://img.shields.io/badge/requesting--code--review-fff3b0" alt="requesting-code-review" align="middle"> → <img src="https://img.shields.io/badge/receiving--code--review-fff3b0" alt="receiving-code-review" align="middle"> → <img src="https://img.shields.io/badge/finishing--a--development--branch-ddf4ff" alt="finishing-a-development-branch" align="middle"> | 0 | 0 | 15 |
| [Everything Claude Code](https://github.com/affaan-m/everything-claude-code) | 324k | <img src="https://img.shields.io/badge/plan-ddf4ff" alt="plan" align="middle"> → <img src="https://img.shields.io/badge/test-fff3b0" alt="test" align="middle"> → <img src="https://img.shields.io/badge/implement-fff3b0" alt="implement" align="middle"> → <img src="https://img.shields.io/badge/review-fff3b0" alt="review" align="middle"> → <img src="https://img.shields.io/badge/verify-fff3b0" alt="verify" align="middle"> → <img src="https://img.shields.io/badge/remember-fff3b0" alt="remember" align="middle"> → <img src="https://img.shields.io/badge/improve-ddf4ff" alt="improve" align="middle"> | 75 | 99 | 328 |
| [Spec Kit](https://github.com/github/spec-kit) | 156k | <img src="https://img.shields.io/badge/%2Fspeckit.constitution-ddf4ff" alt="/speckit.constitution" align="middle"> → <img src="https://img.shields.io/badge/%2Fspeckit.specify-ddf4ff" alt="/speckit.specify" align="middle"> → <img src="https://img.shields.io/badge/%2Fspeckit.plan-ddf4ff" alt="/speckit.plan" align="middle"> → <img src="https://img.shields.io/badge/%2Fspeckit.tasks-ddf4ff" alt="/speckit.tasks" align="middle"> → <img src="https://img.shields.io/badge/%2Fspeckit.implement-fff3b0" alt="/speckit.implement" align="middle"> → <img src="https://img.shields.io/badge/%2Fspeckit.converge-fff3b0" alt="/speckit.converge" align="middle"> | 0 | 9 | 0 |
| [gstack](https://github.com/garrytan/gstack) | 144k | <img src="https://img.shields.io/badge/%2Foffice--hours-ddf4ff" alt="/office-hours" align="middle"> → <img src="https://img.shields.io/badge/%2Fautoplan-ddf4ff" alt="/autoplan" align="middle"> → <img src="https://img.shields.io/badge/%2Freview-ddf4ff" alt="/review" align="middle"> → <img src="https://img.shields.io/badge/%2Fqa-ddf4ff" alt="/qa" align="middle"> → <img src="https://img.shields.io/badge/%2Fgstack--ship-ddf4ff" alt="/gstack-ship" align="middle"> → <img src="https://img.shields.io/badge/%2Fland--and--deploy-ddf4ff" alt="/land-and-deploy" align="middle"> → <img src="https://img.shields.io/badge/%2Fretro-ddf4ff" alt="/retro" align="middle"> | 0 | 0 | 67 |
| [agent-skills](https://github.com/addyosmani/agent-skills) | 99.7k | <img src="https://img.shields.io/badge/%2Fspec-ddf4ff" alt="/spec" align="middle"> → <img src="https://img.shields.io/badge/%2Fplan-ddf4ff" alt="/plan" align="middle"> → <img src="https://img.shields.io/badge/%2Fbuild-ddf4ff" alt="/build" align="middle"> → <img src="https://img.shields.io/badge/%2Ftest-ddf4ff" alt="/test" align="middle"> → <img src="https://img.shields.io/badge/%2Freview-ddf4ff" alt="/review" align="middle"> → <img src="https://img.shields.io/badge/%2Fship-ddf4ff" alt="/ship" align="middle"> | 3 | 7 | 21 |
| [OpenSpec](https://github.com/Fission-AI/OpenSpec) | 77k | <img src="https://img.shields.io/badge/openspec--explore-ddf4ff" alt="openspec-explore" align="middle"> → <img src="https://img.shields.io/badge/openspec--propose-ddf4ff" alt="openspec-propose" align="middle"> → <img src="https://img.shields.io/badge/openspec--apply--change-ddf4ff" alt="openspec-apply-change" align="middle"> → <img src="https://img.shields.io/badge/openspec--verify--change-fff3b0" alt="openspec-verify-change" align="middle"> → <img src="https://img.shields.io/badge/openspec--archive--change-ddf4ff" alt="openspec-archive-change" align="middle"> | 0 | 0 | 17 |
| [Get Shit Done](https://github.com/gsd-build/get-shit-done) | 64.1k | <img src="https://img.shields.io/badge/%2Fgsd--new--project-ddf4ff" alt="/gsd-new-project" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--new--milestone-ddf4ff" alt="/gsd-new-milestone" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--spec--phase-ddf4ff" alt="/gsd-spec-phase" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--plan--phase-ddf4ff" alt="/gsd-plan-phase" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--execute--phase-fff3b0" alt="/gsd-execute-phase" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--verify--work-fff3b0" alt="/gsd-verify-work" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--complete--milestone-ddf4ff" alt="/gsd-complete-milestone" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--ship-ddf4ff" alt="/gsd-ship" align="middle"> | 33 | 85 | 0 |
| [BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) | 56.8k | <img src="https://img.shields.io/badge/bmad--brainstorming-ddf4ff" alt="bmad-brainstorming" align="middle"> → <img src="https://img.shields.io/badge/bmad--facilitate-ddf4ff" alt="bmad-facilitate" align="middle"> → <img src="https://img.shields.io/badge/bmad--build-ddf4ff" alt="bmad-build" align="middle"> → <img src="https://img.shields.io/badge/bmad--code--review-fff3b0" alt="bmad-code-review" align="middle"> → <img src="https://img.shields.io/badge/bmad--qa--generate--e2e--tests-fff3b0" alt="bmad-qa-generate-e2e-tests" align="middle"> → <img src="https://img.shields.io/badge/bmad--retrospective-ddf4ff" alt="bmad-retrospective" align="middle"> | 11 | 0 | 32 |
| [oh-my-claudecode](https://github.com/Yeachan-Heo/oh-my-claudecode) | 41.4k | <img src="https://img.shields.io/badge/omc--setup-ddf4ff" alt="omc-setup" align="middle"> → <img src="https://img.shields.io/badge/ralplan-ddf4ff" alt="ralplan" align="middle"> → <img src="https://img.shields.io/badge/team--exec-ddf4ff" alt="team-exec" align="middle"> → <img src="https://img.shields.io/badge/executor-fff3b0" alt="executor" align="middle"> → <img src="https://img.shields.io/badge/critic-fff3b0" alt="critic" align="middle"> → <img src="https://img.shields.io/badge/code--reviewer-fff3b0" alt="code-reviewer" align="middle"> → <img src="https://img.shields.io/badge/team--verify-ddf4ff" alt="team-verify" align="middle"> → <img src="https://img.shields.io/badge/team--fix-fff3b0" alt="team-fix" align="middle"> → <img src="https://img.shields.io/badge/autopilot-ddf4ff" alt="autopilot" align="middle"> | 19 | 21 | 85 |
| [Compound Engineering](https://github.com/EveryInc/compound-engineering-plugin) | 26.5k | <img src="https://img.shields.io/badge/%2Fce--brainstorm-ddf4ff" alt="/ce-brainstorm" align="middle"> → <img src="https://img.shields.io/badge/%2Fce--plan-ddf4ff" alt="/ce-plan" align="middle"> → <img src="https://img.shields.io/badge/%2Fce--work-ddf4ff" alt="/ce-work" align="middle"> → <img src="https://img.shields.io/badge/%2Fce--simplify--code-fff3b0" alt="/ce-simplify-code" align="middle"> → <img src="https://img.shields.io/badge/%2Fce--code--review-fff3b0" alt="/ce-code-review" align="middle"> → <img src="https://img.shields.io/badge/%2Fce--commit-fff3b0" alt="/ce-commit" align="middle"> → <img src="https://img.shields.io/badge/%2Fce--compound-ddf4ff" alt="/ce-compound" align="middle"> | 0 | 1 | 40 |
| [HumanLayer](https://github.com/humanlayer/humanlayer) | 13.0k | <img src="https://img.shields.io/badge/grind--research-ddf4ff" alt="grind-research" align="middle"> → <img src="https://img.shields.io/badge/grind--design--discussion-ddf4ff" alt="grind-design-discussion" align="middle"> → <img src="https://img.shields.io/badge/codebase--design-ddf4ff" alt="codebase-design" align="middle"> → <img src="https://img.shields.io/badge/subagent--orchestrator-fff3b0" alt="subagent-orchestrator" align="middle"> → <img src="https://img.shields.io/badge/test--it--locally-fff3b0" alt="test-it-locally" align="middle"> → <img src="https://img.shields.io/badge/bump--version-ddf4ff" alt="bump-version" align="middle"> | 0 | 0 | 29 |

> *注：黄色标签是子循环——在父步骤内部重复执行的步骤（例如逐任务、逐故事，或直到某项验证通过）。*

### 其他工作流
- [RPI](/development-workflows/rpi/rpi-workflow) [![已实现](/!/tags/implemented.svg)](/development-workflows/rpi/rpi-workflow)
- [Ralph Wiggum Loop](https://www.youtube.com/watch?v=eAtvoGlpeRU) [![已实现](/!/tags/implemented.svg)](https://github.com/shanraisshan/ralph-wiggum-self-evolving-loop)
- [Andrej Karpathy（OpenAI 创始成员）工作流](https://x.com/karpathy/status/2015883857489522876)
- [Peter Steinberger（OpenClaw 作者）工作流](https://youtu.be/8lF7HmQ_RgY?t=2582)
- Boris Cherny（Claude Code 作者）工作流——[13 条技巧](/tips/claude-boris-13-tips-03-jan-26) · [10 条技巧](/tips/claude-boris-10-tips-01-feb-26) · [12 条技巧](/tips/claude-boris-12-tips-12-feb-26) · [2 条技巧](/tips/claude-boris-2-tips-25-mar-26) · [15 条技巧](/tips/claude-boris-15-tips-30-mar-26) · [6 条技巧](/tips/claude-boris-6-tips-16-apr-26) [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny)
- Thariq（Anthropic）工作流——[技能](/tips/claude-thariq-tips-17-mar-26) · [会话管理](/tips/claude-thariq-tips-16-apr-26) [![Thariq](/!/tags/thariq.svg)](https://x.com/trq212)

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>

## 🔀 跨模型工作流

让 Claude Code 与其他模型协同——Codex、Gemini、GPT、Kimi、DeepSeek、本地模型——通过三种机制：

- **插件（Plugin）**——另一个模型的 CLI 跑在 Claude Code 内部（形如 `/codex:review` 的斜杠命令）
- **MCP**——Claude Code 通过 Model Context Protocol 把另一个模型当工具调用
- **Router（路由器）**——把 Claude Code 的 API 端点替换为其他服务商

方法论：[跨模型（Claude Code + Codex）工作流](/development-workflows/cross-model-workflow/cross-model-workflow) [![已实现](/!/tags/implemented.svg)](/development-workflows/cross-model-workflow/cross-model-workflow)——双终端手动流程：Claude 负责规划，Codex 负责 QA 审查。

| 名称 | ★ | 类型 | 桥接目标 | 功能 |
|------|---|------|------------|--------------|
| [musistudio/claude-code-router](https://github.com/musistudio/claude-code-router) | 34k | Router | OpenRouter, DeepSeek, Ollama, Gemini, Kimi, Qwen, Groq 等 | 把 Claude Code 的 API 路由到任意兼容服务商，可按任务选择模型 |
| [router-for-me/CLIProxyAPI](https://github.com/router-for-me/CLIProxyAPI) | 32k | Router | Gemini CLI, Codex, Claude Code, Antigravity | 把各个 CLI 包装成 OpenAI/Gemini/Claude/Codex 兼容的 API 服务 |
| [openai/codex-plugin-cc](https://github.com/openai/codex-plugin-cc) | 18k | 插件 | Codex / GPT-5 | OpenAI 官方插件：在 Claude Code 内使用 `/codex:review`, `/codex:adversarial-review`, `/codex:rescue` |
| [BeehiveInnovations/pal-mcp-server](https://github.com/BeehiveInnovations/pal-mcp-server) | 12k | MCP | Gemini, OpenAI, Azure, Grok, Ollama, OpenRouter（50+ 模型） | 多模型 MCP 服务器（原名 `zen-mcp-server`）——把其他模型作为 Claude 的工具调用 |

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>

## 🧰 技能合集

以精选 `SKILL.md` 文件库为主要卖点的仓库（区别于上文成体系的开发工作流方法论）。按 star 数降序排列。

| 名称 | ★ | <img src="/!/tags/s.svg" height="14"> |
|------|---|---|
| [mattpocock/skills](https://github.com/mattpocock/skills) | 322k | 27 |
| [anthropics/skills](https://github.com/anthropics/skills) | 193k | 19 |
| [Egonex-AI/Understand-Anything](https://github.com/Egonex-AI/Understand-Anything) | 67k | 8 |
| [scientific-agent-skills](https://github.com/K-Dense-AI/scientific-agent-skills) | 57k | 177 |
| [wshobson/agents](https://github.com/wshobson/agents) | 42k | 185 |
| [awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills) | 37k | 1,497+（精选清单） |
| [impeccable](https://github.com/pbakaus/impeccable) | 27k | 1（含 7 个设计领域参考） |
| [agent-skills](https://github.com/addyosmani/agent-skills) | 27k | 21 |
| [claude-skills](https://github.com/alirezarezvani/claude-skills) | 15k | 246（跨 9 个领域） |
| [shanraisshan/draw-json-architecture-skill](https://github.com/shanraisshan/draw-json-architecture-skill) | 3 | 1 |

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>

## 🤖 智能体合集

以精选子代理定义（`.claude/agents/*.md`）库为主要卖点的仓库。按 star 数降序排列。

| 名称 | ★ | <img src="/!/tags/a.svg" height="14"> |
|------|---|---|
| [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) | 174k | 283 |
| [VoltAgent/awesome-claude-code-subagents](https://github.com/VoltAgent/awesome-claude-code-subagents) | 27k | 170（精选清单） |

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>
## 💡 技巧与窍门（84）

🚫👶 = 不用盯着

[提示词](#tips-prompting) · [规划](#tips-planning) · [上下文](#tips-context) · [会话](#tips-session) · [CLAUDE.md + .claude/rules](#tips-claudemd) · [智能体](#tips-agents) · [命令](#tips-commands) · [技能](#tips-skills) · [钩子](#tips-hooks) · [工作流](#tips-workflows) · [进阶](#tips-workflows-advanced) · [Git / PR](#tips-git-pr) · [调试](#tips-debugging) · [效率工具](#tips-utilities) · [日常](#tips-daily) · [用量与限额](#tips-usage)

![社区](/!/tags/community.svg)

<a id="tips-prompting"></a>■ **提示词（3）**

| 技巧 | 来源 |
|-----|--------|
| 向 Claude 发起挑战——"grill me on these changes and don't make a PR until I pass your test."（拷问我的改动，我通过你的测试才许提 PR）或 "prove to me this works"（证明给我看它能跑），让 Claude 自己对比 main 与你的分支 🚫👶 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742752566632544) |
| 修复得平平无奇时——"knowing everything you know now, scrap this and implement the elegant solution"（带着你如今知道的一切，推倒重来，给出优雅的实现） 🚫👶 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742752566632544) |
| 大多数 bug 让 Claude 自己修——把 bug 贴进去，说声 "fix"，别微观管理它怎么修 🚫👶 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742750473720121) |

<a id="tips-planning"></a>■ **规划与规格（7）**

| 技巧 | 来源 |
|-----|--------|
| 永远从[计划模式](https://code.claude.com/docs/en/common-workflows)开始 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179845336527000) |
| 从一份极简规格或提示词起步，让 Claude 用 [AskUserQuestion](https://code.claude.com/docs/en/cli-reference) 工具对你做访谈，再开新会话执行这份规格 | [![Thariq](/!/tags/thariq.svg)](https://x.com/trq212/status/2005315275026260309) |
| 永远做分阶段、带门禁的计划，每个阶段配多个测试（单元、自动化、集成） | [![Dex](/!/tags/community-dex.svg)](/videos/claude-dex-mlops-community-24-mar-26) [![视频](/!/tags/video.svg)](https://youtu.be/YwZR6tc7qYg?t=1032) |
| 把 PRD 拆成纵切面（tracer bullets，曳光弹），每一片都横跨所有层（DB + 服务 + UI）——AI 默认按横切面排期（先 DB 阶段，再 API 阶段，再前端阶段），这会把端到端反馈拖到最后一阶段才出现。出自《程序员修炼之道》 🚫👶 | [![Matt](/!/tags/community-matt.svg)](/videos/claude-matt-pocock-24-apr-26) [![视频](/!/tags/video.svg)](https://youtu.be/-QFHIoCo-Ko) |
| 再开一个 Claude 以资深工程师的视角审查你的计划，或用[跨模型](/development-workflows/cross-model-workflow/cross-model-workflow)做审查 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742745365057733) |
| 交活之前写清详细规格、消除歧义——你写得越具体，产出越好 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742752566632544) |
| 原型 > PRD——直接做 20-30 个版本，别闷头写规格，构建的成本已经足够低，多试就是 | [![Boris](/!/tags/boris-cherny.svg)](https://youtu.be/julbw1JuAz0?t=3630) [![视频](/!/tags/video.svg)](https://youtu.be/julbw1JuAz0?t=3630) |

<a id="tips-context"></a>■ **上下文（5）**

| 技巧 | 来源 |
|-----|--------|
| 1M 上下文模型大约在 30-40 万 token 处开始出现上下文腐化（context rot）——对智能敏感的工作，别让会话漂过这条线 | [![Thariq](/!/tags/thariq.svg)](/tips/claude-thariq-tips-16-apr-26) |
| 大约用到 40% 上下文就进入「变笨区」——"你会感觉到结果开始劣化"。新手："争取控制在 40% 以内，到了 60% 就考虑收尾"。老手：" aggressively 压在 30% 以下"——只有简单任务才放到 60%。切换任务时手动 [/compact](https://code.claude.com/docs/en/interactive-mode) 或 [/clear](https://code.claude.com/docs/en/cli-reference) 重置 | [![Dex](/!/tags/community-dex.svg)](/videos/claude-dex-mlops-community-24-mar-26) [![视频](/!/tags/video.svg)](https://youtu.be/YwZR6tc7qYg?t=1541) |
| 回退优于纠正——双击 Esc 或 [/rewind](https://code.claude.com/docs/en/checkpointing) 回到失败尝试之前，带着学到的经验重新提问，别让失败尝试 + 修正污染上下文 🚫👶 | [![Thariq](/!/tags/thariq.svg)](/tips/claude-thariq-tips-16-apr-26) |
| 带提示做 [/compact](https://code.claude.com/docs/en/interactive-mode)（/compact focus on the auth refactor, drop the test debugging）胜过等自动压缩触发——因上下文腐化而自动压缩时，正是模型最迟钝的时刻 | [![Thariq](/!/tags/thariq.svg)](/tips/claude-thariq-tips-16-apr-26) |
| 用子代理做上下文管理——问自己"这个工具输出我之后还要用吗，还是只要结论？"——20 次文件读取 + 12 次 grep + 3 条死路都留在子代理的上下文里，只有最终报告回到主会话 🚫👶 | [![Thariq](/!/tags/thariq.svg)](/tips/claude-thariq-tips-16-apr-26) |

<a id="tips-session"></a>■ **会话管理（6）**

| 技巧 | 来源 |
|-----|--------|
| 每一轮都是分支点——Claude 结束一轮后，按要延续多少既有上下文，在继续、/rewind、/clear、/compact、子代理之间做选择 | [![Thariq](/!/tags/thariq.svg)](/tips/claude-thariq-tips-16-apr-26) |
| 新任务 = 新会话——相关任务（比如给你刚做完的东西写文档）可以复用上下文提效，但真正的新任务值得开新会话 | [![Thariq](/!/tags/thariq.svg)](/tips/claude-thariq-tips-16-apr-26) |
| 回退之前先 "summarize from here"，让 Claude 写一份交接说明——像现在的 Claude 留给未来的自己的一张便条 | [![Thariq](/!/tags/thariq.svg)](/tips/claude-thariq-tips-16-apr-26) |
| /compact vs /clear——compact 有损但保节奏（任务中途，细节模糊些无妨）；/clear + 简报更费事，但你能精确控制带什么东西前进（高风险的关键一步） | [![Thariq](/!/tags/thariq.svg)](/tips/claude-thariq-tips-16-apr-26) |
| 长会话用 recap——对 Claude 做过什么、接下来做什么写短摘要，隔几分钟或几小时回来时很有用。可在 /config 里关掉 recaps | [![Boris](/!/tags/boris-cherny.svg)](/tips/claude-boris-6-tips-16-apr-26) |
| 给重要会话 [/rename](https://code.claude.com/docs/en/cli-reference)（如 [TODO - refactor task]），之后 [/resume](https://code.claude.com/docs/en/cli-reference) 接回——同时跑多个 Claude 时给每个实例都打上标签 | [![Cat](/!/tags/cat-wu.svg)](https://every.to/podcast/how-to-use-claude-code-like-the-people-who-built-it) |

<a id="tips-claudemd"></a>■ **CLAUDE.md + .claude/rules（8）**

| 技巧 | 来源 |
|-----|--------|
| [CLAUDE.md](https://code.claude.com/docs/en/memory) 每个文件力争控制在 [200 行](https://code.claude.com/docs/en/memory#write-effective-instructions)以内。[humanlayer 只有 60 行](https://www.humanlayer.dev/blog/writing-a-good-claude-md)（[即便如此也不能百分百保证](https://www.reddit.com/r/ClaudeCode/comments/1qn9pb9/claudemd_says_must_use_agent_claude_ignores_it_80/)） | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179840848597422) [![Dex](/!/tags/community-dex.svg)](https://www.humanlayer.dev/blog/writing-a-good-claude-md) |
| `.claude/rules/*.md` 会像 CLAUDE.md 一样自动加载进每个会话——路径加 YAML frontmatter 可改为惰性加载：只在 Claude 碰到匹配 glob 的文件时才加载 | [![Claude](/!/tags/claude.svg)](https://code.claude.com/docs/en/memory#organize-rules-with-claude/rules/) |
| 把领域相关的 CLAUDE.md 规则包进 [\<important if="..."\> 标签](https://www.hlyr.dev/blog/stop-claude-from-ignoring-your-claude-md)，防止文件变长后 Claude 忽略它们 | [![Dex](/!/tags/community-dex.svg)](https://www.hlyr.dev/blog/stop-claude-from-ignoring-your-claude-md) |
| monorepo 用[多个 CLAUDE.md](/best-practice/claude-memory)——祖先 + 后代逐级加载 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2016339448863355206) |
| 用 [.claude/rules/](https://code.claude.com/docs/en/memory#organize-rules-with-claude/rules/) 拆分大段指令 | [![Claude](/!/tags/claude.svg)](https://code.claude.com/docs/en/memory#organize-rules-with-claude/rules/) |
| 任何开发者都应该能启动 Claude、说一句"run the tests"就一次跑通——跑不通，说明你的 CLAUDE.md 缺了关键的 setup/build/test 命令 | [![Dex](/!/tags/community-dex.svg)](https://x.com/dexhorthy/status/2034713765401551053) |
| 保持代码库整洁、把迁移做完——半成品的迁移会让模型迷惑，可能选错模式 | [![Boris](/!/tags/boris-cherny.svg)](https://youtu.be/julbw1JuAz0?t=1112) [![视频](/!/tags/video.svg)](https://youtu.be/julbw1JuAz0?t=1112) |
| 需要强制约束的行为用 [settings.json](/best-practice/claude-settings)（署名、权限、模型）——`attribution.commit: ""` 是确定性生效的，别把 "NEVER add Co-Authored-By" 写进 CLAUDE.md | [![davila7](/!/tags/community-davila7.svg)](https://x.com/dani_avila7/status/2036182734310195550) |

<a id="tips-agents"></a><img src="/!/tags/a.svg" height="14"> **智能体（4）**

| 技巧 | 来源 |
|-----|--------|
| 按功能配置专属的[子代理](https://code.claude.com/docs/en/sub-agents)（额外上下文）+ [技能](https://code.claude.com/docs/en/skills)（渐进式披露），而不是泛泛的 qa、backend engineer | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179850139000872) |
| 说一句 "use subagents" 就能给问题投入更多算力——把任务卸载出去，主上下文保持干净聚焦 🚫👶 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742755737555434) |
| [智能体团队配 tmux](https://code.claude.com/docs/en/agent-teams) + [git worktrees](https://x.com/bcherny/status/2025007393290272904) 做并行开发 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2025007393290272904) |
| 用[测试时计算](https://code.claude.com/docs/en/sub-agents)——相互独立的上下文窗口能让结果更好；一个智能体制造 bug，另一个（同款模型）就能抓住它 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2031151689219321886) |

<a id="tips-commands"></a><img src="/!/tags/c.svg" height="14"> **命令（3）**

| 技巧 | 来源 |
|-----|--------|
| 你的工作流用[命令](https://code.claude.com/docs/en/skills)承载，而不是[子代理](https://code.claude.com/docs/en/sub-agents) | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179847949500714) |
| 每天要重复多次的"内环"工作流都做成[斜杠命令](https://code.claude.com/docs/en/skills)——省去重复输入提示词；命令放在 .claude/commands/ 里并提交进 git | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179847949500714) |
| 一天要做不止一次的事，就做成[技能](https://code.claude.com/docs/en/skills)或[命令](https://code.claude.com/docs/en/skills)——搭 /techdebt、context-dump、analytics 这类命令 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742748984742078) |

<a id="tips-skills"></a><img src="/!/tags/s.svg" height="14"> **技能（9）**

| 技巧 | 来源 |
|-----|--------|
| 用 [context: fork](https://code.claude.com/docs/en/skills) 让技能跑在隔离的子代理里——主上下文只看到最终结果，看不到中间的工具调用。agent 字段可以指定子代理类型 | [![Lydia](/!/tags/lydia.svg)](https://x.com/lydiahallie/status/2033603164398883042) |
| monorepo 把技能放进[子目录](/reports/claude-skills-for-larger-mono-repos) | [![Claude](/!/tags/claude.svg)](https://code.claude.com/docs/en/skills) |
| 技能是文件夹，不是单个文件——用 references/、scripts/、examples/ 子目录实现[渐进式披露](https://code.claude.com/docs/en/skills) | [![Thariq](/!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 每个技能都建一节 Gotchas（易错点）——这是信号密度最高的内容，持续把 Claude 踩过的坑记进去 | [![Thariq](/!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 技能的 description 字段是触发器，不是摘要——为模型而写（"什么情况下该触发我？"） | [![Thariq](/!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 别在技能里写废话——只写能把 Claude 推离默认行为的内容 🚫👶 | [![Thariq](/!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 别在技能里给 Claude 铺铁轨——给目标和约束，而不是事无巨细的分步指令 🚫👶 | [![Thariq](/!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 技能里附上脚本和库，让 Claude 做组合，而不是从头重造样板代码 | [![Thariq](/!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 在 SKILL.md 里内嵌 !command，把动态 shell 输出注入提示词——Claude 会在调用时执行它，模型只看到结果 | [![Lydia](/!/tags/lydia.svg)](https://x.com/lydiahallie/status/2034337963820327017) |

<a id="tips-hooks"></a>■ **钩子（5）**

| 技巧 | 来源 |
|-----|--------|
| 在技能里用[按需钩子](https://code.claude.com/docs/en/skills)——/careful 拦截破坏性命令，/freeze 拦截目录之外的编辑 | [![Thariq](/!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 用 PreToolUse 钩子[统计技能使用情况](https://code.claude.com/docs/en/skills)，找出高频技能和没被触发的技能 | [![Thariq](/!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 用 [PostToolUse 钩子](https://code.claude.com/docs/en/hooks)自动格式化代码——Claude 生成的代码已经格式良好，钩子负责最后那 10%，避免 CI 挂掉 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179852047335529) |
| 用钩子把[权限请求](https://code.claude.com/docs/en/hooks)路由给 Opus——让它扫描攻击并自动放行安全请求 🚫👶 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742755737555434) |
| 用 [Stop 钩子](https://code.claude.com/docs/en/hooks)在一轮结束时催促 Claude 继续推进或自查成果 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2021701059253874861) |

<a id="tips-workflows"></a>■ **工作流（5）**

| 技巧 | 来源 |
|-----|--------|
| 用 [/model](https://code.claude.com/docs/en/model-config) 选模型和推理强度，[/context](https://code.claude.com/docs/en/interactive-mode) 看上下文占用，[/usage](https://code.claude.com/docs/en/costs) 查套餐限额，[/extra-usage](https://code.claude.com/docs/en/interactive-mode) 配置超额计费，[/config](https://code.claude.com/docs/en/settings) 调配置——计划模式用 Opus、写代码用 Sonnet，两头的好处都拿到 | [![Cat](/!/tags/cat-wu.svg)](https://x.com/_catwu/status/1955694117264261609) |
| 在 [/config](https://code.claude.com/docs/en/settings) 里永远开着 [thinking 模式](https://code.claude.com/docs/en/model-config)（能看到推理过程）和[输出风格（Output Style）](https://code.claude.com/docs/en/output-styles) Explanatory（能看到带 ★ Insight 框的详细输出），更好理解 Claude 的每个决策 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179838864666847) |
| 提示词里用 ultrathink 关键词触发[高强度推理](https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking#tips-and-best-practices) | [![Claude](/!/tags/claude.svg)](https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking#tips-and-best-practices) |
| /focus 模式隐藏全部中间过程，只显示最终结果——相信模型会跑对命令，你只看结果（用 /focus 切换） | [![Boris](/!/tags/boris-cherny.svg)](/tips/claude-boris-6-tips-16-apr-26) |
| 用 Opus 4.7 的自适应思考调推理档位——low 换速度和更少 token，max 换最高智能（滑杆：low · medium · high · xhigh · max） | [![Boris](/!/tags/boris-cherny.svg)](/tips/claude-boris-6-tips-16-apr-26) |

<a id="tips-workflows-advanced"></a>■ **工作流进阶（9）**

| 技巧 | 来源 |
|-----|--------|
| 多用 ASCII 图来吃透你的架构 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742759218794768) |
| 本地周期性监控用 [/loop](https://code.claude.com/docs/en/scheduled-tasks)（最长 30 天）· 机器关着也在跑的云端周期任务用 [/schedule](https://code.claude.com/docs/en/routines) | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2038454341884154269) |
| 长时间自主任务用 [Ralph Wiggum 插件](https://github.com/shanraisshan/ralph-wiggum-self-evolving-loop) | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179858435281082) |
| 用带通配符语法的 [/permissions](https://code.claude.com/docs/en/permissions)（Bash(npm run *), Edit(/docs/**)）替代 dangerously-skip-permissions | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179854077407667) |
| 用 [/sandbox](https://code.claude.com/docs/en/sandboxing) 以文件和网络隔离减少权限弹窗——内部实测减少 84% | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2021700506465579443) [![Cat](/!/tags/cat-wu.svg)](https://creatoreconomy.so/p/inside-claude-code-how-an-ai-native-actually-works-cat-wu) |
| 投入打磨[产品验证](https://code.claude.com/docs/en/skills)类技能（signup-flow-driver、checkout-verifier）——花一周做到完美是值得的 | [![Thariq](/!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 用[自动模式](https://code.claude.com/docs/en/permission-modes#eliminate-permission-prompts-with-auto-mode)替代 dangerously-skip-permissions——由模型分类器判断每条命令是否安全并自动放行，有风险就暂停来问。Shift+Tab 在 Ask → Plan → Auto 模式间循环 🚫👶 | [![Boris](/!/tags/boris-cherny.svg)](/tips/claude-boris-6-tips-16-apr-26) |
| 用 /less-permission-prompts 技能扫描会话历史，找出反复弹权限的安全 bash/MCP 命令，生成推荐允许清单贴进 [settings](/best-practice/claude-settings) | [![Boris](/!/tags/boris-cherny.svg)](/tips/claude-boris-6-tips-16-apr-26) |
| 搭一个 /go 技能：（1）用 bash/浏览器/计算机操作做端到端测试（2）跑 /simplify（3）提一个 PR——这样你回来时，代码已经被验证能跑 🚫👶 | [![Boris](/!/tags/boris-cherny.svg)](/tips/claude-boris-6-tips-16-apr-26) |

<a id="tips-git-pr"></a>■ **Git / PR（5）**

| 技巧 | 来源 |
|-----|--------|
| PR 保持小而聚焦——[中位数 118 行](/tips/claude-boris-2-tips-25-mar-26)（一天 141 个 PR、改动 4.5 万行），一个 PR 一个功能，review 和回滚都更容易 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2038552880018538749) |
| 永远 [squash merge](/tips/claude-boris-2-tips-25-mar-26) PR——历史线性干净，一个功能一个 commit，git revert 和 git bisect 都好用 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2038552880018538749) |
| 勤提交——争取每小时至少 commit 一次，任务一完成就提交 | ![Shayan](/!/tags/community-shayan.svg) |
| 在同事的 PR 上 [@\[claude\]](https://github.com/apps/claude)，让它在 review 反馈反复出现时自动生成 lint 规则——把自己从 code review 里自动化出去 🚫👶 | [![Boris](/!/tags/boris-cherny.svg)](https://youtu.be/julbw1JuAz0?t=2715) [![视频](/!/tags/video.svg)](https://youtu.be/julbw1JuAz0?t=2715) |
| 多智能体 PR 分析用 [/code-review](https://code.claude.com/docs/en/code-review)——合并前抓 bug、安全漏洞和回归 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2031089411820228645) |

<a id="tips-debugging"></a>■ **调试（6）**

| 技巧 | 来源 |
|-----|--------|
| 养成习惯：卡在任何问题上就截图发给 Claude | ![Shayan](/!/tags/community-shayan.svg) |
| 用 MCP（[Claude in Chrome](https://code.claude.com/docs/en/chrome)、[Playwright](https://github.com/microsoft/playwright-mcp)、[Chrome DevTools](https://developer.chrome.com/blog/chrome-devtools-mcp)）让 Claude 自己看 Chrome 控制台日志 | [![Claude](/!/tags/claude.svg)](https://code.claude.com/docs/en/chrome) |
| 永远让 Claude 把你要看日志的终端挂成后台任务来跑，调试省心得多 | ![Shayan](/!/tags/community-shayan.svg) |
| [/doctor](https://code.claude.com/docs/en/cli-reference) 诊断安装、认证和配置问题 | ![Shayan](/!/tags/community-shayan.svg) |
| QA 用[跨模型](/development-workflows/cross-model-workflow/cross-model-workflow)——比如用 [Codex](https://github.com/shanraisshan/codex-cli-best-practice) 审计划和实现 | ![Shayan](/!/tags/community-shayan.svg) |
| agentic 搜索（glob + grep）胜过 RAG——Claude Code 试过又弃用了向量数据库，因为代码会漂移失同步、权限也复杂 | [![Boris](/!/tags/boris-cherny.svg)](https://youtu.be/julbw1JuAz0?t=3095) [![视频](/!/tags/video.svg)](https://youtu.be/julbw1JuAz0?t=3095) |

<a id="tips-utilities"></a>■ **效率工具（5）**

| 技巧 | 来源 |
|-----|--------|
| 终端用 [iTerm](https://iterm2.com/)/[Ghostty](https://ghostty.org/)/[tmux](https://github.com/tmux/tmux)，别用 IDE（[VS Code](https://code.visualstudio.com/)/[Cursor](https://www.cursor.com/)） | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742753971769626) |
| 语音提示词用 [/voice](https://code.claude.com/docs/en/voice-dictation) 或 [Wispr Flow](https://wisprflow.ai)（10 倍生产力） | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2038454362226467112) |
| [claude-code-hooks](https://github.com/shanraisshan/claude-code-hooks) 给 Claude 加声音反馈 | ![Shayan](/!/tags/community-shayan.svg) |
| [状态栏](https://github.com/shanraisshan/claude-code-status-line)让你随时掌握上下文水位、压缩更快 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2021700784019452195) ![Shayan](/!/tags/community-shayan.svg) |
| 探索 [settings.json](/best-practice/claude-settings) 里的特性，比如 [Plans Directory](/best-practice/claude-settings#plans-directory)、[Spinner Verbs](/best-practice/claude-settings#display--ux)，打造个性化体验 | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2021701145023197516) |

<a id="tips-daily"></a>■ **日常（2）**

| 技巧 | 来源 |
|-----|--------|
| 每天[更新](https://code.claude.com/docs/en/setup) Claude Code | ![Shayan](/!/tags/community-shayan.svg) |
| 一天从读 [changelog](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md) 开始 | ![Shayan](/!/tags/community-shayan.svg) |

<a id="tips-usage"></a>■ **用量与限额（2）**

| 技巧 | 来源 |
|-----|--------|
| 撞到限额了？先看 Settings → Usage → "Reset for free" 再掏钱——Anthropic 偶尔会送免费的[限额重置](/reports/claude-usage-and-rate-limits#limit-resets--free-refills)（发布活动、补偿额度），网页端做的重置同样能解锁 Claude Code | ![Shayan](/!/tags/community-shayan.svg) [![视频](/!/tags/video.svg)](video-studio/2026-11-11-weekly-limit-reset-tip/weekly-limit-reset-tip.mp4) |
| Max 或 Ultra 套餐可在 Settings → Billing 关联 Console 组织，领取[每月 API 额度](/reports/claude-usage-and-rate-limits#monthly-api-credits-max-ultra-team)（$100 / $200）——覆盖 API 和 Agent SDK，不覆盖 Claude Code 用量，且不结转 | ![Shayan](/!/tags/community-shayan.svg) [![视频](/!/tags/video.svg)](video-studio/2026-11-11-weekly-limit-reset-tip/weekly-limit-reset-tip.mp4) |

![Boris Cherny + 团队](/!/tags/claude.svg)

| 文章 / 推文 | 来源 |
|-----------------|--------|
| [6 Tips for Getting More Out of Opus 4.7（Boris）\| 16/Apr/26](/tips/claude-boris-6-tips-16-apr-26) | [推文](https://x.com/bcherny) |
| [Session Management & 1M Context（Thariq）\| 16/Apr/26](/tips/claude-thariq-tips-16-apr-26) | [推文](https://x.com/trq212) |
| [15 Hidden & Under-Utilized Features in Claude Code（Boris）\| 30/Mar/26](/tips/claude-boris-15-tips-30-mar-26) | [推文](https://x.com/bcherny/status/2038454336355999749) |
| [Squash Merging & PR Size Distribution（Boris）\| 25/Mar/26](/tips/claude-boris-2-tips-25-mar-26) | [推文](https://x.com/bcherny/status/2038552880018538749) |
| [Lessons from Building Claude Code: How We Use Skills（Thariq）\| 17/Mar/26](/tips/claude-thariq-tips-17-mar-26) | [文章](https://x.com/trq212/status/2033949937936085378) |
| [Code Review & Test Time Compute（Boris）\| 10/Mar/26](/tips/claude-boris-2-tips-10-mar-26) | [推文](https://x.com/bcherny/status/2031089411820228645) |
| /loop——调度最长 3 天的周期任务（Boris）\| 07 Mar 2026 | [推文](https://x.com/bcherny/status/2030193932404150413) |
| AskUserQuestion + ASCII Markdowns（Thariq）\| 28 Feb 2026 | [推文](https://x.com/trq212/status/2027543858289250472) |
| Seeing like an Agent——构建 Claude Code 的经验教训（Thariq）\| 28 Feb 2026 | [文章](https://x.com/trq212/status/2027463795355095314) |
| Git Worktrees——boris 的 5 种用法 \| 21 Feb 2026 | [推文](https://x.com/bcherny/status/2025007393290272904) |
| Lessons from Building Claude Code: Prompt Caching Is Everything（Thariq）\| 20 Feb 2026 | [文章](https://x.com/trq212/status/2024574133011673516) |
| [12 ways how people are customizing their claudes（Boris）\| 12/Feb/26](/tips/claude-boris-12-tips-12-feb-26) | [推文](https://x.com/bcherny/status/2021699851499798911) |
| [10 tips for using Claude Code from the team（Boris）\| 01/Feb/26](/tips/claude-boris-10-tips-01-feb-26) | [推文](https://x.com/bcherny/status/2017742741636321619) |
| [How I use Claude Code——13 tips from my surprisingly vanilla setup（Boris）\| 03/Jan/26](/tips/claude-boris-13-tips-03-jan-26) | [推文](https://x.com/bcherny/status/2007179832300581177) |
| Ask Claude to interview you using AskUserQuestion tool（Thariq）\| 28/Dec/25 | [推文](https://x.com/trq212/status/2005315275026260309) |
| Always use plan mode, give Claude a way to verify, use /code-review（Boris）\| 27/Dec/25 | [推文](https://x.com/bcherny/status/2004711722926616680) |

#### 来自 Claude Code CLI 二进制的技巧

[Spinner Verbs & Tips（提取自 CLI 二进制 v2.1.121）](/reports/claude-spinner-verbs-and-tips)

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>
## 🎬 视频与播客

| 视频 / 播客 | 来源 | YouTube |
|-----------------|--------|--------|
| From Vibe Coding to Agentic Engineering（Andrej）\| 02 May 2026 \| AI Engineer | [![Karpathy](/!/tags/community-karpathy.svg)](https://x.com/karpathy) | [YouTube](https://www.youtube.com/watch?v=96jN2OCOfLs) |
| Full Walkthrough: Workflow for AI Coding（Matt）\| 24 Apr 2026 \| Matt Pocock | [![Matt](/!/tags/community-matt.svg)](https://x.com/mattpocockuk) | [YouTube](https://youtu.be/-QFHIoCo-Ko) |
| Everything We Got Wrong About Research-Plan-Implement（Dex）\| 24 Mar 2026 \| MLOps Community | [![Dex](/!/tags/community-dex.svg)](https://x.com/daborhyde) | [YouTube](https://youtu.be/YwZR6tc7qYg) |
| Building Claude Code with Boris Cherny（Boris）\| 04 Mar 2026 \| The Pragmatic Engineer | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny) | [YouTube](https://youtu.be/julbw1JuAz0) |
| Head of Claude Code: What happens after coding is solved（Boris）\| 19 Feb 2026 \| Lenny's Podcast | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny) | [YouTube](https://youtu.be/We7BZVKbCVw) |
| Inside Claude Code With Its Creator Boris Cherny（Boris）\| 17 Feb 2026 \| Y Combinator | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny) | [YouTube](https://youtu.be/PQU9o_5rHC4) |
| Boris Cherny（Claude Code 作者）谈他的职业成长（Boris）\| 15 Dec 2025 \| Ryan Peterman | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny) | [YouTube](https://youtu.be/AmdLVWMdjOk) |
| The Secrets of Claude Code From the Engineers Who Built It（Cat）\| 29 Oct 2025 \| Every | [![Boris](/!/tags/boris-cherny.svg)](https://x.com/bcherny) | [YouTube](https://youtu.be/IDSAMqip6ms) |

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>

## 🔔 关注渠道

| 来源 | 名称 | 徽章 |
|--------|------|-------|
| ![Reddit](https://img.shields.io/badge/-FF4500?style=flat&logo=reddit&logoColor=white) | [r/ClaudeAI](https://www.reddit.com/r/ClaudeAI/), [r/ClaudeCode](https://www.reddit.com/r/ClaudeCode/), [r/Anthropic](https://www.reddit.com/r/Anthropic/) | ![Boris + 团队](/!/tags/claude.svg) |
| ![X](https://img.shields.io/badge/-000?style=flat&logo=x&logoColor=white) | [Claude](https://x.com/claudeai), [Claude Devs](https://x.com/ClaudeDevs), [Anthropic](https://x.com/AnthropicAI), [Boris](https://x.com/bcherny), [Thariq](https://x.com/trq212), [Cat](https://x.com/_catwu), [Lydia](https://x.com/lydiahallie), [Noah](https://x.com/noahzweben), [Anthony](https://x.com/amorriscode), [Alex](https://x.com/alexalbert__), [Kenneth](https://x.com/neilhtennek) | ![Boris + 团队](/!/tags/claude.svg) |
| ![X](https://img.shields.io/badge/-000?style=flat&logo=x&logoColor=white) | [Jesse Kriss](https://x.com/obra)（[Superpowers](https://github.com/obra/superpowers)）, [Affaan Mustafa](https://x.com/affaanmustafa)（[ECC](https://github.com/affaan-m/everything-claude-code)）, [Garry Tan](https://x.com/garrytan)（[gstack](https://github.com/garrytan/gstack)）, [Dex Horthy](https://x.com/dexhorthy)（[HumanLayer](https://github.com/humanlayer/humanlayer)）, [Kieran Klaassen](https://x.com/kieranklaassen)（[Compound Eng](https://github.com/EveryInc/compound-engineering-plugin)）, [Tabish Gilani](https://x.com/0xTab)（[OpenSpec](https://github.com/Fission-AI/OpenSpec)）, [Brian McAdams](https://x.com/BMadCode)（[BMAD](https://github.com/bmad-code-org/BMAD-METHOD)）, [Lex Christopherson](https://x.com/official_taches)（[GSD](https://github.com/gsd-build/get-shit-done)）, [Matt Pocock](https://x.com/mattpocockuk)（[Skills](https://github.com/mattpocock/skills)）, [Dani Avila](https://x.com/dani_avila7)（[CC Templates](https://github.com/davila7/claude-code-templates)）, [Dan Shipper](https://x.com/danshipper)（[Every](https://every.to/)）, [Andrej Karpathy](https://x.com/karpathy)（[AutoResearch](https://x.com/karpathy/status/2015883857489522876)）, [Peter Steinberger](https://x.com/steipete)（[OpenClaw](https://x.com/openclaw)）, [Sigrid Jin](https://x.com/realsigridjin)（[claw-code](https://github.com/ultraworkers/claw-code)）, [Yeachan Heo](https://x.com/bellman_ych)（[oh-my-claudecode](https://github.com/Yeachan-Heo/oh-my-claudecode)） | ![社区](/!/tags/community.svg) |
| ![YouTube](https://img.shields.io/badge/-F00?style=flat&logo=youtube&logoColor=white) | [Anthropic](https://www.youtube.com/@anthropic-ai) | ![Boris + 团队](/!/tags/claude.svg) |
| ![YouTube](https://img.shields.io/badge/-F00?style=flat&logo=youtube&logoColor=white) | [Lenny's Podcast](https://www.youtube.com/@LennysPodcast), [Y Combinator](https://www.youtube.com/@ycombinator), [The Pragmatic Engineer](https://www.youtube.com/@pragmaticengineer), [Ryan Peterman](https://www.youtube.com/@ryanlpeterman), [Every](https://www.youtube.com/@every_media), [MLOps Community](https://www.youtube.com/@MLOps) | ![社区](/!/tags/community.svg) |

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>

## ☠️ 初创公司与商业产品

| Claude | 替代了 |
|-|-|
|[**代码审查（Code Review）**](https://code.claude.com/docs/en/code-review)|[Greptile](https://greptile.com), [CodeRabbit](https://coderabbit.ai), [Devin Review](https://devin.ai), [OpenDiff](https://opendiff.com), [Cursor BugBot](https://bugbot.dev)|
|[**语音输入（Voice Dictation）**](https://code.claude.com/docs/en/voice-dictation)|[Wispr Flow](https://wisprflow.ai), [SuperWhisper](https://superwhisper.com/)|
|[**远程控制（Remote Control）**](https://code.claude.com/docs/en/remote-control)|[OpenClaw](https://openclaw.ai/)|
|[**Claude in Chrome**](https://code.claude.com/docs/en/chrome)|[Playwright MCP](https://github.com/microsoft/playwright-mcp), [Chrome DevTools MCP](https://developer.chrome.com/blog/chrome-devtools-mcp)|
|[**计算机操作（Computer Use）**](https://docs.anthropic.com/en/docs/agents-and-tools/computer-use)|[OpenAI CUA](https://openai.com/index/computer-using-agent/)|
|[**Cowork**](https://claude.com/blog/cowork-research-preview)|[ChatGPT Agent](https://openai.com/chatgpt/agent/), [Perplexity Computer](https://www.perplexity.ai/computer/), [Manus](https://manus.im)|
|[**任务（Tasks）**](https://x.com/trq212/status/2014480496013803643)|[Beads](https://github.com/steveyegge/beads)|
|[**计划模式（Plan Mode）**](https://code.claude.com/docs/en/common-workflows)|[Agent OS](https://github.com/buildermethods/agent-os)|
|[**设计（Design）**](https://claude.com/design)|[Figma](https://figma.com), [Framer](https://framer.com), [Sketch](https://sketch.com), [v0](https://v0.dev)|
|[**Agent SDK**](https://code.claude.com/docs/en/agent-sdk/overview)|[LangChain](https://langchain.com), [LangGraph](https://www.langchain.com/langgraph), [CrewAI](https://www.crewai.com), [AutoGen](https://github.com/microsoft/autogen), [OpenAI Assistants API](https://platform.openai.com/docs/assistants/overview)|
|[**技能 / 插件**](https://code.claude.com/docs/en/plugins)|YC AI 套壳初创公司（[reddit](https://reddit.com/r/ClaudeAI/comments/1r6bh4d/claude_code_skills_are_basically_yc_ai_startup/)）|

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>
<a id="billion-dollar-questions"></a>
![十亿美元级问题](/!/tags/billion-dollar-questions.svg)

*如果你有答案，欢迎写信告诉我：shanraisshan@gmail.com*

**记忆与指令（4）**

1. CLAUDE.md 里到底该写什么——又该把什么留在外面？
2. 如果已经有了一份 CLAUDE.md，还有必要再单独搞 constitution.md 或 rules.md 吗？
3. CLAUDE.md 应该多久更新一次？怎么判断它已经过时了？
4. 为什么 Claude 依然无视 CLAUDE.md 里的指令——哪怕全大写写着 MUST？（[reddit](https://reddit.com/r/ClaudeCode/comments/1qn9pb9/claudemd_says_must_use_agent_claude_ignores_it_80/)）

**智能体、技能与工作流（6）**

1. 什么时候该用命令，什么时候用智能体或技能——什么情况下朴素的 Claude Code 反而更好？
2. 随着模型进步，智能体、命令和工作流应该多久更新一次？
3. 该配通才型子代理，还是按功能/角色专精的智能体？给子代理写一份细致的人设能提升质量吗？研究/愿景类任务的"完美人设提示词"长什么样？
4. 该依赖 Claude Code 内置的计划模式——还是自建一个贯彻你团队工作流的规划命令/智能体？
5. 如果你有一个个人技能（比如带你自己代码风格的 /implement），如何与社区技能（如 /simplify）共存而不冲突——它们打架时谁说了算？
6. 我们到底了没？能把现有代码库转成规格、删掉代码，然后让 AI 仅凭这些规格重新生成一模一样的代码吗？

**规格与文档（3）**

1. 仓库里的每个功能都该有一份 markdown 规格文件吗？
2. 新功能落地后，规格要多久更新一次才不会过时？
3. 实现新功能时，如何处理它对其他功能规格的连锁影响？

### 🤔 [代码还重要吗？](https://github.com/shanraisshan/agentic-engineering)

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>

## 研究报告

<p align="center">
  <a href="reports/claude-agent-sdk-vs-cli-system-prompts.md"><img src="https://img.shields.io/badge/Agent_SDK_vs_CLI-555?style=for-the-badge" alt="Agent SDK 对比 CLI"></a>
  <a href="reports/claude-in-chrome-v-chrome-devtools-mcp.md"><img src="https://img.shields.io/badge/Browser_Automation_MCP-555?style=for-the-badge" alt="浏览器自动化 MCP"></a>
  <a href="reports/claude-global-vs-project-settings.md"><img src="https://img.shields.io/badge/Global_vs_Project_Settings-555?style=for-the-badge" alt="全局设置对比项目设置"></a>
  <a href="reports/claude-skills-for-larger-mono-repos.md"><img src="https://img.shields.io/badge/Skills_in_Monorepos-555?style=for-the-badge" alt="Monorepo 中的技能"></a>
  <br>
  <a href="reports/claude-agent-memory.md"><img src="https://img.shields.io/badge/Agent_Memory-555?style=for-the-badge" alt="智能体记忆"></a>
  <a href="reports/claude-advanced-tool-use.md"><img src="https://img.shields.io/badge/Advanced_Tool_Use-555?style=for-the-badge" alt="高级工具使用"></a>
  <a href="reports/claude-usage-and-rate-limits.md"><img src="https://img.shields.io/badge/Usage_&_Rate_Limits-555?style=for-the-badge" alt="用量与限额"></a>
  <a href="reports/claude-agent-command-skill.md"><img src="https://img.shields.io/badge/Agents_vs_Commands_vs_Skills-555?style=for-the-badge" alt="智能体对比命令对比技能"></a>
  <br>
  <a href="reports/llm-day-to-day-degradation.md"><img src="https://img.shields.io/badge/LLM_Degradation-555?style=for-the-badge" alt="LLM 退化"></a>
  <a href="reports/why-harness-is-important.md"><img src="https://img.shields.io/badge/Why_Harness_is_Important-555?style=for-the-badge" alt="Harness 为何重要"></a>
  <a href="reports/claude-spinner-verbs-and-tips.md"><img src="https://img.shields.io/badge/Spinner_Verbs_&_Tips-555?style=for-the-badge" alt="Spinner 动词与技巧"></a>
</p>

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>

<a id="how-to-use"></a>

## <img src="/!/tags/how-to-use-hd.svg" alt="使用指南">

按下面几步来，把本仓库的价值榨干：

1. **把本仓库当一门课程来读，而不是当工作流或技能用**。它首先是参考资料，实操在后面。
2. **别把 Claude 当聊天机器人**。学会那些原语——智能体、命令、技能、钩子——再自己组装成工作流。
3. **跑一遍 [`/weather-orchestrator`](/orchestration-workflow/orchestration-workflow)**，完整看一遍 命令 → 智能体 → 技能 的流程。任何开发工作流——从规划到交付——都可以拿它当模板。
4. **工作时留意自定义钩子的音效**。它们的实现放在专门的 [Claude Code Hooks 仓库](https://github.com/shanraisshan/claude-code-hooks)；其他模式比如[智能体团队](/implementation/claude-agent-teams-implementation)就随本仓库的 `implementation/` 目录交付。
5. **从 [🔥 最新特性](#-最新特性)子表学进阶主题及其实现**——比如 [Ralph Wiggum 自进化循环](https://github.com/shanraisshan/ralph-wiggum-self-evolving-loop)就是一个完整可克隆的仓库，端到端展示其中一种模式。
6. **在你自己的项目里，把 Claude 指向[技巧与窍门](#-技巧与窍门84)一节**，让它提修改建议——尤其是如何重构你的 `CLAUDE.md`。每条技巧都来自 Claude 团队或社区。
7. **订阅[关注渠道](#-关注渠道)一节里的 Reddit 和 YouTube 频道**，跟上社区的节奏。

**🎬 视频**

<a href="https://www.youtube.com/watch?v=AkAhkalkRY4"><img src="/!/thumbnail/video-1.png" alt="在 YouTube 上观看" width="240"></a>
<a href="https://youtu.be/lPjhM6BBK0Q"><img src="/!/thumbnail/video-2.png" alt="在 YouTube 上观看" width="240"></a>

**📊 演讲**

<a href="https://github.com/shanraisshan/claude-code-best-practice/tree/main/presentation/2026-04-25-gdg-kolachi-cli-claude-code-gemini"><img src="/!/thumbnail/presentation-1.png" alt="Claude Code & Gemini CLI — GDG Kolachi" width="240"></a>

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>

<p align="center">
  <a href="https://github.com/trending?since=monthly"><img src="/!/root/github-trending.png" alt="GitHub Trending" width="1200"></a><br>
  ✨2026 年 3 月 GitHub 趋势榜✨
</p>

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=shanraisshan/claude-code-best-practice&type=Date&v=2)](https://star-history.com/#shanraisshan/claude-code-best-practice&Date)

<a href="https://github.com/shanraisshan/claude-code-best-practice/stargazers"><img src="https://img.shields.io/github/stars/shanraisshan/claude-code-best-practice?style=flat&label=%E2%98%85&labelColor=555&color=white" alt="GitHub Stars" align="center"></a> star 数还在涨

## 作者的其他仓库

<table>
<tr>
<td align="center" width="140">
  <a href="https://github.com/shanraisshan/claude-code-hooks"><img src="/!/claude-speaking.svg" alt="Claude Code Hooks" width="64" height="64"></a><br>
  <a href="https://github.com/shanraisshan/claude-code-hooks"><strong>Claude Code<br>Hooks</strong></a>
</td>
<td align="center" width="140">
  <a href="https://github.com/shanraisshan/codex-cli-best-practice"><img src="/!/codex-jumping.svg" alt="Codex CLI Best Practice" width="64" height="64"></a><br>
  <a href="https://github.com/shanraisshan/codex-cli-best-practice"><strong>Codex CLI<br>Best Practice</strong></a>
</td>
<td align="center" width="140">
  <a href="https://github.com/shanraisshan/codex-cli-hooks"><img src="/!/codex-speaking.svg" alt="Codex CLI Hooks" width="64" height="64"></a><br>
  <a href="https://github.com/shanraisshan/codex-cli-hooks"><strong>Codex CLI<br>Hooks</strong></a>
</td>
<td align="center" width="140">
  <a href="https://github.com/shanraisshan/gemini-cli-best-practice"><img src="/!/gemini-jumping.svg" alt="Gemini CLI Best Practice" width="64" height="64"></a><br>
  <a href="https://github.com/shanraisshan/gemini-cli-best-practice"><strong>Gemini CLI<br>Best Practice</strong></a>
</td>
<td align="center" width="140">
  <a href="https://github.com/shanraisshan/gemini-cli-hooks"><img src="/!/gemini-speaking.svg" alt="Gemini CLI Hooks" width="64" height="64"></a><br>
  <a href="https://github.com/shanraisshan/gemini-cli-hooks"><strong>Gemini CLI<br>Hooks</strong></a>
</td>
</tr>
</table>

## 开发与维护

![开发方式](/!/tags/developed-by.svg)

> | # | 工作流 | 说明 |
> |---|----------|-------------|
> | 1 | /workflows:development-workflows | 并行研究全部 10 个工作流仓库，更新 DEVELOPMENT WORKFLOWS 表与跨工作流分析报告 |
> | 2 | /workflows:skill-collections | 并行研究全部 5 个技能合集仓库，更新 SKILL COLLECTIONS 表 |
> | 3 | /workflows:agent-collections | 并行研究全部智能体合集仓库，更新 AGENT COLLECTIONS 表 |
> | 4 | /workflows:best-practice:workflow-concepts | 用最新的 Claude Code 特性与概念更新 README 的 CONCEPTS 区 |
> | 5 | /workflows:best-practice:workflow-claude-settings | 跟踪 Claude Code settings 报告的变更，找出需要更新的内容 |
> | 6 | /workflows:best-practice:workflow-claude-subagents | 跟踪 Claude Code subagents 报告的变更，找出需要更新的内容 |
> | 7 | /workflows:best-practice:workflow-claude-commands | 跟踪 Claude Code commands 报告的变更，找出需要更新的内容 |
> | 8 | /workflows:best-practice:workflow-claude-skills | 跟踪 Claude Code skills 报告的变更，找出需要更新的内容 |

## 其他

[![Claude for OSS](/!/tags/claude-for-oss.svg)](https://claude.com/contact-sales/claude-for-oss)
[![Claude 社区大使](/!/tags/claude-community-ambassador.svg)](https://claude.com/community/ambassadors)
[![Claude 认证架构师](/!/tags/claude-certified-architect.svg)](https://anthropic.skilljar.com/claude-certified-architect-foundations-access-request)
[![Anthropic 学院](/!/tags/anthropic-academy.svg)](https://anthropic.skilljar.com/)
[![在 WhatsApp 加入 Claude Pakistan 社区](/!/tags/whatsapp-claude-pakistan.svg)](https://chat.whatsapp.com/BDUV2stIS0c7X5uY7RY6nS)

<p align="center">
  <img src="/!/claude-jumping.svg" alt="章节分隔" width="60" height="50">
</p>

## <img src="/!/tags/sponsor-heart.svg" width="22" height="22" align="center"> 赞助我的工作

如果你喜欢我的作品，请我喝一杯 doodh patti 🍵（奶茶）

<a href="https://buy.polar.sh/polar_cl_R6wjUESl8RiJD0iVaTyStBUV6WNuYvDmLJ0si1XXj4C"><img src="/!/tags/polar.svg" alt="Polar" width="40" height="40" align="center"></a> <a href="https://buy.polar.sh/polar_cl_R6wjUESl8RiJD0iVaTyStBUV6WNuYvDmLJ0si1XXj4C"><strong>Polar</strong></a>

**想把你的品牌放进页眉**？页眉广告位开放中——邮件联系 [shanraisshan@gmail.com](mailto:shanraisshan@gmail.com)。

---

> **非官方中文翻译声明**：本页为 https://github.com/shanraisshan/claude-code-best-practice（快照 cee187ab，v2.1.348，2026-12-16）的社区中文翻译，仅供学习参考，非官方文档；以英文原版为准。

