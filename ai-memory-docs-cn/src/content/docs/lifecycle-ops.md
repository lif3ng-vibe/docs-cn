---
title: "生命周期操作"
description: "破坏性/触碰状态的 ai-memory 命令参考。运行任何改动 wiki + db 的东西之前先读本文，尤其是在家庭实验室机器上——那里的错误更难撤销。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/lifecycle-ops.md"
---


破坏性/触碰状态的 ai-memory 命令参考。
运行任何改动 wiki + db 的东西之前先读本文，尤其是在家庭实验室机器上——那里的错误更难撤销。

## TL;DR——安全矩阵

| 命令 | 服务器**运行中**安全？ | 抹数据？ | 可逆？ | 说明 |
|---|---|---|---|---|
| `purge-project --confirm` | ✅ 是 | 该一个项目的数据，**外加**本项目某个会话盖进另一项目的观察（无论观察自己的 `project_id` 是什么都级联），并且它把本项目会话在另一项目中编写或接受的任何交接上的会话引用置空（不删除） | 否 | 删除 UUID 命名空间化的 wiki 根与裸工作流片段。项目下有托管工作流持有活跃运行租约时以 `409` 拒绝；`--force` 覆盖。默认为逻辑删除（logical delete）；`--compact` 额外重建 FTS 索引并 `VACUUM`（见下文）。不带 `--confirm` 时先预览同样的计数（含跨项目计数）再拒绝（见下文）。 |
| `purge-session --session-id --confirm` | ✅ 是 | 该一个会话的数据，**外加**本会话盖进另一项目的观察（无论观察自己的 `project_id` 是什么都级联），并且它把本会话在另一项目中编写或接受的任何交接上的会话引用置空（不删除） | 否 | 按 UUID 删除一个会话：它的行、它的观察、它**编写**的交接、它的 `sessions/<id>.md` 页面及每个被取代版本、那些版本的嵌入、以及它的 auto-improve 运行。严格限定作用域：不属于所点名 workspace/项目的会话是 `404`，什么都不删。该会话仅*接受*的交接保留：那段文字属于写下它的会话。默认为逻辑删除；`--compact` 额外重建 FTS 索引并 `VACUUM`（见下文）。不带 `--confirm` 时先预览同样的计数（含跨项目计数）再拒绝（见下文）。 |
| `handoffs --expire-all --confirm` | ✅ 是 | 否（仅状态变更） | 否（但没有东西被销毁） | 把作用域内每一条**开放**交接标成 `expired`，使其不再提供给智能体。行、摘要与出处都保留，并在审计日志里可见。与自动清扫不同，它**不**豁免手工交接或来自其他目录的交接——遗留积压恰好就是由这些构成的，照办豁免就什么也清不掉。`--older-than-days N` 保留较新的交接接力棒（baton）。按所有者限定作用域：绝不触碰其他用户的接力棒。 |
| `rename-project --from --to` | ✅ 是 | 否 | 是（改回） | 更新 `projects.name` 并重解析点名旧或新项目坐标的链接。磁盘目录以 `project_id`（UUID）为键，改名绝不移动文件。双向都拒绝保留作用域（`_global`、`_profile`、`_profile.<user id>`）。 |
| `repair-split --project-id --from-project-id` | ✅ 是 | 否 | 部分可逆（改名可回；身份已被移交） | 把一个空项目的仓库身份移交给持有该检出会话的项目，并归档那个空壳（#1993）。空壳还有会话、页面或活跃运行时拒绝。 |
| `/admin/rename-workspace` | ✅ 是 | 否 | 是（改回） | 更新 `workspaces.name` 并重解析点名旧或新 workspace 名的链接；刷新 `_meta.md` 作用域 manifest 并给 wiki 树打检查点。拒绝 `default` workspace。 |
| `/admin/delete-workspace` | ✅ 是 | 该 workspace 及每个子项目，**外加**该 workspace 某个会话盖进另一 workspace 的观察（无论观察自己的 `workspace_id` 是什么都级联），并且它把该 workspace 会话在另一 workspace 中编写或接受的任何交接上的会话引用置空（不删除） | 否 | 先跑 `purge_workspace` 准入，一个级联删 SQLite 行，移除 UUID 键的 workspace 目录与托管工作流裸片段，报告文件系统部分失败，并在持久工作完成后派发镜像通知。默认为逻辑删除；`"compact": true` 额外重建 FTS 索引并 `VACUUM`（见下文）。`"dry_run": true` 预览同样的计数（含跨 workspace 计数）而不删任何东西（见下文）。 |
| `move-project --confirm` | ✅ 是 | 仅合并情形的源（`Reject` 策略的 `purge_project` webhook 仍可中止源拆除、让一切完好） | 否 | 全新目的地 → 无损**真移动**（重盖 `workspace_id` 戳、保留 `project_id`、重命名目录）：会话/观察/交接 + 历史全部幸存。目的地有同名项目 → **复制+清除合并**：只有最新页面迁移。目的地已有同名项目使其成为**复制+清除合并**，它会删除源项目的会话、观察、交接与较旧页面版本：现在还需要 `--allow-lossy-merge`，不带它服务器以 `409` 回答并点名将丢弃的计数（#1713）。 |
| `merge-project [--confirm]` | ✅ 是 | 否 | 否 | 同 workspace、无损的身份修复。默认是写入器事务 dry run。`--confirm` 重盖戳每一条带历史的行，且只在目标文件安装完成之后才移除源；开放会话与活跃托管运行拒绝。同路径正文追加成一条带 stale 标记的新目标版本，同时两边的历史都保持可达。 |
| `move-session <id> --to --confirm` | ✅ 是 | 否 | 是（移回） | 把一个会话（或触碰 `--from-project` 的每个会话）重盖戳进另一项目：`sessions`、`observations`、其 `handoffs`、整编任务与 map-reduce 检查点、auto-improve 运行/认领、画像提示词候选、摄取键、其 `retrieval_history` 行、及其 `sessions/<id>.md` 页面（`--pages move` 下连同其页面反馈、查询信号、实体链接与已解析页面链接），每会话一事务；页面文件随之移动（`--pages move`，默认）或退役待重生成。不带 `--confirm` 是真 dry run（回滚）。开放会话或待处理整编任务时以 `409` 拒绝，除非 `--force`。 |
| `backfill-session-summaries --ended-before-days N [--confirm]` | ✅ 是 | 写入基于规则的 `sessions/<id>.md` 页面、其会话摘要指针与观察水位线 | 否（稍后的整编或会话结束会取代指针；裸捕获留存到遗忘清扫） | 默认预览：有界、只读的选取。只有 `--confirm` 写入，逐会话一次比较并设置（CAS）；选取之后捕获、页面或资格已变化的会话被跳过。多用户模式下仅 root。 |
| `repair-backfill-timestamps --project --confirm` | ✅ 是 | 否 | 是，前提是操作者保留了审计行或 CLI 的前后对照报告（其他都没有） | 修正较早的 `backfill` 在它还不携带转录自身事件时间时导入的会话的 `sessions.started_at`/`ended_at`。CLI 只读地读操作者的本地转录，把候选 `(session_id, started_at, ended_at)` 元组投给 `POST /admin/repair-session-times`；后者逐条对照 `(workspace, project)` 校验（作用域外的候选是 `not_found` 且不受触碰），只重写 `started_at` 晚于候选自身结束时间的行（否则 `not_flattened`，所以被钩子正确捕获的会话或重跑是无操作），拒绝负值/倒置/指向未来的时间，并且绝不给仍开放的会话指派结束时间。不带 `--confirm` 时服务器在一个回滚的事务里校验并报告，所以是真 dry run；确认运行每个请求写一行带前后时间的 `audit_log`。只触碰作用域内既有行的两个时间戳列；`observations` 与页面（含会话自己页面的 frontmatter）不受触碰。 |
| `backup --to` | ✅ 是 | 否 | 不适用 | 流式输出 SQLite 快照加 wiki 树的 gzip tarball。数据库保持可写，但暂存（staging）期间钩子可能等待台账追加。 |
| [`forget-sweep` 裸观察环节](#backfill-session-summaries) | ✅ 是 | 本项目内会话已有存活摘要的旧观察 | 只能靠事先的备份 | 默认关闭。`--dry-run` 报告 `observations_prunable`。 |
| `forget-sweep` 事件台账环节（`[decay] ledger_retention_months`） | ✅ 是 | 磁盘上的旧钩子事件台账*文件*（`log-YYYY-MM.md`），数据库里什么都没有 | 没有任何 ai-memory 命令恢复台账（`restore-page` 只恢复页面）；打过检查点时内容留在 wiki 的 git 历史里，在仓库被压实之前用普通 git 即可找回 | **默认关闭**（`0`）。跑在遗忘清扫之内，所以 `--dry-run` 会预览：报告列出 `ledgers_prunable` 与 `ledger_bytes_prunable`。经 admin API 在线执行。只有名字是 `log-YYYY-MM.md` **且**正文以台账钩子条目开头的文件才合格；无论设置如何，`log.md`、当月与上月绝不删除。每次移除都咨询阻塞式准入链（`delete_event_ledger` op）；`reject` 策略 webhook 保住文件，报告把它计入 `ledgers_undeleted`。 |
| `forget-sweep` token 调用工具环节（`[decay] token_call_tool_retention_days`） | ✅ 是 | 已结束会话里旧调用的工具引用行（`token_call_tools`）；`token_calls` 与 `session_usage` 总量原样保留 | 否 | **默认关闭**（`0`）。跑在遗忘清扫之内，所以 `--dry-run` 会预览：报告列出 `token_call_tools_prunable`。只修剪所选 workspace/项目里已结束会话，按有界的 `observation_prune_batch` 事务进行。 |
| `reclaim-ledger-versions` | ✅ 是 | 仅被取代的 pre-#660 台账页面*版本* | 否（最新页面版本保留） | 默认 dry run；删除需要 `--confirm`。经写入器 actor 在线执行，与活跃写入器并行安全。内容门控：只删除正文以台账钩子条目开头的非最新、非衰减 `log.md`/`log-YYYY-MM.md` 版本；恰好同名的真页面不受触碰。`--compact` 额外重建 FTS 并 `VACUUM` 以归还释放的字节。 |
| `compact --confirm` / `POST /admin/compact` | ✅ 是 | 否（只回收 SQLite 空闲页） | 不适用 | 重建 FTS5 索引，在独占写入器锁下跑 `VACUUM`，并对 `-wal` 打检查点。`POST /admin/compact` 接受 `"background": true`（`202` 加一个单槽任务，经 `GET /admin/compact` 轮询：`idle`、`running`、`succeeded`、`failed`）。多用户模式下仅 root。 |
| `delete-page --path <P> [--dry-run]` | ✅ 是 | 一个现行 markdown 页面及其 SQLite 版本 | 是（经 `restore-page` / `memory_restore_page`） | 经 `POST /admin/delete-page` 删除一个页面。`--dry-run` 校验路径并在本地解析 `(workspace, project)`，打印将删除的内容而不联系服务器。 |
| `checkpoints` | ✅ 是 | 否 | 不适用 | 列出近期 wiki git 检查点。只读。 |
| `restore-page --path (--from REV \| --page-id UUID)` | ✅ 是 | 覆盖一个 markdown 页面版本 | 是（恢复另一个保留版本） | 从 wiki git 历史或保留的 SQLite 页面版本恢复一页、重建索引，并写恢复后检查点。`--page-id` 能达到 `merge-project` 保留的源历史；不恢复其他 DB 状态。 |
| MCP `memory_restore_page` | ✅ 是 | 否（写入一个新的现行版本；被替换的仍可达） | 是（恢复另一个检查点） | 列出一个页面的检查点，或经 `memory_write_page` 路径写回一个版本。仅管理员，与 `restore-page` 相同。见[下文](#mcp-memory_restore_page)。 |
| `backup-agents --to` / `restore-agents --from <tarball>` | ✅ 是（客户端侧；从不触碰服务器或其数据目录） | 否 | 是（`restore-agents --apply` 对被覆盖文件保留带时间戳的副本） | 智能体配置资产，不是 wiki/db：MCP 配置（除非 `--include-secrets` 否则脱敏）、钩子配置、指令、技能、插件。`backup-agents` 在替换既有归档之前先强制执行恢复限额；选择超出限额时用 `--agents` 或 `--scope` 拆分。`restore-agents` 默认 dry run；`--apply` 写盘、`--force` 覆盖既有或不同的目标。非 MCP 资产逐字恢复、可能含机密，所以只对来源可信的归档用 `--apply`。 |
| `restore --from <tarball> [--pre-migration-package]` | ❌ **先停服务器** | 覆盖数据目录 | 否（无事先备份） | 有兄弟 `ai-memory` 进程存活即拒绝（sysinfo 守卫）。换入之前先暂存并校验归档，所以失败的恢复让 `wiki/` 与 `db/` 原样保留（`--pre-migration-package` 接受引导时的完整数据目录迁移前快照，提取 `wiki/`、`db/memory.sqlite`、`db/memory.sqlite-wal` 与 `config.toml`，跳过非数据条目）。保留既有 `config.toml`，备份里的另存为 `config.toml.from-backup`，除非传入 `--with-config`。对 wiki 的 `.git` 只恢复 git 自己的数据（对象、引用、日志、HEAD、索引）并写全新的 git 配置；钩子、归档配置以及任何其他 git 会运行或跟随的东西都被排除并列出，wiki 里其他任何名为 `HEAD` 的文件也一样，所以恢复出来的文件夹不能自行充当一个仓库。暂存快照用**当前**二进制打开，所以它的待跑迁移在换入之前执行：这不是版本回滚，且引导不保证迁移前有备份——任何升级之前，用当时在跑的二进制执行 `ai-memory backup`；要回滚就用旧二进制（或旧镜像）的 `restore`。 |
| `reset --confirm` | ❌ **先停服务器** | 是，全部数据 | 否 | 有兄弟 `ai-memory` 进程存活即拒绝（sysinfo 守卫）。 |
| `reindex` | ❌ **先停服务器** | 不清 wiki；要求干净 DB | 仅凭事先 DB 备份 | 用 `_meta.md` manifest 从 `wiki/` 重建页面/链接/FTS。SQLite 已有行即拒绝，让过期的仅 DB 状态不能静默幸存。 |

`purge-project`、`rename-project` 与 `move-project` 也接受 `--project-id <uuid>` 代替名字（admin 端点上则是 `project_id`），用于名字有歧义的项目：较早迁移留下的一个空的孪生遗留行可能带着另一个项目的旧名，而名字查找会拒绝它。`list-projects` 打印每个项目的 id。id 在命令点名的 workspace 内查找。admin 端点上，同时给名字和 id、或两者都不给，都是 `400`，畸形 UUID 也是，而在该 workspace 内不指任何项目的 id 是 `404`。CLI 在发送任何东西之前就拒绝两个标志并用，两者都缺时按其他命令的方式解析项目：`.ai-memory.toml` 标记的 `project`，然后 git 远端，然后目录名。`--confirm`、预览与其他每个守卫的行为与用名字时相同。

那个派生目标是弃用而非承诺：不带 `--project`/`--project-id` 的 `purge-project --confirm` 会打印它解析到的项目与点名它的命令，并在 4.0 里被拒绝，因为清除最不该做的事就是在"我脚下的检出"与"我想删的项目"之间猜（#1642）。显式空的标志已被拒绝：`--project ""` 过去能通过"是否点名了"检查、然后当作没传一样解析，这正是脚本里未赋值变量触发真删除的途径。

`purge-project --confirm` 成功后，CLI 移除本客户端与被清除项目 id 的绑定及其匹配的检出链接。之后在那个检出里的一次 `ai-memory run` 可以再次按名解析项目。预览与失败的清除让注册表不变。较旧的服务器在报告里省略 `project_id`，所以只有在向那些服务器提供 `--project-id` 时 CLI 才清绑绑定。

触碰状态的命令经 HTTP admin API 路由，`reset`、`restore`、`reindex` 除外——它们是直接磁盘的生命周期操作，在另一进程持有 SQLite WAL 写入器时根本无法运行。活跃进程守卫见 [AGENTS.md 不变量 9](https://github.com/akitaonrails/ai-memory/blob/main/AGENTS.md#cross-cutting-invariants-do-not-violate)。

## "已删除"是什么意思（purge-session、purge-project、delete-workspace）

`purge-session` 回答的是*"忘掉这段对话"*：它跑完之后，会话从 API、从 `status` 计数、从搜索里消失。它同时移除被识别为属于该会话的较早与较晚摘要版本；同路径上手写的版本保留，包括之后一个活的 wiki 文件。会话的查询文本也一并消失：它的查询信号与选择启用的检索历史都归档在它查询的项目之下，所以清除会在每一个项目里删除它们。`purge-project` 与 `delete-workspace` 对它们的会话做同样的事。

```bash
ai-memory purge-session \
  --workspace default --project my-app \
  --session-id 0199f3d2-1c4e-7a10-9f3b-2b0c5d8e7a11 \
  --confirm
```

它是**逻辑删除**，如果你回答的是监管擦除请求而不只是收拾一下，这个区分很重要：

| | 默认 | `--compact` |
|---|---|---|
| 经 API / MCP 工具可达 | 否 | 否 |
| 被搜索（FTS）返回 | 否 | 否 |
| 活的 wiki Markdown 文件 | 否，尽力而为 | 否，尽力而为 |
| `memory.sqlite` 里字节仍在 | **是**，在空闲页里 | 否 |
| wiki git 历史里文本仍在 | **是** | **是** |
| 清除之前打的备份里仍在 | **是** | **是** |
| 代价 | 一个事务 | 重写整个数据库 |

`--compact` 重建受影响的 FTS5 索引，然后 `VACUUM` 以释放腾出的页。重建是必须的，因为普通删除把 token 留在索引段内，而单独一个 `VACUUM` 清不掉它们。它需要大约数据库自身大小的空闲磁盘空间，在大存储上耗时数分钟——这就是它是选择启用的原因。

`VACUUM` 经 SQLite write-ahead log 重写每一页，所以运行期间 `memory.sqlite` 旁边的 `-wal` 文件会长到大约数据库的大小。因此 `compact`、`reclaim-ledger-versions --compact` 与带 `--compact` 的清除都在 `VACUUM` 之后立刻跑 `PRAGMA wal_checkpoint(TRUNCATE)`，`-wal` 归零字节（`POST /admin/compact` 也接受 `"background": true`，在单槽后台任务上异步运行压缩并在 `GET /admin/compact` 报告进度）。如果某个读取者还持有旧快照，检查点无法完成：命令仍然成功，`ai-memory` 带 `busy`、`log` 与 `checkpointed` 计数记一条 `warn`，`-wal` 保留其大小直到那个读取者消失之后的某次检查点（写入器在放弃前等读取者至多 5 秒）。写入器连接还把 `journal_size_limit` 设为 64 MiB，即任何检查点之后 `-wal` 被裁到的大小。它不是上限：运行中的事务，或阻塞检查点的读取者，可以把文件推过它。`SIGINT`、`SIGTERM`、Ctrl-C 或 stdio 输入结束时，`serve` 关闭其读取连接并跑最后一次检查点，至多等 5 秒；仍在跑的读取保留其连接直到结束，检查点尽力而为。`SIGKILL` 让 `-wal` 原样保留，下次启动重放它。

**`--compact` 不是取证式擦除。** wiki git 仓库把页面内容存在它的对象里*以及它的提交信息里*，清除之前打的任何备份仍然包含一切。把字节从活的 SQLite 文件里移除本身就值得做；不要向用户把它描述成内容不可恢复的保证，因为它不是。

### 不带 --confirm 的预览

不带 `--confirm` 时，CLI 先向服务器要一份预览（请求里 `"dry_run": true`，与 `purge-project` 自己的字段完全一样）。`dry_run` 永远压过 `confirm`（`{"confirm": true, "dry_run": true}` 仍然只预览），所以预览请求绝不可能因意外变得具有破坏性。

预览运行与确认清除用来决定删什么的同一批查找与计数，对作用域之外的会话同样返回 404，并含两个跨项目计数，统计清除这个*会话*会经它自己的 id 附带删除或孤立到*另一个*项目里的东西（`collateral_observations_deleted`、`collateral_handoffs_denulled`，与 `purge-project` 的预览在上一层级报告的形状相同，只是粒度是项目而非会话），但从不发出那条 `DELETE`。它从不执行删除再回滚。因为什么都不删，回复里的 `removed_paths` 点名确认清除*将会*移除的 wiki 页面路径（而不是已经消失的路径），`files_deleted`/`files_failed` 永远为空，因为没有文件被触碰；`purged_sessions` 墓碑与 `audit_log` 行都不写，两个检查点也不打。回复带 `"dry_run": true`。CLI 打印：

```
Would purge session from default/my-app: 1063 observations, 0 handoffs, 1 pages, 0 auto-improve runs.
```

（跨项目计数非零时带尾注 "Plus N observations in other projects via this session" / "Plus N handoffs ..."；注意会话 id 本身从不打印：调用者已经有了，而这条命令的存在意义就是让一个会话停止存在），然后仍以既有的 "destructive and irreversible" 消息与非零退出码拒绝。预览给拒绝补充信息，从不替代 `--confirm`。

预览还跳过确认清除在删除任何东西之前做的阻塞式准入调用（`admit_purge_session`）：此时还没有决定任何东西，`Reject` 策略的 webhook 无事可做。这意味着 `200` 预览不是担保：同一个 webhook 只在确认路径上运行，之后仍可能拒绝真正的清除。

服务器不可达、超时（几秒，含 auth-token 刷新）、或早于该字段（一个普通 `400`）时，CLI 静默回退到不带预览行的普通拒绝。`404`/`403`（或任何其他意外状态）则在拒绝之前先打印服务器自己的错误，因为操作者问了会发生什么，而服务器有真实的答案。

预览询问的是确认清除将使用的服务器。在 `.ai-memory.toml` 选择服务器 profile（`server = "<name>"`，见 [marker-file.md](/marker-file/)）的检出里，两者都发往该 profile 的 URL 并带其存储的 token，绝不发往安装服务器带配置 bearer。解析不了的 profile 在发送任何东西之前就使命令失败，与确认清除的失败方式相同，`AI_MEMORY_SERVER_URL` 仍可为单条命令挑服务器。

本会话仅*接受*（未编写）的交接无论如何（确认或预览）都保留其行与文字，只在会话行真正消失时丢掉其 `accepted_by_session` 指针（`ON DELETE SET NULL`）；它从不计入 `handoffs_deleted`。被清除会话的 id 还有两处被引用，今天既不计数也不预览，属已知后续项：`agent_messages.from_session_id` / `claimed_by_session`（跨项目邮箱，V64）与另一项目的 `auto_improve_runs.session_id`，两者都是 `ON DELETE SET NULL`，且在这个预览的两个 `collateral_*` 字段（只覆盖观察与交接）之外：与 `purge-project` 自己的预览覆盖的集合相同，只是高一层级。

### purge-project 与 delete-workspace 也一样

上表每一行对 `ai-memory purge-project --compact` 与带 `{"compact": true}` 的 `POST /admin/delete-workspace` 原样成立。这张表是*任何* SQLite 删除的属性，不是某条命令的：行消失，字节留在空闲页里直到文件被重写。

这两条命令的帮助文本曾许诺 "ALL its data"，读起来像它们从未执行过的字节级移除（#540）。两者现在描述同一边界，并接受同一选择启用。

项目与 workspace 作用域有一个额外细节。托管工作流的 `workstream_events` 行经 `projects → workstreams → workstream_events` 级联离开，而不是经对该表的一次 `DELETE`，而级联不触发本会把行从 `workstream_events_fts` 里掉出去的 `AFTER DELETE` 触发器。因此压缩重建全部三个 FTS 索引（`pages_fts`、`observations_fts` 与 `workstream_events_fts`），而不只是会话清除需要的那两个。只重建"该调用者本应触碰"的索引，正是操作者要求回收之后托管智能体的转录文本仍留在文件里的原因。

会话清除把 wiki 变更守卫横跨数据库删除与文件清理持有。进行中的页面写入与监视器重建索引在清除开始之前完成；新的等待清理完成。这也把清除与 wiki 项目/会话移动串行化。准入 webhook 在该守卫之前运行。文件清理失败仍让数据库清除保持已提交，并报告在 `files_failed`；这种协调不提供崩溃原子的回滚。

守卫在清除被提交给写入器 actor 之前取得，所以它也覆盖对那条单队列正在排放的任何东西的等待，并在 `compact: true` 时覆盖删除提交之后运行的 `VACUUM`。繁忙服务器上的清除因此阻塞 wiki 变更的时间超过删除本身。清除前后打的 git 检查点位于守卫之外：它们包夹它，不为它拍快照。

`reindex` 在与其页面写入同一个 SQL 事务里检查会话清除墓碑。清除之前开始的监视器事件或目录遍历不能用过期检查恢复失败文件清理留下的摘要。清除已经保留的手工替换页仍可重建索引：磁盘页面不得把被清除会话点名为其所有者，且该路径上必须仍有一个活的非自有版本。没有 `session_id` 的遗留遗留摘要没有这样的幸存版本，保持排除。监视器、其对账环节与 `reindex` 用同一检查。

### 作用域收口

会话 id 本身从来不是权限。每条语句都同时按 `workspace_id`、`project_id` 与 `session_id` 过滤，会话必须属于所点名作用域，否则调用是 `404` 且什么都不删，派生页面按 **id** 删除而非按路径，因为两个项目可以持有同一个 `sessions/<uuid>.md`，按路径删除会把另一个一起带走。`/admin/purge-session` 在触碰任何行之前运行准入链，所以 `failure_policy = reject` 的 webhook 仍可在数据完好时中止整个操作。SQL 事务提交之后，服务器只移除同一 UUID 键项目根之下返回的页面路径；响应为逻辑 DB 清除保留 `removed_paths`，并在 `files_deleted` / `files_failed` 里报告实际清理。文件系统移除失败时，DB 清除不回滚，调用仍返回 200 且 `files_failed` 有内容，异步 `purge_session` 观察者收到 `partial_failure: true`。

## 「项目隔离」在这里是什么意思

每个项目的数据住在磁盘上隔离的、UUID 键的根之下：

```
<wiki_root>/
├── .git/
├── <workspace_id>/
│   ├── _meta.md                 # 供重建用的 workspace 名
│   └── <project_id>/
│       ├── concepts/
│       ├── decisions/
│       ├── gotchas/
│       ├── sessions/
│       ├── _rules/
│       ├── _meta.md             # 项目名、路径、可选身份键（保留作用域：不是页面路径）
│       ├── log-YYYY-MM.md      # 滚动事件日志，每月一文件
│       └── bootstrap.md
└── <other_workspace_id>/
    └── <other_project_id>/
        └── ...
```

可变的**项目名**（你在 `/web/` 里看到的人类可读 `distrobox-gaming` 或 `.config`）从不出现在任何磁盘路径；稳定的 **project_id UUID** 才出现。SQLite 的 `projects.name` 列映射名 → id。两个项目可以有完全相同的 `pages.path`（如都有 `decisions/0001.md`）而不在磁盘冲突——命名空间化布局保证结构隔离。

git 历史根在 `<wiki_root>`（一个仓库、所有项目作子树）。从 wiki 目录里的 `git log` 展示每个项目的变更；逐项目 diff 也可经 `git log -- <workspace_id>/<project_id>/`。

每个 workspace 目录还带 `<workspace_id>/_meta.md`，每个项目目录带 `<workspace_id>/<project_id>/_meta.md`。那些只有 frontmatter 的小 manifest 存人类名（项目另加 `repo_path`），让干净的 SQLite DB 可以只从 UUID 键的 wiki 树重建。

## 逐命令

### `purge-project`

```bash
ai-memory purge-project --workspace default --project my-project --confirm

# ……并把释放的字节也收回来（慢；重写整个数据库）：
ai-memory purge-project --workspace default --project my-project --confirm --compact
```

与 `purge-session` 一样，除非给 `--compact`，这是一次逻辑删除；见["已删除"是什么意思](#已删除是什么意思purge-sessionpurge-projectdelete-workspace)。

按序发生什么：

1. 服务器按名查 `(workspace_id, project_id)`。任一缺失返回 404。
2. 项目下有托管工作流仍持有**活跃**运行租约（`managed_runs.state = 'active'` 且 `lease_expires_at` 在未来）时以 409 拒绝。`workstreams` 从 `projects` 级联、`managed_runs` 从 `workstreams` 级联，所以清除会删掉运行中智能体的租约行：其心跳之后整个会话都以 `409 managed run lease is not active` 失败、转录永远到不了台账。过期租约（崩溃的包装器**不15012**阻塞清除。`--force` 照样清除。
3. 计数将级联的行（`pages`、`sessions`、`observations`、`handoffs`、`page_embeddings`，加 `workstreams` 与 `managed_runs`）。
4. 单条 `DELETE FROM projects WHERE id = ?`——V01 + V05 的 `ON DELETE CASCADE` 外键在一个事务里传播到每张依赖表。
5. 尽力而为的文件系统清理移除 UUID 命名空间化的 wiki 根与每个 `<data_dir>/raw/workstreams/<workstream_id>/` 片段目录。
6. 返回摘要：`{label, pages_deleted, sessions_deleted, …, workstreams_deleted, managed_runs_deleted, workstream_ids, files_deleted: [<project_root>, <raw_workstream_dir>, ...], files_failed: [...]}`。

`workstream_ids` 留在报告里供审计。每个对应的裸片段目录在服务器上移除并出现在 `files_deleted`；移除失败与 wiki 清理失败一起出现在 `files_failed`。

#### 不带 --confirm 的预览

不带 `--confirm` 时，CLI 先向服务器要一份预览（请求里 `"dry_run": true`）。`dry_run` 永远压过 `confirm`：`{"confirm": true, "dry_run": true}` 仍然只预览，与 `reclaim-ledger-versions` 对待它自己的 `dry_run` 字段的方式相同，所以预览请求绝不可能因意外变得具有破坏性。

预览运行上文步骤 1-3 用来决定确认清除将删除什么的那批查找与计数（未知作用域同样 404，`--force` 缺席时活跃托管运行租约同样 `409`），并返回那些计数，包括两个跨项目计数（在所点名项目之外的另一项目里删掉一条观察，或把一条交接的会话引用置空；见上方矩阵行），但从不发出步骤 4 的 `DELETE`。它不执行删除再回滚：在大项目上那会花掉与真清除一样多的写入器 actor 时间（排在它后面的每个钩子捕获都为此买单），却不比只计数多任何好处。因为步骤 4 从不运行，步骤 5 的文件系统清理也从不运行（`files_deleted` / `files_failed` 永远为空），步骤 4 事务里的 `purged_scopes` 墓碑与 `audit_log` 行都不写；两个检查点也不打。回复带 `"dry_run": true`。CLI 打印：

```
Would purge default/my-project: 3 pages, 1 sessions, 1063 observations, 0 handoffs, 3 embeddings, 0 workstreams, 0 managed runs.
```

（跨项目计数非零时带尾注 "Plus N observations in other projects via their sessions" / "Plus N handoffs ..."），然后仍以既有的 "destructive and irreversible" 消息与非零退出码拒绝。预览给拒绝补充信息，从不替代 `--confirm`。

预览还跳过确认清除在删除任何东西之前做的阻塞式准入调用（`admit_purge_project`）：此时还没有决定任何东西，`Reject` 策略或作用域守卫 webhook 无事可做。这意味着 `200` 预览不是担保：同一个 webhook 只在确认路径上运行，之后仍可能拒绝真正的清除。

服务器不可达、超时（几秒，含 auth-token 刷新）、或早于该字段（一个普通 `400`）时，CLI 静默回退到不带预览行的普通拒绝，所以任何既有脚本的退出码或错误形状都不变；只有确认清除才真正具有破坏性。`404`/`409`/`403`（或任何其他意外状态）则在拒绝之前先打印服务器自己的错误，因为操作者问了会发生什么，而服务器有真实的答案。

失败模式：

- **workspace 或项目名未找到** → 404，无变更。
- **缺确认标志** → 400，无变更。
- **活跃托管运行且无 `--force`** → 409 点名工作流，无变更。结束或取消该会话，或带 `--force` 重跑（运行中的智能体随后无法再保存其历史）。
- **`remove_dir_all` 部分失败**（如权限）→ DB 行已消失但 `files_failed` 有内容。用相同参数重跑幂等；第二次调用返回 404（项目已删）。

为什么服务器运行中安全：

- DB 级联是一个事务；写入器 actor 让它与任何其他写入串行。
- 磁盘删除只碰该项目的 UUID 键子目录，没有其他项目与它共享文件。即使写到一半也与监视器无竞态——最坏监视器对刚删的文件发出删除事件，它忽略（无 DB 行可重建索引）。

### `rename-project`

```bash
ai-memory rename-project --workspace default --from old-name --to new-name
```

发生什么：

1. 按当前名查 `(workspace_id, project_id)`。未中 404。
2. 校验新名：非空、无 `/`、无首尾空白。当前名与新名都不得是保留作用域（`_global`、`_profile`、`_profile.<user id>`）。坏输入 422。
3. `UPDATE projects SET name = ? WHERE id = ?`。`(workspace_id, name)` 索引上的 UNIQUE 违规 → 422 带 "name taken"。同一事务里重解析点名旧或新项目坐标的链接：用旧名写的链接失去目标，已用新名写好的链接在目标页面存在时解析成功。
4. 刷新 UUID 键项目的 `_meta.md` 并给 wiki 打检查点。
5. 返回 `{workspace, from, to, pages, checkpoint}`，提交后刷新失败时再加 `manifest_warning`。

磁盘零文件移动，因为磁盘路径以 `project_id` 而非名为键。Web UI URL `/web/w/<ws>/<proj-name>/…` 在列更新后只是解析到同一 `project_id`。该命令也不重命名源检出、不改写任何原生智能体会话定位器。在物理重命名带原生会话的检出之前，见[托管工作流的重命名行为](/managed-workstreams/#项目与目录重命名)。CLI 改名成功后，客户端还重键其本地 `show` 检出链接，并把本客户端已保存的项目绑定指向新名。在本发布之前就已改名的检出，在里面跑一次 `ai-memory run` 即可恢复。直接 `/admin/rename-project` 请求无法更新其他机器的客户端注册表；之后从检出的一次成功托管 `run` 修复其链接。

保留作用域（`_global`、`_profile`、`_profile.<user id>`）不能被改名掉、也不能用作目的地（`422`）：查找严格按名找到它们，而即使某项目行带 `access_mode = 'restricted'`，`default/_global` 也按构造读开放。把 `_global` 改名掉会搁浅全局偏好，把一个受限项目改名到它上面会让其页面人人可读（#3017）。

失败模式：

- **`to` 名在本 workspace 已存在** → 422。
- **`to` 无效（空、斜杠、空白），或 `from`/`to` 是保留的 `_global` / `_profile*` 作用域** → 422。
- **源 `from` 未找到** → 404。
- **提交后 manifest 刷新/检查点失败** → 200 带 `manifest_warning`；SQL 改名保持已提交，启动时 manifest 回填可修复磁盘元数据。其作用域解析执行了那次晋升时，bootstrap、write-page、move-project 合并、`merge-project`、move-session 创建与托管运行响应都带同样的警告形状。被晋升的操作稍后失败时警告仍保留：MCP 把它放在 `error.data.manifest_warning`，HTTP admin/托管运行错误保留顶层 `manifest_warning`。它们的 CLI 命令把它打到 stderr；API 调用者在 JSON 里收到。

### `/admin/rename-workspace`

更新 `workspaces.name` 重命名 workspace；磁盘路径保持以 `workspace_id` 为键，所以无页面文件移动。SQLite 重命名之后，处理器用 `Wiki::backfill_scope_manifests()` 刷新 `_meta.md` 作用域 manifest，并在 wiki 树有变化时返回 `manifests_refreshed` 加重命名后检查点。

`default` workspace 不能改名：请求回答 `422`。标记里没有 workspace 的检出的钩子捕获、全局偏好作用域与各画像都按名找到那个 workspace，所以改名后的 `default` 会把它们留在改名后的 workspace 里，而下一次捕获又重建一个空的 `default`（#2811）。没有 workspace 占用该名字时，把另一个 workspace 改名为 `default` 仍然可行。

同一事务重解析每个以旧名或新名点名该 workspace 的链接，让活的链接图与对未变 wiki 的干净 reindex 相符（#2731）。`[[<old>/<project>:path]]` 链接变为未解析，因为不再有 workspace 叫那个名字，而改名之前写好的 `[[<new>/<project>:path]]` 链接到达其页面。`[[_global:path]]` 链接点名的是 `default` workspace，所以在把某个 workspace 改名为 `default` 时它遵循同一规则。裸链接与其他仅项目的链接经链接页自己所在的 workspace 解析，不变。

SQLite 重命名已提交后 manifest 刷新失败时，重命名仍返回 `200 OK` 带 `manifests_refreshed: 0` 与 `manifest_warning` 字符串，而不是误导性的 500。那时 DB 重命名是权威的；操作者可以重跑 manifest 刷新，或需要修复 `_meta.md` 漂移时从发出的检查点恢复。

失败模式：

- **源 `from` 未找到** → 404。
- **源 `from` 是 `default`** → 422。
- **`to` 名已存在或无效** → 422。
- **提交后 manifest 刷新失败** → 200 带 `manifest_warning` 与已提交的 DB 重命名。

### `/admin/delete-workspace`

经 `workspace_id` 级联删除一行 workspace 及全部子项目/页面/会话/托管工作流。该路由对非空 workspace 有 `force: true` 守卫，并遵循项目清除用的破坏性操作顺序。它接受与其他两条破坏性命令相同的选择启用回收（`{"compact": true}`），否则是一次逻辑删除；见["已删除"是什么意思](#已删除是什么意思purge-sessionpurge-projectdelete-workspace)。

1. 查 workspace 而不创建缺失作用域。
2. 跑阻塞的 `op=purge_workspace` 准入。reject 策略 webhook 在 DB 行或文件移除之前中止。
3. wiki 树脏时打删除前检查点。
4. 在一个写入器 actor 事务里删除 workspace，并在发出 `DELETE` 之前计数 `projects_deleted`、`pages_deleted`、`sessions_deleted`、`observations_deleted`、`handoffs_deleted`、`embeddings_deleted`、`workstreams_deleted`、`managed_runs_deleted`，外加两个跨 workspace 计数（`collateral_observations_deleted`、`collateral_handoffs_denulled`，与 `purge-project` 的预览在低一层级报告的形状相同，只是粒度是项目而非 workspace）。
5. 从磁盘移除 `<wiki_root>/<workspace_id>` 与每个受影响的 `<data_dir>/raw/workstreams/<workstream_id>` 目录。响应在文件系统结果之外报告 `workstreams_deleted`、`managed_runs_deleted` 与清理的 `workstream_ids`。
6. 持久工作完成后派发非阻塞的 `purge_workspace` 镜像通知。DB 删除已提交而磁盘移除失败时，响应含 `files_failed` 且 webhook `ctx.partial_failure: true`。
7. wiki 树变化时打删除后检查点。

失败模式：

- **workspace 未找到** → 404，无变更。
- **非空 workspace 无 `force: true`** → 409，无变更。
- **reject 策略 `purge_workspace` webhook 失败** → 500，无 DB/磁盘变更。
- **SQL 提交后文件系统移除失败** → 200 带 `files_failed` 与异步镜像通知上的 `partial_failure: true`；需手工清理报告的路径。

#### 用 `"dry_run": true` 预览

请求体里 `"dry_run": true` 永远胜出（`{"force": true, "dry_run": true}` 仍然只预览），所以预览请求绝不可能因意外变得具有破坏性——与 `purge-project` 对自己 `dry_run` 字段用的同一模式。预览对确认删除将移除的同一批行运行步骤 4 的计数（含两个跨 workspace 计数），对非空且无 `force` 的 workspace 用同样的 `409`，对未知 workspace 用同样的 `404`，并在发出 `DELETE` 之前返回。`dry_run` 之下步骤 2、3、5、6、7 从不运行：无准入调用、无 wiki 目录移除、无镜像派发、无检查点；`files_deleted`/`files_failed` 永远为空，`pre_checkpoint`/`checkpoint` 永远缺席。回复带 `"dry_run": true`。`delete-workspace` 今天没有 CLI 子命令，所以这个预览只有 HTTP。

两个 `collateral_*` 字段只覆盖观察与交接，与 `purge-project` 自己的预览覆盖的集合相同。`agent_messages`（V64，跨 workspace 邮箱）受同样的跨 workspace 影响，今天既不计数也不预览，属已知后续项：发给*另一个* workspace 邮箱的邮件，如果是从被删除的 workspace 发出的（`from_workspace_id` 是 `ON DELETE CASCADE`，不管消息自己的 `to_workspace_id`），会被直接删除；其他地方消息上的 `from_session_id`/`claimed_by_session` 指针在引用住在被删 workspace 的会话时被置空而非删除（`ON DELETE SET NULL`）。

### `merge-project`

只有当一个 workspace 里的两个项目行是同一个逻辑工作副本时才用它——常见于 `audit-contamination` 报告大小写/重音拼写碰撞之后：

```bash
# 精确 dry run：文件与行都不变。
ai-memory merge-project --workspace default --from Renato --into renato

# 查看计数之后再应用。
ai-memory merge-project --workspace default --from Renato --into renato --confirm
```

与每个 `/admin/*` 操作一样，该命令在多用户服务器上仅 root。名字可以分别用 `--from-project-id` 与 `--into-project-id` 替换；每个 id 都在 `--workspace` 内解析，所以来自另一 workspace 的 id 返回 404 且触不到任何变更。

`--confirm` 之后命令还更新本客户端自己的记录，与 `repair-split` 一样：记在源名下的检出链接移到目标（目标已有的链接胜出），每条点名源的已保存项目绑定现在点名目标。没有这个，绑定到源的检出会继续发送已移除的项目 id，`ai-memory run` 与 `ai-memory workstreams` 会从它那里得到 404。更新只发生在执行合并的那台机器上，那里的失败在合并已应用之后作为警告报告。

`--workspace` 默认取最近的 `.ai-memory.toml` 标记的 workspace，所以命令去那个标记路由的地方。在标记选择服务器 profile（`server = "<name>"`，见 [marker-file.md](/marker-file/)）的检出里，dry run 与 `--confirm` 都发往该 profile 的 URL 并带其存储的 token，绝不发往安装服务器带配置 bearer。解析不了的 profile 在发送任何东西之前就使命令失败，`AI_MEMORY_SERVER_URL` 仍可为单条命令挑服务器。

写入器在事务之下核对两个最新页面集合。源有开放会话或未过期的活跃托管运行租约时拒绝。保留作用域（`_global`、`_profile`、`_profile.<user id>`）无论作为源还是目标都以 `422` 拒绝（dry run 与 `--confirm`，按名或按项目 id），所以合并无法暴露一个 `restricted` 项目、无法把项目授权提升到读开放的共享作用域上、无法把私有画像挪进 workspace 授权可达的普通项目，也无法搁浅共享偏好或画像条目。

同路径碰撞产生一个新版本，其正文是目标正文、一个 `<!-- ai-memory:merged-from workspace/source -->` 标记、以及源正文。目标 frontmatter 胜出；`expires_at`/`stale_after` 只在两边都在过期时幸存。它的信任类别（trust class，#2164）取两边中较不受信任的那个，所以由工具结果编译出的文字在合并后的页面里保持那个类别。新页面保留较早的创建时间，并收到点名源的 `stale` 反馈，所以 `memory_lint` 会继续报告它，直到人或智能体理顺合并后的散文。每个先前的目标与源版本都留在目标路径之下，供历史与恢复工具使用。

SQLite 在一个写入器事务里提交页面历史、会话、观察、交接、嵌入、工作流、map-reduce 检查点与辅助项目索引。wiki 变更锁在安装合并文件之前给目标树拍快照，事务拒绝时恢复它；提交之后它移除已空掉的源树、刷新作用域 manifest 并给结果打检查点。

同一写入器事务重解析合并改变其字面目标的每个链接，让活的链接图与对合并后 wiki 的干净 reindex 相符（#2727）。任一项目里写的裸 `[[path]]` 对两半解析；点名目标的链接（`[[<target>:path]]`，或从任何地方写的 `[[<workspace>/<target>:path]]`）也到达源带来的页面；点名源的链接变为未解析，因为不再有项目叫那个名字。

源上的仓库身份（检出据以路由的 git 远端，及其派生名字键）在目标没有身份时移到目标，之后来自那个检出的捕获与 `ai-memory run` 解析到合并后的项目而不是新开一个。已属于另一个仓库的目标保留自己的身份，源的被丢弃。源的仓库的检出随后需要在 `.ai-memory.toml` 里写 `project = "<target>"` 才能继续落进合并后的项目。

### `move-project`

```bash
ai-memory move-project --from-workspace default --project my-project \
  --to-workspace other-workspace --confirm
```

把项目移进**不同**的 workspace。与 `rename-project`（同 workspace 列更新）不同，这跨越 workspace 边界。

`_global` 偏好作用域与私有画像（`_profile.<user id>`）不能跨 workspace 移动：`POST /admin/move-project` 以 `422` 拒绝两者（按名或 `project_id`），`ai_memory_store::ops::move_project_workspace` 以 `StoreError::InvalidProjectName` 拒绝两者。`POST /admin/merge-workspace` 先检查每个源项目，源 workspace 持有其中之一时在移动任何东西之前以 `422` 拒绝；`from` 是 `default` 时它也拒绝（#3074），而把另一个 workspace 合并进 `default` 仍然允许。workspace 级 `_profile` 仍随其 workspace 可移动。

目的地决定跑哪种策略，响应里以 `moved_via` 报告：

**1. 全新目的地 → `"true-move"`（无损，常见情形）。** 目的地 workspace **无**同名项目时，移动是低层重盖戳：

1. 解析源 `(from_workspace, project)`。未中 404。
2. 拒绝 `from_workspace == to_workspace`（用 `rename-project`）→ 422。
3. 取或建目的地 **workspace** 行（不是新项目）。
4. 拿 wiki 的独占变更门并跑 `op=move_project` 准入 webhook，`ctx.workspace` / `ctx.project` 带源名、`ctx.destination_workspace` / `ctx.destination_project` 带目的地名。reject 策略 webhook 在文件或 DB 行移动之前中止。
5. 仍持有该门时，检查目的地目录仍缺席，然后 `fs::rename` 项目目录 `<wiki>/<from_ws>/<proj>` → `<wiki>/<to_ws>/<proj>`（单个 wiki 根内原子）。
6. 在**一个事务**里给项目的每张领域表重盖 `workspace_id` 戳，保留同一 `project_id`（`projects`、`pages`、`sessions`、`observations`、`handoffs`、`audit_log`、自动改进状态、SessionEnd 整编任务、map-reduce 检查点（`consolidation_chunk_progress`）、托管 `workstreams`、两端的待处理跨项目消息、实体、页面反馈、各页面记录的源观察（`page_sources`）、检索历史（`retrieval_history`）、清除墓碑与画像证据）。原生工作流会话、运行与事件经 `workstream_id` 保持挂接，`page_embeddings` 经 `page_id` 保持挂接，所以那些行无需直接重盖戳。`links` 行也按 `page_id` 保持挂接，但仅项目的跨项目边（`[[project:path]]`，省略 workspace）按其源页面自己的 workspace 解析，所以同一事务把源与目的地 workspace 里指向被移项目的那些边重新解析——重绑到目的地的项目，缺席时变为未解析——让活的图与对未变 Markdown 的干净 reindex 相符（#2264）。以旧或新 workspace 名点名被移项目的带 workspace 边，无论其源页面住在哪，都以同样方式重解析（#2692）。裸的同项目边与点名其他项目的带 workspace 边不受影响。

真移动或复制-清除合并完成后，CLI 更新其本地 `show` 检出链接。真移动还返回 `moved_scope`，带目的地 workspace 与被保留的项目 id。CLI 把该 id 的已保存检出绑定连同链接一起移过去。例如你重命名了项目但保留目录名，在 `.ai-memory.toml` 里更新 workspace 之后 `run` 仍能找到改名后的项目。既有目的地链接或检出选择优先。

直接 admin API 调用不动客户端注册表。较旧的服务器省略 `moved_scope`，此时只有链接移动。绑定丢失时在目的地 workspace 里用 `run --project-id <id>` 恢复。

顺序是**先重命名、SQL 最后提交**，所以 **DB 绝不超前磁盘**：重命名失败什么都没碰；两步之间崩溃至多在目的地留一个孤儿目录、DB 完整留在源（可恢复），绝无 DB 行指向缺失文件。SQL 失败把目录改回名，所以移动是要么全有要么全无——除非文件系统连回滚也拒绝，那时错误点名手工修复。进程内页面写入/重建索引取同一变更门的共享侧，并在碰磁盘前校验 `(workspace_id, project_id)` 对，所以过期的源写入在移动后失败而不创建孤儿文件。

这是 O(1)（一个事务 + 一次改名），不重新嵌入任何东西，并保留一切：会话、观察、交接与完整取代历史都随项目迁移。

**活跃会话守卫。** 服务器拒绝（409）移动钩子路由器已发布为*活跃*项目的项目（活跃会话的下一条观察会带着过期 `workspace_id`）。传 `--force` / `force: true` 覆盖。这仍然安全：移动会重新发布活跃指针，且 wiki 对校验器加 `(workspace_id, project_id)` 插入触发器（V18）干净拒绝过期写入，所以路由器重新解析而不是损坏或在旧 workspace 造文件。

**2. 目的地已有同名项目 → `"copy-purge"`（合并）。** 两个不同 `project_id` 不能重盖戳成一个（会在 `UNIQUE (workspace_id, name)` 上碰撞），所以源的最新页面经 `Wiki::write_page` 拷进既有目的地项目（净化、链接重解析、FTS、部署时准入/git-mirror webhook 都触发），源嵌入逐字搬运，然后才清除源（`merged_into_existing: true`、`source_purged: true`）。

`--force` 只覆盖钩子路由器的活跃项目守卫。它绝不在该破坏性路径上删除活跃托管工作流租约；重试前先结束或取消该运行。真移动保持同一项目与租约 id，所以不需要这个额外守卫。

先复制后清除意味着任何复制失败都在清除**之前**中止、源完好。不可读的源文件被跳过且也阻塞清除（`source_purged: false`），修复后重跑安全（重跑幂等——拷过的页面直接取代）。源下的**活跃托管运行**同样阻塞清除腿：移动返回 409 说明已拷了几页，源保持完整直到会话结束、移动重跑。

**同路径冲突（`on_conflict`）。** 源页面路径在目的地已存在且正文、frontmatter、标题、层级或置顶位不同时，策略决定（相同页面总是同路径的无操作取代）：

- **`block`**（默认）——整个移动以 409 中止、列出冲突路径；源完好。破坏性操作的安全默认：没有任何东西被静默覆盖或拆分。操作者解决冲突或带显式策略重跑。
- **`overwrite`**——源页面取代同路径的目的地页面（目的地先前版本成为历史）。
- **`duplicate`**——两个都留：源页面落在 `<stem>-from-<src_workspace_slug>.md`，再冲突则 `-2`、`-3`……`-from-` 字面量是 `crates/ai-memory-mcp/src/admin.rs` 里的 `DEDUP_FROM_TOKEN` 常量；改一个就改另一个。指向原路径的 wikilink 不改写，所以无损的 `true-move` 路径仍是保留路径与链接的办法。

每个冲突（overwrite/duplicate）列在响应 `conflicts` 数组里（`path` → `moved_to`）。CLI 用 `--on-conflict` 设策略；直接 `/admin/move-project` 调用者在 JSON 体里用 `"on_conflict": "block" | "overwrite" | "duplicate"`。解析一个已有身份支撑的目的地会先晋升其遗留名时，那次已提交晋升的 manifest 刷新/检查点失败会让响应包含 `manifest_warning`；CLI 会打印它。

**不迁移的（仅合并情形）：** `copy-purge` 路径只拷贝源的最新页面及其嵌入。清除随后丢弃源项目拥有的其余一切，与 `purge-project` 删除的集合相同：它的 `sessions`、`observations` 与 `handoffs`（裸情节捕获日志）、其托管工作流及其原生会话、运行、事件与 `raw/workstreams/` 片段、它发出或收到的跨项目消息、自动改进与画像收获状态、会话整编任务、摄取去重键、实体、页面反馈、每个页面由哪些观察编译而来（`page_sources`）、逐会话清除墓碑与项目授权。被移动的页面开始新的取代链（真正的页面历史在 wiki 的 git 镜像里）。只追加的审计轨迹保留，并引用被移除的源 id。`true-move` 路径无此损失。

> **运维告诫：移动当前会话写入的项目。** 生命周期钩子为每个受支持的工具生命周期事件在会话的项目里盖一条有界观察。会话中途移动那个项目，下一条钩子会在旧 workspace 下重新创建源（`scratch` 式）。移动活跃项目之前，先把仓库的 `.ai-memory.toml` 指向**目的地** workspace，让新钩子事件已经落在那里、移动成为无竞争的干净操作。

失败模式：

- **缺 `--confirm`** → 400。
- **`from_workspace == to_workspace`** → 422（用 `rename-project`）。
- **源项目未找到** → 404。
- **目的地 workspace 目录已存在**（仅 true-move）→ 409 带 `WikiError::DestinationExists` 体——目的地有同一 `(workspace, project)` UUID 对的磁盘内容而无对应 DB 行；拒绝并让操作者手工对账。
- **block 策略同路径冲突**（仅 copy-purge 合并）→ 409 带 `{"error": "...", "conflicts": [paths...]}` 列出每个冲突路径。带 `on_conflict=overwrite` 或 `on_conflict=duplicate` 重跑以继续。
- **true-move 准入或 SQL 重盖戳失败** → 500 且无已提交移动。目录已移动而 SQL 未提交的罕见回滚双错发生时，错误包含确切的手工修复。

### `move-session`

```bash
# 一个会话，含页面与历史（dry run：无 --confirm）
ai-memory move-session 0192b6a1-4c2e-7d3f-8a5b-1234567890ab --to NAS_general
# 应用
ai-memory move-session 0192b6a1-4c2e-7d3f-8a5b-1234567890ab --to NAS_general --confirm
# 杂散项目的每个会话，进另一 workspace，页面稍后重生成
ai-memory move-session --from-project tmp --to NAS_general --to-workspace home \
  --pages regenerate --confirm
```

把一个会话、或触碰 `--from-project` 的每个会话，移进同一或另一 workspace 的另一项目。会话捕获在错误项目下时用它（粘性路由之前 `cd` 进 `/tmp`、子智能体在临时目录启动、仓库克隆在临时名下），其观察应与它们所属的项目住在一起。与从每个会话 `cwd` 重新推导项目的 `reorg` 不同，这里显式点名目的地、不动存储其余部分。已扎根在目的地的会话只做杂散行归位：`sessions` 行不动，它们散落在另一作用域的每行被收进目的地，报告给 `session_moved: false` 加计数。批量形式因此通过源里的 `sessions` 行**或**盖进它的观察看到会话——这正是清空只持有他处扎根会话之观察的幽灵桶的办法（粘性之前的会话中途路由）。

**请求。** `POST /admin/move-session` 取 `{"session_id": "<uuid>", "workspace"?, "project", "pages"?, "confirm"?, "force"?, "create"?}` 或批量形式 `{"from_workspace"?, "from_project", "workspace"?, "project", "pages"?, "confirm"?, "force"?, "create"?}`。`workspace`（目的地）默认源 workspace；`from_workspace` 默认 `default`。CLI 像其他作用域参数一样解析 `--from-project`（标记、否则字面）；`--to` 与 `--to-workspace` 保持字面。

**每会话一个事务移动什么：** `sessions` 行、该会话的每行 `observations`（含落在另一作用域的）、它产出的 `handoffs`（`from_session_id`）、其 `session_consolidation_jobs`、`auto_improve_runs` 与 `auto_improve_scheduler_claims`、其画像提示词 `profile_candidates`（`source_kind = 'prompt' AND source_ref = 'session:<id>'`）、其 `ingest_keys`、其 `retrieval_history`、其 map-reduce 检查点（`consolidation_chunk_progress`）、及其 `sessions/<id>.md` 页面：

- `--pages move`（默认）：页面的每个版本被重盖戳进目的地、文件改名的进目的地项目目录，策展页面及其取代历史跟随会话（连同绑定到那些被移版本的 `page_feedback`、`query_page_signals` 与 `entity_page_links`，以及解析目标随移动而变的出向或入向 `links`）。目的地已有最新页面（或页面文件）在该路径时以 `409` 拒绝；带 `--pages regenerate` 重试或先解决目的地页面。
- `--pages regenerate`：源版本退役（`is_latest = 0`）、会话指向它们的 `summary_page_id` 被清空、文件移除，让该会话的下一次整编在目的地写全新页面（退役版本的审计反馈与查询信号留在源项目里那些 `is_latest = 0` 行上）。文件必须走：留在磁盘而无最新行的页面文件会被下一次对账环节重索引为新的最新页面。

文件步骤跟随存储清扫的页面行。对归位，持有最新 `sessions/<id>.md` 行的其他每个项目，其文件被搬迁（`move`）或移除（`regenerate`），以请求点名为源的项目为准；无最新行的项目里的文件原地保留，例外是请求点名的源项目，其文件总是被处理，免得监视器把它重索引。一个 `move` 目的地有多于一个源文件时，像既有目的地文件一样被拒绝，在任何东西移动之前。

请求带归因时审计行（`op = move_session`）携带操作者。不移动的：`sessions.cwd`（历史真相；其 basename 不是目的地项目时响应带 `cwd_warning`，因为在那里开的新会话仍按 basename 解析——除非 `.ai-memory.toml` 标记钉住项目）、会话期间写的其他页面（决策、坑点：页面不逐会话跟踪）、该会话*接受*的交接、`auto_improve_proposals`（它们没有 `session_id`；它们面向被暂空的作用域里的页面）、以及被 `--pages regenerate` 退役的源版本上的反馈/信号。带 `--pages move` 时，附着在被移 `sessions/<id>.md` 版本上的 `page_feedback`、`query_page_signals` 与 `entity_page_links` 随之移动，来自或指向 `sessions/<id>.md` 的链接在目的地作用域里重解析。会话页面的 `page_sources` 行随之移动。留在原地的另一页面保留编译它所用观察的 id，但那些观察如今属于目的地，所以源项目只按 id 列出它们。

**操作顺序（逐会话）：** 校验目的地（无 `create` 则 404）、拒绝源即目的地的批量（422；与会话自己项目的单形式是归位）、跑守卫（开放会话守卫不适用于行不动的归位），然后在 wiki 的独占变更门下触发 `op=move_session` 准入 webhook（`ctx.workspace`/`ctx.project` 带源名、`ctx.destination_*` 带目的地名）、移动文件、重盖 SQLite 戳。磁盘先行 SQL 殿后，与 `move-project` 相同：存储失败把文件改回名，所以移动要么全有要么全无——除非文件系统连回滚也拒绝，那时错误点名手工修复。`--confirm` 运行前后各打一个 wiki 检查点；批量对整次运行打一对。

**默认 dry run。** 不带 `--confirm` 服务器跑同一事务并回滚，所以响应里的计数是精确的（`dry_run: true`），CLI 打印应用的确切命令。什么都不写、不留审计行；带 `--create` 对尚不存在的目的地，dry run 也不创建它：报告 `would_create_project: true` 加会移动什么的计数（CLI 说 "would create project"），只有 `--confirm` 运行才创建。

**守卫（无 `--force` 则 409）。** 仍开放的会话（无会话结束记录）可能还会收到事件；`pending`/`running` 整编任务会在旧作用域下写页面；批量形式还拒绝钩子路由器发布为活跃的项目，与 `move-project` 一样。`--force` 继续。归位（会话行已在目的地）跳过开放会话守卫：行不动，所以开放会话只是收集杂散行；任务守卫仍适用。注意强制开放会话会让钩子路由器的逐会话活跃指针留在旧作用域直到过期；粘性路由随后跟随的会话行已是目的地。

**批量形式。** 源作用域的每个会话逐个移动、各自一事务。批量在第一个拒绝处停止，错误体报告 `moved`/`total` 与已移动的会话（它们保持已移动）。批量的 dry run 先展示整个计划。

响应（`MoveSessionReport`）：`session_id`、`dry_run`、`session_moved`（归位为 `false`）、`from`/`to`（`{workspace, project}`）、`summary`（`observations`、`handoffs`、`consolidation_jobs`、`auto_improve_runs`、`auto_improve_claims`、`page_versions_moved`、`pages_regenerated`）、`page`（`moved` | `regenerated` | 归位且页面行全在目的地的 `already in destination` | 会话到处无页面的 `none`）、`cwd`、`cwd_warning`、`would_create_project`（仅带 `create` 的 dry run）、`pre_checkpoint`（仅移动前 wiki 树有未提交变更时）、`checkpoint`（仅移动改了树时），以及 `--create --confirm` 解析出一个身份支撑的遗留目的地、提交其晋升、却无法刷新/检查点 `_meta.md` 时的 `manifest_warning`。批量带出同样的警告，并把报告包进 `{dry_run, would_create_project?, from, to, total, moved, sessions: [...]}`。

失败模式：

- **`session_id` 与 `from_project` 都没有、或都有** → 400。
- **会话或目的地未找到** → 404（传 `create` / `--create` 创建目的地）。
- **批量源即目的地** → 422（与会话自己项目的单形式是归位，200 带 `session_moved: false`）。
- **开放会话（行已在目的地除外）、待处理整编任务、或活跃源项目（批量）** → 无 `force` 时 409。
- **目的地 `sessions/<id>.md` 已有最新页面或页面文件**（`--pages move`）→ 409；什么都没动。
- **文件移动后存储失败** → 500、文件改回名；回滚也失败时错误点名手工修复。

**它排干每个作用域，不只是你点名的那个。** 依赖行只按会话 id 匹配，所以观察散在多个项目的会话（比如粘性前的会话中途路由）被完整收集。这正是该命令的意义——但也意味着一次移动可能清空你没提到的项目，且**不可干净逆转**：之后把会话移回去把每行归到单一项目，原本的逐行拆分没了。

因此 dry run 点名它会排干的每个作用域及计数：

```text
  gathering observations out of 2 scopes into default/acme-api:
    default/scratchpad: 3 observation(s)
    default/tmp: 1 observation(s)
  Note: this empties every scope listed above, not only the one named as the
  source. Moving the session back later returns all rows to a single project —
  the split shown here is not restored.
```

`POST /admin/move-session` 把同一列表报告为 `source_scopes`。确认前读它。

### `reclaim-ledger-versions`

```bash
# dry run——报告多少条被取代的台账版本（与字节）会消失：
ai-memory reclaim-ledger-versions
# 应用，并重写数据库真正释放磁盘：
ai-memory reclaim-ledger-versions --confirm --compact
```

#660 之前，wiki 索引器把 OKF 事件台账（`log.md`、`log-YYYY-MM.md`）的每次重写都存成一条新的页面版本。繁忙的存储上，这些被取代版本占据数据库的大头（一份报告：45 GB 存储的约 95%）。这条在线命令删除的正是那个残留：一条页面版本只有在**不是**最新、不是留存衰减版本、路径匹配台账形状**且34690**其正文以一条 `## [timestamp]` 台账钩子条目开头时才会被移除，所以恰好被命名为 `log-2026-09.md` 的真页面绝不受触碰，任何活/最新页面都不受影响。删除经单写入器 actor 在一个事务里运行；派生行（嵌入、链接、反馈）级联，被保留的最新版本的取代回指针被置空而非级联删除，幸存页面保持可达。

它默认 dry run，写入需要 `--confirm`。与 `purge-*` 一样，单靠逻辑删除不会缩小文件：传 `--compact` 重建 FTS 索引并 `VACUUM`。`--drop-latest`（同样内容门控）在你完全不需要 wiki 内台账时额外回收最新台账版本。预览与确认报告对去重后的所选路径计数，并把被取代版本与活头分开。

### 事件台账清扫（forget-sweep，选择启用）

```bash
# 预览：清扫会删除哪些台账、多少字节。
ai-memory forget-sweep --dry-run
# 启用它（config.toml）——清扫随后也按其日程删除它们：
#   [decay]
#   ledger_retention_months = 12
```

钩子事件台账（`log-YYYY-MM.md`，每项目每月一文件）是只追加的审计轨迹，没有任何 ai-memory 界面读回：索引器、整编、OKF 迁移与导出都跳过它们。繁忙的项目上单个月份可以有数百兆字节。设 `[decay] ledger_retention_months = N`（env `AI_MEMORY_DECAY__LEDGER_RETENTION_MONTHS`）后，遗忘清扫在一个项目的台账月份结束后又过了 `N` 个完整的 UTC 日历月时删除它。`0`（默认）保留每个台账；负值在启动时被拒绝。

它会与不会删除什么：

- 只有当名字是 `log-YYYY-MM.md` **且**内容像台账开头（与 `reclaim-ledger-versions` 和索引器用的同一内容门）时文件才合格。人命名为 `log-2025-01.md` 的页面绝不被删除。
- 无论 `N` 是多少，当月与上月绝不删除：钩子追加器可能还在写它们。
- `log.md`（未轮转的台账）绝不删除。
- 只查看被清扫项目的目录。为一个项目运行的清扫绝不触碰另一项目的台账。
- 删除与页面删除用的是同一个阻塞准入检查：订阅 `delete_event_ledger` op 的 webhook 在 unlink 之前被咨询，`reject` 策略的 webhook 保住文件。清扫随后把它计入报告的 `ledgers_undeleted` 并继续（由下次清扫重试），与被拒绝的页面删除被保留并重试完全一样。（逐事件对台账的*追加*仍绕过该链，一如既往。）

它如何删除：经 `Wiki::delete_event_ledger`，它拿 wiki 变更守卫、复查名字与内容门、跑上述阻塞准入检查，然后才移除文件；清扫自己从不调 `std::fs`。钩子追加器不拿那个守卫，所以落在检查与移除之间那一瞬的追加会随文件一起被删；这只可能影响至少关闭了 `N` 个月的月份，它除了一条极晚的事件什么也收不到（而那条事件重建一个小文件）。数据库绝不被写：#660 以来台账没有 `pages` 行，当被删台账存在遗留行时报告把它计入 `ledger_page_rows_left` 并放着不管——那些交给 `reclaim-ledger-versions`。

清扫从磁盘删除文件。wiki 的 git 仓库保留检查点已捕获的 blob；删除台账不会缩小 `wiki/.git`（那需要仓库被压实，ai-memory 不做这件事）。

### token 调用工具清扫（forget-sweep，选择启用）

token 调用上的工具引用（`token_call_tools`）可以无限期保留（默认），或把 `[decay] token_call_tool_retention_days` 设为正天数、或设 `AI_MEMORY_DECAY__TOKEN_CALL_TOOL_RETENTION_DAYS` 来修剪。遗忘清扫只用 `observation_prune_batch` 的有界批次、只对所选 workspace 与项目里已结束会话的较旧调用修剪工具引用。调用（`token_calls`）与会话用量总计（`session_usage`）原样保留。dry run（`--dry-run` / `dry_run=true`）在 `token_call_tools_prunable` 里报告匹配的工具引用而不删任何东西。

### 过期收件箱邮件（forget-sweep）

带 `expires_at`（#2857）发出的收件箱邮件在那一刻起停止投递。接收项目的遗忘清扫随后在它仍 pending 时删除它，并在 `expired_messages` 里报告数量；dry run 只计数不删除。已认领、已取消与被扣住的消息不受触碰：已认领与已取消的邮件留到 `ai-memory message purge` 移除它。这个环节总是开启，对未设过期时间的邮件毫无改变。

广播邮件（#2855）在会话认领它之后仍保持 pending，所以清扫在它过期后删除它，无论多少会话弹出过它，其逐会话回执（`agent_message_receipts`）随之而去。回执也随其会话离开（`purge-session`），并在 `message purge` 与 `purge-project` 之下随其消息离开；`merge-project` 让回执随其消息一起走。

### `backfill-session-summaries`

在 `sessions/<id>.md` 页面开始自动写入之前结束的会话，可能保留 `[decay] observation_retention_days` 永不修剪的裸捕获：它们既没有 `summary_page_id` 也没有水位线。本命令写出空闲自动结束所写的同一种基于规则的页面，然后逐会话一次比较并设置（compare-and-set）盖两个字段。不创建任何 LLM 调用、整编任务或交接。

```bash
# 只读预览，封顶 200 个会话
ai-memory backfill-session-summaries --ended-before-days 30
# 应用一个批次，然后用报告的 next_cursor 继续
ai-memory backfill-session-summaries --ended-before-days 30 --confirm
ai-memory backfill-session-summaries --ended-before-days 30 --after '<next_cursor>' --confirm
```

`--ended-before-days` 必需且为正；`--limit` 接受 1–2000（默认 200）；`--workspace` 与 `--project` 必须一起给出或一起省略以选取每个作用域。不带 `--confirm` 时服务器只选取并报告计数、一个会话 id 样本与 `next_cursor`：不写页面、指针或水位线。整批跑满时返回一个游标；把它传回去即可跳过已检查的行，包括仅有生命周期事件的会话。每个确认会话的 CAS 复查选取时看到的结束时间、观察计数、页面版本、待处理任务与清除墓碑，所以批次期间抵达的捕获让该会话被跳过而不是被标成已摘要。

**预览裸观察留存**

会话在同一项目里有活的摘要页面之后，`forget-sweep` 就可以修剪裸观察。它保留仍需整编的捕获，包括恢复会话的新观察。修剪之后摘要仍在，但被删事件再也无法搜索、也无法用来重建摘要。如果需要保留那些事件，先做一次[在线备份](#backup)。

要在计划清扫能够应用之前预览 30 天窗口，在**服务器的** `config.toml` 里设下述内容并重启：

```toml
[decay]
observation_retention_days = 30  # 默认：0（保留裸观察）

[maintenance]
forget_sweep_interval_secs = 0   # 预览期间暂停计划清扫
```

```bash
ai-memory forget-sweep --workspace default --project my-project --dry-run
```

预览期间 `observations_prunable` 计数合格行、`observations_pruned` 保持为零。要把清扫应用到本项目，审完完整报告后省略 `--dry-run`。要恢复跨项目的计划清扫，恢复原先的间隔并重启服务器。即使数据库文件大小不变，SQLite 也能复用释放的空间。

### `repair-backfill-timestamps`

```bash
# dry run：报告本项目会改变什么
ai-memory repair-backfill-timestamps --project my-app
# 应用
ai-memory repair-backfill-timestamps --project my-app --confirm
```

修正较早的 `backfill` 已经导入的会话的 `sessions.started_at`/`ended_at`。`backfill` 过去在导入时刻为每条导入会话定时间，而不是从转录自身的事件时间取时间，把整个导入历史压平到一天；一个配套变更修复新导入，本命令修复修正前的 `backfill` 已写下的会话。

CLI 是唯一触碰文件系统的部分：它只读地重读操作者本地的智能体外壳（harness）转录（复用 `backfill` 自己的会话发现，所以它看的正是 `backfill` 自己会为这个检出导入的会话），并为每条转录计算其首个与最后一个事件时间戳。它以钩子路由器同样的方式解析每条转录的会话 id（`SessionId::from_native`：UUID 原生 id 原样，其他任何原生 id 哈希成确定性的 UUID v5），然后把候选 `(session_id, started_at, ended_at)` 列表投给 `POST /admin/repair-session-times`，本地批次更大时按每请求至多 2,000 条候选分块（各自一个事务）。只有服务器校验和写入。

CLI 每条转录至多读 16 页、每页至多 4,096 个事件。读取者在该限额内到不了末尾时，CLI 跳过该会话，让部分时间范围不可能覆盖已存的日期。

**请求。** `POST /admin/repair-session-times` 取 `{"workspace", "project", "sessions": [{"session_id", "started_at_us", "ended_at_us"?}, ...], "confirm"?}`。`sessions` 每请求封顶 2,000 条，让畸形或超大的客户端请求不可能无界增长写入器 actor 事务；超过上限在任何作用域查找之前就是 400。

**校验，逐候选进行，对照本事务为它读出的那一行（绝不是调用者对它的想象）：**

- **作用域收口**，与 `purge-session` 完全一样：不属于 `(workspace, project)` 的 `session_id`（作用域错误或不存在）报告为 `skipped: {reason: "not_found"}` 且不受触碰。两种情形从不区分，所以在另一项目里存在的 id 不会泄露给调用者。
- **无操作候选是 `"unchanged"`，不计为已修复。** 在下述压平签名判定之前检查，所以精确重复永远是无操作，无论该行碰巧看起来是否被压平。
- **bug 自己的签名才是门，不是调用者的说辞。** 只在行的当前 `started_at` 落在候选自身结束时间（候选无结束时间时是其开始时间）*之后*才重写，这才是"backfill 在导入时刻定的时"的真实形状。已经落在该点或更早的行是 `"not_flattened"` 且不受触碰：这个端点修复的是特定的 backfill bug，不是会乐意重写被钩子正确捕获会话真实时间的通用"设置会话时间"原语。这也让对已修复会话、或一开始就被修好的 `backfill` 导入的会话的重跑成为真正的无操作。
- **合理的时间**：`started_at_us` 与 `ended_at_us`（如给出）必须为正，且 `started_at_us` 不得晚于候选落地后该行实际拥有的结束时间（它自己的新结束时间，或保持未写时该行已有的结束时间）；否则 `"invalid_time"` 或 `"inverted_times"`。
- **绝不进入未来**：任一时间比"现在"晚超过五分钟是 `"future_time"`。这是时钟偏斜余量，不是真实的修正目标。
- **绝不关闭开放会话**：会话当前 `ended_at` 为 `NULL` 时，候选的 `ended_at_us` 被静默扣下；`started_at` 仍被应用，报告把该会话标为 `end_kept_open: true` 而不是干脆跳过。

**默认 dry run。** 不带 `confirm: true` 时服务器在一个随后回滚的事务里校验并计算确切的将做写入，所以报告（`repaired`、`skipped`、前后时间）是字面结果而非估计（与 `move-session` 同一模式）。`--confirm` 经单个 `WriterHandle` 应用，每请求（分块）一个事务。

**它触碰什么。** 只有请求作用域内既有行的 `sessions.started_at`/`ended_at`，绝不碰 `observations`、页面或任何其他表，也绝不碰 `(workspace, project)` 之外的行。会话身份（`sessions.id` 及其三元组作用域）从不被写；这是对既有行两个时间戳列的修正，不是移动或删除。修复之后 `observations.created_at` 与 `sessions/<id>.md` 页面自己的 frontmatter 时间戳仍带着旧的导入日时间。只有 `sessions` 行的两列被修正；重生成会话页面（例如经一次全新整编）才是让 frontmatter 对齐的办法。

**可逆性。** 确认批次每请求写一行 `audit_log`（`op = "repair_session_times"`），`detail` 里带每个被修复会话的前后时间，CLI 的人类可读报告也逐会话打印同样的旧 → 新值。保留任意其一的操作者可以手工恢复先前值；没有自动撤销。

### `checkpoints`

```bash
ai-memory checkpoints
```

列出近期 wiki git 提交、最新在前。短 OID 足够 `restore-page` 用，但 JSON 输出含完整 OID：

```bash
ai-memory checkpoints --json
```

从 `.ai-memory.toml` 选择服务器 profile 的检出里，`checkpoints` 列出该 profile 的服务器——与 `restore-page` 瞄准的同一个——所以这里打印的 OID 就是对拥有它的服务器做恢复。想列安装默认服务器的历史，改设 `AI_MEMORY_SERVER_URL`（或从一个未路由的目录运行）。

用途：

- 找到坏页面写入、删除、清除、移动或恢复之前的那个检查点。
- 不 shell 进服务器的 `wiki/.git` 仓库就能检视 wiki 历史。

启动为 wiki 仓库零提交的既有数据目录创建一次性的 `upgrade baseline: existing wiki tree before recovery checkpoints` 提交。全新空安装在有待存内容前仍无提交。

### `restore-page`

```bash
ai-memory restore-page --workspace default --project my-project \
  --path notes/foo.md --from <checkpoint>

# 在 merge-project 搬走其历史之后恢复一条保留的页面版本
ai-memory restore-page --workspace default --project canonical \
  --path notes/foo.md --page-id <page-version-uuid>
```

每个省略的作用域标志从当前目录解析；非空的显式值优先于该默认。显式空或纯空白的标志在任何请求之前被拒绝，所以未赋值的 shell 变量不可能意外恢复检出项目里的页面。

发生什么：

1. 服务器解析 `(workspace, project)` 而不自动创建任何东西。
2. 服务器校验页面路径。`--from` 修订在打检查点之前解析到一个不可变提交并对该页面做检查，所以存在未提交变更时 `HEAD` 或 `HEAD~1` 保持原义。
3. 有未提交变更时，服务器先给当前 wiki 树打检查点（`pre-restore-page ...`）。
4. 服务器读取 git 在 `--from` 处该项目/页面的确切 markdown blob，或在核实那条保留的 SQLite 版本如今属于所请求的项目与路径之后读取 `--page-id` 指定的版本。它与写入和监视器重建索引共享同路径锁，包括读取用于保留 `generated.at` 的现行 frontmatter，然后写入内容并 upsert 一条新的最新页面行，记录被恢复版本的有界 `trust_class`（git 检查点没有匹配 `pages` 行时，至多回退到与先前路径/删除谱系折叠的 `model_generated`），让检索、链接、出处与 `/web` 都与磁盘一致。
5. 活跃树变化时服务器写恢复后检查点（`restore-page ...`）。

失败模式：

- **workspace 或项目名未找到** → 404，无变更。
- **无效页面路径** → 422，无变更。
- **检查点或文件未找到** → 500 带 git/libgit2 错误；任何恢复前检查点留作审计面包屑。
- **页面版本 UUID 畸形** → 400，在任何检查点或变更之前。
- **页面版本缺席或属于另一项目/路径** → 404。
- **会话摘要属于被清除的会话** → 两种来源都 409；不添加页面行，任何新安装的文件被移除。没有 `session_id` 的遗留摘要也被拒绝，除非该路径上有活着的手工替换页幸存。活的现行手工页仍可恢复。仅一条较旧的保留手工版本不足以授权恢复：没有活的替换页时，它与没有 `session_id` 的遗留摘要无法区分（#701）。MCP `memory_restore_page` 对其检查点恢复套用同样守卫。
- **历史 markdown 畸形或非 UTF-8** → 500，活跃文件不被替换。
- **SQLite 拒绝被恢复的版本**（例如历史路径在大小写折叠下与现行页面碰撞）→ 500，先前文件被恢复、或新创建的文件被移除。那次回滚也失败时，错误明确报告一个需要修复的不一致状态。

它不恢复什么：

- 会话、观察、交接、用户、审计行、访问计数器与嵌入。那些只活在 SQLite 里，需要回滚就要完整 `backup` / `restore`。

### MCP `memory_restore_page`

`restore-page` 的面向智能体对应物。不带 `rev` 时它列出改变过一个页面的 git 检查点、最新在前，包括删除它的那个；带 `rev` 时它把那个版本写回为页面的新现行版本。

它与 `restore-page` 的差别在文字如何回去。检查点的正文与 frontmatter（`title`、`tier`、`tags`、`pinned`、`expires_at`、`kind`、`entities`、`abstract`、`relations`、`applies_to`、`enforced_by`、`source_files`）走与 `memory_write_page` 相同的路径：净化器、准入链、写入归因与取代全部适用，它替换的版本保持可达。出处 `trust_class` 与 `restore-page` 一致：有匹配 `pages` 行幸存时，新的最新行记录被恢复版本自己的 `trust_class`；没有时至多是与幸存及被删页面审计谱系折叠的 `model_generated`（绝不把 `tool_result` 或未索引的 git 检查点升级成 `operator_authored`）。`memory_write_page` 会拒绝的元数据在这里也被拒绝，在任何东西写入之前。其他 frontmatter 键不搬运。作用域解析一次、不创建任何东西，列表、读取与写入都用那一个项目。

写入之前，`memory_restore_page` 拿检查点原始 frontmatter（含 `session_id`）对照会话清除墓碑检查。被清除会话的摘要以 invalid-parameters 错误拒绝，磁盘、索引与 git 不变。同路径上活的现行手工页仍可恢复；没有活替换页的较旧保留手工版本被拒绝，因为它与没有 `session_id` 的遗留摘要无法区分。列出检查点与读取历史仍对管理员开放。

谁可以调用：管理员，与 `/admin/restore-page` 相同的权限。git 历史保留活 wiki 丢掉的每个版本，包括 root 删的页面、会话清除移除的页面与遗忘清扫硬删除的过期页面，所以列表可以点名一段恢复必须拒绝的文字。DB 用户或被代理的操作者对两者都被拒绝，即使在能写的项目上、即使是对他们自己的逐用户槽位。在区分不出操作者的服务器上（匿名环回，或无用户的 root bearer），调用者就是 root，一切不变。stdio 之上没有认证层，调用者已经持有数据目录。

限额：

- 仅项目页面。以 `scope: "profile"` 写的页面住在操作者的画像里，这里不可寻址；用 `restore-page` 在该画像的项目上恢复它们。
- 列表从 `HEAD` 往回至多走 5,000 个提交、在异步运行时之外进行，所以更久未动的页面列不出检查点。更老的历史用 `ai-memory checkpoints` 与 `restore-page --from`。
- 恢复的 `expires_at` 原样保留。若它已经过期，页面立即再次被隐藏、并由下一次遗忘清扫移除；恢复过期页面改用 `memory_write_page` 加新的过期时间。

### 钩子事件台账不在 wiki 的 git 历史里

裸钩子事件台账（每个项目之下的 `log.md` 与 `log-YYYY-MM.md`）是可达数百兆字节的只追加日志。git 把文件的每个新版本存成整个 blob，而服务器从不打包或修剪 wiki 仓库，所以每次钩子追加之后的检查点都给台账再添一份拷贝：一个安装的 `wiki/.git` 长到了 3.49 GB。没有任何东西从 git 读回台账历史：`restore-page` 与 `checkpoints` 只管页面，`backup` 从磁盘拷贝数据目录。

此变更起，检查点把台账留在提交之外。文件只有当名字有台账形状**且**前 8 KiB 以钩子日志条目开头（`## [timestamp] ...`，在可选 frontmatter 之下）时才算台账——与索引器和 `reclaim-ledger-versions` 用的同一测试。仅仅命名为 `log-2026-09.md` 的页面保持版本化。台账文件本身绝不受触碰。较早版本已提交过的台账，由第一个看见它的检查点从 git 索引里掉出去（`git rm --cached`），所以既有安装无需你做任何步骤就停止增长。检查在检查点暂存文件时运行，每次检查做一次有界前缀读取（至多 8 KiB），绝不读整个文件；在那次读取与提交之间追加的台账就是不在提交里。

这**不**做的事：已写下的历史保留其旧 blob，所以 `wiki/.git` 不会自行缩小，升级前打的检查点仍含旧台账版本。服务器从不重写或垃圾回收那段历史。缩小它是操作者的任务，且是破坏性的：每个提交 id 都会变，你从 `ai-memory checkpoints` 记下的 OID 不再解析，`git gc --prune=now` 让旧 blob 不可恢复。先停服务器、先打一份 `backup`，然后才（作为示例）：

```bash
cd <data-dir>/wiki
# 先让升级后的服务器打一个检查点，使 HEAD 不再追踪台账，
# 反正也把它们拷到旁边：历史重写会重置工作树。
# 这些 glob 只按名字匹配。如果你留着一个名字像台账的普通页面，
# 它们也会删掉那个页面的历史，所以先收窄它们。
git filter-repo --force --invert-paths \
  --path-glob '*/log.md' \
  --path-glob '*/log-[0-9][0-9][0-9][0-9]-[0-9][0-9].md'
git reflog expire --expire=now --all
git gc --prune=now --aggressive
```

之后重新启动服务器。`git filter-repo` 是独立工具，不随 ai-memory 安装。

### `backup`

```bash
ai-memory backup --to /tmp/ai-memory-backup.tar.gz
```

服务器上发生什么：

1. wiki 变更屏障等待已准入的页面变更完成。然后一个阻塞工作器拿 git 适配器锁以暂停台账追加与检查点，做一次 SQLite 在线备份快照，并把它与 wiki 树（含 git 历史）一起暂存进一个私有的未压缩 tar 文件。拷贝读的是一个 SQLite 快照，所以活跃写入器的提交不会让它重来。更晚的提交留在备份之外。数据库拷贝完成并释放其读事务之前 WAL 可能增长。页面变更保持暂停直到暂存完成。
2. 锁在压缩之前释放。服务器在异步运行时之外对暂存的 tar 做 gzip。`<data_dir>/config.toml` 存在时包含进来。
3. 响应体就是 gzip tarball（`Content-Type: application/gzip`）。

这个一致性点覆盖经服务器 `Wiki` 实例与其 git 适配器做出的变更。备份期间暂停外部编辑器、直接 SQL 维护与 git 命令：它们不参与那些锁。配置编辑与钩子台账追加不是与 DB 捕获绑在一起的原子事务；备份也不会把它们变成一个。暂存需要数据库与未压缩归档的临时磁盘空间，外加压缩输出。排期大备份时给暂存留足时间。没有固定时限：拷贝要多久取决于数据库大小。钩子处理可能在台账锁上等待，事件可能积压在客户端暂存（spool）里。大存储偏好安静时段。请求消失时（客户端被停止或断开），工作器在其下一次检查处停下——在 SQLite 拷贝步骤之间或暂存 wiki 树之前——并释放锁。已在暂存中的 wiki 树先完成。

CLI 在收到完整响应并检查其 gzip 签名之后才替换 `--to`。中断的下载或没有该签名的响应体让先前归档完好。要做可能需要恢复快照的变更之前，用 `ai-memory backup`。

经 Docker 宿主包装器（`bin/ai-memory` 与 `bin/ai-memory.ps1`）调用时，`backup`、`backup-agents`、`export-okf`（`--to` / `-o`）、`restore` 与 `restore-agents`（`--from` / `-i`）把 `$HOME`/`$PWD` 之外的一个既有宿主父目录（如 `/tmp` 或 `C:\Temp`）绑定挂载到 `/host-archive`（`restore` 与 `restore-agents` 为 `:ro`），而 `/data` 与 `/data/*` 保持直接寻址容器的 `/data` 卷。对非 `/data` 的宿主路径，写入器命令还在容器退出之后核实宿主上存在一个非空归档文件，远程 `DOCKER_HOST` 或未共享的 VM 目录把输出留在本地磁盘之外时大声失败（`backup-agents` 匹配不到任何资产时，匹配的镜像会发出空选择的信号，包装器以 `0` 退出而不创建宿主归档；写归档的运行与较旧镜像仍强制宿主文件检查）。

这个 tarball 是在线**数据快照**，不是完整宿主镜像。它刻意排除 `auth-tokens/`、钩子侧的 `auth-token` 与 `auth-header` 文件、`raw/`、日志、模型，以及经 `--config` 从数据目录之外传入的配置。包含的 `<data_dir>/config.toml` 逐字归档，它自己可能含内联的 root/代理/恢复凭据、API-key pepper 或敏感的 LLM 头。永远把快照当含机密的产物保护。它也含代码：配置可以点名服务器运行的命令（`[auto_improve.eval]`）、把整编后的记忆发往另一台主机（LLM 提供方 URL 与头、准入 webhook）并削弱脱敏（`[sanitize]`），所以 `restore` 只在被要求时才采用它（见下文）。排除单独的凭据文件限制了被拷贝的认证材料；省略 `raw/` 避免与正在追加的托管工作流台账竞速。SQLite 快照仍含可搜索的托管工作流事件，但失去其不可变源拷贝。

要搬到另一台主机时，把这些随快照一起、经单独加密或以其他方式访问受控的备份携带：

- 服务真正加载的配置文件，尤其 `[auth].token_pepper`；打包的 systemd 单元把它放在数据目录之外；
- 既有 root bearer 必须继续工作时带 `auth-tokens/`（否则跑 `ai-memory auth enable` 并用替代凭据重新接线客户端）；
- 必须保留不可变托管工作流源台账时带 `raw/`。

不要把钩子凭据文件当作目的地的接线拷过去。在那里跑 `install-hooks --apply` 与 `install-mcp --apply`，让路径、服务器 URL 与凭据匹配新主机。把普通快照与单独材料都当敏感物：归档虽排除 bearer 文件，wiki 内容与 SQLite 仍可能含私有会话数据。

现行数据库带有 API-key pepper 的 Argon2id 校验器。被恢复的数据库含原生 API 凭据而目的地加载不同 pepper 时，`serve` 拒绝启动，而不是带着永远无法认证的密钥启动。由早于该校验器的版本首次打开的数据库无法证明既有哈希是用哪个 pepper 创建的；对那些较旧快照，恢复原始外部配置仍是强制的。操作者提供那个原始 pepper 并加 `--accept-legacy-api-key-pepper` 之前，restore 拒绝这样的数据库；该标志在活数据被改动之前把一个校验器封进暂存数据库。

恢复备份走逆过程：

```bash
# 先停服务器。
docker compose -f ~/deploy/ai-memory/docker-compose.yml down
# 恢复（容器还在跑时 sysinfo 拒绝）。
ai-memory restore --from /tmp/ai-memory-backup.tar.gz --data-dir /var/opt/docker/utils/ai-memory/data --force
# 再启动。
docker compose -f ~/deploy/ai-memory/docker-compose.yml up -d
```

`--data-dir` 标志把 CLI 指向 docker 卷的宿主侧路径（因为 `restore` 直接在磁盘上跑、不经 HTTP admin API）。

### `restore`

```bash
ai-memory restore --from <tarball> --data-dir <path> --force [--with-config] [--pre-migration-package]
```

直接磁盘操作。有其他 `ai-memory` 进程存活即拒绝（用 `sysinfo` 扫进程表）。

不是版本回滚。暂存快照用**当前**二进制打开（步骤 3），所以它的待跑迁移在换入之前执行：经更新的二进制恢复一份备份会把那份备份前向迁移到更新二进制的 schema，恢复出的存储无法再被旧二进制打开。要回到较旧版本，用旧二进制（或旧镜像）的 `restore` 对准升级前打的备份运行，旧二进制仍在手。而且引导不保证迁移前有备份：唯一自动的迁移前包是 1.x→2.0 快照（恢复那种引导时的完整数据目录快照时传 `--pre-migration-package`；schema 迁移在无包状态下运行时，启动会记一条点明 schema 版本的引导警告）。任何升级之前，用当时在跑的二进制执行 `ai-memory backup`。

操作顺序：

1. 检查数据目录为空（或用户传了 `--force`）。
2. 把 tarball 解进活数据旁边的暂存目录（`<data_dir>/.restore-staging-<stamp>/`），校验每个条目并经校验和与大小尾注读取 gzip 流。缺尾注或尾注无效时在这里失败，即使每个 tar 条目都可读。
3. 要求既有 `db/memory.sqlite` 快照带已应用的 ai-memory 迁移历史，然后打开暂存存储让待跑迁移执行并检查 SQLite 快照，仍不触碰活数据。没有页面的数据库是有效的；缺席、零字节或未初始化的数据库被拒绝，而不是被初始化成空的替代品。带 API 密钥而无 pepper 校验器的遗留数据库在此停下，除非配置了原始 pepper 且传了 `--accept-legacy-api-key-pepper`。保留活配置（步骤 4）且数据库持有 API 密钥时，所配 pepper 必须与密钥被哈希时用的那个匹配，否则 restore 也在此停下。归档没有 `config.toml` 时这也适用，即使传了 `--with-config`。若归档配置将被安装，其 TOML 语法也必须在换入之前有效。
4. 换入：把活的 `wiki/` 与 `db/` 改名挪开，把暂存拷贝移到位。归档的 `config.toml` 只在传了 `--with-config` 或数据目录没有配置时替换活配置。否则活配置保留，归档的另存为 `<data_dir>/config.toml.from-backup`（Unix 上 `0600`），替换那里较早的拷贝。任何改名失败——包括保存这份拷贝——都会反转之前的移动。只有换入与配置就位都成功之后才删除先前数据。
5. 打一行摘要，包括备份的配置去了哪里。

用 `--config` 选数据目录之外的文件时，归档配置仍进数据目录。以同一 `--config` 启动的服务器会继续使用那个文件，即使在 `--with-config` 之后。restore 在换入数据之前检查显式配置的有效 pepper 与备份的 API 密钥匹配。

备份的 `config.toml` 能运行命令、重定向数据。只在信任归档时才恢复它（用 `--with-config` 或采用 `config.toml.from-backup`）；否则先审阅。

因此在归档证明可用之前活数据不被触碰。在步骤 2–3 失败的恢复让 `wiki/` 与 `db/` 与原来分毫不差——这很重要，因为恢复通常是在没有其他拷贝时才尝试的。

失败模式：

- **服务器还在跑** → 以 "another ai-memory process is alive (pid X); stop it before restoring" 退出（与 `reset` 相同措辞）。
- **数据目录非空且无 `--force`** → 以 "data dir not empty; pass `--force` to overwrite" 退出。
- **tarball 被截断或损坏、条目越出允许布局、或当前二进制打不开的快照**（例如较新发布打的备份）→ 带该错误退出；既有 `wiki/` 与 `db/` 原样保留。
- **数据库快照缺席、为空或未初始化** → 换入之前退出。恢复要求归档的 `db/memory.sqlite` 及其已应用的迁移历史；它绝不初始化新存储来填补缺失数据。
- **将被安装的配置里 TOML 无效** → 换入之前退出。存在活配置时，不带 `--with-config` 恢复以保留它、并把归档配置另存在旁边供审阅。
- **迁移历史有缺口** → 更早的迁移未记录而更晚的已应用。暂存存储被拒绝，与正常启动一样。保留备份并报告该历史供审阅；`--force` 不绕过该检查、也不修复缺失的迁移。
- **活配置的 pepper 缺失或与备份的 API 密钥不匹配**（保留活配置）→ 把活 `[auth].token_pepper` 设回原始值。备份含 `config.toml` 且服务器从数据目录读它时，用 `--with-config` 恢复它是另一选项。归档没有该文件时，单独携带原始配置。活数据原样保留。
- **遗留备份有 API 密钥而无 pepper 校验器** → 经现行配置/环境恢复原始 `[auth].token_pepper`，带 `--accept-legacy-api-key-pepper` 重跑。该标志确认出处；它无法判定未知 pepper 是否正确。
- **换入中一次改名失败且无法反转** → 以 `INCONSISTENT STATE` 消息退出，点名仍持有恢复前 `wiki/` 与 `db/` 的 `<data_dir>/.restore-previous-<stamp>/` 目录，待手工移回。

### `reset`

```bash
ai-memory reset --confirm
```

直接磁盘操作。有兄弟 `ai-memory` 进程存活即拒绝。移除配置数据目录下 `wiki/`、`db/`、`raw/` 的内容。保留 `config.toml`。

与 `restore` 相同的 sysinfo 守卫。用例是「擦掉重来」——典型是跨带破坏性迁移的大版本切换，或在旧数据目录上引导新安装。

对数据在宿主路径绑定挂载的 docker 部署，停容器后直接 `rm -rf <host-path>/*` 也行——但 `ai-memory reset` 是跨平台的路径，无论数据目录是本地的、绑定挂载的还是具名卷里的都工作。

### `reindex`

```bash
ai-memory reindex --data-dir <path>
```

reindex 报告某个作用域 `_meta.md` 缺失时，先恢复它再重试。让现行服务器跑在 wiki 原来的 SQLite 数据库或包含受影响作用域的备份上。启动会从那个数据库的 workspace 与项目行写出 manifest。报告路径上的 manifest 存在之后，停服务器并对干净数据库重试 reindex。

直接磁盘生命周期操作。有兄弟 `ai-memory` 进程存活即拒绝，SQLite 已含行也拒绝。`reindex` 是从文件重建的路径，不是就地脏索引修复。

markdown wiki 完好而你有意想要全新 SQLite 迁移谱系时用它：

1. 停服务器或容器。
2. 备份当前数据目录。
3. 移动或删除 `<data-dir>/db/memory.sqlite` 及其 WAL/SHM 同伴。
4. 跑 `ai-memory reindex --data-dir <data-dir>`。
5. 重启后需要重建嵌入就跑 `ai-memory embed`。

重建什么：

- 从 `_meta.md` 重建 workspace 与项目，保留 wiki 目录名里编码的 UUID。带 manifest 的 workspace 即使没有任何项目目录也会恢复。项目 manifest 可选携带完整带主机（hostful）仓库身份及其来源；manifest 还记录 `canonical_name` 与 `legacy_name` 作为一致性断言。reindex 校验该对与断言，然后从身份派生带索引的兼容键。
- 从 markdown 文件重建最新页面行、页面链接与 FTS。

不重建什么：

- 会话、观察、交接、用户/token、审计行、访问计数器与嵌入。那些是仅 DB 状态；需要的话保留备份。
- 页面信任类别（`trust_class`，#2164）。markdown 不携带它们，所以每页重建后都是 `model_generated`——来源从未被记录的行的类别——而不是 `operator_authored`。

每个作用域目录都带 `reindex` 从中读取 workspace/项目名的 `_meta.md` manifest。身份支撑的项目 manifest 还可选携带带类型的 `identity`、`identity_source`、`canonical_name` 与 `legacy_name` 字段。缺这些字段的旧 manifest 仍有效，重建无身份项目。manifest 随作用域的第一个页面写出，所以服务器运行期间首次出现的项目从那一刻起就可重建，无需重启。启动回填仍在每次引导时运行，并为 SQLite 里已有的作用域修复 manifest，包括较早发布创建的作用域。

#### 暂存重建：失败的 reindex 可以安全重试（#2658）

`reindex` 在读取页面之前写 workspace 与项目行，所以单个解析失败的页面过去会把那些行留在活数据库里已提交。干净存储守卫随后拒绝重试（`refusing to reindex into a non-empty SQLite store (workspaces=1, projects=1)`），即使操作者已修好肇事文件，唯一恢复手段是第二个干净数据目录。

重建如今是**暂存的**：它构建进 `db/` 旁边（同一文件系统）`.reindex-staging-<pid>` 目录里的一个一次性数据库，从真实 `wiki/` 读 markdown，只有整个重建成功之后才用一次改名把完成的数据库发布进 `db/`。这是 issue 里"仅成功时发布 SQLite 输出"的选项，并遵循 wiki 其余部分已在用的原子写入不变量。

两个性质让它正确、也是最简单的安全选择。第一，干净存储守卫先运行，要求**每张**表为空而不只是 pages，所以重建只从空存储出发，它写的任何东西都不是不可替代的。第二，因为暂存重建完成之前活 `db/` 从不被写，失败的运行让它与守卫发现时分毫不差——空——所以修正后的重试干净开始、无需手工清理。失败的运行还移除自己的暂存目录；硬杀留下的暂存目录是下一次运行会清掉的惰性杂物，绝不阻塞重试。issue 提出的替代方案——保留一个具名的失败重建产物与显式丢弃标志——会徒增操作者界面与一种新磁盘状态，不比一个绝不弄脏活存储的重建多任何好处。

### 启动时的链接索引修复

链接索引存储每页 Markdown 产出的链接，而内容与最新版本一致的写入不再重建索引。所以当链接扫描器改变它记录的东西时，无人编辑的页面会保留旧扫描器写的行。#3041 之前，扫描器把缩进代码块里的 wikilink、引用块里的围栏、跨行的行内代码段都当链接读，那些行以多余反向链接与图边的形式出现。#3070 之前，它把 Markdown 链接目的地里的字符引用逐字保留，于是 `[R&D](notes/r&amp;d.md)` 指向 `notes/r&amp;d.md` 而 web 页面打开的是 `notes/r&d.md`。#3204 之前，它跳过表格单元里分隔符被转义（`[[decisions/wal\|WAL mode]]`）的带标签 wikilink。版本 4 还恢复 Markdown 目的地里带转义标点的链接，例如 `[plan](notes/plan\(draft\).md)`——web UI 早已按 `notes/plan(draft).md` 打开它。版本 5 恢复标签或目的地折到另一行的链接，以及使用 Markdown 引用定义的链接。仅有定义不产生反向链接。

`serve` 在启动之后立即于后台按扫描器版本修复一次。它遍历每个 workspace 与项目里每页的最新版本（含 `_global` 与画像作用域），从 SQLite 里存的正文与 frontmatter 重新推导页面链接，只在有差异时替换该页的链接行。每批页面是一个写入器事务，所以活写入与它交错。页面行、版本、取代链、文件与 wiki git 历史不受触碰。日志记录结果：`link index repair completed`，带扫描与变更的页面数、移除与新增的行数。

扫描器版本只在一次遍历到达最后一页且无页面失败之后才记进 `backfill_watermarks` 表（`link_index_scanner_version`）。被关停或崩溃截断的遍历什么都不记；跳过了读不了的页面（记为点名该页的警告）的遍历也不记。下次启动从头再扫；已修复的页面只花一次读、不写。无页面的存储不做工作就记下版本，一旦记下，之后启动跳过扫描。合成存储上实测：5,000 页全部变更时 0.3 秒、无变更时 0.06 秒；50,000 页分别 3 秒与 0.6 秒；排在批次后面的写入至多等 12 ms。

手工修复单页就重建索引一次：保存其文件（监视器会拾起）或让对账环节读它。文件与最新版本一致的重建不写新版本，但仍刷新该页的链接行。`ai-memory reindex` 重建每一条链接行，因为它只在干净数据库里运行。

### map-reduce 整编（选择启用）

`[consolidation] chunk_input_tokens`（env `AI_MEMORY_CONSOLIDATION__CHUNK_INPUT_TOKENS`）默认 `0`：整编保持单请求提示词。正值只在正常投影会省略或截断观察时才启用 map-reduce。装得下的会话发送与之前完全相同的请求。

`chunk_input_tokens * 3 * input_token_safety_margin` 个有效字符是各阶段的打包目标，不是逐调用上限。map 阶段把正文切成至多 12,000 字符的有序部分、仍点名每个观察 id，并把那些部分按目标打包成块；单个更大的部分自开一块。每次调用都受 `max_input_tokens` 硬封顶。对任何复用的检查点，有据性（grounding）保持严格：引用超出其阶段输入的 id，或空的、破上限的、越界的抽取，都终结性失败。全新阶段调用经有界递归对半恢复（至多 `MAX_SPLIT_DEPTH = 3`，每块或每组至多八片叶子，每会话至多 `MAX_EXTRA_SPLIT_CALLS = 64` 次额外拆分调用）：

- **覆盖洞：** 有输入 id 未被交代的全新 map 块在拆分预算内对半拆；到拆分极限时——或任何 reduce 组里——未交代的 id 归一成 `no_durable_fact_ids`（去重、剔除已引用与外来的 id），不动有据的抽取。
- **输出预算截断：** 在提供方输出预算处被截断的全新 map 块或 reduce 组在拆分预算内对半拆。到拆分极限时，被截断的 map 块失败关闭，reduce 组则保持其有据输入抽取不变、不记检查点。
- **全新有据性断裂：** 无据的全新 map 或 reduce 回复被整个丢弃——绝不抢救 id 或抽取——并在拆分预算内对半拆。到 reduce 拆分极限时，有据输入原样通过、不打检查点（某轮毫无进展时经 strict-shrink 失败关闭）。到 map 拆分极限时，孤立毒丸部分可以只在严格上限内被丢弃而不打检查点（map 部分的 `<= 5%` 且 `<= 3` 个部分，map 循环中立即检查，所以系统性的提供方失败立即中止）。若运行在发布之前崩溃，恢复会重试一个未打检查点的被丢弃部分；会话页面带 `consolidation_marker` 发布之后，检查点被修剪，任何被容忍的丢弃部分保持不出现在发布页里。

每次拆分都只带计数以 warn 级别记日志，绝无观察文字或 id。reduce 阶段合并抽取，直到最终页面提示词装进 `max_input_tokens`（至多八层）。发布页在其 frontmatter 里带 `consolidation_marker`：发布与检查点清理之间的崩溃无需再调 LLM 即可对账，而智能体自己写的页面绝不被对账或覆盖。

计划拒绝该会话时——打包或对半后超过 64 个 map 块，或单个部分的估计请求超过上限——整编在任何 LLM 调用之前回退到单调用投影，仅带会话、原因（`too-many-blocks` 或 `part-does-not-fit`）与计数记一条 warn，同时先前的 map-reduce 检查点原样不动。过程中的 `ChunkDoesNotFit` 失败（不收缩的 reduce 轮次或超大的 reduce 组）保持终结性。

已完成阶段存在 `consolidation_chunk_progress`，按 `(workspace_id, project_id, session_id, chunk_fingerprint)` 为键。指纹来自内容（提示词版本、模型、观察文字与 id、阶段位置，加上 map 子块的拆分标记与 reduce 子组的拆分标记 + 二进制路径），从不来自时间戳；行在发布后修剪。失败的父块不记检查点，完成的对半各自记自己的，恢复在调用父块之前先探测已完成的子块与子组检查点，所以已拆分的阶段不花额外 LLM 调用。来自另一作用域的检查点对恢复不可见，所以 `move-session`、`move-project` 与 `merge-project` 在同一事务里把会话的检查点带进其新作用域。目的地在相同指纹下已持有某阶段时，保留其拷贝、丢弃传入的。键不得超过 `max_input_tokens`，正值必须给一个最小 map 部分加固定阶段提示词在所配安全余量下留出空间。

## 操作者工作流

### 「全新开始」（全部擦掉）

数据在宿主上的 docker / 绑定挂载部署：

```bash
ssh homelab
cd ~/deploy/ai-memory
docker compose down
sudo rm -rf /var/opt/docker/utils/ai-memory/data/*
docker compose up -d
```

或从任何机器经 CLI（慢但可移植）：

```bash
docker stop ai-memory   # 让 sysinfo 守卫通过
ai-memory reset --confirm   # 对同一数据目录
docker start ai-memory
```

### 「高风险操作前快照」

```bash
ai-memory backup --to "/tmp/ai-memory-$(date +%Y%m%d-%H%M).tar.gz"
# ……做危险的事……
# ……糟了坏了……
docker compose down
ai-memory restore --from /tmp/ai-memory-2026-05-23-1530.tar.gz --force
docker compose up -d
```

### 「扔掉一个实验项目，其余全留」

```bash
ai-memory purge-project --project experimental --confirm
# 兄弟项目（ai-memory、distrobox-gaming……）不受影响。
```

### 「移动目录后重命名项目」

```bash
ai-memory rename-project --from old --to new
# /path/to/new 里的未来会话会追加进同一项目
# （钩子路由器按 basename(cwd) = "new" 盖戳）；过去观察
# 也留在该项目下，因为 project_id 稳定。
```

### 「把捕获在错误项目下的会话接回去」

```bash
ai-memory move-session <session-id> --to my-project          # dry run
ai-memory move-session <session-id> --to my-project --confirm
# 或把杂散项目清空进正确项目、再扔掉空壳：
ai-memory move-session --from-project tmp --to my-project --confirm
ai-memory purge-project --project tmp --confirm
```

### 崩溃后 wiki git 历史不可读

服务器打开的每个仓库句柄都带 `core.fsyncObjectFiles = true`，来自 `wiki/.git/ai-memory.gitconfig`——一个 git CLI 从不读取的文件——所以 libgit2 在把每个对象与引用改名就位之前先同步它们，而 wiki 里的 `git status` 保持免于 git 对该键的弃用警告。在 `wiki/.git/config` 里设 `core.fsyncObjectFiles = false` 可关掉它。在那之前，掉电或内核崩溃可能留下一次引用更新而它点名的对象从未写出：`.git/objects` 下的零长度文件、指向其中之一的 `HEAD`、以及之后每个检查点都以 `failed to parse loose object: invalid header` 失败。磁盘上的页面不受影响；只有其历史停止。启动时 `HEAD` 解析不到可读提交时，服务器记一条 `ERROR`（"wiki git history is unreadable"）。

工作树是事实源，所以修复把分支指回最新的完好提交，让下一个检查点记录那之后的一切。先停服务器，然后从 `<data_dir>/wiki`：

```bash
git fsck --full                        # 点名空对象与坏引用
mkdir -p ../wiki-empty-objects         # 把它们挪出去，别删除
find .git/objects -type f -empty -exec mv {} ../wiki-empty-objects/ \;
# 提交与树都还能读回的最新 reflog 条目：
for oid in $(awk '{print $2}' .git/logs/HEAD | tac); do
  git cat-file -e "$oid^{tree}" 2>/dev/null && echo "$oid" && break
done
git update-ref refs/heads/main <oid>   # `git symbolic-ref HEAD` 点名的分支
rm .git/index && git reset -q          # 重建索引；页面不受触碰
git reflog expire --stale-fix --expire=never --all
git fsck --full                        # 干净（悬空 blob 无害）
```

重新启动服务器；下一个检查点提交那次提交之后写下的页面。

## 这为什么重要：扁平 wiki 事件

逐项目磁盘布局（提交至 `e7b9a17`）之前，wiki 是扁平的：`wiki/<page-path>` 不分项目。两个 `pages.path` 相同的项目在磁盘共享一个文件。`purge-project` 处理器随后迭代删除那些文件，砸掉了兄弟项目拥有的页面。兄弟的 DB 行幸存（外键按 `project_id` 划界），但每次 `/web/` 点击都 404，因为磁盘文件没了。

发布的创可贴是每次删除前的 `path_still_referenced` 检查。正确的修复落在 `e7b9a17`：逐项目磁盘根让路径碰撞结构上不可能，创可贴与底层的 bug 类都因此消失，生命周期操作现在构造上安全。

这也是 `rename-project` 免费的原因：磁盘路径以代理键 `project_id` 为键，而项目名可以变。改名更新项目名与受影响的链接目标，不移动任何文件。
