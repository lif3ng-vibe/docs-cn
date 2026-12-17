---
title: 记忆（Memory）
description: 通过 CLAUDE.md 文件实现持久化上下文——涵盖如何编写一份好的 CLAUDE.md，以及它在 Monorepo 中的加载机制。
---

通过 CLAUDE.md 文件实现持久化上下文——如何编写它们，以及它们在 Monorepo 中是如何加载的。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 1. 编写一份好的 CLAUDE.md

一份结构良好的 CLAUDE.md 是提升 Claude Code 在你的项目上输出质量的最有效手段。Humanlayer 有一篇非常出色的指南，涵盖了应当写入哪些内容、如何组织结构，以及常见的坑。

- [Humanlayer——编写一份好的 Claude.md](https://www.humanlayer.dev/blog/writing-a-good-claude-md)

---

## 2. 大型 Monorepo 中的 CLAUDE.md

在 Monorepo 中使用 Claude Code 时，理解 CLAUDE.md 文件是如何被加载进上下文的，对有效组织你的项目指令至关重要。

<p align="center">
  <a href="https://x.com/bcherny/status/2016339448863355206"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/best-practice/assets/claude-memory/claude-memory-monorepo.jpg" alt="CLAUDE.md 在 Monorepo 中的加载方式" width="600"></a>
</p>

### 两种加载机制

Claude Code 使用两种不同的机制来加载 CLAUDE.md 文件：

#### 祖先加载（沿目录树向上）

启动 Claude Code 时，它会从你当前的工作目录**向上**遍历直至文件系统根目录，并加载沿途找到的每一个 CLAUDE.md。这些文件会在**启动时立即加载**。

#### 后代加载（沿目录树向下）

位于你当前工作目录之下各子目录中的 CLAUDE.md **不会在启动时加载**。只有当 Claude 在会话过程中读取这些子目录里的文件时，它们才会被纳入上下文。这被称为**惰性加载**（lazy loading）。

### Monorepo 结构示例

以一个典型的 Monorepo 为例，不同组件各有独立目录：

```
/mymonorepo/
├── CLAUDE.md          # Root-level instructions (shared across all components)
├── frontend/
│   └── CLAUDE.md      # Frontend-specific instructions
├── backend/
│   └── CLAUDE.md      # Backend-specific instructions
└── api/
    └── CLAUDE.md      # API-specific instructions
```

### 场景 1：从根目录启动 Claude Code

当你从 `/mymonorepo/` 启动 Claude Code 时：

```bash
cd /mymonorepo
claude
```

| 文件 | 启动时是否加载？ | 原因 |
|------|-------------------|--------|
| `/mymonorepo/CLAUDE.md` | Yes | 它是你当前的工作目录 |
| `/mymonorepo/frontend/CLAUDE.md` | No | 只有当你读取/编辑 `frontend/` 中的文件时才会加载 |
| `/mymonorepo/backend/CLAUDE.md` | No | 只有当你读取/编辑 `backend/` 中的文件时才会加载 |
| `/mymonorepo/api/CLAUDE.md` | No | 只有当你读取/编辑 `api/` 中的文件时才会加载 |

### 场景 2：从组件目录启动 Claude Code

当你从 `/mymonorepo/frontend/` 启动 Claude Code 时：

```bash
cd /mymonorepo/frontend
claude
```

| 文件 | 启动时是否加载？ | 原因 |
|------|-------------------|--------|
| `/mymonorepo/CLAUDE.md` | Yes | 它是祖先目录 |
| `/mymonorepo/frontend/CLAUDE.md` | Yes | 它是你当前的工作目录 |
| `/mymonorepo/backend/CLAUDE.md` | No | 位于目录树的不同分支 |
| `/mymonorepo/api/CLAUDE.md` | No | 位于目录树的不同分支 |

### 关键要点

1. **祖先目录总是在启动时加载**——Claude 沿目录树向上遍历，加载找到的所有 CLAUDE.md。这保证你始终能获得根目录层面的、覆盖整个仓库的指令。

2. **后代目录惰性加载**——子目录中的 CLAUDE.md 只有在你与这些子目录中的文件交互时才会加载。这避免了无关上下文把会话撑得臃肿。

3. **同级目录永不加载**——如果你在 `frontend/` 中工作，`backend/CLAUDE.md` 或 `api/CLAUDE.md` 不会进入上下文。

4. **全局 CLAUDE.md**——你也可以在主目录放置一个 `~/.claude/CLAUDE.md`，它对所有 Claude Code 会话生效，与具体项目无关。

### 为什么这种设计适合 Monorepo

- **共享指令向下传递**——根目录的 CLAUDE.md 包含适用于整个仓库的约定、编码规范与通用模式。

- **组件专属指令彼此隔离**——前端开发者不需要后端专属指令来挤占自己的上下文，反之亦然。

- **上下文得到优化**——通过惰性加载后代 CLAUDE.md，Claude Code 避免了在启动时加载可能多达数百 KB 的无关指令。

### 最佳实践

1. **把共享约定放进根目录的 CLAUDE.md**——编码规范、提交信息格式、PR 模板以及其他覆盖整个仓库的准则。

2. **把组件专属指令放进对应组件的 CLAUDE.md**——该组件特有的框架模式、组件架构与测试约定。

3. **用 CLAUDE.local.md 存放个人偏好**——把它加入 `.gitignore`，用于不应与团队共享的指令。

---

## 参考来源

- [Claude Code 官方文档——Claude 如何查找记忆](https://code.claude.com/docs/en/memory#how-claude-looks-up-memories)
- [Boris Cherny on X——关于 CLAUDE.md 加载机制的澄清](https://x.com/bcherny/status/2016339448863355206)
- [Humanlayer——编写一份好的 Claude.md](https://www.humanlayer.dev/blog/writing-a-good-claude-md)
