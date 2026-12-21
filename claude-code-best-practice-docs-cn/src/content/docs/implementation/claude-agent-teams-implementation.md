---
title: 智能体团队实现示例
description: 智能体团队会启动多个相互独立的 Claude Code 会话，经共享任务列表协同；本页演示如何用它构建并运行时间编排工作流。
---

![最后更新](https://img.shields.io/badge/Last_Updated-Mar_12%2C_2026-white?style=flat&labelColor=555)

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

<a href="#time-orchestration"><img src="/!/tags/implemented-hd.svg" alt="已实现"></a>

<p align="center">
  <img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/implementation/assets/impl-agent-teams.png" alt="智能体团队实战——tmux 分屏模式" width="100%">
</p>

智能体团队会启动**多个相互独立的 Claude Code 会话**，通过共享任务列表进行协调。与子代理（同一会话内相互隔离的上下文分支）不同，每个队友都拥有自己完整的上下文窗口，并自动加载 CLAUDE.md、MCP 服务器与技能。

---

## ![使用方法](/!/tags/how-to-use.svg)

这套时间编排工作流完全由一个智能体团队构建。要运行成品：

```bash
cd agent-teams
claude
/time-orchestrator
```

这会调用**Command → Agent → Skill** 流水线：智能体获取迪拜当前时间，技能再把 SVG 时间卡片渲染到 `agent-teams/output/dubai-time.svg`。

---

## ![实现方法](/!/tags/how-to-implement.svg)

你可以用智能体团队复刻天气编排工作流——在本例中，这套时间编排工作流就是完全由一个智能体团队构建的。

### 1. 安装 [iTerm2](https://iterm2.com/) 与 tmux

```bash
brew install --cask iterm2
brew install tmux
```

### 2. 启动 iTerm2 → tmux → Claude

```bash
tmux new -s dev
CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 claude
```

### 3. 输入团队结构提示词

<a id="time-orchestration"></a>

把这段提示词粘贴给 Claude，即可用智能体团队引导生成一套完整的时间编排工作流：

主提示词：**[agent-teams-prompt.md](https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/agent-teams/agent-teams-prompt.md)**

### 团队协作流程

```
┌──────────────────────────────────────────────────────────────┐
│                         LEAD (You)                           │
│       "Create an agent team to build time orchestration"     │
└──────────────────────────┬───────────────────────────────────┘
                           │ spawns team (all parallel)
              ┌────────────┼────────────┐
              ▼            ▼            ▼
   ┌────────────────┐ ┌──────────┐ ┌──────────────┐
   │ Command        │ │ Agent    │ │ Skill        │
   │ Architect      │ │ Engineer │ │ Designer     │
   │                │ │          │ │              │
   │ agent-teams/   │ │ agent-   │ │ agent-teams/ │
   │ .claude/       │ │ teams/   │ │ .claude/     │
   │ commands/      │ │ .claude/ │ │ skills/      │
   │ time-          │ │ agents/  │ │ time-svg-    │
   │ orchestrator.md│ │ time-    │ │ creator/     │
   │                │ │ agent.md │ │              │
   └───────┬────────┘ └────┬─────┘ └──────┬───────┘
           │               │              │
           ▼               ▼              ▼
   ┌──────────────────────────────────────────────────┐
   │            Shared Task List                      │
   │  ☐ Agree on data contract: {time, tz, formatted} │
   │  ☐ Command uses Agent tool (not bash)            │
   │  ☐ Agent preloads time-fetcher skill             │
   │  ☐ Skill reads time from context (no re-fetch)   │
   │  ☐ All files inside agent-teams/.claude/         │
   └──────────────────────────────────────────────────┘
                       │
                       ▼
          ┌──────────────────────────────┐
          │  cd agent-teams && claude    │
          │    /time-orchestrator        │
          │   Command → Agent → Skill    │
          └──────────────────────────────┘
```
