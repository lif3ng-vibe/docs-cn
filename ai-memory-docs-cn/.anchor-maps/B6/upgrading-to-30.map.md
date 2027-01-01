# B6 锚点映射——upgrading-to-3.0.md（B6 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/upgrading-to-3.0.md（195 行英文）为新增页：H1 `Upgrading to 3.0` 落进 frontmatter title「升级到 3.0」，H1 不在正文重复。结构 = 引言 2 段 + 4 个 ## 节 + 7 个 ### 节，全部逐段翻译（含 4 张有序/无序列表、1 张 `user add` 替换对照表、4 个代码块，无跳段）。frontmatter description 一句话。
本页自锚链接 2 处：`#the-1x-token-commands-are-gone` → `/upgrading-to-3.0/#1x-token-命令已移除`（升级前准备第 1 条）、`#rolling-back` → `/upgrading-to-3.0/#回滚`（升级前准备第 2 条），均列于下表。
站内出链 1 处：`marker-file.md#git-worktrees--repo-root-identity` → `/marker-file/#git-worktree--仓库根身份`（实测本站 marker-file.md `### Git worktree / 仓库根身份`，B2 已落地页）。清单外目标改上游绝对链接：`CHANGELOG.md` → `https://github.com/akitaonrails/ai-memory/blob/main/CHANGELOG.md`。代码/命令/TOML 键/迁移号 V77–V80/HTTP 端点/URL 一律不译；`#` 注释无（代码块为纯命令）。

## Before you upgrade | 升级前的准备 | 升级前的准备
## Upgrade steps | 升级步骤 | 升级步骤
## What changes | 有哪些变化 | 有哪些变化
### The 1.x token commands are gone | 1.x token 命令已移除 | 1x-token-命令已移除
### New installs require a token; existing installs do not change | 新装实例要求 token；既有实例不变 | 新装实例要求-token既有实例不变
### `memory_query` searches observations by default | `memory_query` 默认搜索观察 | memory_query-默认搜索观察
### Scoped `/api/v1/search` uses the `memory_query` ranker | 带作用域的 `/api/v1/search` 使用 `memory_query` 排序器 | 带作用域的-apiv1search-使用-memory_query-排序器
### Re-running `backfill --force` over old imports | 对旧导入重跑 `backfill --force` | 对旧导入重跑-backfill---force
### 2.x projects are adopted from any checkout | 2.x 项目可从任意检出认领 | 2x-项目可从任意检出认领
### Library change | 库变更 | 库变更
## Rolling back | 回滚 | 回滚
