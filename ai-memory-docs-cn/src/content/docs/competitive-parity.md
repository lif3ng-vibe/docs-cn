---
title: "竞争对位与迁移价值"
description: "一份自我批判的内部审计，问的是对外陈述无法问的问题：在我们与竞争者重叠的目标上，我们是真的更好，还是只是照抄了他们的想法；如果你已在用竞争者 X，ai-memory 值得迁过去吗。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/competitive-parity.md"
---


一份自我批判的内部审计，始于 2026 年 9 月，2026-10-18 与 2026-11-30 随调研、已发布的 3.3–3.7 变更以及下文未排期的评估候选刷新。它是公开 [`comparison.md`](/comparison/)（对外陈述）与 [`research-2026-landscape.md`](/research-2026-landscape/)（每个竞争者做什么 + 值得借鉴什么）的伴随文档。本文问的是那个陈述无法问的问题：

> **在我们与某个竞争者重叠的目标上，我们究竟是真的*更好*，还是只是照抄了他们的想法而没有改进？如果我已经在用竞争者 X，ai-memory 值得*迁过去*吗？我能得到什么 X 没有的东西，又要放弃什么？**

被检验的前提是：*我们做同样的基本事情，还有额外的东西来证成这次切换。*前提成立的地方，迁移才说得通；我们只是打平（或落后）的地方，就不成立。下文每一条 ai-memory 主张都是对照代码而非市场话术核验的，竞争者的主张则对照其一手来源核验。目标与我们单纯不同的，标注为「买家不同，不是迁移目标」，而不是硬塞进一场比较。

## 迁移门槛

竞争者的用户只有在 ai-memory（a）把他们赖以为生的基本事情做得**对等或更好**，并且（b）带来他们在原处得不到的东西时，才应该切换。所以每个判定都立在两本账上**我775们经验证的护城河**（「额外的东西」）与**我们真实的缺口**（「更好」还不成立的地方）。

## ai-memory 经验证的护城河（「额外的东西」）——在代码里真实存在

下面的竞争者中，没有一个拥有超过一两条；没有一个全有。

- **默认零 LLM 路径**。捕获、FTS5 + 实体 + 链接 RRF 检索、本地嵌入（默认 `all-MiniLM-L6-v2`，3.6–3.7 加入 `intfloat/multilingual-e5-small` 与 `BAAI/bge-small-en-v1.5`）与基于规则的摘要，全部无需 API key（不变量 #13）。
- **文件是事实来源**。一个 git 支撑的 markdown wiki（原生 OKF v0.3，向后兼容 OKF v0.2），每次整编 pass 都提交，你可以 `grep`/diff/Obsidian/rsync 它。数据库只是一个可重建的索引。git 支撑的 markdown 现在已不罕见（Letta 的 context repositories、Supermemory 的 memoryrepo、EverOS、`tigerless-labs/agent-memory`），所以真正算数的，是在零 LLM 默认之下 markdown 作为*事实来源*。
- **一个自包含二进制**：内置 SQLite、vendored libgit2，没有 sidecar、没有外部数据库、没有图服务器。
- **跨外壳生命周期捕获**，跨 20 多种外壳，经一个带类型的净化器（sanitizer）边界（不变量 #5/#6），现在盖上观察出处（`page_sources`，3.5）与不可变的来源 `trust_class`（`operator_authored`、`model_generated`、`tool_result`，3.6）。
- **带类型的认领一次交接 + 跨项目智能体消息**：是协议，不是「两个智能体读同一批文件」。
- **项目内共享的多用户**（「页面共享、接力棒自有」，不变量 #16），自托管，没有付费层。
- **可复现的检索基准**：经随产品发布的 2.6 管线，LongMemEval-S hit@5 本地 0.815、零 LLM 0.666；3.0 观察流下零 LLM 0.951、本地 0.945；3.5.0 发布跑上**零 LLM 0.953、本地 0.940**（3.4.3：0.951 与 0.943；本地方差在 #1854 跟踪），外加一份已发布的管线对组件分解（[`benchmarks/`](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/README.md)）。别人也发布数字（Mem0、Zep、Hindsight、EverOS、Cognee、ClickHouse Loom、Caura、MemPalace、agentmemory），大多是端到端 QA，各自带自己的阅读器与评审模型。我们的优势是可复现性；我们不做排名主张。

## 按竞争者给出的迁移判定

2026-11-30 刷新。编码智能体记忆领跑 star 榜，多款 app 记忆产品（Mem0、Supermemory、Hindsight、OpenViking、Cognee）发布了编码智能体插件，三个 2026 年末新入局者（`ClickHouse/loom` OSS、`Trail-Code` 与 `tigerless-labs/agent-memory`）在本轮加入。

| 从 | 迁到 ai-memory？ | 你得到 | 你放弃 |
|---|---|---|---|
| **claude-mem**（`v17.1.1`；钩子捕获、LLM 观察者） | 在零 LLM、隐私、多外壳或团队使用上**值得迁**；对投入其 My Work 工作站的单人用户**未必值得** | 零 LLM 捕获（它对每条观察跑一个 LLM 观察者）、git-markdown 事实来源（而不是 SQLite FTS5 + Chroma）、纯文本隐私上限（v15.12+ 默认捕获 WebP 截图；v15.15 收回了其未经测量的 token 节省标头）、认领一次的交接、跨项目消息、无需 $12/月 Cloud Sync 或付费 TeamBrain 的多用户认证，以及 `3.4.0` 的 `ai-memory-importer claude-mem` 迁移路线 | 它的 3 步 `Smart` `mem-search`、原生的记忆文件夹与文件读取桥，以及 v17 的 My Work Review Stack、Deliverables blob 快照与浏览器会话续跑（`/web/workstreams` 按设计保持只读） |
| **MemPalace**（`v3.12.0`；钩子捕获、团队服务器） | **部分值得**：目标重叠，基底不同 | git-markdown 事实来源（对比 ChromaDB + `hallways.sqlite3` + `drawer_revisions.jsonl`）、编译好的原生钩子（没有 Python `cwd` 隐患）、认领一次的交接、带类型的跨项目消息、认证阶梯 | 它的时序图与 Antigravity Aux Pane explorer（`develop` 增加一个 3 工具的 `/mcp/light` 端点；`ai-memory` 3.7 随产品提供选择启用的 12 工具 `/mcp?profile=core`，运行时对 `call_tool` 拒绝应答）。它的 96.6% / 98.4% R@5 与我们的 hit@5 出自不同外壳，所以哪个数字都不能给工具排名 |
| **mcp-memory-service**（`v13.1.0`；事实行 + 钩子捕获） | 如果你喜欢钩子捕获 + 带类型的边 + 已发布数字**值3295得迁** | 文件即事实的 wiki 页面（对比事实行与 `v12.8` 的单向实体 vault 导出）、认领一次的交接、带类型的跨项目消息（对比其标签轮询钩子收件箱）、构造层面的 `(workspace_id, project_id, path)` 作用域（对比横跨 `v12.3`–`v13.0` 关闭的 6 个跨存储 GHSA）、可复现数字，以及以零 LLM/可逆/默认关闭方式做成的整套老化能力 | Cloudflare/Milvus 复制、运行时自定义本体 DDL 与 ONNX DeBERTa NLI。（两者现在都提供 `as_of` 时间查询与 `ungrounded` 被删来源标记。） |
| **basic-memory**（`v1.0.0` GA；文件优先 markdown） | 在多外壳编码连续性上**值得迁**；对要实时 Cloud 共编的个人 Obsidian 知识库**不值得** | 环境式的 20+ 外壳生命周期钩子捕获 + 托管工作流（workstream）（无需 `bm_write` 仪式）、一个不含 Python 的二进制、git 提交的新版本取代历史、认领一次的交接、跨项目消息、无需 Cloud 层的自托管多用户认证，以及已发布的检索数字 | `bm_man` 手册页、实时 Cloud 协同编辑、Postgres 后端，以及 `main` 分支经 MCP 服务的技能。（两者现在都提供条件写入、创建时同项目重叠提示（`similar_existing_pages` / `bm_write`）、选择启用的本地零成本重排、`as_of`、OKF 包与 1:1 CLI 工具调用。） |
| **agentmemory**（`v0.9.34`；钩子捕获、KV 存储） | 在可运维性 + 数据所有权上**值得迁** | 自包含二进制（没有 `iii-engine` ELv2 sidecar，没有为 1 GiB 状态上限做的 64 作用域 KV 分片变通）、文件即事实、SQL 索引同事务提交、零 LLM 摘要与交接、带类型的认领一次交接、OIDC/DB 认证阶梯，以及一个 3.0 导入器（支持其 vault 与 `ExportData`）。两者都提供 Streamable HTTP MCP（`2026-07-28`）、Windows 安装器、默认开启认证、选择启用的 `core` MCP 工具 profile，以及选择启用的本地交叉编码器重排器 | 浏览器编辑/遗忘（我们的 `/web` UI 按设计保持只读）、iii 控制台 OTEL 追踪（我们提供 `explain` 计时 + Prometheus `/admin/metrics`）、P2P mesh 同步（`ai-memory-wikisync` 是我们基于 git 的答案）、npm/`npx` 安装、图像记忆，以及横跨 54 个默认工具的协作工具（`core` 里 9 个；`ai-memory` 默认 27 个工具、`core` 里 12 个）。它 2026-10-28 的 BM25 组件评测（84.7% strict recall-all@5、96.2% any-hit@5）与我们的管线跑不可同口径比较 |
| Claude Code / Codex / Gemini CLI 内建记忆 | 在团队 / 多机器 / 多外壳上**值得迁**；对一台机器、一个外壳上的单人开发者**未必值得** | 跨机器、跨外壳、团队共享、工具生命周期捕获、排序检索 | 零安装：内置于 CLI，没有服务器要跑（这是我们为单人单外壳场景付出的结构性取舍；`install.sh`/`install.ps1` + `ai-memory setup` 把我们的安装压到两条命令） |
| **Hindsight**（`v1.3.0`；页面高于事实、22 智能体包） | 在零 LLM、文件即事实或认领一次交接上**值得迁**；如果你要默认开启的重排、多模态 Knowledge Banks 或 QA 数字**不5014值得** | 零 LLM 默认（Hindsight 需要 LLM：本地、订阅或 Hindsight Inference）、git-markdown 作为事实来源（其 `Pages` 与 `v1.2.2` OKF `Observation Tree` 投影自 Postgres/Oracle 23ai，或云里的专有 Rust Memlake）、一个二进制、认领一次的交接、跨项目消息、选择启用的 `reranker = "local"`（safe Candle 里的 `hs-rerank-1`），以及非破坏性的 `confidence` + 选择启用的「做梦」改写 | 已发布的 QA + AMB `sdebench` 数字、git 历史摄取、22 智能体钩子包（`v0.9.0`）、默认开启的 `hs-rerank-1`（我们的保持选择启用）与 `hs-decide-1-flash`、默认开启的多模态 Knowledge Banks，以及默认参与排序的信念强度 |
| **Mem0**（`v2.2.1` / `ts-v3.3.1`；事实抽取器、10 个编码插件） | 在不要云 key、不要 30 天截止的编码记忆上**值得迁**；在 app 终端用户个性化上**不值得** | 零 LLM、无云 API key、没有 30 天免费档 `add` 截止（自 2026 年 10 月 26 日起，Mem0 Free 在没有 BYOK 的情况下第 30 天后停止接受 `add`）、没有 PostHog、可编辑的 git 页面、认领一次的交接、跨项目消息 | `problems_and_fixes` LLM 类目蒸馏、云用户画像、跑在同一个运行时上的 10 个编码插件目录，以及其宽泛的 app-SDK 生态（`ai-memory` 3.2/3.3.1 现在覆盖 `path_prefix` 过滤与失败工具捕获） |
| **Supermemory**（API v5、`server-v0.0.9`；托管记忆 API） | 在数据所有权与开源自托管上**值得迁**；在托管多模态第二大脑上**不值得** | git-markdown 事实来源、开源自托管服务器（`server-v0.0.9` 由非公开代码构建，默认开启遥测）、认领一次的交接、工作区/项目作用域（API v5 用单一 `/ns/{namespace}` URL 路径）、零 LLM 默认 | 逐提示词召回注入、SaaS 连接器与多模态摄取、托管托管 + SOC 2，以及跨 7 个外壳的编码插件 |
| **OpenViking**（`v0.5.6`；上下文数据库、10+ 插件） | **部分值得**：不是一个重量级 | 零 LLM 单二进制（它需要 VLM，还加了 Postgres/`pgvector`、MySQL 与 Redis 存储）、MIT 许可证（对比 AGPLv3 + 一条非 OSI 反改写 README 条款）、认领一次的交接（其 `ov-kanban` 没有认领守卫）、逐项目多用户认证 | 网关代理、Live Context `.md` MCP 挂载、`Rules (Beta)`、ACL 与用户组、VLM 抽取（`v0.5.2` 把 `working_memory` 默认关闭，向宿主拥有的压缩收敛） |
| **Cognee**（`v1.6.11`；图记忆、10+ 外壳插件） | 在文件优先零 LLM 连续性上**值得迁**；如果你需要图查询或 SaaS 连接器**不6521值得** | git-markdown 事实来源（对比 SQLite + LanceDB + LadybugDB 文件）、一个零 LLM 二进制跨 20+ 外壳、认领一次的交接、跨项目消息、多用户认证 | Anthropic 插件目录收录、经同意门控的仓库代码图索引器、本地 `recall-receipts.jsonl` 与状态行、SaaS 连接器（Drive、Gmail、Slack、Obsidian、Granola） |
| **Zep/Graphiti**（`v0.32.1` / `Konig`；时序 KG） | 在编码连续性上**值得迁**（两者都明确把自己定位在编码 CLI 之外）；在企业图查询或世界时间上**不值得** | SQLite 上的一个二进制、零 LLM、git-markdown 文件、编码外壳原生、`[llm.<task>]` 路由（3.4）与可选 `decisions-choice` 重排（3.6） | 真双时态（世界时间 vs 观察时间）、Neo4j/FalkorDB/Neptune/`RelateDriver` 上的 Cypher/BFS 查询、自定义实体/边类型、托管 Zep（`Konig`）的 Context MCP |
| **Letta / Letta Code（`v0.34.76`）/ MemOS（`v2.0.36`）** | 如果你想要 Letta Code 作为顶层编排器**不7133值得迁**；如果你直接运行外壳**值7169得** | 记忆垫在你直接运行的任何一个外壳之下（Letta Code 从上层拉起 Claude Code、Codex、Cursor 与 Antigravity CLI，默认 Letta Cloud）、零 LLM、自托管 | Letta 的反思/做梦技能、智能体自编辑 MemFS，以及外部编码工人编排 |
| **Honcho**（`v3.6.2` / `v3.7.0` tag；Plastic Labs） | **不值得：问题不同**。它建模*人*；我们记住*项目* | 如果硬拿来做编码连续性：文件优先的 git 事实、零 LLM、单二进制自托管、逐项目作用域、无强制 LLM 出站 | 用户心理学推理引擎（Deriver/Dreamer/Dialectic）、`dream_runs` 表示历史、Postgres RLS 多租户、托管云 |
| **LiquidLM**（`@liquidlm/cli` `0.1.8`；托管记忆 API） | **理由弱：干的活不同**。带多模态 RAG 的云「第二大脑」 | 数据所有权（markdown+git）、零 LLM 默认、单二进制自托管、自动钩子捕获、逐项目团队共享、无订阅开销 | 多模态摄取（video/audio/PDF/Office）、web 应用 + 有依据的聊天、托管托管、GitHub 同步连接器（其服务器闭源；CLI、SDK 与技能适配器为 MIT） |
| **Engram**（`v3.7.2`；自托管编码智能体存储） | **值得迁**，同一车道 | 手工可编辑的 git-markdown **wiki** 作为事实（对比 SQLite + 排除提示词的压缩同步分块）、自动工具观察捕获与整编（Engram 为会话绑定、提示词、子智能体交还与压缩提供钩子，但持久 `mem_*` 观察仍靠智能体自己策展）、带类型的认领一次交接接力棒（baton）、跨项目消息、OIDC/DB 认证、已发布检索数字 | Engram 可选的自托管 Go + PostgreSQL `engram cloud serve` 分块复制服务器与 `engram run -d` 守护进程 UX |
| **EverOS**（`v1.8.0` + `everos-mcp` `v0.2.0`） | 在零 LLM/单二进制/团队上**值得迁**；如果你要它的 1 位 ANN 层**不8181值得** | 零 LLM 默认（EverOS 的捕获/蒸馏要求 LLM）、一个二进制对比 Python + LanceDB、20+ 外壳生命周期捕获、带类型的交接/消息（`ai-memory` 3.2/3.4/3.7 对齐了前台嵌入槽位隔离、`[llm.<task>]` profile，以及 `[profile] do_not_record` + `profile/_do_not_record.md` + `min_sessions` 印证） | 1 位 `IVF_RQ` LanceDB 索引与可选 Milvus 后端、已发布的 QA（LoCoMo 94.61% 重评、LongMemEval-S 94.00）与吞吐（14–16 混合 RPS）基准 |
| **memU**（PyPI `memu-cli` `0.10.0`；`main` 未发布） | **部分值得**：同样的文件优先直觉，默认不同 | 默认零 LLM 的捕获/检索、一个带 Streamable HTTP MCP + 20+ 原生钩子的二进制（memU 仍没有 MCP 服务器，且 `main #808` 删除了 `memu-agent` 未知智能体检测）、git 版本化事实 | 开箱即用的 Markdown 技能蒸馏打包与托管 memu.so 云 |
| **tigerless-labs/agent-memory**（`0.1.0` badge，无发布） | 在真零 LLM 捕获、多外壳广度与服务器/团队功能上**值得迁** | 真零 LLM 捕获与摘要（其「No API key」模式把宿主 `claude -p`/`codex`/`muse`/`hermes` CLI 拉起为 headless LLM 蒸馏器）、一个 Rust 二进制对比未发布的 Python `uv` 检出、20+ 外壳对比 4 个、HTTP 服务器 + 认证 + git 提交 + 认领一次交接 + 跨项目消息 | `mem read --level outline` 标题大纲档，以及其仓库内 120 集的写作策略实验评测框架 |
| **ClickHouse Loom**（`v1.3.0`，Apache-2.0 OSS） | 在单二进制文件优先项目记忆上**值得迁**；如果你需要服务器端 AST 符号过期退休或 SQL 分析**不9170值得** | SQLite + git-markdown 事实上的一个二进制（对比 Docker + ClickHouse Keeper 租约围栏，或在 ClickHouse 前面放同步 HA Postgres）、零 LLM 会话捕获（`memory.set_from_messages` 需要 LLM key）、认领一次的交接、MCP `write_page`/`write_pages_batch`/`restore_page` 上的单调不升级 `trust_class` 加 `[retrieval] tool_result_weight = 0.85`（3.7）、没有钩子 `Read`/`Grep` 分流 | 服务器索引的符号 token 哈希过期（`fresh`/`moved`/`changed`/`missing` 带 `retire_removed`）、直接磁盘编辑上服务器强制执行的 `source_class` 下限、双人 `proposer != reviewer` 门，以及 Parquet/RAG `knowledge.synthesize` |
| **Trail-Code**（`0.30.5`，MIT；代码图 + `.trail/learnings`） | **互补**（`graft/` 代码图**或9755切换记忆半边**：首要工具不同 | 跨 20+ 外壳的自动零 LLM 运行时会话捕获（`Trail-Code` 只在被告知「save this as a learning」时才保存 learnings）、FTS5/实体/图/向量排序、认领一次的交接、跨项目消息、多用户服务器，以及作用于 `source_files` 的 `ai-memory check-diff`（3.7） | 确定性的 28 语言 tree-sitter/LSP 代码图（`graft/`）与一次性的 `trail init` PR 评审评论挖掘 |
| **Caura**（`backend-v3.56.8`；治理型机队记忆） | **不值得：买家不同**（组织规模的多智能体治理） | 如果硬拿来做单个项目：文件优先的 git 事实、零 LLM、单二进制自托管、逐项目作用域、来源 `trust_class` 门控（3.6）、无 LLM 出站 | 机队治理层（org/team/agent 作用域、四个信任层级）、带回执的跨智能体更正通知、凭据代理、实时对等协作总线 |
| **TencentDB Agent Memory**（`v2.0.4`；代理汇聚服务器） | **大多不值得：捕获模型不同** | 经钩子/MCP 捕获进你拥有的文件优先 wiki（对比 API 基础 URL 代理拦截）、零 LLM 默认（v2 中心需要 LLM）、一个二进制对比 Node 三服务技术栈、带类型的交接 | 横跨 9 个外壳的零代码代理集成、v2 逐资产访问控制、批量 `.zip` 技能导入，以及相邻的 **CodeGraph** 索引 |
| **Mem0/Zep 的 app SDK；Supermemory/OpenViking 托管产品；LiquidLM、Honcho、Caura** | 买家不同（app 个性化、托管上下文数据库 / RAG 即服务、用户建模、组织规模机队治理），这些产品**不是迁移目标**；编码插件已在上文覆盖 | 不适用 | 不适用 |

净结论：对**自托管、多外壳、团队、零 LLM、数据自有**的编码记忆用例，ai-memory 做好了基本功，还加上了他们谁都未曾完全拥有的东西，所以迁移是成立的。钩子捕获、OKF 包与 git 支撑的 markdown 现在已经很普及，而且有几款工具发布了我们没有的能力（官方插件目录收录、git 历史摄取、默认开启的本地交叉编码器、AST 符号过期退休、逐提示词召回、人工评审栈、端到端 QA 数字）。对 app/用户个性化（Mem0/Supermemory/LiquidLM）、用户建模（Honcho）、企业图查询（Zep Konig）、顶层外壳编排器（Letta Code），或满足于内建外壳存储的单人开发者，这个前提*不*成立。

## 成熟度与维护状态（截至 2026-11-30）

按 2026-11-30 的 GitHub star 排名（Letta 已退役的 V1 仓库与活跃的 `Letta Code` 仓库仍配对列出）。Hindsight（64.3k）升至第 3、超过 MemPalace（60.8k），TencentDB Agent Memory（31.3k）超过 agentmemory（30.7k），Engram（8.4k）超过 Honcho（8.3k）。完整提交日期与相邻工具见 [`research-2026-landscape.md`](/research-2026-landscape/)。

| 项目 | Star 数（约） | 最新发布 | 维护状态 |
|---|---|---|---|
| claude-mem | 120.8k | v17.1.1 (2026-11-29) | 活跃 |
| Mem0 | 69.7k | core v2.2.1 (2026-09-25)；TS v3.3.1 | 活跃 |
| Hindsight | 64.3k | v1.3.0 (2026-11-24) | 活跃 |
| MemPalace | 60.8k | v3.12.0 (2026-11-12) | 活跃 |
| OpenViking | 43.1k | v0.5.6 (2026-11-24) | 活跃 |
| Cognee | 33.7k | v1.6.11 (2026-11-26) | 活跃 |
| Zep/Graphiti | 33.2k | v0.32.1 (2026-11-24) | 活跃 |
| Supermemory | 31.9k | server-v0.0.9 (2026-10-12)；API v5 | 活跃 |
| TencentDB Agent Memory | 31.3k | v2.0.4 (2026-11-19) | 活跃 |
| agentmemory | 30.7k | v0.9.34 (2026-11-28) | 活跃 |
| Letta（V1 服务器） | 25.6k | 0.16.8，冻结 | 已退役；源码在 `archive` 分支 |
| Letta Code | 3.9k | v0.34.76 (2026-11-30) | 活跃 |
| MemoriLabs/Memori | 17.8k | v3.3.6 (2026-05-28) | 自 2026-10-03 起沉寂 |
| memvid | 17.4k | v2.0.140 (2026-05-27) | 自 2026-07-14 起无提交 |
| memU | 14.6k | PyPI `memu-cli` 0.10.0 stable | 活跃（`main` 未发布） |
| EverOS | 14.0k | v1.8.0 (2026-11-25)；`everos-mcp` v0.2.0 | 活跃 |
| MemOS | 12.5k | v2.0.36 (2026-11-09) | 活跃 |
| Trail-Code | 11.6k | npm 0.30.5 (2026-11-17) | 活跃 |
| Engram | 8.4k | v3.7.2 (2026-11-14) | 活跃 |
| Honcho | 8.3k | v3.6.2 (2026-11-23)；v3.7.0 tag | 活跃 |
| basic-memory | 4.8k | v1.0.0 (2026-10-29) | 活跃 |
| tigerless-labs/agent-memory | 4.0k | 0.1.0 badge（无发布） | 活跃（最后 push 2026-11-12） |
| mcp-memory-service | 2.2k | v13.1.0 (2026-11-27) | 活跃 |
| LangMem | 1.8k | PyPI 0.0.30 (2025-10-27) | 沉寂（只有依赖升级） |
| Caura | 0.6k | backend-v3.56.8 (2026-11-26) | 活跃 |
| ClickHouse/loom | 0.3k | v1.3.0 (2026-11-20) | 活跃 |
| LiquidLM | 闭源服务器 | `@liquidlm/cli` 0.1.8 (2026-11-14)；MIT SDK | 活跃 |

## 我们是否照抄而没有改进？——借鉴想法审计

主要发现：ai-memory **没有**生搬硬套这个领域。在它采纳的想法中，大多数达到对等或更好；例外是**范围有限但未完成的基底能力**，每一项都被刻意挡在「先用评测证明」的门后。剩下的风险是选择启用的想法保持**休眠**，因为检索评测还没有显示出足以证成默认开启的收益；下一个证据缺口是可复现的端到端 QA。

| 借鉴的想法 | 来自 | 判定 | 细节 |
|---|---|---|---|
| 本地嵌入（`all-MiniLM-L6-v2`、`multilingual-e5-small`、`bge-small-en-v1.5`） | mcp-memory-service | **更好** | 纯 Rust 的 candle（每个目标都没有 ONNX/C++）、校验和钉住、默认开启并后台补跑；3.6.0 加入 `intfloat/multilingual-e5-small`（自动 `"query: "`/`"passage: "` 前缀），3.7 加入 `BAAI/bge-small-en-v1.5`（自动 `[CLS]` 池化与查询指令，`#2571`） |
| 钩子捕获 | mcp-memory-service | **比来源更好；广度对等，边界更强** | 20+ 外壳 + 带类型的净化器边界 + 背压（backpressure）+ 3.6.0 `trust_class` 来源盖章。Hindsight `v0.9.0` 现在钩住 22 个智能体，Cognee/OpenViking/Mem0/Engram 接了 10–15+，所以我们的优势是零 LLM 捕获与净化器/出处边界，而不是原始数量 |
| 版本化的新版本取代（supersession） | agentmemory | **更好** | 并发的分歧写入会走新版本取代，而落败方保持可达（不变量 #16）；他们的做法是翻转 `isLatest` |
| 公式化的留存（衰减） | agentmemory | **更好** | 真正的 SQL 衰减数学，对比内存中 O(N²)、封顶 1000 行的 Jaccard；2.4 增加选择启用的逐层级半衰期曲线（默认恒等） |
| 逐层级留存曲线（365/180/90/30） | mcp-memory-service | **已发布（对等），默认更稳** | `[decay.half_life_days]` 逐层级（2.4，#807）：他们的形状，省略键时的默认值与旧的单 λ 逐字节一致，所以升级不会大规模驱逐 |
| 抽取式、零 LLM 压缩 | agentmemory / mcp-memory-service | **更好** | 2.4 降层（tier-down）（#808）保留 abstract+summary+正则保留 token、丢掉散文**可14020逆**（git + 新版本取代链，`restore-page`）且默认关闭 |
| 渐进披露式启动简报 + 子树前缀过滤 | OpenViking / Letta Code（MemFS） | **默认路径上更好** | SessionStart 简报给每个置顶 / `_rules/` / `_slots/` 页面一段抽取式摘录，再深入置顶与槽位页面，零 LLM 且文件优先；3.2 在 `memory_query` 上加了排序前 `path_prefix` 过滤 |
| 压缩后重定锚锚点 | OpenViking / claude-mem / Letta Code | **已发布（3.4 / 3.6.5），姿态更安全** | `GET /recap?mode=anchor` 在压缩后重新注入第一条/最新一条操作者提示词，而不接管宿主转录（OpenViking `v0.5.2` 不得不默认禁用 `working_memory` 接管），忽略 Claude Code 子智能体压缩（3.4.7），并为提示词缓存保持 OpenCode V2 `system` 逐字节不变（3.6.5） |
| 逐任务 LLM profile 与配额感知的回退 | Graphiti v0.31 / EverOS v1.7 | **已发布（3.4 / 3.5 / 3.6.4）** | `[llm.<task>]` 把每个内部工作负载路由到自己的提供方与回退链，不需要全局提供方；`llm_quota_cooldown_secs`（3.5）与配额耗尽时排队整编暂停（3.6.4）防止重试空烧 |
| 来源出处与投毒门控（`page_sources` + `trust_class` + `tool_result_weight`） | Caura / ClickHouse Loom / MemoryDojo | **已发布（3.5–3.7）** | 已整编页面记录确切的来源观察（`page_sources`），钩子入口盖上不可变 `trust_class`，仅 `tool_result` 来源不能产出 `_rules/`，`memory_patch_page` 保留来源（3.6），`restore-page` 保留 `trust_class`（3.6.7，`#2600`），3.7 在 MCP 覆盖/重建/批次之间强制单调不升级的 `trust_class`，用默认 `[retrieval] tool_result_weight = 0.85` 给 `tool_result` 页面降权，并在 `ai-memory-eval poison` 里验证遏制（`#2164`） |
| OpenAI Decisions Choice 重排器 | Graphiti v0.31 / TencentDB v2.0.3 | **已发布（3.6），选择启用** | `reranker = "decisions-choice"` 对每个符合条件的查询跑一次有界 Choice 请求，失败时保持本地 RRF 顺序 |
| 本地零 LLM 交叉编码器重排器（`hs-rerank-1`） | Hindsight v1.2 / basic-memory / agentmemory | **已发布（3.7），选择启用** | `reranker = "local"` 运行 SHA-256 钉住的 MIT `hindsight-ai/hs-rerank-1`（114M 多语言 ModernBERT），跑在 safe Candle 里（与 Python `CrossEncoder` 达到 `0.9647` / `0.0003` 对齐；Ryzen 9 7950X3D 上 10 / 20 个候选的中位 CPU 延迟 `123 ms` / `208 ms`） |
| 冷簇去重（DBSCAN，自适应 eps） | mcp-memory-service | **已发布（对等），更安全** | 2.4（#812）跑在有界冷集上（没有 O(N²)）；以**取代而非删除**的方式塌缩（不变量 #16）、保守的 eps 上限、零 LLM、默认关闭 |
| 按访问加权的留存（access boost） | mcp-memory-service | **已发布（对等+），补上了真实缺口** | 2.4（#798）把强化接进 `read_page`、相关遍历与 `explore`：每一条读取路径，节流/异步/FTS 豁免 |
| 矛盾检测（0.4–0.75 余弦带） | mcp-memory-service | **已发布（对等），仅提示** | 2.4（#814）从既有嵌入在 `memory_lint` 里浮出可能的冲突；零 LLM，从不编辑/删除/持久化一条边 |
| 新颖度优先 + 空闲/取消的做梦调度 | Honcho（Dreamer）/ Supermemory | **已发布（对等），选择启用** | 2.4（#816）空闲调度、有活动即取消、最新颖优先；默认关闭，每次运行可观察 `DreamReport`（3.4.0 加 `dropped_keep_tokens` 审计） |
| git 即快照 | agentmemory | **更好** | wiki 文件*就是*事实（可 diff），而不是一个 `state.json` 倾倒 |
| 查看器：版本 diff、会话时间线/回放、检索历史、健康 | agentmemory / Cognee | **已发布（3.0 / 3.5），按设计只读** | 带服务器端 diff 的页面历史、分页会话时间线、召回轨迹、选择启用的逐会话 `/retrievals` 历史（3.5），以及仅 root 的健康面板。浏览器编辑/遗忘维持否决（#482；经 `clippy.toml` 强制） |
| 召回追踪 / 指标 | agentmemory（经 iii 控制台 OTEL） | **已发布（3.0），形状不同** | `explain=true` 报告逐流计时，`/web/search` 渲染 RRF 贡献，仅 root 的 `/admin/metrics` 暴露不含内容的 Prometheus 计数器与直方图 |
| 默认开启认证 | agentmemory（0.9.30） | **已发布（3.0），仅限新装** | 在全新数据目录上 `init` 会创建一个仅 owner 的 root token 并要求使用它；既有安装经 `ai-memory auth enable` 选择启用 |
| 页面高于事实 / 活页面 | Hindsight | **对等**（原生） | 同一架构，文件优先对比其 Postgres 优先；`settled_first` 简报已发布 |
| 跨会话经验/抽象环节 | Letta/Hindsight/综述 | **真实存在，约对等** | ≥2 会话证据守卫是真的；该环节要求 LLM 且**默认关闭** |
| 带类型的关系边 | 图阵营 | **部分发布** | `memory_read_page include_related` 沿 `page_links` 向外走（有界 BFS，#775）。按边类型的检索**排序加权仍未做**（边类型在 `memory_query` 里仍只作解释） |
| 信念强度整编 | Hindsight / mcp-memory-service | **已发布，默认关闭（机制对等，未经证实）** | 2.4（#815）在 `page_evidence` 上计算读取时、零 LLM 的 `confidence`，可折叠进权威度——经一个**默认 0.0、按 R2 门控**的权重，带反固化守卫（`supersession` 总是胜出）。在零 LLM 语料上实测 0.000，因为只有整编写 `page_evidence` |
| LLM 合并/改写「做梦」环节 | Hindsight（Dreamer）/ Supermemory（「dreaming」） | **已发布，选择启用/关闭（机制对等，未经证实）** | 2.4（#816）经 `apply_batch` 改写冷簇，先 `dry_run`、JSON-schema 输出**从17498不删除来源**（`restore-page` 可恢复）；在显示出 R2 质量差值之前保持关闭 |
| 双时态精简版（bi-temporal-lite） | Zep/Graphiti | **按设计落后** | 仅摄取时间；世界时间有效性延后（给事实定日期需要 LLM，会破坏零 LLM 路径） |

## 既有缺口与当前状态

这本账记录早期审计要求了什么、什么已发布、什么仍开放。开放与候选条目保持为未排期的评估，直到另一次决策给它们排期。

1. **R2 可复现评测框架，已建成（#771/#772）并跑过**。它是元阻塞项：信念强度排序、带类型边的排序加权、以及一个已发布的准确率/延迟/上下文 token *三元组*，全都被挡在「用一个数字证明」之后。全集 FTS→本地三元组已于 2026-09-21 发布（[`benchmarks/retrieval-ab-r2.md`](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/retrieval-ab-r2.md)）；2026-10-12 的分解（[`benchmarks/longmemeval-s-decomposition-2026-10-12.md`](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-decomposition-2026-10-12.md)）引出了 3.0 观察流（零 LLM FTS hit@5 0.662 → 0.951，本地 0.800 → 0.945）；3.5.0 发布跑测得 hit@5 **零 LLM FTS 0.953、本地 0.940**（[`benchmarks/longmemeval-s-3.5.0-release.md`](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.5.0-release.md)）。3.3–3.7 还增加了 `coding-v1`、`abstention`、`retrieval-compare`、一个开发用 Raw-RAG 基线，以及离线 `ai-memory-eval poison`（`#2164`）。仍未跑：在 LLM 整编语料上的信念强度排序（它在零 LLM 跑里测得 0.000，因为只有整编写 `page_evidence`）、一次完整 470 问题的付费 QA 跑，以及带类型边排序加权（未构建）。
2. **零 LLM / 本地重排器（candle 交叉编码器）：3.7 以选择启用方式发布**。3.6.0 在 LLM 即评审之外加入了原生 OpenAI `decisions-choice` 重排器，3.7 加入 `reranker = "local"`（`AI_MEMORY_RERANKER=local`），由 SHA-256 钉住的 **`hindsight-ai/hs-rerank-1`**（114M，MIT，8 语言 ModernBERT）驱动、跑在 safe Candle 里，默认关闭，所以标准安装不产生 250 MB 下载。实测验证与 Python `CrossEncoder` 对齐到小数点后四位（`0.9647` vs `0.0003`），Ryzen 9 7950X3D 上 10 / 20 个候选的中位 CPU 延迟为 `123 ms` / `208 ms`。发布一次全集 470 的 LongMemEval-S A/B 跑（在 `hit@1` 与 `strict recall-all@5` 上，`--candidate-local-reranker`）仍然开放。
3. **激活休眠的基底：信念强度已接线，默认关闭（2.4，#815）**。`page_evidence` 置信度在读取时计算（零 LLM），可以经一个钳位的**默19233认 0.0** 的 `[retrieval] belief_authority_weight` 折进 `PageAuthority`，遵循 [`design-hindsight-borrowings.md`](/design-hindsight-borrowings/) §3，内置反固化守卫。它今天在 `memory_query explain` 与 `memory_status` 里以惰性方式暴露**在19286操作者设置权重之前它不会移动排序，且把它打开必须以 LLM 整编语料上的正 R2 差值为门**。3.4.0 增加了 `[retrieval] feedback_demotion` 与 `query_signal_weight`（默认都是 `0.0`），3.7 则默认启用 `[retrieval] tool_result_weight = 0.85`（`#2164`）。仍落后**带19531类型边排序加权**（边类型仍只作解释）与一个 `contradicts` *权威度*上限。
4. **把跨机器的故事讲清楚：3.0 部分完成**。`comparison.md` 的「*构造上*跨机器」指的是一台共享服务器 + 手工 git/rsync，**没有自动复制**（agentmemory 提供 P2P 原语；mcp-memory-service 有 Cloudflare/Milvus；Engram 提供自托管 Postgres `engram cloud serve`；claude-mem 卖 $12/月 Cloud Sync）。3.0 补上文件优先的答案：`ai-memory-wikisync` 伴随组件经公开 MCP 写入路径把服务器的 wiki 与一个 git 仓库双向同步，带条件写入（`expected_page_id`/`create_only`，#986）、需要 `--prefer` 的冲突、选择启用的删除传播，以及一道 `sync --check` CI 闸门。
5. **缩小与内建方案之间的安装摩擦差距：3.0–3.4 有所收窄**。对单人用户这仍是我们结构性的取舍。`install.sh`（Linux/macOS，3.0）、`install.ps1`（Windows，3.1）与 Scoop（`scoop install ai-memory`，3.4）加 `ai-memory setup` 把原生上手压到两条命令，无需 root 或管理员权限，并在检测到的智能体间接线逐用户服务条目、MCP、钩子与智能体技能（Agent Skills）。仍开放：没有 npm 包，也还没有专门的 `~/.claude/.../memory/` 内建导入器。
6. **更小的、针对具体竞争者的补齐：横跨 2.4–3.7 发布（选择启用，除 `tool_result_weight = 0.85` 外默认值逐字节不变）**：`memory_read_page include_related`/`related_depth`（#775）、`memory_query answer=true`（#782）与 `reasoning: {minimal..max}`（#783）、`memory_query pin_first` + `memory_briefing.pinned`（#780）、`memory_query include_superseded=true`（#773）、2.4 记忆老化集（[`design-memory-aging.md`](/design-memory-aging/)）、横跨全部 27 个工具的 MCP 工具行为注解、`memory_patch_page`（3.3.0）、`[llm.<task>]` 逐任务提供方/回退 profile（3.4.0）、压缩后重定锚 `GET /recap?mode=anchor`（3.4.0/3.6.5）、`source_files` + `page_sources` + 不升级 `trust_class` 出处 + `tool_result_weight`（3.4–3.7）、`ai-memory call <tool>` CLI 对等（3.5.0）、`decisions-choice` + `local`（`hs-rerank-1`）重排，以及 `multilingual-e5-small` + `bge-small-en-v1.5` 本地嵌入（3.6–3.7）**仍20500未发布：** 带类型边的**排序**加权与一个 `contradicts` 权威度上限。
7. **修正审计暴露的文档过时**（准确性，不是功能）：更早的几轮（2026-10-12、2026-10-13、2026-10-18）修正了 agentmemory 对 LongMemEval-S 的 `0.967` grep 基线、Mem0 的混合融合、OpenViking 的本地嵌入与 TrieHI 移除、Supermemory 的闭源服务器二进制、Letta 已退役的 V1 `archive` 分支、Hindsight 的 94.6% AMB 跑，以及 EverOS 的 MCP 服务器**221226026-11-30 一轮**为 `ai-memory` 3.3–3.7 更新了全部三份对比文档（`3.5.0` 的 `0.953`/`0.940` LongMemEval-S 跑、`[llm.<task>]` 路由、`source_files` + `page_sources` + 不升级 `trust_class` + `tool_result_weight`、压缩后锚点、`decisions-choice` 与 `local` `hs-rerank-1` 重排器、`multilingual-e5-small` 与 `bge-small-en-v1.5`，以及上游 OKF v0.3），并修正了过时的竞争者描述：`basic-memory` 达到 `v1.0.0` GA（交付 OKF v0.2、`as_of`、条件写入与 12 个强制 `project` 的 `bm_*` 工具）；`mcp-memory-service` `v13.1.0` 发布 `as_of` 与 `ungrounded` 标记并关闭 6 个跨存储 GHSA；`Engram` `v3.7.2` 为会话/提示词/子智能体治理增加生命周期钩子、同时保持 `mem_*` 观察由智能体策展，其 `engram cloud serve` 是自托管 Go + Postgres 而非付费 SaaS；`Cognee` `v1.6.11` 用 `LadybugDB` 替换 Kuzu 并扩展到 10+ 外壳插件；`Graphiti` `v0.32.1` 移除 Kuzu 改用 `RelateDriver` 并把 Zep 的引擎命名为 `Konig`；`Supermemory` 切到 API v5 `/ns/{namespace}`；`Mem0` 在 10 月 26 日把免费档 `add` 调用限到没有 BYOK 的 30 天；`agentmemory` `v0.9.34` 加入 Streamable HTTP MCP、64 作用域 KV 分片与其 2026-10-28 BM25 组件评测；`memU` 在 `main` 上删除了 `memu-agent`；`GibsonAI/Memori` 迁到 `MemoriLabs/Memori`；`LiquidLM` 在 CLI `0.1.8` 开放 MIT 客户端 SDK；并新增 `ClickHouse/loom`（`v1.3.0` OSS）、`Trail-Code`（`0.30.5`）与 `tigerless-labs/agent-memory`。
8. **机队规模的信任治理：相对 Caura 的真实缺口（issue #810）**。我们的多用户故事是逐项目的（「页面共享、接力棒自有」，不变量 #16），带 root→DB 用户→OIDC 认证阶梯、审计日志与来源 `trust_class` 追踪（3.6）。Caura（`backend-v3.56.8`）增加 org/team/agent 可见性作用域**四22593个跨机队信任层级**、带回执的跨智能体更正通知，以及横跨数百个智能体的安装凭据代理。这对文件优先项目记忆来说仍然偏离使命：直说就是了，不必去追机队编排。

## 缺口取舍（2026-10，2026-11-30 刷新）

2026 年 10 月与 11 月两轮在领域各处看到的能力，各附我们当前的状态。判定：**已发布（SHIPPED）****评22904估（EVALUATE，未排期）** / **先度量（MEASURE-FIRST，未排期**（22930只记录为候选，不是已承诺的计划；只有在排期并对照数字或真实需求证明后才构建）、**不做（DECLINE**（22996与目标或不变量冲突）、**已有（ALREADY**（23023今天就在产品里）。

| 领域里看到的能力 | 判定 | 原因 |
|---|---|---|
| 人工工作流操作视图（claude-mem v14–v17 的「My Work」） | 已发布（3.2） | `/web/workstreams` 向 root/操作者展示有界的 active、interrupted、completed 与空生命周期状态，不暴露检出路径、原生会话 id 或转录内容 |
| 前台查询容量与嵌入补跑隔离（EverOS v1.4.2） | 已发布（3.2），限本地推理 | 把本地文档推理限到一个槽位、同时保留一个查询槽位，把 8 worker 负载下的 p50/p95 从 74/76 ms 降到 39/51 ms |
| 结构化排序前过滤（Mem0；basic-memory v0.24/v1.0.0） | 已发布（3.2），作者除外 | `memory_query` 在每条页面排序流之前施加有界的 kind、tier、字面路径前缀与精确数组 tag 谓词。作者过滤保持延后，直到 null root/匿名归因有了明确语义 |
| 逐操作的 LLM 提供方/模型 profile 与回退（Graphiti v0.31；EverOS v1.7） | 已发布（3.2 遥测，3.4 路由） | `[llm.<task>]` 把整编、bootstrap、自动改进、经验（experience）、做梦、lint、画像、重排与查询 answer 路由到专属提供方与回退链，带 `llm_quota_cooldown_secs`（3.5）与配额耗尽暂停（3.6.4） |
| 压缩后重定锚而不接管宿主（OpenViking v0.5.2；claude-mem；Letta Code） | 已发布（3.4 / 3.6.5） | `GET /recap?mode=anchor` 在压缩后送达第一条/最新一条操作者提示词，忽略 Claude Code 子智能体压缩（3.4.7），并保持 OpenCode V2 `system` 提示词缓存（3.6.5） |
| 来源出处与投毒门控（Caura；ClickHouse Loom；MemoryDojo） | 已发布（3.5 `page_sources`，3.6–3.7 `trust_class`） | 观察携带不可变 `trust_class`；仅 `tool_result` 来源不能产出 `_rules/`；`memory_patch_page`（3.6）、`restore-page`（3.6.7，`#2600`）与 MCP 覆盖/批次（3.7）保持单调出处；`[retrieval] tool_result_weight = 0.85` 默认给 `tool_result` 页面降权，`ai-memory-eval poison` 验证遏制（`#2164`） |
| 文档抽取（basic-memory v0.24/v1.0.0；TencentDB v2.0.3；托管 API） | 已发布（3.2），作为可选伴随组件 | `ai-memory-importer` 里的有界本地 text/Markdown、文本层 PDF、DOCX、PPTX、XLSX、VTT 或 SRT 抽取（3.4.7–3.6.1 修了 OOXML）。OCR、图像、原始媒体与连接器仍在范围之外 |
| 经捕获达成的检索召回（若干工具对整段原始会话排序） | 已发布（3.0） | 观察流把零 LLM FTS hit@5 从 0.662 拉回 0.951（3.5.0：全部 470 个问题上 **0.953** FTS / **0.940** 本地） |
| OKF v0.3 一致性（`open-knowledge-format` v0.3，2026-11-18） | 已发布（3.7） | 原生 wiki 投影与 `export-okf` 产出 `okf_version: "0.3"`（向后兼容 `"0.2"` 包），保留根 `index.md` 的 `title`/`description`/`license`/`x-*` 元数据，校验 `superseded_by` 与 §6.2 目录相对路径（带 §12.1 v0.2 回退），接受裸 `YYYY-MM-DD` 日期与 `team:<id>` 行为者，并强制动态的 `verified.at >= generated.at` 信任层级时效 |
| 本地零 LLM 交叉编码器重排器（`hindsight-ai/hs-rerank-1` MIT 114M；basic-memory；agentmemory） | 已发布（3.7），选择启用 | `reranker = "local"`（别名 `hs-rerank-1`）在 safe Candle 里加载 SHA-256 钉住的 `hindsight-ai/hs-rerank-1`（`6bc7caf4`），带校准的 `[0, 1]` sigmoid 分数（`0.9647` / `0.0003` 参考对齐，Ryzen 9 7950X3D 上 10 / 20 个候选中位 CPU 延迟 `123 ms` / `208 ms`）；默认关闭 |
| `memory_lint` 里零 LLM 代码关联与 `ungrounded` 过期 + PR 前 diff 检查（ClickHouse Loom v1.3；mcp-memory-service v12.7；Trail-Code） | 已发布（3.7） | `memory_lint` 标记 `page_sources` 观察已被修剪的 `ungrounded` 已整编页面，以及 `code_stale` 的 `source_files` 漂移（本地或经交叉核对的 `POST /admin/lint`）；`GET /api/v1/source-files` 与 `ai-memory check-diff` 把变更的 git 文件与关联的 `_rules/`、`decisions/`、`gotchas/` 页面比对，无需 AST 索引器或 LLM |
| 整页覆盖上的单调 `trust_class` 不升级（ClickHouse Loom v1.3 的 `source_class`） | 已发布（3.7） | `memory_write_page`（含 `memory_restore_page`）与 `memory_write_pages_batch` 对照被取代的活跃版本、衰减/对账墓碑与被删页面审计谱系封顶 `trust_class`，使 MCP 覆盖无法提升 `tool_result` 或 `model_generated` 页面的信任类别 |
| 选择启用的紧凑 MCP 工具 profile（MemPalace 的 `/mcp/light`；agentmemory 的 `core`） | 已发布（3.7） | 选择启用的 `/mcp?profile=core`、`mcp-bridge --profile core`、`install-mcp --tool-profile core` 与 `serve --mcp-tool-profile core` 暴露 12 个日常工具（`query`、`read_page`、`recent`、`write_page`、`patch_page`、`handoff_list`、`handoff_accept`、`feedback`、`message_list`、`message_pop`、`message_send`、`message_cancel`），对未知 `?profile=` 值失败即拒（fail closed），并在运行时拒绝非核心 `tools/call` 调用 |
| `memory_write_page` 上同项目的 `similar_existing_pages` 提示（basic-memory v0.24/v1.0.0） | 已发布（3.7） | 零 LLM 的同 `(workspace_id, project_id)` 加权 BM25 提示，在新建页面时返回至多 3 个重叠的活跃持久页面（覆盖写、恢复、`sessions/*`、`profile/*` 与内部命名空间不返回），让智能体去合并或修补而不是重复建页 |
| `_profile` 的 `do_not_record` + 2 会话 `pending` 印证门（EverOS v1.7.0） | 已发布（3.7） | 服务器 `[profile] do_not_record` 门控 LLM 前的采收（harvest）与收敛，逐作用域 `profile/_do_not_record.md` 永久屏蔽匹配主题、不进摘要也不在 `share = "user"` 下跨操作者泄漏，`[profile] min_sessions`（默认 2）把项目级习惯留在 `waiting`，直到第二个会话或策展来源印证 |
| 带前台优先的公平逐项目 LLM 槽位调度 + 运行历史环（Hindsight v1.1/v1.3；mcp-memory-service v13.1） | 已发布（3.7） | `session_consolidation::claim_next` 按逐 `(workspace_id, project_id)` 轮转顺序认领任务；`LlmSlotScheduler`（`llm_max_concurrent`、`llm_max_background_per_project`）在 `max_concurrent >= 2` 时为前台 `QueryAnswer` 与 `Rerank` 调用保留一个槽位，优先派发前台等待者，并轮转排队的后台项目；`/admin/status` 与 `/web/health` 向 root 暴露 `llm_scheduler` 与一个 50 条、不含内容的 `recent_runs` 环 |
| 可逆的密钥保险库 / 钩子 Secret Sealing（OpenViking v0.5.6/`main`） | 不做 | 在记忆服务器里存可逆明文密钥，违反我们不可逆的、持久化前的密钥清洗边界（`ai-jail` 与 OS 钥匙串负责运行时密钥隔离） |
| 浏览器拉起的 headless CLI 会话续跑（claude-mem v15.19） | 不做 | 违反只读 `/web`（`clippy.toml`），并把任何回环/token 失误变成本地代码执行 |
| 可编辑的浏览器查看器（编辑 / 遗忘 / 批量遗忘） | 不做 | web UI 按设计只读（[`frontend-api.md`](/frontend-api/) §10）；变更走 MCP 与 CLI |
| 查看器读侧：版本 diff、会话时间线/回放、召回轨迹、检索历史、健康 | 已发布（3.0 / 3.5） | 带服务器端 diff 的页面历史、分页会话时间线、召回轨迹、选择启用的逐会话 `/retrievals`（3.5）、仅 root 的健康面板 |
| OTEL 追踪 / 指标 | 已发布（3.0），作为 explain 计时 + 不含内容的 Prometheus `/admin/metrics`；OTLP 导出为先度量（未排期） | 若真要排期，需要不含内容的 span 允许清单与 `cargo deny` 合规 |
| 默认开启认证 | 已发布（3.0），限新装；既有安装经 `ai-memory auth enable` 选择启用 | 为既有回环安装保持向后兼容 |
| 一条命令的安装器 / 上手 | 已发布（3.0 Linux/macOS，3.1 Windows，3.4 Scoop） | 两条命令的原生安装；没有 npm 包 |
| 多语言 README | 不做 | 产品 UI 与 24 份指南在测试守卫下支持 `pt-BR`（3.4/3.5）；多语言根 README 会烂掉 |
| 大而投机主义的工具面（默认可见 50+ 工具） | 不做 | 每个工具都在消耗提示词 token；我们默认保持 27 个工具、一个选择启用的 12 工具 `core` MCP profile（3.7），并为仅 shell 的宿主提供 `ai-memory call <tool>`（3.5） |
| 智能体之间的信号 | 已有 | 带类型的跨项目消息，恰好一次弹出（pop）与 `to_agent` 定向（3.3） |
| mesh / P2P 同步 | 已有（3.0），经 `ai-memory-wikisync` | 在文件事实之上做双向、感知冲突的 git 同步，用 `expected_page_id` 比较并交换 |
| 持久的捕获收件箱（inbox）/ 离线暂存（spool） | 已有 | 钩子暂存、`ai-memory-relay`、`ai-memory recover`、202/429 背压（backpressure） |
| 更大的捕获上限 | 保留我们的（2 KB / 16 KiB；3.5 起可配置 `assistant_excerpt_max_bytes` 至 16 KiB） | 隐私边界（不变量 6）；在分解评测里，承载已捕获文本的页面得 0.968 |
| PaaS 部署模板（Fly、Railway、Render、Coolify） | 暂不做 | 聚焦自托管二进制/Docker/Nix |
| Redis 或其他外部存储后端 | 不做 | 不变量 2 与 3（单写者 SQLite；索引在同一事务里）以及 markdown 即事实 |
| 外壳长尾（Droid、Warp、Cline、Kilo、Goose、Qwen Code、Qoder、WorkBuddy 等） | 已发布（3.3 含 Qoder，3.5 含腾讯 WorkBuddy，3.6 含托管 Gemini CLI 工作流） | 外壳暴露生命周期 API 的地方上钩子；到处都是 Streamable HTTP / stdio MCP |
| 图像 / 视觉 / 截图记忆 | 不做 | 偏离使命；净化器边界只有文本 |
| 与外壳自带 `MEMORY.md` 的双向桥 | 双向不做；单向导入评估（未排期） | 两个活的事实来源与我们的跨外壳路由规则矛盾 |
| Obsidian vault 导出 | 已有 | wiki 已经是 git 里的 markdown；把 `<data_dir>/wiki/<ws>/<project>` 当 vault 打开 |
| 导入旧转录 | 已有 | `backfill` 经 `/hook` 重放原生转录，经净化 |
| 提交 ↔ 会话关联 | 部分发布（3.4 页面上的 `source_files` + 托管运行 git 检查点）；更深的关联先度量（未排期） | 客户端校验的 `{path, commit}` 引用让服务器保持零 AST |
| 项目画像（profile）资源 | 已有 | `memory_briefing` 加跨项目画像（3.5 的 `harvest_prompts = "interactive"`；3.7 的 `do_not_record` 与 `min_sessions`） |
| 从其他工具迁移的导入器 | 已发布：agentmemory vault/export（3.0）与 claude-mem SQLite 族（3.4）；Mem0/Supermemory 按需求门控（未排期） | 导入器住在 `companions/ai-memory-importer`，从不进核心 |
| 基准严谨性 | 已发布（`strict recall-all@k` + `retrieval-compare`）；完整 470 问 QA 跑评估（未排期） | 管线与组件数字、精确 SHA-256 数据集钉住、`coding-v1`、`abstention`、CI 多证据 `fractional_recall@5` / `strict_recall_all@5`，以及 `retrieval-compare` 里成对的 `recall-all@k` 差值与多会话完成翻转都已发布（3.7）；跑完整 470 问题付费 QA 集仍未排期 |

### 推进、借鉴、忽略

2026-11-30 依据 10 月与 11 月两轮更新。3.2–3.7 已发布的条目就地标注；其余条目是**未排期的评估与借鉴候选**，不是已承诺的计划。

**2026-10-18 以来已发布：**

- 由争用探针支撑的前台本地嵌入槽位隔离（3.2；EverOS v1.4.2）。
- 经 `memory_query` 的 `path_prefix` 做子目录/子树搜索过滤（3.2；Mem0、OpenViking）。
- Claude Code（`PostToolUseFailure`，3.3.1）与 Cursor（`postToolUseFailure`，3.3.2）的失败工具捕获，呈现在会话摘要与交接里。
- 经 `[llm.<task>]` 的逐任务 LLM 提供方与回退路由，加配额冷却/暂停（3.4.0/3.5.0/3.6.4；Graphiti `LLMRuntime`、EverOS v1.7）。
- 压缩后重定锚锚点（`GET /recap?mode=anchor`，3.4.0/3.6.5）与 `page_sources` + `trust_class` 来源出处（3.5.0/3.6.0）。
- `/web` 里选择启用的逐会话检索历史（`/retrievals`，3.5.0）与 `ai-memory-importer claude-mem`（3.4.0）。
- 原生 OKF v0.3 包一致性、保留根 `index.md` 元数据、`superseded_by` / §6.2 目录相对路径解析（带 v0.2 回退）、`team:<id>` 行为者、裸 `YYYY-MM-DD` 日期，以及动态的 `verified.at >= generated.at` 信任层级时效（`open-knowledge-format` v0.3；3.7）。
- `memory_lint` / `ai-memory lint` 里零 LLM 的 `ungrounded` 与 `code_stale` 发现、`GET /api/v1/source-files`、`ai-memory check-diff`、横跨 MCP 覆盖、检查点恢复（`#2600`）与墓碑的不升级 `trust_class` 谱系封顶、默认 `[retrieval] tool_result_weight = 0.85` 降权与 `ai-memory-eval poison`（`#2164`）、`BAAI/bge-small-en-v1.5` 本地嵌入（`#2571`）、新建 `memory_write_page` 时的同项目 `similar_existing_pages` 提示、`[profile] do_not_record` + 逐作用域 `profile/_do_not_record.md` 排除加 `[profile] min_sessions` 多会话印证、公平的逐项目会话整编 + `LlmSlotScheduler` 前台优先与 50 条不含内容的 `recent_runs` 遥测、选择启用的进程内 `reranker = "local"`（safe Candle 里的 `hindsight-ai/hs-rerank-1` MIT 114M ModernBERT）加 `retrieval-compare` 里成对的 `recall-all@k` 对比与 CI 多证据召回检查，以及选择启用的 12 工具 `core` MCP profile（`/mcp?profile=core`、`mcp-bridge --profile core`、`install-mcp --tool-profile core`、`serve --mcp-tool-profile core`）带运行时对非核心工具的 `call_tool` 拒绝（ClickHouse Loom v1.3、mcp-memory-service v12.7/v13.1、Trail-Code、basic-memory v1.0.0、EverOS v1.7、Hindsight v1.3、MemPalace、agentmemory；3.7）。

**未排期的评估候选**（如果排了优先级就值得掂量的缺口或小借鉴）：

1. **全集 470 的 LongMemEval-S A/B 与端到端 QA 回执**：在全部 470 个问题上对 `hit@1` 与 `strict recall-all@5` 做带选择启用 `reranker = "local"`（`--candidate-local-reranker`）的基准，并跑出一份可复现的全集 QA 回执（Hindsight AMB `sdebench`）。
2. **更小的 UX/评测候选**继续未排期地挂账：首次运行时的零 LLM git 历史 bootstrap（Hindsight）、终端可见的简报回执 / token 成本审计（Cognee `1.8`、Letta Code）、从 `~/.claude/.../memory/` 的单向导入、只读 MCP 连接模式（OpenViking、Zep），以及把冷/被标记页面对照 `page_sources` 观察复核（Anthropic 的 dreaming）。

**忽略**（偏离使命或与不变量冲突）：消费级用户心理学建模（Honcho）、核心里的 SaaS 数据连接器、图/本体 DDL、通用看板、API 基础 URL 代理捕获、虚拟网络 RPC markdown 挂载（OpenViking Live Context）、可逆密钥保险库（OpenViking Secret Sealing）、浏览器拉起的 CLI 执行（claude-mem）、顶层外壳编排（Letta Code）、多模态/截图记忆、托管云、ClickHouse/Postgres 服务器技术栈、钩子 `Read`/`Grep` 分流（ClickHouse Loom），以及实时机队在位/唤醒总线（Caura）。逐资产 ACL（TencentDB v2、OpenViking）与跨机队信任层级（Caura）仍是刻意的范围边界。

## 结论

- **护城河是真实且经核验的**：零 LLM 默认、文件即事实（OKF v0.3，向后兼容 v0.2）、一个二进制、20+ 外壳捕获带来源 `trust_class` 追踪、认领一次交接 + 消息、项目内共享的多用户。在可运维性、数据所有权与跨智能体/团队连续性上，ai-memory 保持领先于这里审视的重叠工具。竞争者在官方插件目录收录、默认开启的本地交叉编码器（`Hindsight` 的 `hs-rerank-1`）、服务器端 AST 符号过期退休（`ClickHouse Loom`）与已发布的端到端 QA 数字上领先；上面的缺口表记录了哪些被我们不做、哪些仍是未排期候选。
- **借来的便利与老化集已发布（选择启用），3.3–3.7 补上了路由、出处、压缩与迁移缺口**。在 2.4 的检索便利与可逆记忆老化集、3.0–3.2 的只读 `/web` 视图、`/web/workstreams`、本地嵌入槽位隔离、结构化排序前过滤、两条命令的原生安装器、`ai-memory-wikisync` 与 `agentmemory`/文档导入器之外，3.3–3.7 又加入了 `memory_patch_page`、`[llm.<task>]` 逐任务提供方/回退链 + 配额暂停 + 公平的 `LlmSlotScheduler`、压缩后锚点（`GET /recap?mode=anchor`）、`source_files` + `page_sources` + 不升级 `trust_class` 投毒门控 + `[retrieval] tool_result_weight = 0.85` + `ai-memory-eval poison`、`ai-memory-importer claude-mem`、`decisions-choice` 与 `local`（`hs-rerank-1`）重排、`multilingual-e5-small` 与 `bge-small-en-v1.5` 本地嵌入、`check-diff` + `code_stale`/`ungrounded` lint，以及选择启用的逐会话 `/retrievals` 历史。
- **经捕获的检索稳在 0.953 FTS / 0.940 本地（`3.5.0`）**。3.0 观察流封住了自伤的 2.6 捕获缺口（FTS 0.662 → 0.951；`3.5.0`：全部 470 个 LongMemEval-S 问题上**零 LLM FTS 0.953****本33580地 0.940**，对比整段会话 FTS 0.972）。3.7 随产品发布选择启用的 `BAAI/bge-small-en-v1.5` 本地嵌入、`reranker = "local"`（`hs-rerank-1`）、`ai-memory-eval poison` 与成对的 `recall-all@k` 对比；仍开放的有一份已发布的全集 470 `reranker = "local"` A/B 跑、观察流开启时本地嵌入仍略低于 FTS、信念强度（`page_evidence`）已接线但默认关闭（等一个 LLM 整编评测语料），以及带类型边**排序**加权未构建。
- **迁移答案**：对自托管、多外壳、团队、零 LLM、数据自有的编码记忆用户，答案是肯定的：我们做好基本功，并加上他们在别处得不到的东西。对 app 个性化、企业图查询、顶层智能体编排器、组织级机队治理，或满足于内建外壳存储的单人开发者，答案是否定的，而且我们应该一直这么说。
