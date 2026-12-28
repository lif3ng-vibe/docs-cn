---
title: 'Trae 集成'
---

把代理公司（The Agency）的完整名册安装为 [Trae](https://www.trae.ai) 技能。
每个智能体都加 `agency-` 前缀，以避免与你自己的技能冲突。

## 安装

```bash
./scripts/install.sh --tool trae
```

这会把 `integrations/trae/` 下的文件复制到 `~/.trae/skills/`（用户级）。
Trae CN 把用户技能存放在 `~/.trae-cn/skills/`；当 `~/.trae-cn` 存在而
`~/.trae` 不存在时，安装器会改用该目录。

要项目级技能，请从你的项目根目录运行安装器，并使用你这份仓库副本的
完整路径：

```bash
TRAE_SKILLS_DIR=.trae/skills /path/to/agency-agents/scripts/install.sh --tool trae
```

Trae 只从你信任的文件夹加载项目技能。如果技能没有出现，请检查项目是否
正以受限模式（Restricted Mode）打开。在不受信任的项目里，这些副本还会
遮蔽同名的用户级技能。

`TRAE_SKILLS_DIR` 会覆盖默认目标目录，而 `--path` 对两者都能覆盖。

要少装一些技能，可以选择部门（division）：

```bash
./scripts/install.sh --tool trae --division engineering
```

这不会移除你已安装的技能。

## 使用技能

Trae 从下列目录加载技能。在聊天中输入 `/` 并选择一个：

```
/agency-frontend-developer Review this component.
```

可用的 slug 遵循 `agency-<agent-name>` 模式，例如：
- `agency-frontend-developer`
- `agency-backend-architect`
- `agency-reality-checker`
- `agency-growth-hacker`

## 重新生成

修改智能体后，重新生成技能文件：

```bash
./scripts/convert.sh --tool trae
```

## 文件格式

每个技能是一个目录，内含一个 `SKILL.md` 文件，带标准 Agent-Skills
frontmatter（`name` 和 `description`），智能体人格（persona）作为正文：

```markdown
---
name: 'agency-frontend-developer'
description: 'Expert frontend developer specializing in modern web technologies, React/Vue/Angular frameworks, UI implementation, and performance optimization'
---
...agent body...
```

这与 Antigravity、Osaurus 和 DeepSeek Harness 的技能输出（`skill-md`
格式）逐字节相同。

## Trae 读取的技能目录

| 作用域 | Trae | Trae CN |
|---|---|---|
| project | `<project>/.trae/skills` | `<project>/.trae/skills` |
| user | `~/.trae/skills` | `~/.trae-cn/skills` |
