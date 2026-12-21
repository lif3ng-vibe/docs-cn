# Cursor 技能

如果你在 GitHub 上搜索过 **Cursor 技能**，本仓库正是一个实用的起点：可安装的技能、清晰的用法文档，以及一个能顺畅融入 Cursor 对话工作流的大型技能库。

Agentic Awesome Skills 通过 `.cursor/skills/` 路径支持 Cursor，并保持入口足够简单：安装一次，然后在对话中调用你需要的技能。

> 请遵循 [GitHub 安装指南](getting-started.md#不通过-npm-安装与更新)。使用下文的安装器命令前，请先[准备一个源码检出](getting-started.md#使用-github-检出中的安装器)。

## 如何在 Cursor 中使用 Agentic Awesome Skills

把技能库安装到 Cursor 的技能目录中，然后在对话里用 `@skill-name` 直接调用技能。当你把规划、实现与校验类技能组合在同一段对话中使用时，Cursor 的表现尤为出色。

## 为什么在 Cursor 中使用本仓库

- 提供专用安装标志，直接支持 Cursor。
- 特别适合以 UI 为主和全栈的工作流——Cursor 用户常常希望在同一处完成规划、实现、校验与调试。
- 内置技能包与工作流，当你还不打算立刻从庞大目录中手动挑选时尤其有用。
- 覆盖面足够广，前端、后端、基础设施、测试、产品与增长工作都无需切换仓库。

## 安装 Cursor 技能

```bash
node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --cursor --skills brainstorming --dry-run
```

### 验证安装结果

```bash
test -d .cursor/skills || test -d ~/.cursor/skills
```

## Cursor 入门技能推荐

- [`frontend-design`](../../skills/frontend-design/)：提升 UI 方向感与交互质量。
- [`react-best-practices`](../../skills/react-best-practices/)：让 React 与 Next.js 的实现模式更严谨。
- [`tailwind-patterns`](../../skills/tailwind-patterns/)：以整洁的结构组织工具优先的 UI 工作。
- [`testing-patterns`](../../skills/testing-patterns/)：补充有针对性的单元与集成测试。
- [`api-design-principles`](../../skills/api-design-principles/)：在实现铺开之前先定义清晰的接口。

## Cursor 提示词示例

```text
@frontend-design redesign this landing page to feel more premium and conversion-focused.
```

```text
@react-best-practices review this component tree and fix the biggest performance problems.
```

```text
@testing-patterns add tests for the checkout state machine in this folder.
```

## 接下来做什么

- 想要一份适配 Cursor 的 GitHub 技能精选清单，请阅读 [`best-cursor-skills-github.md`](best-cursor-skills-github.md)。
- 想要按角色定位的起点（例如 Web Wizard 或 Full-Stack Developer），请使用 [`bundles.md`](bundles.md)。
- 想要更多提示词示例与执行模式，请打开 [`usage.md`](usage.md)。
