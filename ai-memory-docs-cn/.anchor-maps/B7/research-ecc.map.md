# B7 锚点映射——research-ecc.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测——本页 §1/§2/§5 与 research-codebase-memory-mcp 同标题，但锚点各自按页独立、互不去重）。
上游 docs/research-ecc.md（165 行英文）为新增页：H1 `ECC — Research Report` 落进 frontmatter title「ECC 调研报告」，H1 不在正文重复。中文成品 73 行，结构 = 页首元信息 1 段 + 1 段类别告诫引语块 + 8 个 ## 节（无 ###），含 2 处引导句 + 列表与 4 项编号清单，全部逐段完整翻译，无跳段。
链接处理：本页上游无 markdown 站内链接；`AGENTS.md`/`CLAUDE.md`、`ecc memory save`、`$ECC_AGENT_DATA_HOME`、`.ecc/memory/`、`hooks/hooks.json`、`ecc-agentshield scan --path .`、`ecc.memory.v1`、`ai-memory audit-config`、`status`/`memory_query` 等均为反引号文本引用，照上游保持原样。本页自锚链接 0 处。github.com 仓库外链保持上游原文（上游即以纯文本书写）。
粗体引导句按 CJK 粗体闭合红线改写：`**File-based, no server.** …` → `**基于文件，无服务器**。…`、`**Bottom line.** …` → `**结论**。…`、`**Scale of corpus.** …` → `**语料规模**。…`（句号/冒号移出粗体）；§5 首条引语粗体移括注出粗体（「**记忆是未评审的上下文……项目文档**」）。
术语：智能体外壳（harness）/外壳 OS、生命周期钩子（lifecycle hook）、整编（consolidation）、晋升（promotion）、评测门控（eval-gated）、分阶段（staged）、置信度打分（confidence scoring）、受治理的知识（governed knowledge）、坑点（gotchas）；ECC、Instincts（特性名，标题里保留英文）、Skills/Security/Research-first、`ecc.memory.v1`、OKF-v0.2、`ECC_HOOK_PROFILE=minimal|standard|strict`、AgentShield、Plan Canvas、Continuous Learning v2、vault 不译（特性概念）、FTS5/RRF/`as_of`、LongMemEval-S、hit@5 0.62 → 0.82 等一律不译。

## 1. Purpose & Scope | 1. 目的与范围 | 1-目的与范围
## 2. Architecture | 2. 架构 | 2-架构
## 3. Memory Model | 3. 记忆模型 | 3-记忆模型
## 4. Consolidation & Continuous Learning ("Instincts") | 4. 整编与持续学习（「Instincts」） | 4-整编与持续学习instincts
## 5. Distinctive Ideas Worth Noting | 5. 值得注意的特色想法 | 5-值得注意的特色想法
## 6. Cross-Agent / Multi-User | 6. 跨智能体 / 多用户 | 6-跨智能体--多用户
## 7. What's Good / What's Missing — Honest Take | 7. 好在哪 / 缺什么——诚实的评价 | 7-好在哪--缺什么诚实的评价
## 8. Concrete Ideas to Consider for ai-memory | 8. 供 ai-memory 考虑的具体想法 | 8-供-ai-memory-考虑的具体想法
