# B2 锚点映射——lifecycle-ops.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、全角标点去除；覆盖 ## / ### / ####）。
本章为净扩写（753 → 1987 行，diff +1328/−94）：新增 ## 节 1 个、### 节 20 个、#### 节 3 个，删除节 0 个；旧 ##/### 节全部保留标题并改写或平移。中文页 862 行。
本页自锚链接（站内引用用）：`#已删除是什么意思purge-sessionpurge-projectdelete-workspace`（×2）、`#mcp-memory_restore_page`、`#backup`、`#backfill-session-summaries`；跨页：`/managed-workstreams/#项目与目录重命名`、`/marker-file/`（×2）。

## TL;DR - safety matrix | TL;DR——安全矩阵 | tldr安全矩阵
## What "deleted" means (`purge-session`, `purge-project`, `delete-workspace`) | "已删除"是什么意思（purge-session、purge-project、delete-workspace） | 已删除是什么意思purge-sessionpurge-projectdelete-workspace
### Preview without `--confirm` | 不带 --confirm 的预览 | 不带---confirm-的预览
### The same is true of `purge-project` and `delete-workspace` | purge-project 与 delete-workspace 也一样 | purge-project-与-delete-workspace-也一样
### Scope containment | 作用域收口 | 作用域收口
## What "project isolation" means here | 「项目隔离」在这里是什么意思 | 项目隔离在这里是什么意思
## Command-by-command | 逐命令 | 逐命令
### `purge-project` | `purge-project` | purge-project
#### Preview without `--confirm` | 不带 --confirm 的预览 | 不带---confirm-的预览-1（与上文 ### 同名，Astro slug 去重加 -1；本页无内链指向它）
### `rename-project` | `rename-project` | rename-project
### `/admin/rename-workspace` | `/admin/rename-workspace` | adminrename-workspace
### `/admin/delete-workspace` | `/admin/delete-workspace` | admindelete-workspace
#### Preview with `"dry_run": true` | 用 `"dry_run": true` 预览 | 用-dry_run-true-预览
### `merge-project` | `merge-project` | merge-project
### `move-project` | `move-project` | move-project
### `move-session` | `move-session` | move-session
### `reclaim-ledger-versions` | `reclaim-ledger-versions` | reclaim-ledger-versions
### Event-ledger sweep (`forget-sweep`, opt-in) | 事件台账清扫（forget-sweep，选择启用） | 事件台账清扫forget-sweep选择启用
### Token-call tool sweep (`forget-sweep`, opt-in) | token 调用工具清扫（forget-sweep，选择启用） | token-调用工具清扫forget-sweep选择启用
### Expired inbox mail (`forget-sweep`) | 过期收件箱邮件（forget-sweep） | 过期收件箱邮件forget-sweep
### `backfill-session-summaries` | `backfill-session-summaries` | backfill-session-summaries
### `repair-backfill-timestamps` | `repair-backfill-timestamps` | repair-backfill-timestamps
### `checkpoints` | `checkpoints` | checkpoints
### `restore-page` | `restore-page` | restore-page
### MCP `memory_restore_page` | MCP `memory_restore_page` | mcp-memory_restore_page
### Hook event ledgers are not in the wiki's git history | 钩子事件台账不在 wiki 的 git 历史里 | 钩子事件台账不在-wiki-的-git-历史里
### `backup` | `backup` | backup
### `restore` | `restore` | restore
### `reset` | `reset` | reset
### `reindex` | `reindex` | reindex
#### Staged rebuild: a failed reindex is safe to retry (#2658) | 暂存重建：失败的 reindex 可以安全重试（#2658） | 暂存重建失败的-reindex-可以安全重试2658
### Link index repair at startup | 启动时的链接索引修复 | 启动时的链接索引修复
### Map-reduce consolidation (opt-in) | map-reduce 整编（选择启用） | map-reduce-整编选择启用
## Operator workflows | 操作者工作流 | 操作者工作流
### "Fresh start" (wipe everything) | 「全新开始」（全部擦掉） | 全新开始全部擦掉
### "Snapshot before risky op" | 「高风险操作前快照」 | 高风险操作前快照
### "Drop one experimental project, keep everything else" | 「扔掉一个实验项目，其余全留」 | 扔掉一个实验项目其余全留
### "Rename a project after moving its directory" | 「移动目录后重命名项目」 | 移动目录后重命名项目
### "Reattach a session captured under the wrong project" | 「把捕获在错误项目下的会话接回去」 | 把捕获在错误项目下的会话接回去
### Wiki git history unreadable after a crash | 崩溃后 wiki git 历史不可读 | 崩溃后-wiki-git-历史不可读
## Why this matters: the flat-wiki incident | 这为什么重要：扁平 wiki 事件 | 这为什么重要扁平-wiki-事件

## 跨页链接备查（他页引用、锚点归属本页）

- architecture.md（B2 同批）曾把 `lifecycle-ops.md#link-index-repair-at-startup`、`lifecycle-ops.md#wiki-git-history-unreadable-after-a-crash` 暂以页级链接 `/lifecycle-ops/` 呈现；本页落地后可回填为 `/lifecycle-ops/#启动时的链接索引修复`、`/lifecycle-ops/#崩溃后-wiki-git-历史不可读`
- `../AGENTS.md#cross-cutting-invariants-do-not-violate`（源码文件，清单外）→ 上游 GitHub blob 绝对链接 `https://github.com/akitaonrails/ai-memory/blob/main/AGENTS.md#cross-cutting-invariants-do-not-violate`
- `backup --output-path` 上游改为 `backup --to`（含操作者工作流示例），`restore` 示例由 `--confirm` 改为 `--force`；矩阵新增 `merge-project`、`purge-session`、`handoffs --expire-all`、`repair-split`、`compact`、`delete-page`、`backup-agents`/`restore-agents`、三个 `forget-sweep` 环节与 `reclaim-ledger-versions` 行
