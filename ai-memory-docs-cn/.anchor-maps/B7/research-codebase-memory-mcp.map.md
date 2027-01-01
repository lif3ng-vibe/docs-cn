# B7 锚点映射——research-codebase-memory-mcp.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测——本页 §1 与 research-ecc §1 同标题「1. 目的与范围」，但锚点各自按页独立、互不去重）。
上游 docs/research-codebase-memory-mcp.md（194 行英文）为新增页：H1 `codebase-memory-mcp — Research Report` 落进 frontmatter title「codebase-memory-mcp 调研报告」，H1 不在正文重复。中文成品 91 行，结构 = 页首元信息 1 段 + 1 段类别告诫引语块 + 7 个 ## 节（§7 含 5 个 ###，其中 ### 建议汇总与 ### 资料来源无编号）+ 1 张 3 行建议汇总表，全部逐段完整翻译，无跳段。
链接处理：本页上游无 markdown 站内链接；`research-ecc.md`、`research-2026-landscape.md`（landscape notes）、`docs/design-rules-promotion.md`、`docs/companion-crates.md`、`crates/...` 路径与行号均为反引号文本引用，照上游保持原样、不转站内链接。本页自锚链接 0 处。github.com 仓库与 arXiv 外链保持上游原文（上游即以纯文本书写）。
7.1/7.2/7.3 三个 ### 标题保留上游的粗体裁决尾巴（`——**建议进 2.1**` 等），slugger 剥 `*` 后与下表新锚点一致；表中「中文标题」列省写粗体星号。
粗体引导句按 CJK 粗体闭合红线改写：`**A complement, not a competitor.** cbm…` → `**是互补品，不是竞争者**。cbm…`、`**Bottom line.** …` → `**结论**。…`（句号移出粗体）；列表引导句冒号移出粗体（`**ai-memory 可以借鉴的想法**：`）。
术语：收口点（choke point）、架构决策记录（ADR）、坑点（gotchas）、整编（consolidation）、交接（handoff）、降层/分层（tiered）、晋升（promotion）、家庭实验室（homelab）；codebase-memory-mcp/cbm、tree-sitter、tsserver/pyright/gopls/Roslyn/rust-analyzer、LZ4、Aho-Corasick、openCypher、`nomic-embed-code`、`graph.db.zst`、zstd/VACUUM INTO、Scout/Verify/Auditor、hit@k/recall@k、`#[tool_router]`、`tool_call_is_write`、`?flavor=`/`?profile=`、`--tool-profile recall|full`、LongMemEval、release/2.1、2.1 发布列车（train）等一律不译。

## 1. Purpose & Scope | 1. 目的与范围 | 1-目的与范围
## 2. Architecture | 2. 架构 | 2-架构
## 3. Agent Interface (15 MCP tools) | 3. 智能体接口（15 个 MCP 工具） | 3-智能体接口15-个-mcp-工具
## 4. Freshness & Team Sharing | 4. 新鲜度与团队共享 | 4-新鲜度与团队共享
## 5. Distinctive Ideas Worth Noting | 5. 值得注意的特色想法 | 5-值得注意的特色想法
## 6. What Good / What's Missing — Honest Take | 6. 好在哪 / 缺什么——诚实的评价 | 6-好在哪--缺什么诚实的评价
## 7. 2.1 Feasibility — grounded in ai-memory's code | 7. 2.1 可行性——扎根于 ai-memory 的代码 | 7-21-可行性扎根于-ai-memory-的代码
### 7.1 Tiered tool profiles — **recommend for 2.1** | 7.1 分层工具画像——建议进 2.1 | 71-分层工具画像建议进-21
### 7.2 Token-efficiency metric — **land on main now (dev tooling, not a gated feature)** | 7.2 token 效率指标——现在就落 main（开发工具，不是门控特性） | 72-token-效率指标现在就落-main开发工具不是门控特性
### 7.3 Committed compressed derived-index — **defer (design-only until a server-less use-case exists)** | 7.3 提交入库的压缩派生索引——推迟（在出现无服务器用例之前只做设计） | 73-提交入库的压缩派生索引推迟在出现无服务器用例之前只做设计
### Recommendation summary | 建议汇总 | 建议汇总
### Sources | 资料来源 | 资料来源
