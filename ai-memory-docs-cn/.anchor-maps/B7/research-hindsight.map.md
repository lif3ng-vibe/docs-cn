# B7 锚点映射——research-hindsight.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测）。
上游 docs/research-hindsight.md（355 行英文）为新增页：H1 `Hindsight (Vectorize) - Research Report` 落进 frontmatter title「Hindsight（Vectorize）调研报告」，H1 不在正文重复。中文成品 135 行，结构 = 页首 1 段引语块 + 14 个 ## 节（无 ###），含 2 张短列表（检索四策略、基准子分数）与 6/5 项有序清单各一，全部逐段完整翻译，无跳段；上游硬换行长段按现网惯例合并为单行。
链接处理：站内出链仅 1 处 markdown 链接 [`research-2026-landscape.md`](/research-2026-landscape/)（已落地 slug；已与 B7 落地的全景页交叉核对——全景页反向链接 [`research-hindsight.md`](/research-hindsight/)）。正文与资料来源里反引号的 `research-2026-landscape.md` §2/§4、`research-basic-memory.md`、`docs/temporal.md`、`release/2.2` 等为文本引用（非 markdown 链接），照上游保持原样。本页自锚链接 0 处。vectorize-io 仓库、arXiv、PRNewswire、VentureBeat 等外链保持上游原文（上游即以纯文本书写）。
粗体引导句按 CJK 粗体闭合红线改写：句号/括注一律移出粗体（如 `**部署**（五种）：`、`**「由 Virginia Tech 与 The Washington Post 独立复现**」不是独立第三方（arms-length）。`、`**没有零 LLM 的 Hindsight**。`）。
术语：bank 不译（与 B7 落地的全景页口径一致）、mental models／心智模型（mental model）、信念强度（belief-strength）、整编（consolidation）、取代（supersede）/新版本取代（supersession）、观察（observation）、谱系（lineage）、脱敏（redaction）、净化器（sanitizer）、信任边界（trust boundary）、交接接力棒（baton）、授权（grant）、家庭实验室（homelab）、智能体外壳（harness）、交叉编码器（cross-encoder）、双时态（bi-temporal）、处置特质（disposition traits）、先前技术（prior art）、cruft 不译（research-basic-memory 先例）；Hindsight/Vectorize/retain/recall/reflect、`pg0`、`hindsight-all`、`[REDACTED:github_token]`、Memory Defense、arXiv:2512.12818、LongMemEval/R@5/LoCoMo、Virginia Tech Sanghani Center、issue #708/#709、不变量 #16/#6、R2/R3/R4/R5 等一律不译。

## 1. Purpose & Scope | 1. 目的与范围 | 1-目的与范围
## 2. Storage Model | 2. 存储模型 | 2-存储模型
## 3. Capture / Ingestion | 3. 捕获 / 摄取 | 3-捕获--摄取
## 4. Retrieval | 4. 检索 | 4-检索
## 5. Memory Lifecycle - Consolidation over Replacement | 5. 记忆生命周期——整编而非替换 | 5-记忆生命周期整编而非替换
## 6. Isolation Model - "Banks" (and why #708 should read this) | 6. 隔离模型——「bank」（以及为什么 #708 应该读读这一节） | 6-隔离模型bank以及为什么-708-应该读读这一节
## 7. LLM Dependency & Providers | 7. LLM 依赖与提供方 | 7-llm-依赖与提供方
## 8. Deployment, Packaging, Privacy | 8. 部署、打包与隐私 | 8-部署打包与隐私
## 9. The Benchmark Claim - Read Skeptically (per the mempalace lesson) | 9. 基准主张——带着怀疑读（按 mempalace 的教训） | 9-基准主张带着怀疑读按-mempalace-的教训
## 10. Disposition Traits - Flagged as Possible Metaphor-Driven Cruft | 10. 处置特质——标记为可能的比喻驱动 cruft | 10-处置特质标记为可能的比喻驱动-cruft
## 11. Strengths Worth Borrowing | 11. 值得借鉴的优点 | 11-值得借鉴的优点
## 12. Weaknesses / Friction (Avoid) | 12. 弱点 / 摩擦（避免） | 12-弱点--摩擦避免
## 13. Bottom Line | 13. 结论 | 13-结论
## 14. Sources | 14. 资料来源 | 14-资料来源
