# B9 锚点映射——design-memory-aging.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成品页实测提取）。
上游 docs/design-memory-aging.md（583 行英文）为新增页：H1 `Design: memory aging — decay curves, tier-down, dream pass, access-weighting (2.4)` 落进 frontmatter title「设计：记忆老化——衰减曲线、降层、做梦环节、访问加权（2.4）」，H1 不在正文重复。结构 = 状态粗体段 1 段 + 引言 2 段 + 5 个 `---` 分隔 + 8 个 ## 节（现状含 6 个 ###、竞品佐证含 1 张 7 列 × 8 行表、设计含 3 个 ### 桶共 A1–A5/B1–B4/C1–C3 粗体条目、分阶段 PR 计划 3 个粗体阶段、迁移与升级安全含 4 个 ###、R2 验收 4 项列表），全部逐段完整翻译，无跳段、无删行。
本页自锚链接 0 处。站内出链：[`competitive-parity.md`](competitive-parity.md#prior-gaps-and-current-status) → `/competitive-parity/#既有缺口与当前状态`（锚为该页「既有缺口与当前状态」节中文标题 slug）；[`design-hindsight-borrowings.md`](…) ×3 → `/design-hindsight-borrowings/`（本同步新增页）；[`competitive-parity.md`](…) ×2、[`research-2026-landscape.md`](…) ×3、[`research-hindsight.md`](…)、[`research-agentmemory.md`](…) → 各落地 slug；`../crates/ai-memory-consolidate/tests/fixtures/contradiction_evidence.json` 非站内页 → 上游 GitHub blob 绝对链接 `https://github.com/akitaonrails/ai-memory/blob/main/crates/ai-memory-consolidate/tests/fixtures/contradiction_evidence.json`；RFC #1685 维持上游 GitHub issue 绝对链接；行内代码指名的 `competitive-parity.md`/`design-hindsight-borrowings.md`（桶 B1/迁移节）按原文保留为行内代码、不做链接。
术语：记忆老化（aging）、半衰期（half-life）、降层（tier-down）、做梦（dream）环节、惊讶度（surprisal）、信念强度（belief-strength）、遗忘清扫（forget-sweep）、墓碑（tombstone）、取代（supersession）、显著度（salience）、整编（consolidation）、归因（attribution）、评测门（eval gate）、出处（provenance）、失败即拒绝（fail-closed）、固化（entrenchment，超出术语表新增译名，取「固化」并保留英文一次）、保留 token（keep-token，超出术语表新增译名）、提供方（provider）、回执（receipt）、评测框架（recall-eval harness → 召回评测框架）；R2、LongMemEval-V2、DBSCAN、TTL、WAL、FTS、OKF、triple/QA、p50/p95、`DecayParams`/`page_evidence`/`page_access`/`page_links` 等键与符号、`decay.rs` 等路径与行号、V01–V66 迁移号、`Helpful`/`NotHelpful`/`Stale`/`Wrong`、`cold_episodic`、`memory_query`/`memory_recent`/`memory_read_page`/`memory_explore`/`restore-page`/`memory_lint` 等 CLI/MCP 名不译。
粗体闭合红线核对：状态句「**状态：已在 2.4 实现。** 零 LLM……」按红线改写为「**状态：已在 2.4 实现**。零 LLM……」（句号移出粗体）；A1–A5/B1–B4/C1–C3 等粗体条目收尾均为汉字或 Latin（如「**A1. 依类型/层级的保留曲线。**」），后接换行无紧跟正文，不触红线；其余粗体（`**关键范围事实**`、`**不加新列**`、`**不会**` 等）句读均在闭合 ** 之外，无 `**……。**后文` 违规。

## Current state (verified against the code — do not rebuild this) | 现状（对照代码核实——不要重建它） | 现状对照代码核实不要重建它
### The retention formula and its inputs | 保留公式与其输入 | 保留公式与其输入
### Access reinforcement — already built (M8), with one gap | 访问强化——已建成（M8），有一个缺口 | 访问强化已建成m8有一个缺口
### The forget-sweep and its tiers | 遗忘清扫及其层级 | 遗忘清扫及其层级
### Dormant substrate (exists on disk, ranking-inert today) | 休眠基底（在磁盘上存在，今日对排名惰性） | 休眠基底在磁盘上存在今日对排名惰性
### Hook points for a consolidation ("dream") pass | 整编（「做梦」）环节的挂接点 | 整编做梦环节的挂接点
### Invariants that constrain everything below | 约束下文一切的不变量 | 约束下文一切的不变量
## Competitor grounding (mechanisms, cited to our research docs) | 竞品佐证（机制，引注到我们的调研文档） | 竞品佐证机制引注到我们的调研文档
## The design — three buckets | 设计——三个桶 | 设计三个桶
### Bucket A — zero-LLM decay / compression (invariant #13 intact) | 桶 A——零 LLM 衰减 / 压缩（不变量 #13 完好） | 桶-a零-llm-衰减--压缩不变量-13-完好
### Bucket B — LLM "dream" pass (opt-in, OFF by default, R2-gated) | 桶 B——LLM「做梦」环节（选择启用，默认关闭，R2 门控） | 桶-bllm做梦环节选择启用默认关闭r2-门控
### Bucket C — access-weighted retention (the user's specific ask; mostly built) | 桶 C——访问加权保留（用户的具体诉求；大部分已建成） | 桶-c访问加权保留用户的具体诉求大部分已建成
## Schema deltas summary | Schema 增量汇总 | schema-增量汇总
## Phased PR plan (release/2.4; each TDD, `### Added` CHANGELOG, R2 delta where relevant) | 分阶段 PR 计划（release/2.4；各自 TDD、CHANGELOG `### Added`、相关处带 R2 差值） | 分阶段-pr-计划release24各自-tddchangelog--added相关处带-r2-差值
## Migration & upgrade safety (existing stores must not break or lose data) | 迁移与升级安全（既有存储不得损坏或丢数据） | 迁移与升级安全既有存储不得损坏或丢数据
### 1. Migrations are additive DDL only; backfills are inert / idempotent / resumable / WAL-bounded | 1. 迁移只做增量 DDL；回填惰性 / 幂等 / 可续跑 / WAL 有界 | 1-迁移只做增量-ddl回填惰性--幂等--可续跑--wal-有界
### 2. No behavior change surprises an existing user on upgrade | 2. 升级不给既有用户带来行为变化惊吓 | 2-升级不给既有用户带来行为变化惊吓
### 3. Recovery & proof | 3. 恢复与证明 | 3-恢复与证明
### 4. Downgrade note | 4. 降级注记 | 4-降级注记
## R2 acceptance | R2 验收 | r2-验收
