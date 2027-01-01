# B9 锚点映射——design-boot-backfill.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成品页实测提取，标题内行内代码反引号被去除）。
上游 docs/design-boot-backfill.md（311 行英文，段落硬换行）为新增页：H1 `Design: boot-time backfill of pre-hook local history` 落进 frontmatter title「设计：钩子之前本地历史的启动时回填」，H1 不在正文重复。结构 = 状态粗体段 + 竣工注记粗体引导段 + 2 项编号偏差 + 4 段（dry-run/自动路径/--session 细节/后续） + 8 个 ## 节（已存在的东西 5 项列表；决策 2 项列表；设计含 8 个 ###：触发器 2 项粗体列表 + 1 段、worker 5 步编号 + 1 段、摄取路径 2 项列表 + 推荐段、幂等 3 项、上限 6 项 + 竣工段、安全 5 项长列表（第 2 项为上游最长的单段）、退出 4 项、覆盖 1 段；测试计划 5 项；开放问题 4 项编号；Semver 1 段），全部逐段完整翻译，无跳段、无删行；`📼` 提示行、命令、路径、事件数字原样保留。
本页自锚链接 0 处。站内出链 0 处：上游无 markdown 站内链接；#1287/#3212 为行内代码/裸写保留；`ai-memory doctor`/`companions/ai-memory-importer` 等均为行内代码。
术语：转录补跑（transcript backfill）/回填（backfill）、引导（bootstrap）、租约（lease）、认领一次（claim-once）、交接（handoff）、排放（drain）、暂存（spool）、净化（sanitized）/净化器、捕获排除（capture exclusion）、可见事件台账（visible-event ledger）、智能体外壳（harness）、行为者（actor）、压缩（compaction）、失败即拒绝无涉；`export_transcript`/`list_native_sessions`/`discover_native_session`/`ExportedTranscript`/`NewWorkstreamEvent`/`FinishManagedRunRequest`/`event_batches`/`source_cursor`/`losses`/`ExternalConversation`/`MAX_CONVERSATION_*`/`Sanitized<NewObservation>`/`NewObservation`/`hook_drain_process`/`tool_call_payload`/`CapturePolicy`/`checkout_admits_capture`/`delivers_to_same_server`/`routes_to_same_project`/`hook_scope`/`SCANNED_HARNESSES`/`scan_local`/`Config::load`/`origin.kind`/`isCompactSummary`/`_ai_memory_capture` 等符号、`[capture] backfill_on_start`/`[capture] ignore_paths`/`AI_MEMORY_BACKFILL_ON_START`/`O_EXCL`/`CREATE_NO_WINDOW`/`deployment_distinguishes_operators()` 等配置与环境变量、`<data_dir>/backfill-state/<hash(cwd)>`/`.ai-memory.toml`/`logs/backfill.log` 等路径、`ai-memory backfill`/`--dry-run`/`--force`/`--session`/`--all-sessions`/`--max-sessions`/`--json`/`--quiet`/`--no`/`ai-memory run` 等 CLI、session-start/`user-prompt`/SessionStart 事件名、V65 迁移号、`exec_command`/`{cmd, workdir}`/`Bash`/`<bash-stdout>`/`<bash-stderr>`/`<local-command-stdout>`/`<task-notification>`/`task-notification` 不译；Claude/Codex/Gemini CLI/companion 不译；Ingest path A/B、Semver、minor、e2e canary（金丝雀）、 invariant 编号不译；`📼 imported N session(s)` 提示原文保留。
粗体闭合红线核对：状态句「**状态：已在 `release/2.3` 实现。**」按红线改写为「**状态：已在 `release/2.3` 实现**。」（句号移出粗体）；「**竣工注记。**」闭合后无紧跟正文；偏差列表粗体（「**摄取路径是 B，不是 A。**」「**不加新租约表（V65 弃用）。**」）闭合后无紧跟正文；问题段粗体长句「**当项目的存储全新（为空）……而不是空无一物。**」句号保留在粗体内、闭合后无紧跟正文；决策列表粗体（「**默认开启**，带干净的退出方式。」「**完整项目引导**：……」）句读在闭合 ** 之外；安全列表粗体（「**绝不绕过净化器。**」「**捕获排除被遵守。**」「**空库 + 租约**防止……」「**Windows 上分离执行保持隐藏。**」「**多用户姿态。**」）闭合后无紧跟正文或句读在外；「空库就是门：……」「**一次性**引导（bootstrap）」等行内强调闭合 ** 前后均为汉字或空格；「见顶部**竣工注记**）」闭合 ** 后接全角右括号属标点非文字，合法；无 `**……。**后文` 违规。

## Problem | 问题 | 问题
## What already exists (do not rebuild) | 已存在的东西（不要重建） | 已存在的东西不要重建
## Decision (confirmed with the operator) | 决策（与操作者确认） | 决策与操作者确认
## Design | 设计 | 设计
### 1. Trigger — the SessionStart boot handshake | 1. 触发器——SessionStart 启动握手 | 1-触发器sessionstart-启动握手
### 2. Worker — `ai-memory backfill` (new thin CLI subcommand) | 2. Worker——`ai-memory backfill`（新的瘦 CLI 子命令） | 2-workerai-memory-backfill新的瘦-cli-子命令
### 3. Ingest path — two options | 3. 摄取路径——两个选项 | 3-摄取路径两个选项
### 4. Idempotency and overlap | 4. 幂等与重叠 | 4-幂等与重叠
### 5. Caps (hard, non-negotiable) | 5. 上限（硬性的，不可协商） | 5-上限硬性的不可协商
### 6. Security | 6. 安全 | 6-安全
### 7. Opt-out and configuration | 7. 退出与配置 | 7-退出与配置
### 8. Harness coverage | 8. 外壳覆盖 | 8-外壳覆盖
## Relationship to `ai-memory doctor` | 与 `ai-memory doctor` 的关系 | 与-ai-memory-doctor-的关系
## Testing plan | 测试计划 | 测试计划
## Open questions — resolved as built | 开放问题——竣工时已解决 | 开放问题竣工时已解决
## Semver | Semver | semver
