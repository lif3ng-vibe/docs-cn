---
title: Agent Memory frontmatter 解析
description: Claude Code v2.1.33 引入的子代理 memory frontmatter 字段：为子代理提供持久化的 markdown 知识库，支持 user/project/local 三种作用域。
---

为子代理提供持久化记忆——让智能体跨会话学习、记住并积累知识。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 概述

**Claude Code v2.1.33**（2026 年 2 月）引入了 `memory` frontmatter 字段，为每个子代理提供各自独立的持久化 markdown 知识库。在此之前，每次调用 agent 都是从零开始。

```yaml
---
name: code-reviewer
description: Reviews code for quality and best practices
tools: Read, Write, Edit, Bash
model: sonnet
memory: user
---

You are a code reviewer. As you review code, update your agent memory with
patterns, conventions, and recurring issues you discover.
```

---

## 记忆作用域

| 作用域 | 存储位置 | 是否纳入版本控制 | 是否共享 | 最适合 |
|-------|-----------------|-------------------|--------|----------|
| `user` | `~/.claude/agent-memory/<agent-name>/` | 否 | 否 | 跨项目知识（推荐的默认值） |
| `project` | `.claude/agent-memory/<agent-name>/` | 是 | 是 | 团队应当共享的项目专属知识 |
| `local` | `.claude/agent-memory-local/<agent-name>/` | 否（被 git 忽略） | 否 | 个人的项目专属知识 |

这些作用域与设置层级（`~/.claude/settings.json` → `.claude/settings.json` → `.claude/settings.local.json`）一一对应。

---

## 工作原理

1. **启动时**：`MEMORY.md` 的前 200 行会被注入 agent 的系统提示词
2. **工具访问**：`Read`、`Write`、`Edit` 会自动启用，agent 因此可以管理自己的记忆
3. **执行期间**：agent 可以自由读写自己的记忆目录
4. **整理**：如果 `MEMORY.md` 超过 200 行，agent 会把细节移入主题专属文件

```
~/.claude/agent-memory/code-reviewer/     # user scope example
├── MEMORY.md                              # Primary file (first 200 lines loaded)
├── react-patterns.md                      # Topic-specific file
└── security-checklist.md                  # Topic-specific file
```

---

## Agent 记忆 vs 其他记忆系统

| 系统 | 由谁写入 | 由谁读取 | 作用范围 |
|--------|-----------|-----------|-------|
| **CLAUDE.md** | 你（手动） | 主 Claude + 所有 agent | 项目 |
| **Auto-memory** | 主 Claude（自动） | 仅主 Claude | 每个项目每用户 |
| **`/memory` 命令** | 你（通过编辑器） | 仅主 Claude | 每个项目每用户 |
| **Agent 记忆** | agent 自身 | 仅该特定 agent | 可配置（user/project/local） |

这些系统相互**互补**——agent 既会读取 CLAUDE.md（项目上下文），也会读取自己的记忆（agent 专属知识）。

---

## 实际示例

```yaml
---
name: api-developer
description: Implement API endpoints following team conventions
tools: Read, Write, Edit, Bash
model: sonnet
memory: project
skills:
  - api-conventions
  - error-handling-patterns
---

Implement API endpoints. Follow the conventions from your preloaded skills.
As you work, save architectural decisions and patterns to your memory.
```

这将**技能**（启动时加载的静态知识）与**记忆**（随时间积累的动态知识）结合在一起。

---

## 技巧

- **提示记忆的使用**——在提示词中加入明确的指令：`"Before starting, review your memory. After completing, update your memory with what you learned."`
- **要求检查记忆**——调用 agent 时：`"Review this PR, and check your memory for patterns you've seen before."`
- **选择合适的作用域**——`user` 用于跨项目、`project` 用于团队共享、`local` 用于个人

---

## 参考来源

- [创建自定义子代理——Claude Code 文档](https://code.claude.com/docs/en/sub-agents)
- [管理 Claude 的记忆——Claude Code 文档](https://code.claude.com/docs/en/memory)
- [Claude Code v2.1.33 发布说明](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
