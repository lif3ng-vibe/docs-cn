# B9 锚点映射——design-verbatim-residue.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测）。
上游 docs/design-verbatim-residue.md（830 行英文，段落硬换行）为新增页：H1 `Design: verbatim residue for the consolidation prompt (#1215)` 落进 frontmatter title「整编提示词的逐字残留（#1215）」，H1 不在正文重复。结构 = 页首状态粗体段 1 段 + 测量段 1 段 + 引言段 2 段 + 22 个标题（上游无 `---` 分节横线），全部逐段完整翻译，无跳段、无删行；省略标记 text 代码块、`mine` 签名 rust 代码块、`ERROR_LINE` 正则 text 代码块、§3.6 模型可见块的 text 代码块原样保留（代码/正则/块内英文标签不译），§1.2 实测 10 行表、§4.3 决策规则 10 行表、§8 PR 计划 4 行表、§9 决策 11 行表照结构翻译（键名/取值列保留）。
本页自锚链接 0 处（§N 均为行文编号引用）。站内出链 1 处：`docs/benchmarks/consolidation-literal-fidelity-2026-10-15.md`（benchmarks 目录，清单外）→ 上游 GitHub blob 绝对链接 `https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/consolidation-literal-fidelity-2026-10-15.md`；`docs/ARCHITECTURE.md`、`docs/security-boundaries.md`、`docs/benchmarks/README.md` 等均为上游行内代码指名、非链接，按原文保留为行内代码不做链接。
术语：逐字残留（verbatim residue，沿用现网 research-anthropic-agent-memory.md 口径）、整编（consolidation）、投影（projection）、观察（observation）、挖掘器（miner）、保留 token（keep-tokens）、测量框架（harness）、夹具（fixture）、漏斗（funnel）、噪声带（noise band）、对照（control）、覆盖度（coverage）、锚点（anchor）、净化器（sanitizer）、脱敏（redact）、边界（boundary）、取代、dry run（不译）、fail-closed（失败即拒绝）；`ERROR_LINE`/`VERSION`/`RESIDUE_PATTERNS`/`mine_keep_tokens`/`mine_residue_tokens`/`render_verbatim_residue`/`residue_slice`/`user_written`/`observation_score` 等符号名、`[consolidation] verbatim_residue`/`[decay] observation_retention_days`/`AI_MEMORY_CONSOLIDATION__VERBATIM_RESIDUE` 等配置键与变量、`MAX_PROJECTED_OBSERVATIONS`/`MAX_TOKEN_LEN`/`BUILTIN_PATTERNS` 等常量、pt-BR、SplitMix64、UUIDv7、gitleaks、cargo tf、cargo deny 不译；#1215/#1216/#1233/#126/#1207/#1221/#1038/#1219/#238 与 D1-D11/Q1-Q3 编号保留。

## 1. Problem and evidence | 1. 问题与证据 | 1-问题与证据
### 1.1 What happens today | 1.1 今天发生什么 | 11-今天发生什么
### 1.2 Measured on one installation | 1.2 在一台安装上测得 | 12-在一台安装上测得
### 1.3 Non-goals | 1.3 非目标 | 13-非目标
## 2. Current state (verified against the code, do not rebuild this) | 2. 现状（已对代码核实，不要重建这部分） | 2-现状已对代码核实不要重建这部分
## 3. The mechanism | 3. 机制 | 3-机制
### 3.1 Switch and guarantees | 3.1 开关与保证 | 31-开关与保证
### 3.2 Token classes (`keep_tokens.rs`) | 3.2 token 类别（`keep_tokens.rs`） | 32-token-类别keep_tokensrs
### 3.3 What is mined (`residue_slice`) | 3.3 挖什么（`residue_slice`） | 33-挖什么residue_slice
### 3.4 Which observations, in which order (`render_verbatim_residue`) | 3.4 哪些观察、按什么顺序（`render_verbatim_residue`） | 34-哪些观察按什么顺序render_verbatim_residue
### 3.5 Budget and fit into the funnel | 3.5 预算与漏斗适配 | 35-预算与漏斗适配
### 3.6 What the model sees | 3.6 模型看到什么 | 36-模型看到什么
## 4. Measuring it before it ships | 4. 上线之前先测量 | 4-上线之前先测量
### 4.1 The harness (PR 1) | 4.1 测量框架（PR 1） | 41-测量框架pr-1
### 4.2 Fixtures | 4.2 夹具 | 42-夹具
### 4.3 Publication and decision rules | 4.3 发布与决策规则 | 43-发布与决策规则
## 5. Tests (each with a control) | 5. 测试（每个都带对照） | 5-测试每个都带对照
## 6. Invariants, security and upgrade safety | 6. 不变量、安全与升级安全 | 6-不变量安全与升级安全
## 7. Failure modes and limits | 7. 失败模式与限制 | 7-失败模式与限制
## 8. Pull request plan (base `release/3.0`) | 8. 拉取请求计划（基线 `release/3.0`） | 8-拉取请求计划基线-release30
## 9. Decisions | 9. 决策 | 9-决策
