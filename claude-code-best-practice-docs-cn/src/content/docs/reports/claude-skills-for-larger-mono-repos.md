---
title: 大型 Monorepo 中的技能发现机制
description: 介绍 Claude Code 在大型 monorepo 中的技能发现机制，包括嵌套目录按需发现、优先级顺序与字符预算考量。
---

在 monorepo 中使用 Claude Code 时，理解技能是如何被发现并加载进上下文的，对于有效组织项目专属能力至关重要。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

## 与 CLAUDE.md 的重要区别

**技能的加载行为与 CLAUDE.md 文件并不相同**。CLAUDE.md 文件会沿目录树向上回溯（祖先目录加载），而技能采用另一种发现机制，聚焦于项目内的嵌套目录。

## 技能是如何被发现的

### 1. 标准技能位置

技能会按作用域从以下固定位置加载：

| 位置 | 路径 | 适用范围 |
|----------|------|------------|
| 企业 | 托管设置 | 组织内的所有用户 |
| 个人 | `~/.claude/skills/<skill-name>/SKILL.md` | 你的所有项目 |
| 项目 | `.claude/skills/<skill-name>/SKILL.md` | 仅限当前项目 |
| 插件 | `<plugin>/skills/<skill-name>/SKILL.md` | 启用了该插件的项目 |

### 2. 嵌套目录中的自动发现

当你在子目录中处理文件时，Claude Code 会自动从嵌套的 `.claude/skills/` 目录中发现技能。例如，如果你正在编辑 `packages/frontend/` 中的某个文件，Claude Code 也会在 `packages/frontend/.claude/skills/` 中查找技能。

这支持了各个包拥有自己技能的 monorepo 组织方式。

## 示例 Monorepo 结构

假设有一个包含多个独立包的典型 monorepo：

```
/mymonorepo/
├── .claude/
│   └── skills/
│       └── shared-conventions/SKILL.md    # Project-level skill
├── packages/
│   ├── frontend/
│   │   ├── .claude/
│   │   │   └── skills/
│   │   │       └── react-patterns/SKILL.md  # Frontend-specific skill
│   │   └── src/
│   │       └── App.tsx
│   ├── backend/
│   │   ├── .claude/
│   │   │   └── skills/
│   │   │       └── api-design/SKILL.md      # Backend-specific skill
│   │   └── src/
│   └── shared/
│       ├── .claude/
│       │   └── skills/
│       │       └── utils-patterns/SKILL.md  # Shared utilities skill
│       └── src/
```

## 场景 1：在根目录刚启动 Claude（尚未编辑任何文件）

当你从 `/mymonorepo/` 启动 Claude Code 且尚未编辑任何文件时：

```bash
cd /mymonorepo
claude
# Just started - no files edited yet
```

| 技能 | 是否在上下文中？ | 原因 |
|-------|-------------|--------|
| `shared-conventions` | **是** | 根目录 `.claude/skills/` 中的项目级技能 |
| `react-patterns` | **否** | 未被发现——尚未处理过 `packages/frontend/` 中的文件 |
| `api-design` | **否** | 未被发现——尚未处理过 `packages/backend/` 中的文件 |
| `utils-patterns` | **否** | 未被发现——尚未处理过 `packages/shared/` 中的文件 |

## 场景 2：编辑某个包内的文件之后

在你让 Claude 编辑 `packages/frontend/src/App.tsx` 之后：

| 技能 | 是否在上下文中？ | 原因 |
|-------|-------------|--------|
| `shared-conventions` | **是** | 根目录 `.claude/skills/` 中的项目级技能 |
| `react-patterns` | **是** | 编辑 `packages/frontend/` 中的文件时被发现 |
| `api-design` | **否** | 仍未被发现——尚未处理过 `packages/backend/` 中的文件 |
| `utils-patterns` | **否** | 仍未被发现——尚未处理过 `packages/shared/` 中的文件 |

**关键洞察**：当你处理这些目录中的文件时，嵌套技能才会**按需**被发现。它们不会在会话启动时预加载。

## 关键行为：description 与完整内容

技能的 description 会加载进上下文，让 Claude 知道有哪些技能可用，但**完整的技能内容只会在被调用时才加载**。这是一项重要的优化：

- **description**：始终在上下文中（受字符预算限制）
- **完整内容**：技能被调用时按需加载

> 注意：带预加载技能的子代理行为有所不同——完整的技能内容会在启动时注入。

## 优先级顺序（技能同名时）

当不同层级的技能同名时，优先级更高的位置胜出：

| 优先级 | 位置 | 作用域 |
|----------|----------|-------|
| 1（最高） | 企业 | 全组织范围 |
| 2 | 个人（`~/.claude/skills/`） | 你的所有项目 |
| 3（最低） | 项目（`.claude/skills/`） | 仅限当前项目 |

插件技能使用 `plugin-name:skill-name` 命名空间，因此不会与其他层级发生冲突。

## 为什么这种设计适合 Monorepo

- **包级专属技能彼此隔离**——在 `packages/frontend/` 中工作的前端开发者获得的是前端专属技能，后端技能不会挤占上下文。

- **自动发现降低了配置成本**——无需显式注册包级技能，当你在这些目录中工作时它们就会被发现。

- **上下文得到优化**——初始只加载技能 description，嵌套技能按需发现。

- **各团队可以维护自己的技能**——每个包的团队都能定义自己领域的专属技能，无需与其他团队协调。

## 字符预算的考量

技能 description 会加载进上下文，最多不超过一个字符预算（默认 15,000 个字符）。在包含大量包和技能的大型 monorepo 中，你可能会触及这个上限。

- 运行 `/context` 查看有关被排除技能的警告
- 设置 `SLASH_COMMAND_TOOL_CHAR_BUDGET` 环境变量以提高上限

## 最佳实践

1. **把共享工作流放在根目录的 `.claude/skills/` 中**——全仓库范围的约定、提交工作流和共享模式。

2. **把包级专属技能放在包内的 `.claude/skills/` 中**——框架专属模式、组件约定，以及该包特有的测试工具。

3. **对危险技能使用 `disable-model-invocation: true`**——部署类或具有破坏性的技能应要求用户显式调用。

4. **保持技能 description 简洁**——description 始终占据上下文（最多到字符预算上限），冗长的 description 会浪费上下文空间。

5. **在技能命名中使用命名空间**——考虑加上包名前缀（例如 `frontend-review`、`backend-deploy`）以避免混淆。

## 对比：技能 vs CLAUDE.md 加载

| 行为 | CLAUDE.md | 技能 |
|----------|-----------|--------|
| 祖先目录加载（沿目录树向上） | 是 | 否 |
| 嵌套/后代目录发现（沿目录树向下） | 是（惰性） | 是（自动发现） |
| 全局位置 | `~/.claude/CLAUDE.md` | `~/.claude/skills/` |
| 项目位置 | `.claude/` 或仓库根目录 | `.claude/skills/` |
| 内容加载 | 完整内容 | 仅 description（调用时加载完整内容） |

---

## 参考来源

- [Claude Code 文档——用技能扩展 Claude](https://code.claude.com/docs/en/skills)
- [Claude Code 文档——嵌套目录中的自动发现](https://code.claude.com/docs/en/skills#automatic-discovery-from-nested-directories)
