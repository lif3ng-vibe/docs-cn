# B9 锚点映射——design-tiered-session-brief.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测）。
上游 docs/design-tiered-session-brief.md（1312 行英文，段落硬换行）为新增页：H1 `Design: tiered L0/L1/L2 SessionStart brief` 落进 frontmatter title「分层 L0/L1/L2 SessionStart 简报」（SessionStart 为钩子事件名不译），H1 不在正文重复。结构 = 页首状态粗体段 1 段 + 背景段 2 段 + 45 个真标题（上游 `---` 分节横线按现网口径省略），全部逐段完整翻译，无跳段、无删行；代码块（SQL/Rust/TOML/text/markdown）、`count_only_line` 预留公式块与 2 张 mermaid 图原样保留（图内标签不译）。
本页自锚链接 0 处。站内出链 1 处：`[`ARCHITECTURE.md`](ARCHITECTURE.md#data-flow)` → `/architecture/#数据流`（architecture 页「数据流」节中文锚，已实测）；PR #1264 保持 GitHub 绝对链接；`docs/design-memory-aging.md`、`docs/design-hindsight-borrowings.md`、`docs/design-boot-backfill.md`、`docs/research-2026-landscape.md`、`docs/competitive-parity.md`、`docs/comparison.md`、`docs/marker-file.md`、`docs/cookbook.md`、`docs/usage.md`、`docs/agent-messaging.md`、`docs/security-boundaries.md`、`AGENTS.md` 等均为上游行内代码指名、非链接，按原文保留为行内代码不做链接（design-memory-aging / design-boot-backfill / design-hindsight-borrowings 为本同步可链接页，上游未写成链接故不改）。
术语：启动简报（on-start brief）、抽取式（extractive）、层级（tier）、打包（packing）、置顶（pinned）、特权集合（privileged）、覆盖优先（coverage-first）、省略/装不下（omitted）、脚手架（scaffold）、前置段（preamble）、围栏（fence）、收尾脚注（footer）、目录索引（directory index）、提升（promotion）、加深、零增量（zero-delta）、即发即忘（fire-and-forget）、收口点（choke point）、压缩（compaction）、取代（supersession）、情节性页面（episodic）、转录、净化器（sanitizer）、信任边界、夹具（fixture）、算例（worked example）；SessionStart/SessionEnd/UserPromptSubmit/PreCompact/Stop 事件名、L0/L1/L2、`render_session_brief`/`BriefPageBody`/`excerpt.rs` 等符号名、`[briefing]`/`[decay]` 配置节、`max_chars`/`inject_on_session_start`/`abstract:`/`summary:`/`compacted: true`、`_rules/`/`_slots/`/`gotchas/`/`decisions/`/`procedures/` wiki 目录、`memory_query`/`memory_read_page`/`memory_briefing`/`memory_explore`/`memory_consolidate`/`restore-page` 工具与子命令、`GET /handoff`、`MCP_TOOL_NAMES`、V61/V65/V76/V77 迁移号、#1264/#1360/#126 等编号均不译。

## Problem | 问题 | 问题
## What already exists (do not rebuild) | 已有的东西（不要重建） | 已有的东西不要重建
### SessionStart brief renderer | SessionStart 简报渲染器 | sessionstart-简报渲染器
### Store fetch | 存储取数 | 存储取数
### Extractive L0/L1 already in three places | 抽取式 L0/L1 已存在于三处 | 抽取式-l0l1-已存在于三处
### Marker and once-per-session gate | 标记文件与每会话一次的门 | 标记文件与每会话一次的门
### Other surfaces that look like L0/L2 | 其他看似 L0/L2 的面 | 其他看似-l0l2-的面
### What R7 already spent | R7 已经花掉的 | r7-已经花掉的
## Invariants this design must hold | 本设计必须守住的不变量 | 本设计必须守住的不变量
## Goals and non-goals | 目标与非目标 | 目标与非目标
### Goals | 目标 | 目标
### Non-goals | 非目标 | 非目标
## Key Decisions | 关键决策 | 关键决策
## Proposed design | 提案设计 | 提案设计
### 1. Extractive helper in `ai-memory-core` | 1. `ai-memory-core` 里的抽取式助手 | 1-ai-memory-core-里的抽取式助手
### 2. Store fetch | 2. 存储取数 | 2-存储取数
### 3. Packing algorithm | 3. 打包算法 | 3-打包算法
### 4. Render shape | 4. 渲染形状 | 4-渲染形状
### 5. Default behavior and rollout | 5. 默认行为与上线 | 5-默认行为与上线
### 6. Latency and load | 6. 延迟与负载 | 6-延迟与负载
## API / interface changes | API / 接口改动 | api--接口改动
## Data model changes | 数据模型改动 | 数据模型改动
## Alternatives considered | 考虑过的替代方案 | 考虑过的替代方案
### A. Keep dumping L2 bodies; raise `max_chars` | A. 继续倾倒 L2 正文；调高 `max_chars` | a-继续倾倒-l2-正文调高-max_chars
### B. Always-L0 brief (no L2 promotion) | B. 永远 L0 的简报（不做 L2 提升） | b-永远-l0-的简报不做-l2-提升
### C. LLM-summarize the brief (`memory_explore` already exists) | C. 用 LLM 摘要简报（`memory_explore` 已存在） | c-用-llm-摘要简报memory_explore-已存在
### D. New MCP tool `memory_brief_expand` | D. 新 MCP 工具 `memory_brief_expand` | d-新-mcp-工具-memory_brief_expand
### E. Persist compiled L0/L1 sidecar files (OpenViking `.abstract.md` / `.overview.md`) | E. 持久化编译好的 L0/L1 边车文件（OpenViking `.abstract.md` / `.overview.md`） | e-持久化编译好的-l0l1-边车文件openviking-abstractmd--overviewmd
### F. New marker flag `[briefing] tiered = true` | F. 新标记开关 `[briefing] tiered = true` | f-新标记开关-briefing-tiered--true
### G. Expand core fetch to unpinned `gotchas/` / `decisions/` / `procedures/` | G. 把核心取数扩展到未置顶的 `gotchas/` / `decisions/` / `procedures/` | g-把核心取数扩展到未置顶的-gotchas--decisions--procedures
## Security and privacy | 安全与隐私 | 安全与隐私
## Observability | 可观察性 | 可观察性
## Rollout plan | 上线计划 | 上线计划
## Tests the implementation PRs must add | 实现 PR 必须补的测试 | 实现-pr-必须补的测试
## Docs to update in implementation PRs | 实现 PR 里要更新的文档 | 实现-pr-里要更新的文档
## Risks | 风险 | 风险
## Follow-up after this lands (not specified here) | 落地后的后续（本文不规定） | 落地后的后续本文不规定
## Open questions | 开放问题 | 开放问题
## References | 参考 | 参考
## PR Plan | PR 计划 | pr-计划
### Commit 1: Land the design doc | Commit 1：落设计文档 | commit-1落设计文档
### Commit 2: Extractive L0/L1 helper in `ai-memory-core` | Commit 2：`ai-memory-core` 里的抽取式 L0/L1 助手 | commit-2ai-memory-core-里的抽取式-l0l1-助手
### Commit 3: Carry frontmatter on `BriefPageBody` | Commit 3：`BriefPageBody` 携带 frontmatter | commit-3briefpagebody-携带-frontmatter
### Commit 4: Rewrite packing, CHANGELOG, and merge-gate briefing docs | Commit 4：重写打包、CHANGELOG 与合并门简报文档 | commit-4重写打包changelog-与合并门简报文档
### Commit 5: Landscape R7 sentence and competitive-parity note | Commit 5：全景 R7 句子与竞争对照注记 | commit-5全景-r7-句子与竞争对照注记
