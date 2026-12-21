---
title: 子代理（Sub-agents）
description: Claude Code 子代理的 frontmatter 字段说明与官方内置智能体类型一览。
---

![最后更新](https://img.shields.io/badge/Last_Updated-Dec%2016%2C%202026%2011%3A32%20AM%20PKT-white?style=flat&labelColor=555) ![版本](https://img.shields.io/badge/Claude_Code-v2.1.348-blue?style=flat&labelColor=555)<br>
[![已实现](https://img.shields.io/badge/Implemented-2ea44f?style=flat)](/implementation/claude-subagents-implementation)

Claude Code 子代理——frontmatter 字段与官方内置智能体类型。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## Frontmatter 字段（16 个）

| 字段 | 类型 | 必填 | 说明 |
|-------|------|----------|-------------|
| `name` | string | 是 | 唯一标识符，使用小写字母和连字符 |
| `description` | string | 是 | 何时调用该子代理。写上 `"PROACTIVELY"` 可让 Claude 自动调用 |
| `tools` | string/list | 否 | 逗号分隔的工具允许列表（如 `Read, Write, Edit, Bash`）。省略时继承全部工具。支持 `Agent(agent_type)` 语法来限制可派生的子代理；旧写法 `Task(agent_type)` 别名仍然可用 |
| `disallowedTools` | string/list | 否 | 要拒绝的工具，会从继承或指定的列表中移除 |
| `model` | string | 否 | 要使用的模型：`sonnet`、`opus`、`haiku`、完整模型 ID（如 `claude-opus-4-6`）或 `inherit`（默认：`inherit`） |
| `permissionMode` | string | 否 | 权限模式：`default`、`acceptEdits`、`auto`、`dontAsk`、`bypassPermissions` 或 `plan` |
| `maxTurns` | integer | 否 | 子代理停止前的最大智能体回合数 |
| `skills` | list | 否 | 启动时预载入智能体上下文的技能名称（注入的是完整内容，而不只是标记为可用） |
| `mcpServers` | list | 否 | 该子代理可用的 MCP 服务器——服务器名称字符串或内联 `{name: config}` 对象 |
| `hooks` | object | 否 | 作用于该子代理的生命周期钩子。支持所有钩子事件；最常用的是 `PreToolUse`、`PostToolUse` 和 `Stop` |
| `memory` | string | 否 | 持久记忆的作用范围：`user`、`project` 或 `local` |
| `background` | boolean | 否 | 设为 `true` 时始终作为后台任务运行（默认：`false`） |
| `effort` | string | 否 | 该子代理激活时覆盖 effort 级别：`low`、`medium`、`high`、`xhigh`、`max`（仅 Opus 4.6）。默认：继承会话设置 |
| `isolation` | string | 否 | 设为 `"worktree"` 时在临时 git worktree 中运行（无改动时自动清理） |
| `initialPrompt` | string | 否 | 当该智能体作为主会话智能体运行时（通过 `--agent` 或 `agent` 设置），自动作为第一条用户回合提交。命令与技能会被正常处理。会前置到用户提供的任何提示词之前 |
| `color` | string | 否 | 子代理在任务列表和会话记录中的显示颜色：`red`、`blue`、`green`、`yellow`、`purple`、`orange`、`pink` 或 `cyan` |

---

## ![官方](/!/tags/official.svg) **（5 个）**

| # | 智能体 | 模型 | 工具 | 说明 |
|---|-------|-------|-------|-------------|
| 1 | `general-purpose` | inherit | 全部 | 复杂的多步骤任务——研究、代码搜索与自主工作的默认智能体类型 |
| 2 | `Explore` | haiku | 只读（无 Write、Edit） | 快速的代码库搜索与探索——针对查找文件、搜索代码和解答代码库问题做了优化 |
| 3 | `Plan` | inherit | 只读（无 Write、Edit） | 计划模式中的前置研究——在编写代码之前探索代码库并设计实现方案 |
| 4 | `statusline-setup` | sonnet | Read, Edit | 配置用户的 Claude Code 状态栏设置 |
| 5 | `claude-code-guide` | haiku | Glob, Grep, Read, WebFetch, WebSearch | 解答关于 Claude Code 功能、Agent SDK 和 Claude API 的问题 |

---

## 资料来源

- [创建自定义子代理——Claude Code 官方文档](https://code.claude.com/docs/en/sub-agents)
- [CLI 参考——Claude Code 官方文档](https://code.claude.com/docs/en/cli-reference)
- [Claude Code CHANGELOG](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
