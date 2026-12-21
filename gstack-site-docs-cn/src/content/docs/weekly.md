---
title: "每周“三件变化”摘要"
---


每周用大白话摘要 gstack 三个最大的用户可见变化——写给使用 gstack 的人，不必去翻每日版本标签或整份 [CHANGELOG.md](https://github.com/garrytan/gstack/blob/main/CHANGELOG.md)。

## 运作方式

- **每周一个文件**：`docs/weekly/YYYY-MM-DD.md`，日期取该周的周一（或窗口结束日）。只新增或更新一篇带日期笔记的独立 PR（不动本 README）会走快速的纯文档 CI 车道。
- **由 `/retro` 起草**：`/retro` 的第 14.5 步从本周合并的 PR 与 CHANGELOG 条目里挑出 1 到 3 个影响最大的用户可见变化，写出 `docs/weekly/YYYY-MM-DD.md`。
- **可选的社交帖草稿，绝不自动发布**：`/retro` 还可以在仓库之外保存一份简短的社交帖草稿（`$GSTACK_STATE_ROOT/projects/<slug>/weekly-social-YYYY-MM-DD-<n>.md`，绝不覆盖已有草稿）供所有者审阅。它绝不代表任何人发布到 X 或其他平台。

## 格式规则

1. **1 到 3 条用户可见要点**。每条以使用 gstack 的人现在能做什么、或什么不再坏开头。清淡的周就只列发布的内容（绝不凑数）；用户可见变化为零时干脆不写文件。
2. **大白话，零裸管道**。跳过内部重构、CI 折腾、测试装置细节与 issue 跟踪器代码。
3. **经核验的 PR 链接**。每条都直接链接到从 `git log` 或 `gh pr list` 核验过的已合并 GitHub PR。

## 模板

```markdown
# Week of YYYY-MM-DD: Three things that changed

User-visible highlights from the week ending YYYY-MM-DD.

1. **Short user-visible headline** ([PR #1234](https://github.com/garrytan/gstack/pull/1234)) — One to three plain sentences explaining how to use it or what stopped breaking.
2. **Short user-visible headline** ([PR #1235](https://github.com/garrytan/gstack/pull/1235)) — One to three plain sentences explaining how to use it or what stopped breaking.
3. **Short user-visible headline** ([PR #1236](https://github.com/garrytan/gstack/pull/1236)) — One to three plain sentences explaining how to use it or what stopped breaking.

For every change and version tag, see [CHANGELOG.md](../../CHANGELOG.md) and [docs/releases.md](../releases.md).
```

## 记录

- [2026-11-30](/weekly-2026-11-30/)——`/qa worst-case`、`/design-shotgun` 的实时交互变体，以及 `browse --public-only`
