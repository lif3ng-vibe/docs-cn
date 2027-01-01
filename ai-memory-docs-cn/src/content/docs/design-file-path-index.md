---
title: "设计提案：选择启用的文件路径索引（#1843）"
description: "文件工具观察只记结果不记路径；本提案为原生钩子客户端与生成的 TypeScript 集成落地选择启用的 `file_path` 索引（迁移 V99），度量先行、交付另行设计。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-file-path-index.md"
---


**状态**：索引已为 `release/3.4`（迁移 V99）上的原生钩子客户端与生成的 TypeScript 集成实现；度量与交付仍未完成。issue [#1843](https://github.com/akitaonrails/ai-memory/issues/1843) 仍然开放，仅凭索引并不足以关闭它。

维护者在 [#1843](https://github.com/akitaonrails/ai-memory/issues/1843#issuecomment-6508464269) 中定下顺序：先写明选择启用的路径索引，再单独设计交付，扩充之前先度量。在对照 `release/3.4` 审阅本笔记的第一版之后，维护者要求在索引落地前再补两件事（[#1843](https://github.com/akitaonrails/ai-memory/issues/1843#issuecomment-6550103798)）：度量的出处（第 3.8 节）与路径命中的可读目标（第 3.6 节）。本笔记覆盖索引及其度量；交付另有自己的笔记。第 10 节列出留给维护者的决策。

## 1. 问题

文件工具观察只记录某个文件工具运行过，却不记录是哪个文件。正文是 `tool_family`、`outcome`、`tool_call_id` 与有界的输出，表里没有路径列。因此在零 LLM 路径上，存储无法回答「我们对 `src/lib.rs` 知道什么」，只能靠匹配偶发文本。文本匹配对路径不可靠（第 2 节），维护者已将其排除在交付依据之外。

非目标：向任何智能体外壳（harness）交付、点名多于一个文件的调用（包括多文件 `apply_patch`）、shell 命令、旧式 shell 与 PowerShell 钩子包、任何新的 MCP 工具或 HTTP 路由（第 6 节）。

## 2. 现状

对照实现落地的 `release/3.4` @ `30fd62ad` 核查。引用处均给出文件与符号名。

| 部分 | 位置 | 事实 |
|---|---|---|
| 表 | `crates/ai-memory-store/migrations/V01__init.sql`、`V10__observation_extension_events.sql` | `observations` 以 `session_id`、`workspace_id` 与 `project_id` 为每行建键，均为 `ON DELETE CASCADE`。没有路径列。V10 增加了两个可空列（`extension`、`source_event`）与一个以 `(workspace_id, project_id, ...)` 划定范围的部分索引 `WHERE extension IS NOT NULL AND source_event IS NOT NULL`。最高迁移号是 V97。 |
| 正文 | `crates/ai-memory-hooks/src/payload.rs` `safe_tool_body`、`closed_tool_agent`；`capture_policy.rs` `tool_observation_metadata` | `closed_tool_agent` 中各智能体的封闭 schema。`tool_observation_metadata` 保留家族（family）、调用 id 与 MCP 名称；它从不读取路径字段。 |
| FTS | `crates/ai-memory-store/migrations/V97__fts_split_path_separators.sql`（`observations_fts`） | 分词器把 `_` 与 `-` 保留在 token 内部、按 `/` 切分，因此工具输出中的绝对路径（`/repo/src/lib.rs`）能匹配 `lib.rs`、`lib` 或 `src/lib.rs` 的查询。V97 之前 `/` 是 token 字符，只有裸写的 `lib.rs` 提及才会命中。V87 加入的 CJK 索引只覆盖不带空格的汉字、假名与谚文。 |
| 客户端策略 | `crates/ai-memory-cli/src/commands/hook.rs` `run_with_payload_in_home` | 原生客户端在暂存（spool）之前应用 `[capture] ignore_paths`：Drop 什么都不发送，MetadataOnly 重建正文，活跃或失效策略下的 Keep 会附带 `_ai_memory_capture`。**非活跃**策略下的 Keep（没有标记文件，或没有 `ignore_paths`，即常见情形）什么都不附带。 |
| TS 策略 | `crates/ai-memory-cli/src/commands/render_shared.rs` `ts_capture_policy_v1` | 生成的集成（OpenCode、OMP、Pi、OpenClaw）实现同一张表，在非活跃策略下提前返回，同样不附带 claim。模板由 `capture_policy.rs` 生成，因此两道前门不会漂移。 |
| `apply_patch` | `capture_policy.rs` `extract`、`patch_paths` | Codex `apply_patch` 与 Droid `ApplyPatch` 不携带直接路径字段。`patch_paths` 读取 `Add File`、`Update File`、`Delete File` 与 `Move to` 各标头，且只喂给跨检出的查找。没有直接路径的文件调用是 `MissingOrMalformed`，因此在活跃策略下无论路径如何都会退化为仅元数据（metadata-only）。 |
| 协议 | `capture_policy.rs` `CaptureProtocol` | 经固定版本的 `deny_unknown_fields` 传输结构解析。 |
| 保留字段 | `crates/ai-memory-hooks/src/assistant_capture.rs` `apply_assistant_backstop`；`router.rs`（`_ai_memory_usage`） | 独立顶层字段的先例：`_ai_memory_assistant` 带版本号、用 `deny_unknown_fields` 解析，并且无论其门控是否接受，都会在存储前从原始载荷中移除。 |
| 服务器检查 | `crates/ai-memory-hooks/src/router.rs` `inspect_capture_envelope` | 无法解析的 claim 视为无效；对文件工具而言这会把事件改写为仅元数据。已解析的 claim 会对照载荷重新检查；服务器从不接收客户端的模式（pattern）。 |
| 检出根 | `crates/ai-memory-cli/src/marker.rs` `checkout_root` | 持有 `.git` 的最近祖先（worktree 的 `.git` 文件也算）。`ignore_paths` 模式以标记文件所在目录为根，而非检出根。 |
| 规范化 | `capture_policy.rs` `normalize_segments`、`marker.rs` `absolute_normalized` | 纯词法处理；折叠 `.` 与 `..`；从不解析符号链接。 |
| 净化器 | `crates/ai-memory-core/src/sanitize.rs` `scrub` | 凭据目录（`.ssh`、`.aws`、`.kube`、`.config/gcloud`、`.gnupg`）会以 `credential_path` 脱敏（redaction）；这些模式要求目录之前有分隔符。 |
| 摄取配置 | `docs/config-properties.md`（`[ingest]`） | 存放服务器侧捕获过滤器，其中包括默认关闭的 `record_tool_names`。 |
| 所有权 | `crates/ai-memory-core/src/actor.rs` `OwnerFilter`；`crates/ai-memory-store/src/reader.rs` `sessions_hidden_from` | 观察经 `sessions.actor_user` 归属（V40）。观察流用 `sessions_hidden_from` 隐藏其他操作者的会话。`session_observations_scoped` 不接收 owner，依赖其调用方先检查会话。 |
| 会话读取 | `crates/ai-memory-mcp/src/server.rs` `memory_read_page`、`memory_read_session_observations` | `memory_read_page` 接收页面 `path` 或 `query`，从不接收 id，且不应用 owner 过滤（页面是共享的，不变量 16）。`memory_read_session_observations` 接收 `session_id`，经 `OwnerFilter::for_actor_context` 下的 `session_summary_scoped` 准入，并对行数与每个正文设界。 |
| 会话页面 | `crates/ai-memory-hooks/src/synth.rs` `synthesize_session_page`；`reader.rs` `latest_page_ids_by_paths` | 基于规则的 `sessions/<id>.md` 页面在不使用 LLM 的情况下，于实质性的 SessionEnd、回合检查点（checkpoint）与空闲自动结束时写入。尚未做过检查点的开放会话没有该页面。`latest_page_ids_by_paths` 只把一批路径解析为页面 id，因此说不出页面属于哪个路径、进而属于哪个会话。 |
| 摄取指标 | `crates/ai-memory-core/src/ingest_metrics.rs` `IngestMetrics`、`IngestMetricsSnapshot`；`crates/ai-memory-mcp/src/metrics.rs` `render_prometheus` | 一组固定的 `AtomicU64` 标量，绝非映射，进程重启时清零。由 `/admin/status`、`/admin/metrics` 与 Web 健康面板读取，多用户服务器上均为 `root` 专用且与内容无关（content-free）（`docs/security-boundaries.md` 第 3d、3e 行）。`render_prometheus` 在编译期家族与封闭标签 `result`、`outcome`、`kind` 之下逐一显式命名每个字段；测试 `snapshot_is_content_free` 钉住了键列表。没有任何计数器带工具家族维度，没有任何东西记录文件工具事件为何没有路径，快照里也没有进程启动时间。 |
| 准入顺序 | `router.rs` `admit_hook`、`HookProcessingOutcome::record` | `inspect_capture_envelope` 最先运行，先于子智能体丢弃、摄取丢弃清单、信号量与按来源的限速器（429）。存储发生在稍后的派生 `process_envelope` 中，后者记录最终结果（`stored`、`replayed`、`failed` 等）。 |
| 交付与延迟 | `crates/ai-memory-cli/src/commands/hook.rs`、`hook_spool.rs`；`install_hooks.rs` `postHook`；`router.rs` `handle_hook`；`crates/ai-memory-core/src/latency.rs` | 原生客户端把每个事件写入本地暂存（spool），由一个分离的 `hook-drain` 经 `POST /hook/batch` 交付。智能体等待的钩子内部运行两次排放（drain）：`session-start` 在取回交接（handoff）之前于 `start_drain_budget` 内排空积压；Zero 的沙箱会杀死分离子进程，故在进程内以短预算排放。生成的 TS 集成在进程内把每个事件排队（`postHook` 返回 `void`），后台冲刷把它 POST 到 `POST /hook`，交付失败时由暂存接管。`hook_latency` 只计时 `POST /hook` 的准入，全服务器范围，桶间距 2 至 2.5 倍（`LATENCY_BUCKET_BOUNDS_US`）。 |
| 补跑 | `crates/ai-memory-cli/src/commands/backfill.rs` `BACKFILL_EXTENSION`；`payload.rs` `HookQuery` | 补跑（backfill）以查询串中的 `extension=ai-memory-backfill` POST 到 `/hook/batch`，其工具事件携带标题与消息，而非智能体外壳的工具载荷。原生客户端与生成的 TS 集成不发送 `extension`。 |

## 3. 提案

### 3.1 存储

一个可空列与一个部分索引，放进单个增量迁移：

```sql
ALTER TABLE observations ADD COLUMN file_path TEXT;
CREATE INDEX idx_observations_file_path
    ON observations(workspace_id, project_id, file_path, created_at)
    WHERE file_path IS NOT NULL;
```

该列沿用 V10 的先例。本版本中一行至多一个路径（第 3.2 节），因此旁表只会多出一次 join。因为路径就住在观察行上，第 3.5 节的每个生命周期操作都会自动作用于它，无需新代码。

### 3.2 路径从哪里来

只有实现捕获策略 v1 的两道前门会产生路径：原生客户端与生成的 TS 集成。它们添加一个保留顶层字段，像 `_ai_memory_assistant` 一样带版本：

```json
"_ai_memory_file": { "version": 1, "path": "src/lib.rs" }
```

**字段何时发送**：四个条件必须全部成立：

- 事件是 PostToolUse（PreToolUse 从不携带该字段）；
- 处置为 Keep，策略活跃或非活跃均可；
- 家族为 `file`；
- 调用恰好点名一个文件：直接路径（抽取状态为 `extracted`、`path_count` 为 1），或信封恰好含一个文件标头的 `apply_patch` / `ApplyPatch`（用现有 `patch_paths` 读取）。`Move to` 标头点名两个文件，会被跳过。

Drop 与 MetadataOnly 从不携带该字段，因此被忽略的路径绝不会经它离开这台机器。在非活跃策略下，被保留的载荷本就携带原始路径，所以该字段不暴露任何新东西；它只携带服务器无法自行计算的规范化形式（第 3.3 节）。`apply_patch` 只有在非活跃策略下才会走到这一步（第 2 节）；第 10 节问题 6 询问这样是否可接受。

**客户端何时拒绝路径**：如果事件合格但客户端无法产生键（第 3.3 节），它发送不带路径的字段：

```json
"_ai_memory_file": { "version": 1, "skipped": "outside_checkout" }
```

`skipped` 说明原因：`outside_checkout`、`no_checkout`（没有 `.git` 祖先）或 `refused`（第 4 步的拒绝）。它从不携带路径或路径的一部分。`path` 与 `skipped` 恰好出现其一，且键保持 `deny_unknown_fields`。原因集是可增量的：`skipped` 是短 token（`[a-z_]`，至多 32 字符），服务器把认识不了的格式良好值计为 `other` 而不是拒绝该字段。更新的客户端无需升版本就能新增原因，计数器保持固定（第 3.8 节）。

客户端从不读服务器配置，因此即使服务器键关闭，每个这类事件也会把字段发出去。代价是每个被保留的文件工具 POST 多一个短 JSON 对象，服务器在到达时将其移除（第 3.4 节）。

**为什么是独立字段**：`CaptureProtocol` 用 `deny_unknown_fields` 解析，因此 `_ai_memory_capture` 内部的新键会让旧服务器把每个 claim 视为无效，并把每个文件事件改写为仅元数据。未知顶层字段会被旧服务器忽略，而旧客户端从不发送它。

**谁从不发送它**：旧式 shell 与 PowerShell 包、手工 Docker 脚本包以及更旧的客户端，因此它们从不建立索引。

### 3.3 规范化

由客户端计算路径，因为只有客户端知道事件的检出根：

1. 用 CLI crate 中现有的词法辅助函数 `absolute_normalized`（已是 `pub(crate)`）把工具路径相对事件的 cwd 转为绝对路径；Rust 里不写第二个规范化器。生成的 TS 集成调不到它，因此 `ts_capture_policy_v1` 移植同样的步骤（`captureFileParts`、`captureFileRelative`）：`\` 只在 Windows 宿主上作为分隔符，与 `Path` 一致，因此不复用策略中的 `captureNormalize`（后者为 `ignore_paths` 在所有宿主上折叠 `\`）。
2. 剥离 `checkout_root` 前缀。检出之外的路径不建索引；客户端发送 `skipped: outside_checkout`，不存在检出根时发送 `no_checkout`。检出指事件被路由到的那一个：原生客户端会把绝对目标位于另一个仓库的工具事件改道（`tool_location_routing_cwd`）并把路径键到那个仓库，而 TS 集成不改道，因此对它们而言同一目标是 `outside_checkout`。
3. 用 `/` 作分隔符；大小写照原样保留。
4. 拒绝：空结果、前导 `/` 或盘符、任何 `..` 段、超过 512 字符（`HANDOFF_FILE_MAX_CHARS` 对存储路径用的界）。客户端发送 `skipped: refused`。

OMP 的 `read` 或 `write` 路径可以通过后缀点名文件（`src/app.ts:5-9`、`vault.zip:notes/a.md`）。在第 1 步之前，TS 集成会挑出 OMP 读取的文件：名字本身含文件时取全名，否则取 `:` 或 `?` 之前点名文件的最长部分（`captureOmpTarget`），使带范围的读取键到 `src/app.ts`。被智能体外壳在打开之前改写的路径（OMP 多余的前导 `:` 或 `@`、Pi 的前导 `@`、`file://` URL）同样按改写后的文件键入，因此 Pi 的 `@src/app.ts` 键为 `src/app.ts`。

相对检出根而非标记文件目录，这样同一仓库的两个 worktree 或两个克隆会产生相同的键。

在客户端，第 1 步已折叠 `..`，因此 `..` 拒绝在服务器上才有意义：它作用于服务器收到的字符串。服务器重复第 4 步的每一项拒绝，且只丢弃字段，从不丢弃事件。它无法重复第 2 步，因为它不知道检出根；检出之外的路径只以绝对路径或带 `..` 的形式到达服务器，而这两者第 4 步已经拒绝。

### 3.4 服务器侧接收

服务器在构建信封的两条路由（`handle_hook` 与批量路由）上，始终像 `apply_assistant_backstop` 处理 `_ai_memory_assistant` 那样从原始载荷中移除 `_ai_memory_file`。只有当以下全部成立时才存储 `file_path`：

- `[ingest] index_file_paths = true`（默认 `false`；第 3.7 节）；
- 字段以 `deny_unknown_fields` 与当前版本解析成功，且携带 `path`；
- 服务器自己对事件的检查得出 Keep、家族 `file` 且恰好一个文件。非活跃策略下客户端不附带 claim，而 `inspect_capture_envelope` 对这类事件不经检查就放行，因此服务器像 `inspect_capture_envelope` 对 claim 已做的那样自行运行 `capture_inspector(...).inspect`：用 claim 所带的策略状态，或在没有 claim 附带时用 `Inactive`。对 `apply_patch`，用 `patch_paths` 检查那唯一文件；
- 路径通过第 4 步检查；
- `scrub` 不改变该路径——检查时在路径前补一个前导 `/`，因为凭据目录模式要求目录之前有分隔符（检出根处的 `.ssh/config` 否则会漏过）。

路径经类型化边界进入存储：`NewObservation` 增加 `file_path: Option<String>`，`Sanitized::<NewObservation>::new` 运行上述检查，任一失败即清空该字段。检查失败只丢字段，观察保持与今天完全一样。

**分类**：键开启时，服务器检查它准入的每一个 PostToolUse，而不仅是携带字段者，并把结果沿信封带到记录交付结果之处（`HookProcessingOutcome::record`）。第 3.8 节的某个计数器在那里移动一次，且只对以 `stored` 结束的交付移动。客户端会重试的 429、重放的交付，以及被子智能体规则、丢弃清单或授权丢弃的事件都不移动任何计数器。补跑（`extension=ai-memory-backfill`）在检查之前就被跳过。键关闭时不检查也不计数任何新东西。

检查在准入中运行，先于 202。智能体只通过第 2 节点名的内联排放等待它：`session-start` 与 Zero。第 10 节问题 8 给出更便宜的变体。
### 3.5 生命周期

该列继承观察的生命周期（`docs/lifecycle-ops.md`）：

| 操作 | 对 `file_path` 的影响 |
|---|---|
| `observation_retention_days` 修剪（`prune_consolidated_observations`） | 随行删除 |
| purge-project、purge-session、delete-workspace | 由现有级联删除；purge 墓碑（tombstone）也会阻止暂存重放把它重建出来 |
| move-session、move-project、merge-project | 随行移动（现有 `UPDATE observations` 会重新打戳） |
| reset、restore、backup、`uninstall --purge-data` | 跟随 `db/` |
| `reindex` | 不重建；`reindex` 从不重构观察 |
| 关闭键 | 停止新写入；既有值保留到其行消失（第 10 节问题 3） |

### 3.6 读授权与结果映射

一个内部存储函数，本步骤不新增 MCP 工具、HTTP 路由或 CLI 命令：

```rust
async fn observations_for_file(&self, workspace_id: WorkspaceId, project_id: ProjectId,
                               owner_filter: OwnerFilter, file_path: String, limit: usize)
    -> StoreResult<Vec<FileSessionRef>>
```

- `FileSessionRef` 是新类型，每个会话一个条目，最新在前：
  - `session_id`；
  - `page: Option<PagePath>`，即该会话的 `sessions/<id>.md`；
  - `hits`，该会话中带此路径的观察数；
  - `last_seen`，其中最新的 `created_at`；
  - `last_offset`，该观察在会话捕获顺序中的位置，也就是 `memory_read_session_observations` 接收的 `offset`。
- 作用域来自 `ScopeResolver` 的不创建查找；不放宽 `global`、`scopes` 或 `[recall] default_global`。
- `owner` 是读取工具对同一调用方应用的过滤器（`OwnerFilter::for_actor_context`），因此不存在指向这些工具会拒绝的会话的条目。它在 SQL 中应用，作为按 `OwnerFilter::admits` 规则（即 `sessions_hidden_from` 在取数之后应用的规则）对 `sessions.actor_user` 的 join，先于 `limit`：被隐藏的会话既不出现也不占槽。共享（`NULL` owner）会话可见。
- `page` 在同一查询中按路径找到；过期页面算没有，尚无页面的会话也算没有。`latest_page_ids_by_paths` 不合适：它只返回 id，无法把页面归到会话。
- `limit` 有界；结果不携带正文。

**为什么是会话而不是观察**：没有工具以观察 id 取数，而文件工具观察可能只装着一个 outcome。会话是智能体已经能读的单元，通过带既有界限的既有工具：

| 条目 | 经何读取 | owner 检查 | 界限 |
|---|---|---|---|
| `page` 已设置 | `memory_read_page(path)` | 由 `observations_for_file` 完成 | `max_chars` |
| `page` 为 `None` | `memory_read_session_observations(session_id, offset: last_offset)` | `session_summary_scoped` | `limit` 与 `body_max_chars` |

这比观察流更严格——观察流允许会话页面按其所有者排序（`docs/security-boundaries.md` 第 5a 行）。这里命中本身（「这个会话碰过这个文件」）来自观察，因此遵循观察的 owner。交付决定读哪一个、展示多少；本步骤只保证每个条目都指向调用方可读的目标。

它放在 `reader.rs` 中私有的 `sessions_hidden_from` 旁边。它如今存在的意义是按 #1843 的要求证明隔离，也是后续交付设计会调用的函数。在那之前其唯一调用方是测试。AGENTS.md 允许在有明确要求时引入尚无上线调用方的新表面，而 #1843 的顺序正是那个要求；第 10 节问题 5 允许维护者改为推迟它。

### 3.7 选择启用

`[ingest]` 中的服务器键，默认关闭，同 `record_tool_names` 一样。存储归操作者所有，所以是否保留路径由操作者决定。RFC 指向标记文件的 `[recall]` 表，但交付按仓库消耗 token；保留数据是关于存储的决定。仓库仍可用 `ignore_paths` 退出捕获——它在该字段存在之前就生效。该键随实现 PR 落进 `config.default.toml` 与 `docs/config-properties.md`。

### 3.8 度量

`file_path IS NULL` 说不出一行为何没有路径，因此服务器在记录交付时统计原因（第 3.4 节）。`IngestMetrics` 中新增标量，每个结果一个，外加快照中的 `started_ms`（进程启动时间）。它们到达 `/admin/status`（序列化整个快照）与 `/admin/metrics`（`render_prometheus` 把它们渲染为一个编译期家族 `ai_memory_hook_file_paths_total`，置于既有 `outcome` 标签下）。多用户服务器上均为 `root` 专用、全服务器范围，不带作用域、路径或客户端提供的标签。`docs/security-boundaries.md` 第 3d 行在同一 PR 中更新。

键开启时，每个以 `stored` 结束、且其调用被服务器检查归类为家族 `file` 的 PostToolUse 交付，恰好递增一个计数器；第一个匹配的行胜出：

| 顺序 | 计数器 | 条件 |
|---|---|---|
| 1 | `file_path_invalid_claim` | claim 无法解析，或服务器检查与它不一致 |
| 2 | `file_path_metadata_only` | 有效 claim 且处置为 MetadataOnly：活跃策略下无可读路径的文件调用、输出暂存读取、无法证实的匹配，或损坏的标记文件（`PolicyState::Invalid`） |
| 3 | `file_path_no_file` | 调用未点名服务器能读到的文件（空补丁或畸形补丁） |
| 4 | `file_path_multi_file` | 调用点名多于一个文件、一次移动（move）或一次 glob |
| 5 | `file_path_field_absent` | 没有 `_ai_memory_file` 字段（旧版或不支持的客户端） |
| 6 | `file_path_unknown_version` | 本服务器读不了的字段版本（更新的客户端） |
| 7 | `file_path_skipped_outside_checkout`、`_no_checkout`、`_refused`、`_other` | 字段携带 `skipped` |
| 8 | `file_path_server_rejected` | 字段畸形、`path` 与 `skipped` 同现或皆无，或第 3.4 节某项检查失败 |
| 9 | `file_path_indexed` | 路径已存储 |

`ignore_paths` 命中永远不会到这张表：客户端丢弃事件（第 2 节），因此没有计数器能看见它，也不需要。

**覆盖度**：两个比率，因为可能偏低的是两件不同的事。两者的分子都是 `indexed`。

```text
current_client = indexed / (invalid_claim + metadata_only + no_file
                             + multi_file + skipped_* + server_rejected
                             + indexed)
population     = indexed / (every file_path_* counter)
```

- `current_client` 不含 `field_absent` 与 `unknown_version`，即不认识本字段版本的客户端的事件。它度量的是设计：当前客户端本可索引的部分里有多少真的被索引了。go/no-go 门设在其上。旧客户端的多文件或空调用仍会落进来，因为没有字段时服务器无法分辨客户端版本；这只会压低比率。
- `population` 把它们加回来。它度量升级推进到多远，这取决于推广而非设计，因此只报告、不设门。

两类之外（按构造即不在其中）：补跑（在检查前被跳过，且其工具事件不携带工具载荷）、客户端侧的 Drop、PreToolUse 事件、未以 `stored` 结束的交付、键关闭期间的事件，以及 `file` 以外的家族。报告展示每个计数器，因此低比率会点名其原因。

**样本**：`current_client` 分母至少 400 个事件，这使比率的 95% 置信区间落在 ±5 个百分点内（1.96 · √(0.25 / 400) ≈ 0.049）。同一会话的事件相关，因此窗口还需要至少 30 个会话，且两道前门（原生与 TS）都在场。报告给出区间，而不只是点估计。

**窗口**：窗口是两次 `started_ms` 相同的快照之差。键只在启动时读取一次（不变量 1），因此开或关都需要重启，重启产生新的 `started_ms`：一个段绝不会混合键开与键关。重启关闭一个段，一个窗口可以累加多个段。报告只发布快照，从不发布路径。

**先前会话命中**：已索引事件中，其路径已被同一项目中更早的另一个会话索引过的份额。它衡量交付本来有多少东西可展示。它来自操作者自己存储上的 SQL，绝不出自指标，且只报告以校准交付设计，不设门。

**延迟**：在客户端测（智能体等待之处），新客户端对比上一发行：

- 原生客户端：文件工具 PostToolUse 的钩子命令墙钟时间（其中加入规范化），以及 `session-start`（其内联排放承载服务器的检查）；
- TS 集成：文件工具 PostToolUse 的同步 `postHook` 处理器墙钟时间；网络 POST 入队，不阻塞智能体。

每项度量每个客户端版本至少 200 个样本，来自重放固定载荷的脚本化基准（第 7 节）。200 个样本时，观测 p95 的 95% 区间大致横跨第 92 至 98.5 百分位；30 个样本则横跨第 87 至 100 百分位，那只是噪声。界是绝对的，不是相对的：这些钩子耗时几毫秒，10% 落在噪声之内，且不变量 5 已定下 200 ms 钩子预算。按照「同时要求显著性与幅度」的常规回归检测实践，当一项度量的 p95 增长超过 10 ms（该预算的 5%）且差值的 bootstrap 95% 区间不含零时判为失败。

不使用 `hook_latency`：它是全服务器范围的，桶间距 2 至 2.5 倍。服务器成本只报告、不设门：`/admin/status` 的 `shed_saturated` 与 `shed_rate_limited`。交付本身的延迟（带预算的 fail-open 钩子）归交付笔记。

go/no-go 阈值见第 10 节问题 7。

## 4. 不变量

按 AGENTS.md 横切不变量的编号。

- **1（一次配置读取）**：键由服务器上的 `Config::load` 读取；客户端不读任何新东西。
- **2 与 3（单写入器、同一事务）**：`file_path` 由既有的观察插入写入，同一语句。
- **4（类型化身份）**：`file_path` 是观察的属性，不是其身份的一部分；行保持其 `(workspace_id, project_id)`，不新建领域行。
- **5（有界钩子）**：没有新的同步调用；字段搭既有 POST 的车。客户端只在写入前增加规范化。服务器的检查在准入中运行，先于 `/hook` 的 202，对无 claim 的事件只做抽取（第 3.4 节）。
- **6（净化器边界）**：字段在 `Sanitized::<NewObservation>::new` 内部验证并做 scrub 检查，因此只有经 `Sanitized<NewObservation>` 才到达存储。
- **16（页面共享、接力棒自有）**：索引属于观察，观察经其会话归属；路径命中只返回 owner 过滤器准许的会话。页面不受影响，保持共享。

不在其中编号、但保持的：计数器是不带路径、作用域或客户端标签的固定标量（`docs/security-boundaries.md` 第 3d、3e 行）；`skipped` 从不携带路径，未知值折叠进 `other`。

## 5. 信任与安全

`docs/security-boundaries.md` 的新行。每项测试在移除其守卫（guard）时失败、保留时通过：

| 守卫 | 执行代码 | 对抗性测试 |
|---|---|---|
| 路径从不跨项目 | `observations_for_file` 作用域谓词 | 两个项目含相同 `file_path`；从一个项目查询绝不返回另一项目的行。对照：同一项目能返回。 |
| 路径从不跨操作者 | `observations_for_file` 中的 owner join（`OwnerFilter::admits` 规则） | 操作者 B 的会话对 A 隐藏；B 与 `OwnerFilter::Any` 能看到它；共享会话对双方可见。 |
| 被忽略的路径绝不入库 | 客户端 Drop 与 MetadataOnly 不携带字段 | 标记文件忽略 `secret/`；在其中 Read 不存储任何行与 `file_path`。 |
| 伪造或畸形的字段不入库 | 第 3.4 节的服务器检查 | 绝对路径、`..`、超长、凭据目录、错误版本与非文件家族字段都被丢弃，点名两个文件的补丁上的字段同样如此；观察保留，字段绝不入存储。 |
| 关就是关 | 第 3.4 节键检查 | 键关闭时，有效字段不存储任何东西，`file_path_*` 计数器纹丝不动。 |
| 被隐藏的会话不占槽 | `observations_for_file` 中先于 `limit` 应用的 owner join | `limit = 1` 时，操作者 B 的较新会话与 A 的较旧会话碰同一路径；A 得到自己的会话，而不是空结果。对照：`OwnerFilter::Any` 两者都见。 |
| 计数器不带路径 | `IngestMetrics` 固定标量；`render_prometheus` 中 `outcome` 标签下的一个编译期家族；`skipped` 解析为封闭集 | `admin_metrics.rs` `file_path_counters_carry_no_path_or_skip_reason`：一个携带植入路径的文件工具事件与一个携带植入的未知 `skipped` 值的事件；两者都不出现在 `/admin/metrics` 或 `/admin/status` 中。`snapshot_is_content_free` 列出新键。对照：`file_path_*` 计数器恰好移动所发送的量。 |

客户端仍然可以就其自己项目内的路径撒谎，一如它今天可以就任何捕获文本撒谎。服务器无法验证某路径未被忽略，因为它从不接收那些模式；这与捕获策略已交给客户端的信任相同。

## 6. 兼容性

- 键关闭（默认）：既有列不变，`file_path` 保持 `NULL`；字段被移除并忽略。
- 迁移是增量的：一个可空列，既有行读到 `NULL`，现有查询无一改变。与每个迁移一样它是单向的：更旧的二进制拒绝已升级的存储（`StoreError::DataSchemaAhead`），因此降级需要从升级前备份 `restore`。
- 新客户端配旧服务器：字段无论哪种形式都被忽略。旧客户端配新服务器：无字段、无路径，计为 `field_absent`。新客户端的未知 `skipped` 原因到达当前服务器时算作 `other`。
- 不改 MCP、HTTP、SDK 或路由片段（routing snippet）。

## 7. 测试

**单元**

- Rust：规范化（相对、绝对、Windows 写法、worktree）、第 3.3 节的每项拒绝、包括根处 `.ssh/config` 的 scrub 检查。符号链接的 cwd 不解析：词法形式在检出之外的 cwd 得到 `skipped: outside_checkout` 而无路径。
- Rust、`apply_patch`：单个 `Add File`、`Update File` 或 `Delete File` 标头产生字段；两个文件、`Move to` 标头、空或畸形补丁以及活跃策略都不产生。对 Droid `ApplyPatch` 用同一张表。
- 生成的 TS：`render_shared.rs` 已为 `ts_capture_policy_v1` 运行的 Node 检查，扩展到活跃与非活跃策略下的字段，以及 Drop 与 MetadataOnly 上字段的缺席。
- 两道前门：第 3.3 节的每项拒绝都发出其 `skipped` 值且无路径。
- Rust、字段解析：`path` 与 `skipped` 同现、皆无、畸形 `skipped` token 与错误版本都被拒绝；格式良好的未知 `skipped` 值解析为 `other`。

**集成**

- `crates/ai-memory-store/tests/suite/multi_session.rs`、`project_authz.rs`：第 5 节的项目与操作者行。
- 钩子路由器测试，在 `handle_hook` 与批量路由上：伪造与畸形字段、键关闭、旧式载荷无字段、无 claim 事件上的字段被服务器检查拒绝、每次拒绝都保留观察；带一个文件的 Codex 形状 `apply_patch` PostToolUse 存其路径，带两个文件的不存路径。
- 钩子路由器测试、计数器，两条路由上：第 3.8 节表的每行一个事件恰好移动那个计数器。补跑形状的批次、PreToolUse、非文件工具事件或键关闭期间的任何事件都不移动。被 429 抛弃后重试的交付与重放的交付各计一次。
- `multi_session.rs`：`observations_for_file` 对每个会话返回一个 `FileSessionRef`，拥有 `sessions/<id>.md` 的会话 `page` 已设置，开放会话或过期页面为 `None`，且其 `last_offset` 能被 `memory_read_session_observations` 解析到命中；加上第 5 节的隐藏会话行。
- `observation_prune.rs`、`session_move.rs`：修剪、purge 与移动让路径随行而去。
- 恢复：迁移应用到已有观察的存储，以及一次失败的观察插入不留 `file_path`（AGENTS.md：新的磁盘+SQL 变更需要恢复与回滚测试）。
- `crates/ai-memory-cli/tests/suite/external_capture_ts.rs`：生成的插件在 Node 中对着服务器的环回替身运行，发送带检出相对路径的字段。服务器会从这些集成的载荷存储路径这一点，由本节活体智能体外壳（live harness）的 OpenCode 运行核对，而非自动化测试。

**活体外壳测试**（live harness，人工，记录在实现 PR 的测试计划中）：现有冒烟测试不触发任何工具事件：`tests/e2e/claude_plugin_smoke.py` 无凭据运行，`codex_plugin_smoke.py` 把提供方（provider）指到已关闭的端口，`handoff_smoke.sh` 记录了 OpenCode 为何不自动化。

- Claude Code：在带凭据的夹具检出里用 `claude -p` 各读、各编辑一个文件；SQLite 行携带预期的 `file_path`。
- Codex：`codex exec` 经 `apply_patch` 编辑一个文件；该行携带 `file_path`。第二次运行在一个补丁里编辑两个文件；没有行携带路径。Codex 的读取走 shell，不进范围。
- OpenCode：同样经 `opencode run`。
- 这些运行是延迟的健全性检查，不是其样本：它们产生的事件太少。

**延迟基准**（脚本化，记录在实现 PR）：把固定的文件工具 PostToolUse 载荷重放进原生钩子命令与生成的 `postHook` 至少 200 次，并对固定暂存积压运行 `session-start` 至少 200 次，各以新客户端与上一发行、在同一台机器上进行。它报告 p50、p95 与每个 p95 差值的 bootstrap 区间（第 3.8 节）。

**度量**（在任何交付设计之前）：在键开启的真实存储上，发布计数器快照、两个带区间的覆盖度比率、先前会话命中份额、延迟基准与每千观察的存储字节（第 3.8 节）。只有当它们满足第 10 节问题 7 时才设计交付。

## 8. PR 计划

1. 本笔记，对着 `main`，因为它只动文档（同 #1319）：第一版在 #1883，度量与结果映射在第二个文档 PR。
2. 索引，对着常驻特性分支（当前 `release/3.4`）：迁移、包括 `skipped` 的两道前门、服务器接收与第 3.8 节计数器、`observations_for_file`、配置键与文档、第 5 节行与第 7 节测试、CHANGELOG。默认关闭。拆成两半：先服务器与原生客户端，再生成的 TS 集成——在那之前它们的文件事件计为 `field_absent`。
3. 真实存储上的度量，两道前门都上线之后。
4. 交付：单独的设计笔记，从单个智能体外壳中的 PostToolUse 开始，每路径每会话一次、不可信数据定位、不放宽全局、fail-open 带延迟预算。

`#1843` 在第 4 步之前保持开放；仅凭索引不足以关闭它。

## 9. 备选方案

- **仅文本匹配**（#1843 中的方案 A）：不改存储。V97 起分词器能在绝对路径内按名找到文件，但命中仍是偶发文本，不是结构化的逐文件记录，且没有 LLM 整编（consolidation）时覆盖度低。维护者已否决其作为交付依据。
- **旁表**：能容纳每次调用多个路径（多文件 `apply_patch`），代价是一次 join 与其自己的生命周期。推迟到多文件调用进入范围。
- **路径放进 `_ai_memory_capture`**：会破坏旧服务器（第 3.2 节）。
- **协议版本升级**：对旧服务器同样的效果。
- **用哈希替代路径**：仓库路径熵很低，哈希藏不住什么，还让索引对诊断不可读。
- **服务器侧规范化**：服务器看到的是 cwd，不是检出根，worktree 就无法共享键。
- **观察 id 作为结果**：没有工具按观察 id 读取，且文件工具正文可能只装着 outcome（第 3.6 节）。
- **持久化日计数器**（如 `client_activity`，V46）：能跨重启存活，代价是一次迁移与一条缓冲写入路径。带 `started_ms` 的进程计数器已覆盖数天的窗口。
- **每行状态列**：能用 SQL 按项目度量，但它在每个文件工具行上存一个值，只为回答一个只问一次的问题。

## 10. 留给维护者的决策

每个问题都带本笔记假定的默认值。

1. **键名与节**：默认 `[ingest] index_file_paths`，与其他服务器侧捕获过滤器并列。
2. **读与写，还是只写**：默认两者都要，因为后续交付关心的是智能体打开的文件。
3. **关闭键**：默认保留既有值直到其行消失；保留清理（retention sweep）与 purge 本就会移除它们，而清空清扫是新代码。
4. **路径长度界**：默认复用 512。`HANDOFF_FILE_MAX_CHARS` 是 `ai-memory-mcp` 私有的，因此钩子 crate 需要自己的常量，或在 `ai-memory-core` 放共享常量。
5. **`observations_for_file` 放第 2 步还是随交付**：默认第 2 步，带仅供测试的调用方与第 3.6 节的 `FileSessionRef` 结果，因为 #1843 要求在交付之前证明隔离。推迟它会把第 5 节的三行隔离条目挪到交付 PR。
6. **仅非活跃策略下的单文件 `apply_patch`**：默认接受这一不对称。Codex 写入经 `apply_patch`，把它排除会把每个 Codex 写入从索引中丢掉。
7. **go/no-go 阈值**：作为待维护者在首次度量后重新校准的初始提案，默认是：在至少 7 天（一个工作周）且同时满足第 3.8 节样本要求的窗口上，以下两条都成立即 go：
   - `current_client` 覆盖度至少 80%；
   - 第 3.8 节没有任何客户端延迟度量超出其界。

   否则 no-go，报告点名未达标的计数器或度量。`population` 覆盖度与先前会话命中随旁报告。这种覆盖度没有外部标准；80% 意味着每五个被保留的文件事件至多一个因计数器所列原因丢掉路径，而计数器会显示该修哪个原因。样本量与延迟规则来自第 3.8 节。
8. **键开启时检查每个工具事件**：默认是，这样 `field_absent` 与 `multi_file` 才存在：旧客户端出现在 `population` 覆盖度中，客户端不带字段跳过的调用出现在 `current_client` 中。更便宜的变体只检查携带字段的事件，那样两个比率都看不见从不发送字段的那些。
