# B7 锚点映射——external-lifecycle.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点）。
上游 docs/external-lifecycle.md（261 行英文，行宽折叠的散文）为新增页：H1 `External lifecycle capture` 落进 frontmatter title「外部生命周期捕获」，H1 不在正文重复。折叠散文按现网口径并为单行段落。结构 = 引言 2 段 + 3 个 ## 节（含 3 个 ### 子节）+ 1 个 text 图代码块（保留英文）、1 个 bash 代码块（命令不译）、1 个 javascript 代码块、1 个 json 代码块、1 张 2 列职责表、1 个 6 项无序列表，全部逐段翻译，无跳段。中文成品 136 行。
本页自锚链接 0 处。站内出链：`programmatic-memory.md` → `/programmatic-memory/`、`users.md` → `/users/`（均为已落地页）。清单外目标：`../companions/ai-memory-relay`（代码目录、非 docs 页）→ 上游 GitHub 绝对链接 `https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-relay`（与 index.md / companion-crates.md 既有出链一致）。无其他外链。
术语：编排器（orchestrator）、智能体外壳（harness）、暂存（spool）／staging、排放（drain）、交接接力棒（baton）、摄取键（ingest key）、租约（lease）、台账（ledger）、出处（provenance）、守卫（guard）、失败即拒绝（fail-closed）、中继（relay）、回执（receipt）、即发即忘（fire-and-forget）、线协议（wire API）、准入（admission）、访问模式（access mode）、授权（grant）、补跑（backfill）、净化；`AI_MEMORY_CAPTURE_OWNER`、`claim=0`、`ingest_key`、`extension`、`source_event`、`session-start` 等事件名、`dropped_*` outcome 值、`recovery_<55 hex>`、CLI 子命令一律不译。`agent_end`（OpenCode 2: execution）与四前门（原生 hook、POSIX 包、PowerShell 包、生成的插件）表述与 architecture.md / companion-crates.md 既有口径一致。

## Choose one capture path before launching | 启动前先选定一条捕获路径 | 启动前先选定一条捕获路径
### Skip hook capture on automated runs | 在自动化运行上跳过钩子捕获 | 在自动化运行上跳过钩子捕获
## Reuse the public event contract | 复用公共事件契约 | 复用公共事件契约
### Stable retry identity | 稳定的重试标识 | 稳定的重试标识
### Ordered batches and recovery | 有序批次与恢复 | 有序批次与恢复
## Boundaries | 边界 | 边界
