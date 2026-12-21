---
title: 智能体 vs 命令 vs 技能：如何选型
description: 对比 Claude Code 三种扩展机制——子代理、命令与技能——的存放位置、调用方式与适用场景。
---

对 Claude Code 三种扩展机制的对比：子代理（subagents）、命令（commands）与技能（skills）。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

![斜杠菜单中同时出现 time-skill、time-command 和 time-agent](https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/reports/assets/agent-command-skill-1.jpg)

---

## 速览

| | 智能体 | 命令 | 技能 |
|---|---|---|---|
| **位置** | `.claude/agents/<name>.md` | `.claude/commands/<name>.md` | `.claude/skills/<name>/SKILL.md` |
| **上下文** | 独立的子代理进程 | 内联（主对话） | 内联（主对话） |
| **用户可调用** | 否——无 `/` 菜单，由 Claude 调用或通过 Agent 工具调用 | 是——`/command-name` | 是——`/skill-name`（除非 `user-invocable: false`） |
| **Claude 自动调用** | 是——通过 `description` 字段 | 否 | 是——通过 `description` 字段（除非 `disable-model-invocation: true`） |
| **接受参数** | 通过 `prompt` 参数 | `$ARGUMENTS`、`$0`、`$1` | `$ARGUMENTS`、`$0`、`$1` |
| **动态上下文注入** | 否 | 是——`` !`command` `` | 是——`` !`command` `` |
| **独立上下文窗口** | 是——隔离的 | 否——共享主对话 | 否——共享主对话（除非 `context: fork`） |
| **模型覆盖** | `model:` frontmatter | `model:` frontmatter | `model:` frontmatter |
| **工具限制** | `tools:` / `disallowedTools:` | `allowed-tools:` | `allowed-tools:` |
| **钩子（hooks）** | `hooks:` frontmatter | — | `hooks:` frontmatter |
| **记忆** | `memory:` frontmatter（user/project/local） | — | — |
| **可预加载技能** | 是——`skills:` frontmatter | — | — |
| **MCP 服务器** | `mcpServers:` frontmatter | — | — |

---

## 何时使用哪一种

### 以下情况使用智能体：

- 任务是**自主且多步骤的**——智能体需要在没有持续指导的情况下自行探索、决策并行动
- 你需要**上下文隔离**——这项工作不应污染主对话窗口
- 智能体需要跨会话的**持久记忆**（例如一个能学习模式的代码审查智能体）
- 你希望通过技能**预加载领域知识**，而不把主上下文塞得杂乱不堪
- 任务适合**在后台运行**，或在 **git worktree** 中运行
- 你需要**工具限制**或**不同的权限模式**（例如 `acceptEdits`、`plan`）

**示例**：`weather-agent`——使用其预加载的 `weather-fetcher` 技能自主获取天气数据，运行在带有受限工具的独立上下文中。

### 以下情况使用命令：

- 你需要一个**由用户发起的入口点**——一个由用户显式触发的工作流
- 工作流涉及**编排**其他智能体或技能
- 你想**保持上下文精简**——在用户触发之前，命令内容不会注入会话上下文

**示例**：`weather-orchestrator`——用户触发它，它询问摄氏/华氏偏好，调用智能体，然后再调用 SVG 技能。

### 以下情况使用技能：

- 你希望 **Claude 自动调用**——技能描述会注入会话上下文，用于语义匹配
- 任务是一段**可复用的流程**，可以从多个地方调用（命令、智能体或 Claude 本身）
- 你需要**智能体预加载**——在启动时把领域知识固化到某个特定智能体中

**示例**：`weather-svg-creator`——当用户索要天气卡片时，Claude 会自动调用它；也可以从命令中调用。

---

## 命令 → 智能体 → 技能架构

本仓库展示了一种分层编排模式：

```
User triggers /command
    ↓
Command orchestrates the workflow
    ↓
Command invokes Agent (separate context, autonomous)
    ↓
Agent uses preloaded Skill (domain knowledge)
    ↓
Command invokes Skill (inline, for output generation)
```

**具体示例**——天气系统：

```
/weather-orchestrator (command — entry point, asks C/F)
    ↓
weather-agent (agent — fetches temperature autonomously)
    ├── weather-fetcher (agent skill — preloaded API instructions)
    ↓
weather-svg-creator (skill — creates SVG inline)
```

---

## frontmatter 对比

### 智能体 frontmatter

```yaml
---
name: my-agent
description: Use this agent PROACTIVELY when...
tools: Read, Write, Edit, Bash
model: sonnet
maxTurns: 10
permissionMode: acceptEdits
memory: user
skills:
  - my-skill
---
```

### 命令 frontmatter

```yaml
---
description: Do something useful
argument-hint: [issue-number]
allowed-tools: Read, Edit, Bash(gh *)
model: sonnet
---
```

### 技能 frontmatter

```yaml
---
name: my-skill
description: Do something when the user asks for...
argument-hint: [file-path]
disable-model-invocation: false
user-invocable: true
allowed-tools: Read, Grep, Glob
model: sonnet
context: fork
agent: general-purpose
---
```

---

## 关键区别

### 自动调用

| 机制 | Claude 能自动调用吗？ | 如何阻止 |
|-----------|------------------------|----------------|
| 智能体 | 是——通过 `description`（写上 “PROACTIVELY” 可鼓励自动调用） | 移除或弱化 description |
| 命令 | 否——总是由用户通过 `/` 发起 | 不适用 |
| 技能 | 是——通过 `description` | 设置 `disable-model-invocation: true` |

### 在 `/` 菜单中的可见性

| 机制 | 出现在 `/` 菜单中吗？ | 如何隐藏 |
|-----------|---------------------|-------------|
| 智能体 | 否 | 不适用 |
| 命令 | 是——总是显示 | 无法隐藏 |
| 技能 | 是——默认显示 | 设置 `user-invocable: false` |

### 上下文隔离

| 机制 | 在自己的上下文中运行吗？ | 如何配置 |
|-----------|---------------------|-----------------|
| 智能体 | 总是 | 内置行为 |
| 命令 | 从不 | 不适用 |
| 技能 | 可选 | 设置 `context: fork` |

---

## 实战示例：“现在几点了？”

本仓库为同一个任务——显示 PKT 时区的当前时间——定义了全部三种机制。下面看看当用户输入“**现在几点了？**”而没有显式调用任何 `/` 命令时，会发生什么：

| 机制 | 会触发吗？ | 原因 |
|-----------|--------------|---------------|
| `time-command` | 否 | 命令**从不自动调用**。用户必须显式输入 `/time-command` 它才会运行。命令没有任何自动发现路径——它们严格由用户发起。 |
| `time-agent` | **是**（有可能） | 该智能体的 `description` 写着“使用该智能体显示巴基斯坦标准时间的当前时间”。Claude 会将其与用户意图进行匹配，并可能通过 Agent 工具生成它。不过智能体运行在**独立的上下文窗口**中，对这样一个简单任务来说开销过重。 |
| `time-skill` | **是**（最有可能） | 该技能的 `description` 写着“显示巴基斯坦标准时间（PKT，UTC+5）的当前时间。当用户询问当前时间、巴基斯坦时间或 PKT 时使用。”Claude 匹配成功后通过 Skill 工具调用它。由于它**内联**运行、没有任何上下文开销，是最高效的匹配。 |

### 优先顺序

当多种机制匹配同一意图时，Claude 会优先选择能满足请求的**最轻量选项**：

```
1. Skill (inline, no context overhead)     ← preferred
2. Agent (separate context, autonomous)    ← used if skill is unavailable or task is complex
3. Command (never — requires explicit /)   ← only if user types /time-command
```

### 如果技能设置了 `disable-model-invocation: true` 会怎样？

那样 Claude 就**无法**自动调用该技能。智能体成为唯一可自动调用的选项，因此 Claude 会转而生成 `time-agent`——为一条单行 bash 命令付出独立上下文窗口的代价。

### 如果技能和智能体都禁用了自动调用会怎样？

那样就**什么都不会自动触发**。Claude 会退回到自己的通用知识，很可能直接运行 `TZ='Asia/Karachi' date`——不涉及任何扩展机制。用户需要显式输入 `/time-command` 或 `/time-skill` 才能使用其中之一。

![当用户问“现在几点了？”时 Claude 自动调用 time-skill](https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/reports/assets/agent-command-skill-2.png)

---

## 参考来源

- [Claude Code Skills 文档](https://code.claude.com/docs/en/skills)
- [Claude Code 子代理文档](https://code.claude.com/docs/en/sub-agents)
- [Claude Code 斜杠命令文档](https://code.claude.com/docs/en/slash-commands)
- [技能最佳实践](/best-practice/claude-skills)
- [命令最佳实践](/best-practice/claude-commands)
- [子代理最佳实践](/best-practice/claude-subagents)
