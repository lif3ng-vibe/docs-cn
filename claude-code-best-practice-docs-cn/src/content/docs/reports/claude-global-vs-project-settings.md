---
title: 全局 vs 项目级功能
description: 一份综合对照：哪些 Claude Code 功能仅存在于全局（~/.claude/），哪些同时具备全局与项目级（.claude/）两种形态，以及设置覆盖优先级与背后的设计原则。
---

一份综合对照：哪些 Claude Code 功能仅属于全局（`~/.claude/`），哪些同时具备全局与项目级（`.claude/`）两种等价形态。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

## 目录

1. [概览](#概览)
2. [仅全局功能](#仅全局功能)
3. [双作用域功能](#双作用域功能)
4. [设置优先级](#设置优先级)
5. [目录结构对比](#目录结构对比)
6. [任务系统](#任务系统)
7. [智能体团队](#智能体团队)
8. [设计原则](#设计原则)
9. [参考资料](#参考资料)

---

## 概览

Claude Code 采用一种**作用域层级**：部分功能同时存在于全局（`~/.claude/`）与项目（`.claude/`）两个层级，另一些则专属于全局。其设计原则是：*个人状态*或*跨项目协调*类的内容放在全局；*团队可共享的项目配置*则可以放在项目层级。

- `~/.claude/` 是你的**用户级主目录**（全局，适用于所有项目）
- 仓库内的 `.claude/` 是你的**项目级主目录**（仅作用于该项目）

---

## 仅全局功能

这些功能**只**存在于 `~/.claude/` 之下，无法限定到某个项目：

| 功能 | 位置 | 用途 |
|---------|----------|---------|
| **任务（Tasks）** | `~/.claude/tasks/` | 跨会话、跨智能体的持久化任务列表 |
| **智能体团队（Agent Teams）** | `~/.claude/teams/` | 多智能体协调配置（实验性功能，2026 年 2 月） |
| **自动记忆（Auto Memory）** | `~/.claude/projects/<hash>/memory/` | Claude 为每个项目自行写下的学习笔记（个人所有，绝不共享） |
| **凭据与 OAuth** | 系统钥匙串 + `~/.claude.json` | API 密钥、OAuth 令牌（绝不放进项目文件） |
| **键位绑定（Keybindings）** | `~/.claude/keybindings.json` | 自定义键盘快捷键 |
| **MCP 用户级服务器** | `~/.claude.json`（`mcpServers` 键） | 跨所有项目的个人 MCP 服务器 |
| **偏好设置/缓存** | `~/.claude.json` | 主题、模型、输出风格、会话状态 |

---

## 双作用域功能

这些功能在两个层级都存在，且**项目级优先于全局**：

| 功能 | 全局（`~/.claude/`） | 项目（`.claude/`） | 优先级 |
|---------|----------------------|---------------------|------------|
| **CLAUDE.md** | `~/.claude/CLAUDE.md` | `./CLAUDE.md` 或 `.claude/CLAUDE.md` | 项目覆盖全局 |
| **设置（Settings）** | `~/.claude/settings.json` | `.claude/settings.json` + `.claude/settings.local.json` | 项目 > 全局 |
| **规则（Rules）** | `~/.claude/rules/*.md` | `.claude/rules/*.md` | 项目覆盖全局 |
| **智能体/子代理（Agents/Subagents）** | `~/.claude/agents/*.md` | `.claude/agents/*.md` | 项目覆盖全局 |
| **命令（Commands）** | `~/.claude/commands/*.md` | `.claude/commands/*.md` | 两者均可用 |
| **技能（Skills）** | `~/.claude/skills/` | `.claude/skills/` | 两者均可用 |
| **钩子（hooks）** | `~/.claude/hooks/` | `.claude/hooks/` | 两者均执行 |
| **MCP 服务器** | `~/.claude.json`（用户作用域） | `.mcp.json`（项目作用域） | 三种作用域：local > project > user |

---

## 设置优先级

用户可写的设置按以下覆盖顺序生效（从最高到最低）：

| 优先级 | 位置 | 作用域 | 版本控制 | 用途 |
|----------|----------|-------|-----------------|---------|
| 1 | 命令行参数 | 会话 | 不适用 | 单次会话的覆盖项 |
| 2 | `.claude/settings.local.json` | 项目 | 否（被 git 忽略） | 个人化的项目专属设置 |
| 3 | `.claude/settings.json` | 项目 | 是（提交入库） | 团队共享设置 |
| 4 | `~/.claude/settings.local.json` | 用户 | 不适用 | 个人全局覆盖项 |
| 5 | `~/.claude/settings.json` | 用户 | 不适用 | 全局个人设置 |

策略层：`managed-settings.json` 由组织强制执行，本地文件无法覆盖。

**重要**：`deny` 规则拥有最高的安全优先级，无法被优先级更低的 allow/ask 规则覆盖。

---

## 目录结构对比

### 全局作用域（`~/.claude/`）

```
~/.claude/
├── settings.json              # User-level settings (all projects)
├── settings.local.json        # Personal overrides
├── CLAUDE.md                  # User memory (all projects)
├── agents/                    # User subagents (available to all projects)
│   └── *.md
├── rules/                     # User-level modular rules
│   └── *.md
├── commands/                  # User-level commands
│   └── *.md
├── skills/                    # User-level skills
│   └── */SKILL.md
├── tasks/                     # GLOBAL-ONLY: Task lists
│   └── {task-list-id}/
├── teams/                     # GLOBAL-ONLY: Agent team configs
│   └── {team-name}/
│       └── config.json
├── projects/                  # GLOBAL-ONLY: Per-project auto-memory
│   └── {project-hash}/
│       └── memory/
│           ├── MEMORY.md
│           └── *.md
├── keybindings.json           # GLOBAL-ONLY: Keyboard shortcuts
└── hooks/                     # User-level hooks
    ├── scripts/
    └── config/

~/.claude.json                 # GLOBAL-ONLY: MCP servers, OAuth, preferences, caches
```

### 项目作用域（`.claude/`）

```
.claude/
├── settings.json              # Team-shared settings
├── settings.local.json        # Personal project overrides (git-ignored)
├── CLAUDE.md                  # Project memory (alternative to ./CLAUDE.md)
├── agents/                    # Project subagents
│   └── *.md
├── rules/                     # Project-level modular rules
│   └── *.md
├── commands/                  # Custom slash commands
│   └── *.md
├── skills/                    # Custom skills
│   └── {skill-name}/
│       ├── SKILL.md
│       └── supporting-files/
├── hooks/                     # Project-level hooks
│   ├── scripts/
│   └── config/
└── plugins/                   # Installed plugins

.mcp.json                      # Project-scoped MCP servers (repo root)
```

---

## 任务系统

于 **Claude Code v2.1.16**（2026 年 1 月 22 日）引入，取代已弃用的 TodoWrite 系统。

### 存储

任务存储在本地文件系统的 `~/.claude/tasks/` 中（而非云端数据库）。这使得任务状态可审计、可纳入版本控制，并能在崩溃后恢复。

### 工具

| 工具 | 用途 |
|------|---------|
| **TaskCreate** | 创建新任务，需指定 `subject`、`description` 和 `activeForm` |
| **TaskGet** | 按 ID 检索某个任务的完整详情 |
| **TaskUpdate** | 修改状态、设置负责人、添加依赖或删除任务 |
| **TaskList** | 列出所有任务及其当前状态 |

### 任务生命周期

```
pending  →  in_progress  →  completed
```

### 依赖管理

任务可以通过 `addBlockedBy`/`addBlocks` 阻塞其他任务，从而构建依赖图，防止过早执行。

### 多会话协作

```bash
CLAUDE_CODE_TASK_LIST_ID=my-project-tasks claude
```

共享同一 ID 的所有会话都能实时看到任务更新，从而支持并行工作流与会话恢复。

### 与旧版 Todo 的关键差异

| 对比项 | 旧版 Todo | 新版任务 |
|---------|-----------|-----------|
| 作用范围 | 单个会话 | 跨会话、跨智能体 |
| 依赖关系 | 无 | 完整依赖图 |
| 存储 | 仅内存 | 文件系统（`~/.claude/tasks/`） |
| 持久性 | 会话结束即丢失 | 可在重启与崩溃后保留 |
| 多会话 | 无法实现 | 通过 `CLAUDE_CODE_TASK_LIST_ID` 实现 |

---

## 智能体团队

于 **2026 年 2 月 5 日**作为实验性功能发布。智能体团队（Agent Teams）允许多个 Claude Code 会话围绕共享的工作进行协调。

### 启用方法

```json
// In ~/.claude/settings.json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

### 配置

团队配置位于 `~/.claude/teams/{team-name}/`，支持以下模式：

| 模式 | 说明 | 环境要求 |
|------|-------------|--------------|
| **进程内**（默认） | 所有队友都在你的终端内运行 | 无 |
| **分屏窗格** | 每个队友各占一个窗格 | tmux 或 iTerm2（不支持 VS Code 终端） |

---

## 设计原则

"仅全局"与"双作用域"的划分遵循一条清晰的规律：

| 类别 | 作用域 | 原因 |
|----------|-------|-----------|
| **协调状态**（tasks、teams） | 仅全局 | 需要在任何单一项目之外持续存在 |
| **安全状态**（凭据、OAuth） | 仅全局 | 防止意外提交进版本控制 |
| **个人学习**（自动记忆） | 仅全局 | 属于用户个人，不适合团队共享 |
| **输入偏好**（键位绑定） | 仅全局 | 依赖用户的肌肉记忆，与具体项目无关 |
| **配置**（settings、rules、agents） | 两个层级 | 团队需要共享项目专属的行为 |
| **工作流定义**（commands、skills） | 两个层级 | 既可个人使用，也可团队共享 |

自动记忆（`~/.claude/projects/<hash>/memory/`）是一个值得注意的混合形态：它的内容*关于*某个特定项目，却存储在*全局*，因为它代表的是个人学习，而非团队可共享的配置。

---

## 参考资料

- [Claude Code 设置文档](https://code.claude.com/docs/en/settings)
- [编排 Claude Code 会话团队](https://code.claude.com/docs/en/agent-teams)
- [Claude Code 中的任务是什么 - ClaudeLog](https://claudelog.com/faqs/what-are-tasks-in-claude-code/)
- [Claude Code 任务管理 - ClaudeFast](https://claudefa.st/blog/guide/development/task-management)
- [Claude Code 任务更新 - VentureBeat](https://venturebeat.com/orchestration/claude-codes-tasks-update-lets-agents-work-longer-and-coordinate-across)
- [Claude Code 全局设置在哪里 - ClaudeLog](https://claudelog.com/faqs/where-are-claude-code-global-settings/)
- [Claude Opus 4.6 智能体团队 - VentureBeat](https://venturebeat.com/technology/anthropics-claude-opus-4-6-brings-1m-token-context-and-agent-teams-to-take)
- [如何搭建 Claude Code 智能体团队（完整教程） - r/ClaudeCode](https://www.reddit.com/r/ClaudeCode/comments/1qz8tyy/how_to_set_up_claude_code_agent_teams_full/)
- [Anthropic 用 Tasks 取代了 Claude Code 旧版的 Todo - r/ClaudeAI](https://www.reddit.com/r/ClaudeAI/comments/1qkjznp/anthropic_replaced_claude_codes_old_todos_with/)
