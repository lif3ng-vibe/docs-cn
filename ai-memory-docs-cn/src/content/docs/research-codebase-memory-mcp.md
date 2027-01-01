---
title: "codebase-memory-mcp 调研报告"
description: "对 DeusData/codebase-memory-mcp 的调研：一个纯 C、单静态二进制的代码结构知识图谱引擎，是 ai-memory 的互补品而非竞争者。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/research-codebase-memory-mcp.md"
---

*仓库：* <https://github.com/DeusData/codebase-memory-mcp> · MIT · 纯 C，单个静态二进制。*快照：* 2026-09-03：约 4.2 万 star、约 3.4 千 fork，创建于 2026-02，每日有推送。预印本：《Codebase-Memory: Tree-Sitter-Based Knowledge Graphs for LLM Code Exploration via MCP》（arXiv:2603.27277）。

> **类别告诫。** codebase-memory-mcp（「cbm」）是代码结构记忆，所以它不与会话记忆竞争。它回答的是*「这段代码是什么、它怎么连接？」*，而 ai-memory 回答的是*「我们做了什么、决定了什么、为什么？」*。一个智能体可以同时跑两者：cbm 用来导航代码，ai-memory 用来回忆工作。本报告阅读 cbm 是为了找可借鉴的想法。

## 1. 目的与范围

*「为 AI 编码智能体打造的最快、最高效的代码智能引擎。」*它把一个仓库解析成一张持久知识图谱，智能体可以用一次图查询提出结构性问题（调用链、路由、一次改动的影响面），而不是几十轮 grep/read 循环。头条主张是约 120 倍的 token 节省（*「5 个结构性查询：约 3,400 token，对照逐文件检索的约 412,000」*，降幅 99.2%）。它还宣称能在约 3 分钟内为 Linux 内核（2800 万行代码）建索引、并以 <1ms 回答 Cypher 查询。

## 2. 架构

- **索引**：162 种语言的多遍 tree-sitter AST，外加一个*「语言类型解析算法的轻量 C 实现」*（「Hybrid LSP」），解析 tree-sitter 单独解析不了的 import/泛型/继承/类型推断。它与 tsserver / pyright / gopls / Roslyn / rust-analyzer 结构兼容，但嵌入式且离线。
- **流水线**：*「RAM 优先：LZ4 压缩、内存中 SQLite、融合的 Aho-Corasick 模式匹配。索引完成后释放内存。」*
- **存储**：位于 `~/.cache/codebase-memory-mcp/` 的 SQLite（ai-memory 也用单个 SQLite 数据库）。
- **图模型**：节点（Project、Package、File、Function、Class、Route……）与边（`CALLS`、`IMPORTS`、`IMPLEMENTS`、`HTTP_CALLS`、`DATA_FLOWS`、`SIMILAR_TO`、`SEMANTICALLY_RELATED`），外加编译进二进制的捆绑 `nomic-embed-code` 嵌入（768 维 int8），供 `semantic_query` 使用。
- **零运行时、零网络**：纯 C，vendored 语法与嵌入编译在内，*「不会自发发起任何网络请求」*：没有遥测、没有版本检查。一切都本地运行。

## 3. 智能体接口（15 个 MCP 工具）

`search_graph`、`trace_path`（BFS 调用链，深度 1–5）、`query_graph`（只读 openCypher 子集）、`get_architecture`（一次调用给出语言/路由/热点/簇）、`detect_changes`（git diff → 受影响符号并带风险分类）、`semantic_query`（图上的向量检索）、`search_code`、`get_code_snippet`、`ingest_traces`（对 `HTTP_CALLS` 的运行时轨迹验证）、`manage_adr`（架构决策记录（ADR）CRUD），外加 `index_repository` / `index_status` / `list_projects` / `delete_project` / `get_graph_schema`。

## 4. 新鲜度与团队共享

- **自动同步监视器**在文件变化时重新索引（`auto_watch` 默认 true），很像 ai-memory 的 wiki 监视器保持索引新鲜。
- **提交入库、压缩的派生索引**：*「`.codebase-memory/graph.db.zst` 是知识图谱的 zstd 压缩快照」*，检入仓库；新 clone 解压后跑增量索引而不是全量重建。两层压缩（显式索引用 `zstd -9` + `VACUUM INTO`，监视器的低延迟更新用 `zstd -3`）。
- **会话协调守护进程**：每个账户一个守护进程，跨约 45 个智能体表面共享。第一个会话启动它，每个会话注册自己的工作，最后一个关闭它。

## 5. 值得注意的特色想法

- **为团队共享提交压缩的*派生*索引**（仓库内的 `graph.db.zst`）。ai-memory 让自己的 DB 保持派生/可重建、经服务器共享；cbm 的 git 工件模型是无服务器、无中介的替代方案。这个取舍值得记住（见 ECC 与全景关于 git 共享 vs 服务器中介的注记）。
- **多层智能体画像**：自动生成的 Scout（快速发现）/ Verify（任务导向取证）/ Auditor（穷尽式）画像，每个都带一份*「精确的逐层图工具清单」*以防止过度授权。这是最能迁移的想法：向不同任务阶段暴露不同的工具子集。
- **`detect_changes` → 风险分类**：把 git diff 映射到受影响符号与一个风险分数。它类似 ai-memory 的类型化边/矛盾 lint，只是用在代码上而不是知识上。
- **token 效率作为头条指标**，经过基准测试并公开发布。ai-memory 以同样方式发布 LongMemEval 数字；cbm 的主指标是「查询 vs grep token」。

## 6. 好在哪 / 缺什么——诚实的评价

**是互补品，不是竞争者**。cbm 索引代码库；ai-memory 索引工作。cbm 知道代码此刻是什么样；ai-memory 知道决策、坑点（gotchas）、会话与交接——那是任何 AST 都不携带的推理与历史。一个既需要「这个函数在哪被调用」又需要「我们为什么这样构建它」的智能体，两个工具都需要。

**ai-memory 可以借鉴的想法**：

1. **分层工具暴露**（Scout/Verify/Auditor）。ai-memory 在每个阶段给每个客户端发约 18 个 MCP 工具；一个按任务阶段划分子集（例如只读的「recall」层对照完整的「curate」层）会削减提示词面与过度授权。值得与规则晋升（rules-promotion）工作一起考虑（`docs/design-rules-promotion.md`）。
2. **token 效率表述**作为*检索*侧一等、公开发布的指标（ai-memory 已经对召回做基准；「回答所需 token」是互补的轴）。
3. **一个提交入库的压缩派生索引选项**，给无服务器的小团队，与 `research-ecc.md` 的 git 共享团队作用域标记的是同一个想法。

**ai-memory 只是在做一件不同的、就其领域而言更难的工作**：

- 自动、净化的会话捕获与跨智能体交接；LLM 整编成人类可读的知识；时态 `as_of`；面向多用户/多机器的服务器。cbm 一样都不做，因为它监视的是文件、从来不是会话。

**结论**。codebase-memory-mcp 是一个强大、范围狭窄的代码智能引擎，与 ai-memory 搭配良好。给我们的教训是运维层面的而不是架构层面的：分层工具画像、一个公开发布的 token 效率指标，以及（可选）一个 git 提交的压缩索引，给不愿跑服务器的团队。

## 7. 2.1 可行性——扎根于 ai-memory 的代码

每个可借鉴的想法都对照当前代码树核查过，好让发布决策落在真实的收口点（choke point）上。裁决：一个 2.1 特性、一个现在就落的开发指标、一个推迟的设计。

### 7.1 分层工具画像——**建议进 2.1**

*接入点。*MCP 服务器经 rmcp `#[tool_router]` 宏暴露 23 个工具（`crates/ai-memory-mcp/src/server.rs:1239`），而 `list_tools`（`server.rs:3966`）是唯一的收口点。它不加过滤地返回 `tool_router.list_all()`，只有一个逐方言的 schema *重塑*（`restricted_schema_tool_list`，`server.rs:4021`），从不丢弃工具。读写分区已经存在：`tool_call_is_write`（`server.rs:757`）把 8 个工具归类为只读（query、read_page、read_session_observations、recent、briefing、explore、status、install_self_routing）。如今它只用于速率限制记账，不用于可见性。

*为什么是 2.1。*23 个工具是推向每个客户端每一回合的重型 MCP 提示词面。一个只读「recall」层（已归类的 8 个工具）对照完整的「curate」层，能为常见情形（一个只*召回*的智能体从不需要 `delete_page`/`forget_sweep`）削减提示词面与过度授权。改动小且自包含，并与规则晋升工作直接配套（`docs/design-rules-promotion.md`）：两者都以默认方式给智能体更少、更收敛的权限。

*形状。*给 `ServeArgs` 加一个 `--tool-profile recall|full` 旗标（`crates/ai-memory-cli/src/cli.rs:2119`），或者加一个镜像既有 `?flavor=` 机制的逐请求 `?profile=` 标记（`server.rs:3980`）；返回之前按 `tool_call_is_write` 过滤 `list_all()`。不需要新的分类逻辑，因为分区已经存在。

### 7.2 token 效率指标——**现在就落 main（开发工具，不是门控特性）**

*接入点。*`evals/` crate 只度量 hit@k / recall@k（`evals/src/retrieval/score.rs`）。完整的 `memory_query` JSON 载荷在解析之前恰好只在一处被物化——`evals/src/retrieval/query.rs:114`（`text` 持有完整内容字符串）——所以 `text.len()` / 一遍分词就能产出逐问题的「回答所需 token」数字，零服务器改动，串进 `report.rs`。

*为什么不门控到 2.1。*它不改变任何运行时行为，也不发布任何用户可见的东西。它是一个评测/基准改进，补充 LongMemEval 召回：*召回*说我们找到了答案，*token 到答*说我们便宜地交付了它。它可以在任何时间落到 `main`，独立于 2.1 发布列车。

### 7.3 提交入库的压缩派生索引——**推迟（在出现无服务器用例之前只做设计）**

*接入点。*DB 按契约是派生的、可重建的：git 里的 markdown 是事实来源，SQLite `db/` 是索引（`crates/ai-memory-wiki/src/lib.rs:3`、`docs/companion-crates.md:14`），有一个可用的重建（`ai-memory reindex`，`crates/ai-memory-cli/src/commands/reindex.rs`）与一个在线备份 tarball 生成器（`POST /admin/backup`，`crates/ai-memory-mcp/src/admin.rs:746`）。所以提交入库的 `graph.db.zst` 风格工件在机械上*符合模型*。

*为什么推迟。*它是一个不同的分发模型，而且大到不能算小特性。ai-memory 的多用户/多机器故事按设计由服务器中介（归因写入、逐用户作用域、实时交接）；git 提交的二进制索引是无服务器的对应物，它会带来快照一致性、陈旧性、再生成节奏与二进制大文件的合并冲突。在出现具体的无服务器小团队客户之前构建它是投机。它与 `research-ecc.md` §8.4 同属「考虑一个 git 共享的团队作用域」的桶，只有在那条路径被选中时才设计。

### 建议汇总

| 想法 | 裁决 | 工作量 | 位置 |
|---|---|---|---|
| 分层工具画像 | **2.1 特性** | 小（收口点 + 既有分区） | `release/2.1` |
| token 效率指标 | **现在就落** | 低（加法式，一个收口点） | `main`，任意时间 |
| 提交入库的压缩索引 | **推迟** | 大（分发模型） | 只做设计，需要用例 |

### 资料来源

- <https://github.com/DeusData/codebase-memory-mcp>（README、经 GitHub API 的元数据）
- 预印本 arXiv:2603.27277：*Codebase-Memory: Tree-Sitter-Based Knowledge Graphs for LLM Code Exploration via MCP*
