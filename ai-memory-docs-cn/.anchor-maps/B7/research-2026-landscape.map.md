# B7 锚点映射——research-2026-landscape.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 对最终中文标题实测）。
上游 docs/research-2026-landscape.md（1396 行英文）为新增页：H1 `Agent-Memory Landscape, October 2026 - Research Report` 落进 frontmatter title「智能体记忆全景调研报告（2026 年 10 月）」，H1 不在正文重复。中文成品 365 行，结构 = 引言 2 段 blockquote + 6 个 ## 节（内含 7 个 ### 小节）、5 张表（阵营表 14 行、已发布数字表 13 行、2026-10-18 增量表 25 行、2026-11-30 增量表 27 行、人气表 27 行，表行数与上游 111 行逐行对齐）、§5 的 R1–R8 与 P1–P3 清单、§6 来源长清单（-38 / 嵌套 47 / 有序 6 项均与上游一致），全部逐段翻译，无跳段。上游硬换行长段按现网惯例合并为单行。
本页自锚链接 3 处（引言 blockquote）→ `#2026-11-30-刷新逐项增量`、`#2026-10-13-刷新变化了什么`、`#2026-10-18-刷新逐项增量`（与下表 slug 实测一致）。
站内出链（均 `](/slug/)` 页级，CI 自动加前缀）：`/research-agentmemory/`、`/research-basic-memory/`、`/research-cognee/`、`/research-karpathy-llm-wiki/`、`/research-anthropic-agent-memory/` ×3、`/research-hindsight/` ×2、`/research-codebase-memory-mcp/`、`/research-ecc/`、`/competitive-parity/` ×3；本同步清单内尚未落地页 `design-memory-aging.md` ×5 → `/design-memory-aging/`、`design-hindsight-borrowings.md` ×2 → `/design-hindsight-borrowings/`（design 系，页级直连）。清单外目标 1 处：`benchmarks/longmemeval-s-3.5.0-release.md` → 上游 GitHub blob 绝对链接。其余 github.com / arXiv / 官网外链保持上游原绝对链接。
关联提示：B6 的 comparison.md / competitive-parity.md 曾把指向本页的两处锚点降级为页级链接（`#4-research-developments-worth-knowing`、`#popularity-and-maintenance-signal-as-of-2026-11-30`）；本页落地后对应中文锚点为 `#4-值得知晓的研究进展` 与 `#人气与维护信号截至-2026-11-30`，后续如允许可回补。
术语口径：智能体外壳（harness）、整编（consolidation）、观察（observation）、台账（ledger）、取代（supersession）、信念强度（belief-strength）、做梦（dream）、认领一次（claim-once）、交接（handoff）、交接接力棒（baton）、墓碑（tombstone）、脱敏（redaction）、降层（tier-down）、压缩后锚点（post-compaction anchor）、至少一次（at-least-once）、回执（receipt）、出处（provenance）、版本偏差（version skew）、双时态精简版（bi-temporal-lite）、交叉编码器（cross-encoder）、重排器（reranker）、嵌入器（embedder）、阵营（camp）、代理扇入（proxy fan-in）、心智理论（theory-of-mind）、对端（peer）、惊讶度（surprisal）、睡眠时间计算（sleep-time compute）、渐进式披露（progressive disclosure）、失败即拒绝（fail-closed）、快速开始（quick start）；Hindsight 的「mental models」与「bank」、LiquidLM 的「Vaults」保留英文（GLOSSARY 暂无条目）。`mem_search`、`memory_query`、`OKF v0.3`、`LOOM_STORAGE_AUTHORITY`、模型名、版本号、PR/issue 号、star 数一律不译。

## 1. The headline: our architectural bet got standardized | 1. 头条：我们的架构押注已被标准化 | 1-头条我们的架构押注已被标准化
## 2. How the original research subjects evolved | 2. 原始调研对象如何演进 | 2-原始调研对象如何演进
## 3. The 2026 landscape beyond the original subjects | 3. 原始对象之外的 2026 领域格局 | 3-原始对象之外的-2026-领域格局
### New entrants raised in issue #810 (verified 2026-09-22) | issue #810 提出的新入局者（2026-09-22 已核实） | issue-810-提出的新入局者2026-09-22-已核实
### Refresh, 2026-10-13: what changed | 2026-10-13 刷新：变化了什么 | 2026-10-13-刷新变化了什么
### Refresh, 2026-10-18: one-by-one delta | 2026-10-18 刷新：逐项增量 | 2026-10-18-刷新逐项增量
### Refresh, 2026-11-30: one-by-one delta | 2026-11-30 刷新：逐项增量 | 2026-11-30-刷新逐项增量
### Popularity and maintenance signal (as of 2026-11-30) | 人气与维护信号（截至 2026-11-30） | 人气与维护信号截至-2026-11-30
## 4. Research developments worth knowing | 4. 值得知晓的研究进展 | 4-值得知晓的研究进展
## 5. What this means for ai-memory - analysis and recommendations | 5. 这对 ai-memory 意味着什么——分析与建议 | 5-这对-ai-memory-意味着什么分析与建议
### Current plan after the 2026-10-18 pass | 2026-10-18 轮次之后的当前计划 | 2026-10-18-轮次之后的当前计划
### Shipped in 3.3–3.7 and unscheduled evaluation candidates (2026-11-30) | 3.3–3.7 已落地内容与未排期的评估候选（2026-11-30） | 3337-已落地内容与未排期的评估候选2026-11-30
## 6. Sources | 6. 来源 | 6-来源
