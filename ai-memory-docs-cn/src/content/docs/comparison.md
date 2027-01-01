---
title: "ai-memory 与同类工具的对比"
description: "本页面向所有正在把 ai-memory 与另一款智能体记忆工具比较、或正从其中一款迁移的人：各路线擅长什么、ai-memory 差在哪里、别人领先在哪里，以及哪些项目独立做出了与我们相同的设计选择。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/comparison.md"
---


本页面向所有正在把 ai-memory 与另一款智能体记忆工具做比较、或正从其中一款迁移的人。它力求**公平且具体**：每条路线擅长什么、ai-memory 与众不同在哪里、别人领先在哪里，以及其他项目在哪些地方独立得出了与我们相同的设计选择。其背后的详细分析见 [`research-2026-landscape.md`](/research-2026-landscape/) 与各项目的调研文档；数字来自 [`benchmarks/`](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/README.md)，可由仓库内的评测框架（harness）复现。

## 简版结论

大多数记忆工具优化的都是以下之一：抽取原子化**事实**（Mem0、LangMem）、时序**知识图谱**（Zep/Graphiti、Cognee）、智能体可自编辑的**记忆 OS**（Letta、MemOS）**上657下文数据库**（OpenViking），或者**面向编码智能体的钩子捕获**（claude-mem、MemPalace、agentmemory，以及上面大多数工具的编码插件）。ai-memory 坚持**以 git 支撑的 markdown wiki 作为事实来源，并派生出一个用于检索的索引**，从生命周期钩子自动捕获，并跨智能体与跨机器共享。

编码智能体记忆如今是这个领域 star 最多的部分，而过去让 ai-memory 与众不同的两个选择现在已经很常见：若干工具把记忆保存为 git 支撑或可编辑的 markdown（Letta、Supermemory 的 memoryrepo、OpenViking、EverOS），钩子捕获在编码插件里也已是标配。仍然让 ai-memory 与众不同的是：

- **默认零 LLM**。捕获、FTS5 + 实体 + 图检索、本地嵌入与基于规则的摘要都在**没有 API key** 的情况下工作。想要更丰富的整编可以再选择启用（opt-in）LLM；没有任何功能必须用它。
- **git 版本化的 markdown 是事实来源，不是镜像**。wiki 是纯 markdown + YAML frontmatter，一个原生的[开放知识格式（Open Knowledge Format，OKF）](/okf/)包（OKF v0.3，向后兼容 OKF v0.2）。你可以 `grep` 它、在 Obsidian 里打开它、手工编辑它，或者 `rsync` 它。SQLite 索引是派生物，可以重建。
- **认领一次（claim-once）的交接与带类型的跨项目消息**。在一个智能体里退出，在同一仓库打开另一个，你会得到一份有属主、且恰好只被认领一次的交接。项目之间还可以通过一条带类型的队列互发消息（[智能体消息](/agent-messaging/)）。
- **一个自托管二进制上的逐项目多用户认证**。认证阶梯（root → DB 用户 token → OIDC）、逐人归因、审计日志、不可变且不升级的来源 `trust_class` 追踪（默认 `[retrieval] tool_result_weight = 0.85` 降权，3.6–3.7），以及「页面按项目共享、而交接始终有属主」这一不变量。内置 SQLite 与 vendored libgit2 意味着没有外部服务；它能跑在笔记本、家庭实验室（homelab）主机或局域网服务器上，没有付费层。
- **在你已经在用的智能体外壳（harness）下捕获**。一台服务器；20 多种外壳（Claude Code、Codex、Cursor、Gemini、OpenCode、Kimi 等）写并读同一份记忆。服务器之间的复制不是自动的；3.0 起 `ai-memory-wikisync` 伴随组件在服务器的 wiki 与 git 仓库之间增加双向、感知冲突的同步。

它还发布检索数字：由仓库内的评测框架产出、带完整出处，并经随产品发布的捕获管线端到端度量。已发布的 2.6 线上，LongMemEval-S hit@5 零 LLM 为 **0.666**、默认本地嵌入为 **0.815**。3.0 的观察流（默认开启）在全部 470 个问题上把零 LLM 提到 **0.951**、本地嵌入提到 **0.945**，在同一构建上分别以观察流关闭与开启测得。3.5.0 发布跑测得 hit@5 零 LLM **0.953**、本地 **0.940**（[报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.5.0-release.md)；3.4.3 测得 0.951 与 0.943）；本地模式的逐次运行方差已发布并在 #1854 中跟踪。若跳过捕获、把每个原始会话整个索引（组件模式，仅排序），零 LLM FTS 得 0.972；[分解报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-decomposition-2026-10-12.md)解释了这一差别。

其他工具发布的数字种类各不相同。MemPalace 的 96.6% R@5（raw）与 98.4%（450 个留出问题）是纯检索指标，与我们 hit@5 在性质上最接近，但出自不同的评测框架。agentmemory 2026-10-28 的组件评测报告 BM25 在整段供给会话上 84.7% strict recall-all@5 与 96.2% any-hit@5（取代其更早的 95.2% README 头条数字），mcp-memory-service 发布 0.804 R@5。Mem0、Zep、Hindsight、EverOS、Cognee、ClickHouse Loom 与 Caura 发布端到端 QA 准确率——由一个 LLM 读取检索到的上下文、另一个 LLM 评判答案，各自带自己的阅读器与评审模型及上下文预算。这些数字与我们、也彼此之间都不可同口径比较，所以本页不做排名；[我们落后或有意不同的地方](#我们落后或有意不同的地方)下的表格列出了各自的设置。

## 按阵营对比

| 路线 | 代表 | 长处 | 相对 ai-memory 的取舍 |
|---|---|---|---|
| 编码智能体钩子捕获 | **claude-mem****M3022emPalace**、agentmemory | 为编码 CLI 调校的生命周期钩子；庞大的用户群；claude-mem v17 新增 My Work Review Stack、Deliverables 快照与原生的记忆文件夹/文件读取桥；MemPalace v3.12 新增 SQLite hallways、Antigravity explorer 与团队服务器；agentmemory v0.9.34 提供 Streamable HTTP MCP | claude-mem 对每条观察跑一个 LLM「观察者」（SQLite FTS5 + Chroma），默认捕获 WebP 截图，并售卖 $12/月的 Cloud Sync 与付费 TeamBrain；agentmemory 把状态放在 iii-engine 的 KV 存储里（跨 64 个作用域分片以适配 1 GiB 文件上限，或 Redis），只有单向 Obsidian 导出；ai-memory 则加上零 LLM 的 git-markdown 事实来源、认领一次的交接与带类型的跨项目消息 |
| 事实抽取器 | Mem0、LangMem | 便宜的个人化；Mem0 检索融合语义 + BM25 + 实体匹配，`integrations/` 带 10 个编码智能体插件目录，覆盖仓库、子目录与逐用户作用域 | 原子事实丢失关系/因果上下文（见 [TriMem](/research-2026-landscape/)）；要靠 LLM 抽取；不是文件优先；Mem0 的编码插件依赖 Mem0 Cloud——自 2026 年 10 月 26 日的 BYOK 截止起，免费档的 `add` 调用在 30 天后停止，除非挂上组织 LLM key——且要求 PostHog |
| 托管记忆 API（混合型） | **Supermemory****L3822iquidLM** | chunk-RAG + LLM 时序事实图谱 + 逐用户画像，一次查询全拿到；托管连接器（Drive/Notion/GitHub）、多模态、API v5 `/ns/{namespace}` 路由；Supermemory 的编码插件为七种外壳捕获会话轨迹，同时跳过子智能体与 headless 运行 | 云优先（最好的功能与抽取都是付费/托管）；质量路径要求 LLM；默认存储不透明。Supermemory 的 `server-v0.0.9` 自托管二进制闭源（lite 许可证，默认开启遥测）；LiquidLM 的服务器闭源且仅云（其 CLI `@liquidlm/cli` 0.1.8、SDK 与技能适配器为 MIT） |
| 用户建模／心智理论（theory-of-mind） | **Honcho**（Plastic Labs） | 由推理推导出的、关于每个「对端（peer）」随时间知道什么/相信什么的模型；围绕智能体所服务的*人*做个性化 | 是不同的问题：它记住的是*用户*，ai-memory 记住的是*项目*。不透明的 Postgres、要求 LLM（Deriver/Dreamer）、多服务技术栈；相邻（同样经 MCP/插件交付）但不是编码记忆的迁移目标。ai-memory 借走的是*便利*而不是引擎：对自身命中做选择启用的辩证式 **answer** 与 **reasoning** 层级已经随产品发布（两者默认关闭且要求 LLM） |
| 时序知识图谱 | Zep/Graphiti、Cognee | 双时态的「当时什么为真 vs 当时相信什么」；Cognee 1.6.11 新增 SaaS 连接器（Drive、Gmail、Slack、Obsidian、Granola）、一个经同意门控的代码图索引器与 10+ 外壳插件；Zep 把其专有图引擎命名为 Konig | Graphiti v0.32 移除了 Kuzu，支持 Neo4j、FalkorDB、Neptune 或内嵌 `RelateDriver`（`relate-db`），并明确把 Graphiti 与 Zep 定位在编码智能体 CLI 之外；Cognee 1.6.11 跑在内嵌 SQLite + LanceDB + LadybugDB 文件上（配 `pplx-embed-v1-0.6b` 本地向量），可以不用 LLM key 启动。两者中记忆都活在数据库文件里，而不是 git 版本化的 markdown。ai-memory 在 SQLite 上提供**双时态精简版（bi-temporal-lite**（4910[`temporal.md`](/temporal/)）+ 带类型的边（[`typed-edges.md`](/typed-edges/)）来覆盖有用的那部分 |
| 记忆 OS／自编辑 | Letta（现为 Letta Code）、MemOS、MIRIX | 智能体自己策展分层的记忆；Letta 的记忆是一个 markdown 文件的 git 仓库、带 `MEMORY.md` 索引，由反思/做梦技能撰写，Letta Code v0.34.76 会把 Claude Code、Codex、Cursor 与 Antigravity CLI 作为外部编码工人（worker）拉起 | 自编辑费 token；Letta 的 V1 服务器已退役，Letta Code 从上层编排各外壳（默认走 Letta Cloud），而 ai-memory 垫在你直接运行的任何一个外壳之下 |
| 上下文数据库 | **OpenViking**（ByteDance） | 渐进式 L0/L1/L2 加载；带子树过滤的全局召回 + 重排；可编辑的 markdown 记忆；10+ 编码/智能体集成；Live Context `.md` MCP 挂载、`Rules (Beta)` 与一个网关代理（`working_memory` 自 v0.5.2 起默认关闭） | 需要 VLM（Ollama 可用）；嵌入默认本地；沉重的多后端 Python+Rust 技术栈（Postgres/`pgvector`、MySQL、Redis）；AGPLv3 `LICENSE` 加上 README 里一条非 OSI 的反改写/反翻译条款；其 `ov-kanban` 任务交接没有认领一次的守卫 |
| 有论文背书的页面 | **Hindsight**（Vectorize） | 智能体启动即用的「心智模型」（`Pages`）；信念强度整编；开放权重的 `hs-rerank-1`（MIT，114M 默认重排器）与 `hs-decide-1-flash`；22 个编码智能体的钩子（`v0.9.0`）、OKF `Observation Tree` 投影与默认开启的多模态 Knowledge Banks | OSS 版主存是 Postgres/Oracle 23ai（云版是专有 Rust Memlake）；需要 LLM（经 Ollama/llama.cpp 本地、订阅或 Hindsight Inference）；`Pages` 与 OKF 树是数据库的生成投影，而不是 git 版本化的事实。ai-memory 在零 LLM、文件优先的内核之上提供信念强度 `confidence` + 选择启用的 LLM「做梦（dream）」改写 |
| 事实行存储 + 钩子捕获 | doobidoo/mcp-memory-service | SQLite(+vec)、本地 ONNX 嵌入/重排/NLI、钩子捕获 + 标签轮询收件箱（inbox）、`as_of` 时间查询、`ungrounded` 来源删除标记、单向 vault 导出、已发布数字 | 它存事实行的地方，正是 ai-memory 存 git 版本化 wiki **页面**的地方；它在共享表上事后补装逐存储作用域（v12.3–v13.0 关闭了 6 个 GHSA），而 ai-memory 的每一行都以 `(workspace_id, project_id, path)` 为键 |
| 平台原生 | Claude Code auto-memory、Codex CLI 与 Gemini CLI 本地记忆 | 零安装，内置于宿主 CLI | 机器本地、**无同步**、单智能体孤岛（Cursor 在 v2.1.x 移除了其自动 Memories beta，改用显式规则与 `AGENTS.md`）、没有跨外壳的工具生命周期存储、没有团队共享 |
| **文件优先 wiki（ai-memory）** | ai-memory、basic-memory、OKF | 人可编辑的 markdown 事实 + 派生索引；跨智能体；零 LLM 默认，本地 `hs-rerank-1` 交叉编码器重排选择启用；ai-memory 产出 OKF v0.3（向后兼容 v0.2）；`basic-memory` v1.0.0 GA 统一了 12 个 `bm_*` 工具（强制 `project`）、条件写入、`as_of` 与 OKF v0.2 | 本地交叉编码器重排器是选择启用而非默认开启；LLM 可选意味着没有 VLM 事实抽取的精细度 |
| 文件优先 wiki（倾向 LLM） | **memU****E6895verOS****t6906igerless-labs/agent-memory** | markdown 事实来源 + 派生 SQLite(+LanceDB/FastEmbed) 索引；离线整编与技能蒸馏；EverOS v1.8.0 提供 1 位 `IVF_RQ` 向量、`everos-mcp` v0.2.0 与吞吐/QA 基准 | 捕获/蒸馏要求 LLM（`tigerless-labs/agent-memory` 拉起宿主的 `claude -p`/`codex`/`muse`/`hermes` CLI 来代替 API key）；Python 技术栈 vs 一个零 LLM 二进制；memU 没有 MCP 服务器，并在 `main` 上删除了 `memu-agent` |
| 自托管编码智能体存储 | **Engram** | 单个 Go 二进制、SQLite+FTS5、跨 Claude Code/Codex/OpenCode/Pi 的生命周期钩子（会话绑定、提示词捕获、子智能体交还、压缩）、`org` 作用域、`mem_session_summary` 交接、排除提示词的 git 分块同步、可选自托管 Postgres `engram cloud serve` | 持久的 `mem_*` 观察仍靠智能体自己策展（没有原生的内建工具调用捕获），事实是 SQLite + 压缩同步分块，而不是一份手工可编辑的 git-markdown wiki 配带类型的认领一次交接接力棒（baton）与跨项目消息 |
| 代码关联的共享记忆 | **ClickHouse Loom****T7591rail-Code** | `ClickHouse/loom` v1.3.0（Apache-2.0 OSS）把记忆关联到符号 token 哈希（`fresh`/`moved`/`changed`/`missing`），强制单调 `source_class` 出处，并导出 OKF v0.2 包；`Trail-Code`（`0.30.5`，MIT）把 28 语言的 tree-sitter 代码图与 git 提交的 `.trail/learnings/*.md` 笔记配对 | Loom 需要 Docker + ClickHouse Keeper 租约（lease）（或在 ClickHouse 前面放同步 HA Postgres）以及一个用于会话抽取的 LLM key；Trail-Code 运行时从不自动捕获会话，learnings 之上没有 FTS/向量检索，也没有交接接力棒；ai-memory 保持为单个 SQLite + git-markdown 二进制，客户端校验的 `source_files` 引用由 `ai-memory lint`（`code_stale`）与 `ai-memory check-diff` 呈现 |
| 治理型多智能体／机队记忆 | **Caura** | 共享机队记忆（`backend-v3.56.8`）：agent/team/org 可见性作用域、四个信任层级、审计日志、PII 标记、矛盾/新版本取代（supersession）、交接接力棒与跨智能体更正通知 | 机队治理优先，架在 Postgres+pgvector 上（LLM 抽取），有托管选项；ai-memory 优化的是单个项目的 git 支撑 wiki——「页面共享、接力棒自有」加来源 `trust_class` 追踪——而不是组织规模的机队治理 |
| 共享记忆服务器（代理汇聚） | **TencentDB Agent Memory** | 一个代理挡在九种外壳前面（v2.0.4 加入 OpenCode 与 Pi），把聊天/文档/代码蒸馏成 Chat Memory / Skill / Wiki / CodeGraph 资产，带逐资产访问控制与按事件时间戳排序的 L2 整编 | 是代理基础 URL 拦截，而不是 MCP 或 OS 生命周期钩子；v2 中心需要 LLM；不需要任何腾讯 DB 产品（默认 SQLite），以 Node 三服务技术栈运行，而不是一个文件优先二进制 |

## 成熟度与维护状态

这是一个拥挤且快速演进的领域，这里比较的工具几乎全部在活跃维护。截至 2026-11-30，下表所有活跃条目都在 11 月有过提交或发布，表中点名的沉寂项目除外。Letta 的原版服务器已退役（其工作在 Letta Code 中延续），其 GitHub 仓库仍是一个活跃的重定向仓库，旧源码放在 `archive` 分支上。`GibsonAI/Memori` 已迁到 `MemoriLabs/Memori`，自 2026-10-03 起沉寂；memvid 自 2026-07-14 起没有提交。编码智能体记忆领跑 star 榜：claude-mem 第一（120.8k），Hindsight 升至第三（64.3k）超过 MemPalace（60.8k），TencentDB Agent Memory（31.3k）超过 agentmemory（30.7k），Engram（8.4k）超过 Honcho（8.3k）。本轮有三个 2026 年末新面孔加入表格：Trail-Code（11.6k）、`tigerless-labs/agent-memory`（4.0k）与刚公开的 `ClickHouse/loom` OSS 仓库（0.3k）。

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

相邻工具，但不是记忆系统：ECC（约 313.4k，智能体外壳工作流 OS）、codebase-memory-mcp（约 49.4k，代码图）、context-mode（约 34.6k，靠一个钩子喂给的逐项目 SQLite FTS5 存储在压缩后幸存；README 现在也推销一个付费托管的 Context Mode Gateway）、qmd（约 31.7k，markdown 搜索）、beads（约 29.3k，带 `bd remember` 的 issue 跟踪器）以及 xerj（约 22.9k，带一层薄 `/_memory/{ns}` 索引包装的 Rust 搜索引擎）。

完整数字、来源与逐工具的注意事项见 [`research-2026-landscape.md`](/research-2026-landscape/)。

## 领域如何印证这条路线

其他项目建立在不同基底上，却独立得出了 ai-memory 的核心设计选择：

- **OKF 把文件优先标准化**。[开放知识格式（Open Knowledge Format）](/okf/)（2026 年 6 月；2026-11-18 随 OKF v0.3 落户 `open-knowledge-format/open-knowledge-format`）——markdown + YAML frontmatter、每文件一个概念、没有运行时——已成为智能体记忆的互操作层：`basic-memory`、Hindsight 与 `ClickHouse/loom` 都在 2026 年末发布了 OKF v0.2 导出或校验。ai-memory 的 wiki 是一个原生 OKF v0.3 包（向后兼容 OKF v0.2）。
- **Letta 把记忆搬进了 git 支撑的 markdown**。自 2026 年 2 月（「context repositories」）起，每个 Letta 智能体的记忆都是一个 markdown 文件的 git 仓库，带 YAML frontmatter 与 `MEMORY.md` 索引，默认没有向量索引。这正是 ai-memory 的基底，只不过在 Letta 自己的外壳之内。
- **Hindsight 的论文支持页面而非事实**。一个架在不同基底上的竞争者（Postgres、LLM 在回路中）把其最高层级做成「心智模型」（`Pages`）：由后台进程改写、智能体启动即用的活 markdown 页面。这就是 ai-memory 的 `wiki/` + [自动改进循环](/auto-improvement-loop/)换了名字，背后是 arXiv:2512.12818。
- **OpenViking 用文档记忆 + 整编循环**。ByteDance 的这个新入局者把文档/目录作用域的记忆存成可编辑 markdown（不是原子事实），配一个后台抽取/合并 pass 与一个「编译」成 wiki 的步骤。这与 ai-memory 的整编同形，只是起点要求 VLM。
- **钩子捕获已成标配**。claude-mem、MemPalace、Mem0、Supermemory、Hindsight、OpenViking、Cognee、Engram 与 ClickHouse Loom 现在都把编码会话经外壳生命周期钩子接进来。
- **文献支持这一点**。TriMem（arXiv:2605.19952）论证文档/页面/叙事层级胜过原子事实存储；Storage→Reflection→Experience 综述（arXiv:2605.06716）把跨轨迹抽象列为前沿，正是 ai-memory 的[经验环节（experience pass）](/experience/)所瞄准的；MemoryTax（arXiv:2610.29823）表明，一旦把摄取成本与抽取错误计入，有损的 LLM 事实抽取管线可能落后于结构化的原始证据检索；Bemula（arXiv:2610.18052）、MemUse（arXiv:2611.01718）与 MemoryDojo（arXiv:2611.09721）分别形式化了遗忘、轨迹级即用效用与跨会话投毒防御。

ai-memory 也**把那些可借鉴的想法真正发布了出来**，而不只是把它们编目收藏：带类型的关系边、带 `as_of` 查询的摄取时间有效性、默认即用的本地（无 key）嵌入，以及跨会话抽象环节，今天都在产品里。2.4 线增加了五个检索便利，每一个都**选择启用、默认值逐字节不变**：有界的相关页面图遍历（`memory_read_page include_related`，basic-memory/LiquidLM）、对命中做选择启用的辩证式 **answer** 与 **reasoning** 层级（Honcho，两者都要求 LLM 且默认关闭）**先12805置顶再检索**（pin-before-search）契约（`memory_query pin_first` + 一份置顶的常驻上下文简报，LiquidLM），以及作用于新版本取代链的**显示已取代**（show-superseded）检索开关。

2.4 线还以 ai-memory 自己的零 LLM、文件优先方式，补上了大部分**记忆老化**缺口（领域趋同的衰减、压缩与整编机制；权威设计记录见 [`design-memory-aging.md`](/design-memory-aging/)）：

- **逐层级衰减曲线**（mcp-memory-service 的 365/180/90/30 形状）：单一全局半衰期（half-life）现在是可调的逐层级 `[decay.half_life_days]` 表。默认是恒等映射，所以升级不会改变任何得分。
- **冷情节性页面的抽取式降层（tier-down**（13222agentmemory 与 mcp-memory-service 把抽取式、零 LLM 压缩作为默认）：ai-memory 不驱逐冷页面，而是可以把它压缩成它的 abstract、一份 summary 与一组正则挖掘的保留 token 集（路径、URL、代码片段、错误码），丢掉散文正文。这经 git + 新版本取代链是可逆的。
- **冷簇去重**（mcp-memory-service 的 DBSCAN）：近似重复的冷情节性页面聚成簇（对已存储嵌入做自适应 eps 的 DBSCAN）并塌缩成一个幸存者。其余页面被新版本取代，从不删除。
- **零 LLM 矛盾标记**（mcp-memory-service 的 0.4–0.75 余弦带）：`memory_lint` 现在会从既有嵌入中浮出可能冲突的页面，仅作提示。
- **按访问加权的留存**（mcp-memory-service 的 access boost）：人打开、搜索或经链接图到达的页面，会像一次搜索命中那样抵抗衰减，现在作用于*每一条*读取路径。
- **信念强度置信度**（Hindsight、mcp-memory-service）：每页一个读取时、零 LLM 的 `confidence`（跨会话广度、新近度、活跃 `contradicts` 计数），在 `memory_query explain` 与 `memory_status` 中可见。
- **选择启用的 LLM「做梦（dream）」环节**（Hindsight 的 Dreamer、Honcho 的 Dreamer、Supermemory 的「dreaming」）：空闲时调度、有活动即取消、以新颖度优先的方式跨会话改写/合并冷簇。

其中两项——折叠进排序的信念强度与做梦环节——只在配置了提供方（provider）且操作者选择启用时才改变行为，而且两者都**默认关闭，且在可以改为默认开启之前必须先过一次召回评测**。还没有任何评测显示出增益（零 LLM 基准语料没有可供信念强度作用的整编证据），所以 ai-memory 主张的是*机制对等，而不是实测的质量提升*：代码随产品发布，但处于关闭状态。这里的其他一切零 LLM、可逆，且在操作者打开之前默认关闭。

## 从另一款工具迁来？

每一条都列出迁移后你得到什么、放弃什么。某款工具有的而 ai-memory 没有的东西，会点名。

- **从 claude-mem 迁来：** 自动钩子捕获与渐进式搜索都保留。你得到零 LLM 捕获（claude-mem 对每条观察都跑一个 LLM「观察者」）、以 git 版本化 markdown 为事实来源（而不是 SQLite + Chroma）、纯文本的隐私边界（claude-mem v15.12+ 默认捕获 WebP 截图）、20 多种外壳下的同一份记忆、认领一次的交接、跨项目消息，以及不需要付费 Cloud Sync（$12/月）或 TeamBrain 的逐项目多用户认证。（claude-mem v15.15 已收回并移除其早先未经测量的 token 节省标头。）你放弃它的 3 步 `Smart` `mem-search` 工作流、原生的记忆文件夹与文件读取桥，以及 v17 的 My Work Review Stack、Deliverables 快照与浏览器会话续跑（`/web/workstreams` 按设计保持只读）。可选的 `ai-memory-importer claude-mem` 命令可以把受支持的本地 claude-mem SQLite schema 族规划迁移或实际迁移进显式映射的既有项目；敏感行被排除，实盘写入使用有界原子批次。
- **从 MemPalace 迁来：** Claude Code、Codex 与 Cursor 的钩子捕获和共享服务器都保留（如今两者都走 Streamable HTTP）。你得到以 git 版本化 markdown 页面为事实来源（对比 ChromaDB + `hallways.sqlite3` + `drawer_revisions.jsonl`）、编译好的原生钩子（没有 Python `cwd` 隐患）、认领一次的交接、带类型的跨项目消息，以及认证阶梯。你放弃它的时序图与 Antigravity Aux Pane explorer（`develop` 增加了一个 3 工具的 `/mcp/light` 端点；`ai-memory` 提供选择启用的 12 工具 `/mcp?profile=core`、`mcp-bridge --profile core` 与 `install-mcp --tool-profile core` profile，运行时对非核心工具的 `tools/call` 拒绝应答）。它的 96.6% / 98.4% R@5 与我们的 hit@5 都是纯检索指标、出自不同外壳，所以哪个数字都不能用来给工具排名。
- **从 agentmemory 迁来：** 编码智能体的自动钩子捕获、Streamable HTTP MCP（`2026-07-28`）与默认无 key 运行都保留。你得到以 git 中的 markdown 为事实来源（agentmemory v0.9.34 把状态放在 iii-engine 的 KV 存储里，把图索引跨 64 个作用域分片以适配 1 GiB 文件上限，或 Redis，只有单向 Obsidian 导出）、无需 LLM key 的会话摘要与交接（agentmemory 的 summarize 步骤在没有任何显式提供方时什么都不做）、一个进程而不是 Node worker 加 iii-engine 二进制、带对抗性测试的工作区/项目隔离、DB token 与 OIDC 的逐用户认证、认领一次的交接与跨项目消息、有守卫的备份/恢复/清除，以及 Elastic License 之下无运行时依赖（iii-engine 的引擎是 ELv2）。你放弃在浏览器里编辑与遗忘记忆（3.0+ 的 web UI 增加了带 diff 的页面历史、会话时间线、召回轨迹、逐会话检索历史与健康面板，同时按设计保持只读）、iii 控制台的 OpenTelemetry 追踪（ai-memory 在 `explain=true` 里有逐流计时，另有仅 root 可见的 Prometheus `/admin/metrics`）、它的协作工具（租约、动作、例程、信号、哨兵，横跨 54 个默认工具）、mesh 同步（最接近的等价物是基于 git 的 `ai-memory-wikisync` 伴随组件）、图像记忆、双向 Claude `MEMORY.md` 桥、PaaS 部署模板，以及 npm 包（ai-memory 在 Linux、macOS 与 Windows 上经 `install.sh` 或 `install.ps1` 加 `ai-memory setup` 两步命令原生安装，没有 `npx` 路线）。两者都带选择启用的本地交叉编码器重排器。它 2026-10-28 的 BM25 组件评测（84.7% strict recall-all@5、96.2% any-hit@5）与我们的管线数字不可同口径比较。要搬数据，`ai-memory-importer` 伴随组件读取 agentmemory 的 Obsidian vault（`agentmemory-vault`）或其 `ExportData` JSON（`agentmemory-export`），`ai-memory doctor` 会标出遗留的 agentmemory MCP 条目与规则文件指引块；见[来自 agentmemory](/cookbook/#来自-agentmemory)。
- **从 Mem0 或事实抽取器迁来：** 自动捕获保留，同时记忆被整编成可打开、可编辑的**页面**，而不是不透明的事实行。两者都融合词汇与语义检索（Mem0 组合语义、BM25 与实体匹配；ai-memory 融合 FTS + 实体 + 图 + 本地向量）。你得到无需云 API key 的捕获与检索、没有 30 天免费档 `add` 截止（自 2026 年 10 月 26 日起，Mem0 的 Free 计划在第 30 天后停止接受新 `add` 调用，除非在 Mem0 Cloud 挂上组织 BYOK LLM key）、没有 PostHog 遥测，外加交接与跨项目消息。（ai-memory 3.3.1+ 也捕获失败的 Claude Code 与 Cursor 工具调用，3.2+ 支持按 `path_prefix` 过滤。）你放弃 Mem0 的 `problems_and_fixes` LLM 类目蒸馏、它的云用户画像，以及它的宽泛 app-SDK 生态（连同其 10 个编码智能体插件目录）。
- **从 Zep/Graphiti 迁来：** 你在一个二进制里得到双时态精简版（bi-temporal-lite）（`as_of`、按版本过滤的检索）、带类型的边、`[llm.<task>]` 逐任务路由（3.4）与可选的 `decisions-choice` 重排器（3.6），而不必立起 Neo4j、FalkorDB、Neptune 或 Graphiti v0.32 的内嵌 `RelateDriver`（Kuzu 已移除）。Graphiti 与 Zep（`Konig`）明确把自己定位在编码智能体 CLI 之外。你放弃真正的世界时间有效性、Cypher/BFS 图查询、自定义实体/边类型，以及托管 Zep 带逐用户 OIDC 登录与写入急停开关的 Context MCP 服务器。
- **从 Cognee 迁来：** 你得到以 git 版本化 markdown 为事实来源（Cognee 1.6.11 把记忆放在 SQLite + LanceDB + LadybugDB 文件里，替换已归档的 Kuzu）、一个零 LLM 二进制上的 20 多种外壳、认领一次的交接、跨项目消息与逐项目多用户认证。你放弃它的 SaaS 连接器（Drive、Gmail、Slack、Obsidian、Granola）、经同意门控的仓库代码图索引器、其 Claude Code 插件里逐提示词的 `recall-receipts.jsonl` 与状态行（`cognee-integrations` 覆盖 10+ 外壳），以及它在 Anthropic 官方插件目录里的收录。
- **从 Letta 或 Letta Code 迁来：** 两者都把记忆保存为 git 版本化 markdown 文件。差别在架构方向：Letta Code（`v0.34.76`）充当顶层编排器，围绕一个 Letta 智能体的 MemFS 仓库把 Claude Code、Codex、Cursor 与 Antigravity CLI 拉起为外部编码工人（默认后端是 Letta Cloud）；而 ai-memory 垫在你直接运行的任何一个外壳之下，默认零 LLM 且自托管。你放弃 Letta 的反思/做梦技能、智能体自编辑记忆与外部工人编排。
- **从 Claude Code 内建记忆（或 Codex / Gemini CLI 本地记忆）迁来：** 同样的「记住我的项目」便利，但跨机器、跨智能体同步，可检索、可供团队使用，并捕获工具生命周期——而原生外壳记忆仍是机器本地的单智能体孤岛。
- **从 basic-memory（`v1.0.0` GA）迁来：** 两者都用文件优先的 Markdown + OKF（ai-memory 以 v0.2 兼容为目标对齐 OKF v0.3；basic-memory 交付 OKF v0.2）、条件写入、创建时的同项目重叠提示（`memory_write_page` / `bm_write` 上的 `similar_existing_pages`）、`as_of` 时间读取、结构化过滤，以及 1:1 的 CLI 工具调用（`bm tool` / `ai-memory call`）。你得到自动的 20+ 外壳生命周期钩子捕获与托管工作流（workstream）（无需手工 `bm_write` 仪式）、一个自包含 Rust 二进制（无需 Python 运行时）、git 提交的新版本取代历史、认领一次的交接、跨项目消息、无需 Cloud 层的自托管多用户认证，以及已发布的检索基准。两者都提供本地零成本重排（ai-memory 里是 `reranker = "local"`，默认关闭）；你放弃 `bm_man` 工具手册页、实时的 Cloud 团队共编，以及 `main` 分支上经 MCP 服务的技能。
- **从 mcp-memory-service（`v13.1.0`）迁来：** 切换的本质是从事实行到 git 版本化 wiki 页面（人可编辑的 markdown 事实，对比其 `v12.8` 的单向 Obsidian 实体 vault 导出）、带类型的认领一次交接，以及带类型的跨项目[智能体消息](/agent-messaging/)（对比其标签轮询钩子收件箱），背后是构造层面的 `(workspace_id, project_id, path)` 隔离（`mcp-memory-service` 在补装存储作用域期间不得不在 `v12.3`–`v13.0` 里关闭 6 个跨存储 GHSA）。两者现在都支持 `as_of` 时点查询。在老化方面你保留逐层级衰减曲线、抽取式压缩、DBSCAN 冷簇去重、访问加权与 0.4–0.75 带的矛盾检测，且都**默认零 LLM、可逆**（`restore-page`）**默18977认关闭**（当所有 `page_sources` 观察被修剪后，`memory_lint` 还会标记 `ungrounded` 的已整编页面）；你放弃它的 Cloudflare/Milvus 同步、运行时自定义本体 DDL 与 ONNX DeBERTa NLI。
- **从 Supermemory 或 LiquidLM（托管记忆 API）迁来：** 你用云保险库与托管多模态 RAG 服务，换成一个自包含二进制：记忆活在你拥有的 git 版本化 markdown 里，默认零 LLM 即可工作。Supermemory 的 API v5 按 `/ns/{namespace}` URL 路径路由，其编码插件跨七种外壳捕获会话轨迹（默认跳过子智能体与 headless 运行），其 `server-v0.0.9` 自托管二进制仍闭源；LiquidLM 的云服务器同样闭源，而其 CLI（`@liquidlm/cli` 0.1.8）、SDK 与带校验和守护的技能适配器是 MIT。你放弃它们的多模态摄取（video/audio/PDF/Office）、消费级 web 应用 + 有依据的聊天、托管托管，以及 Supermemory 的逐提示词召回注入；你得到数据所有权、无强制 API 开销、离线运行、认领一次的交接、逐项目团队共享，以及选择启用的先置顶再检索与相关页面图遍历。两者干的活不同：它们造一个通用的「第二大脑」，而 ai-memory 记住的是*这个仓库*。
- **从 Hindsight（`v1.3.0`）迁来：** 你用需要 LLM 的 Python + Postgres/Oracle 23ai 服务（或 Hindsight Cloud 里的专有 Rust Memlake），换成一个自包含二进制——默认零 LLM 运行，记忆以 git 版本化 markdown 为事实来源（Hindsight 的 `Pages` 与 `v1.2.2` OKF `Observation Tree` 是数据库的投影）。整编形状在 2.4 随产品发布（`confidence` + 选择启用的「做梦」改写，从不删除来源，默认关闭且过评测门控）。两者都在一个仓库里跨编码智能体共享记忆。你放弃它的 git 历史摄取、其 22 智能体钩子包（`v0.9.0`）、默认开启的 `hs-rerank-1` 重排（ai-memory 经 `reranker = "local"` 以选择启用方式带 `hs-rerank-1`，默认启动不下载任何东西）与 `hs-decide-1-flash` 决策模型、默认开启的多模态 Knowledge Banks，以及已发布的 QA / `sdebench` 基准。
- **从 OpenViking（`v0.5.6`）迁来：** 你用在 AGPLv3 之下、带一条非 OSI 反改写 README 条款、需要 VLM 的多后端 Python+Rust 技术栈（Postgres/`pgvector`、MySQL、Redis），换成 MIT 之下的零 LLM 单二进制。OpenViking 的 L0/L1/L2 渐进层级对应 ai-memory 的抽取式降层与启动简报，OpenViking `v0.5.2` 在宿主压缩摩擦之后把 `working_memory` 默认关闭，这与 ai-memory 轻量的压缩后锚点（post-compaction anchor）（`3.4.0`）相呼应。你得到认领一次的交接（其 `ov-kanban` 没有认领守卫）与逐项目多用户认证；你放弃 VLM 抽取、Live Context `.md` MCP 挂载、ACL 用户组与其网关代理。
- **从 Engram（`v3.7.2`，自托管编码智能体存储）迁来：** 两者都是单二进制、SQLite+FTS5、项目/工作区作用域且无 key。Engram 现在为会话绑定、提示词捕获、被动子智能体交还与压缩提供跨 Claude Code、Codex、OpenCode 与 Pi 的生命周期钩子，但持久观察仍依赖智能体的 `mem_*` 调用（没有原生的内建工具调用捕获），事实仍是 SQLite + 排除提示词的压缩 git 分块。迁移到 ai-memory 就切换为自动工具观察捕获，整编进一份手工可编辑的 git-markdown **wiki**，外加带类型的认领一次交接接力棒、跨项目消息、OIDC/DB 多用户认证与已发布的检索数字；你放弃 Engram 可选的自托管 Go + Postgres `engram cloud serve` 分块复制服务器。
- **从 memU、EverOS 或 `tigerless-labs/agent-memory`（文件优先、倾向 LLM）迁来：** markdown 事实来源保留，同时 ai-memory 的核心捕获、检索与摘要在**一个二进制里默认零 LLM** 运行，而不是要求一个 LLM 提供方（`EverOS`、`memU`），也不是把宿主 CLI（`claude -p`/`codex`/`muse`/`hermes`）拉起为 headless 蒸馏器（`tigerless-labs/agent-memory`），更不用跑一个 Python 技术栈。ai-memory 对齐了 EverOS 的前台/后台本地嵌入槽位拆分（`3.2`）、`[llm.<task>]` 逐任务路由（`3.4`），以及 `do_not_record` 排除加多会话画像印证（`3.7`）。你放弃 memU 的开箱即用技能蒸馏打包与 memu.so 云（注意 memU 在 `main` 上删除了 `memu-agent`，而 PyPI `memu-cli 0.10.0` 仍是最新稳定版且没有 MCP 服务器），以及 EverOS `v1.8.0` 的 1 位 `IVF_RQ` LanceDB 索引、可选 Milvus 后端与已发布的端到端 QA 与吞吐基准。
- **从 ClickHouse Loom（`v1.3.0`）或 Trail-Code（`0.30.5`）（代码关联记忆）迁来：** `ClickHouse/loom`（Apache-2.0 OSS）追踪符号 token 哈希的过期（`fresh`/`moved`/`changed`/`missing`）与单调 `source_class` 出处，但需要 Docker + ClickHouse Keeper 租约（或在 ClickHouse 前面放同步 HA Postgres）以及一个用于会话事实抽取的 LLM key；`Trail-Code` 把 28 语言 tree-sitter 代码图（`graft/`）与手工 git 提交的 `.trail/learnings/*.md` 笔记（「把这个存成一条 learning」）配对，没有运行时会话捕获、learnings 之上的 FTS/向量检索或交接。ai-memory 让 git 支撑的 Markdown 作为活存储待在一个 SQLite 二进制里，跨 20+ 外壳零 LLM 捕获会话，盖上不升级的来源 `trust_class`（默认 `[retrieval] tool_result_weight = 0.85` 降权，并经 `ai-memory-eval poison` 验证，`3.6`–`3.7`、`#2164`），并记录可选的客户端校验 `source_files: [{path, commit}]`（`3.4`），由 `ai-memory lint`（`code_stale`）与 `ai-memory check-diff`（`3.7`）呈现，而不做服务器端 AST 符号索引。
- **从 Caura（`backend-v3.56.8`，治理型多智能体机队记忆）迁来：** 买家不同。Caura 在 Postgres+pgvector 上（LLM 抽取）优化组织规模的机队治理（agent/team/org 可见性作用域、四个信任层级、审计日志、PII 标记，加上 11 月新增的交接接力棒与跨智能体更正通知）。ai-memory 在*项目*作用域分享多智能体/多用户目标（「页面共享、接力棒自有」，不变量 #16），带自托管认证阶梯、审计日志、不升级的来源 `trust_class` 门控与默认 `[retrieval] tool_result_weight = 0.85` 降权（`3.6`–`3.7`），没有机队范围的信任层级。如果你需要横跨数百个智能体的跨机队治理，用 Caura；如果你要文件优先、零 LLM、单二进制的项目记忆，用 ai-memory（见 [`competitive-parity.md`](/competitive-parity/)）。
- **从 TencentDB Agent Memory（`v2.0.4`，代理汇聚服务器）迁来：** 你用一个 Node 三服务代理（拦截九种外壳的 API 基础 URL，`v2.0.4` 加入 OpenCode 与 Pi，蒸馏出 Chat Memory / Skill / Wiki / CodeGraph 资产），换成一个文件优先二进制——经 OS 生命周期钩子捕获，存你拥有的 git 版本化 markdown。尽管名字如此，TencentDB Agent Memory 不需要任何腾讯数据库（默认 SQLite）。你放弃它的零代码代理集成、v2 中心的逐资产访问控制与它的 CodeGraph 代码索引（相邻的代码库情报）；你得到钩子捕获、一份 git-markdown wiki、带类型的交接与零 LLM 运行。

## 我们落后或有意不同的地方

- **工作流（workstream）操作现在对操作者可见**。`/web/workstreams` 展示托管工作流的可信生命周期状态，不暴露检出路径、原生会话 id 或转录内容。它刻意不从不受信任的散文推断「被阻塞」或「可评审」状态。
- **结构化页面过滤在排序之前可用**。`memory_query` 与 `GET`/`POST /api/v1/search` 接受 `kind`、`tier`、字面 `path_prefix` 与精确数组 `tag` 过滤，横跨正常、作用域、全局、历史、画像与置顶结果（`#2492`）。`as_of` 仍是有效时间控制。作者过滤刻意延后，直到 null root/匿名归因有了明确语义。
- **本地前台嵌入与后台写入隔离**。一个真实模型探针证实了 CPU 争用，所以 `local_capacity` 把进程内总槽位缩放到 `(cores / 2).clamp(2, 6)`（`2..=6` 个槽位），始终为前台查询嵌入保留 1 个槽位，同时把后台文档嵌入封顶在剩余的 `1..=5` 个槽位。托管提供方保留其既有并发策略；LLM 重排器继续单独限界且失败放行（fail-open）。
- **逐任务 LLM profile、回退链与公平的逐项目槽位调度已随产品发布（3.4–3.7）**。仅 root 可见的状态 JSON 与 `/web/health` 报告有界调用、结果、延迟、估算 token、提供方上报用量、活跃 `llm_scheduler` 槽位数，以及一个 50 条、不含内容的 `recent_runs` 环，不记录提示词或输出。`[llm.<task>]` 把整编、bootstrap、自动改进、经验（experience）、做梦、lint、画像、重排与查询 answer 路由到专属提供方与回退链（3.5 加 `llm_quota_cooldown_secs`，3.6.4 加排队整编的配额暂停）。`LlmSlotScheduler`（`llm_max_concurrent`、`llm_max_background_per_project`）为前台交互调用（`query_answer`、`rerank`）保留一个槽位，封顶逐项目后台调用，并沿 `session_consolidation::claim_next` 轮转排队的后台项目（3.7，受 Hindsight v1.3 与 mcp-memory-service v13.1 启发）。
- **来源出处与客户端校验的文件链接已发布；服务器 AST 代码索引没有**。页面记录观察出处（`page_sources`，3.5）、阻断仅 `tool_result` 来源写 `_rules/` 的不升级来源 `trust_class`，外加默认 `[retrieval] tool_result_weight = 0.85` 降权与 `ai-memory-eval poison` 验证（3.6/3.7，`#2164`），以及可选 `source_files: [{path, commit}]`（3.4）——由 `memory_lint` / `ai-memory lint`（`ungrounded` 与 `code_stale`）和 `ai-memory check-diff`（3.7）做零 LLM 校验。与 `ClickHouse/loom` 不同，服务器不解析代码符号，也不在 git 提交时自动退休记忆。
- **文档抽取是可选的、文本优先**。独立导入器把一个显式给出的本地 text/Markdown、文本层 PDF、DOCX、PPTX、XLSX、VTT 或 SRT 文件，经有界解析与一次条件写入，变成带归因、净化后的 markdown。与托管多模态产品或 Hindsight 的 Knowledge Banks 不同，它没有连接器、OCR、图像理解或原始媒体转录。
- **市场触达比外壳支持窄**。ai-memory 自带 Claude Code 与 Codex 市场插件，`ai-memory setup` 能在 Linux、macOS 与 Windows 上检测并接线已安装的智能体。它没有进入 Anthropic 或 OpenAI 的官方插件目录，长尾智能体在没有原生插件格式的地方用 setup/MCP 配方。
- **没有端到端 QA 数字**。我们发布检索 hit@5；Mem0、Zep、Hindsight、EverOS、Cognee、ClickHouse Loom 与 Caura 用一个阅读器与一个评审模型发布端到端 QA 准确率。我们选择启用的 `answer=true` 合成（2.4）只有一个早期、小样本 QA 结果（见 [`benchmarks/retrieval-ab-r2.md`](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/retrieval-ab-r2.md)），所以不作为头条主张。
- **没有 git 历史摄取**。Hindsight 首次运行时摄取一个仓库的 git 历史。ai-memory 的 `backfill` 重放的是原生智能体转录，不是提交（只有配置了选择启用的 LLM 提供方时，`ai-memory bootstrap` 才会总结 git log 与文档）。
- **召回在会话开始与压缩之后注入，而不是每个提示词都注入**。Supermemory 的插件与 OpenViking 的网关逐回合注入召回。ai-memory 的钩子在会话开始注入会话简报，在上下文压缩之后注入一个保持缓存的操作者提示词锚点（`GET /recap?mode=anchor`，3.4/3.6.5）；会话中段的召回是显式的智能体工具调用。
- **会话检索历史在 `/web` 里，不在终端内联**。3.5.0 在 `/web` 的召回轨迹旁边增加了选择启用的逐会话 `/retrievals` 仪表盘，而终端会话本身没有列出注入记忆的紧凑卡片（不像 Cognee 1.8 的本地 `recall-receipts.jsonl`）。
- **检索经捕获管线测得，本地交叉编码器重排保持选择启用**。经随产品发布的管线，LongMemEval-S hit@5 为本地嵌入 0.815、零 LLM 0.666（2.6）；3.0 观察流把它们提到 0.945 与 0.951，3.5.0 发布跑测得本地 **0.940**、零 LLM **0.953**（[报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.5.0-release.md)）。把同样的原始会话整个排序得零 LLM 0.972（[分解](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-decomposition-2026-10-12.md)）。3.6.0 为非英文 wiki 增加了校验和钉住的 `intfloat/multilingual-e5-small` 与原生 OpenAI `decisions-choice` 重排器，3.7 增加校验和钉住的 `BAAI/bge-small-en-v1.5`（`#2571`）、选择启用的进程内 `reranker = "local"`（由 SHA-256 钉住的 MIT `hindsight-ai/hs-rerank-1` 驱动、跑在 safe Candle 里，与 Python `CrossEncoder` 对齐到小数点后四位，`0.9647` vs `0.0003`，在 Ryzen 9 7950X3D 上 10 / 20 个候选的中位 CPU 延迟为 `123 ms` / `208 ms`），以及 `retrieval-compare` 里成对的 `recall-all@k` 对比。默认路径保持 `reranker` 关闭，所以首次启动不下载 250 MB 模型，而一次带 `reranker = "local"` 的完整 470 问题 LongMemEval-S A/B 尚未发布。
- **信念强度与做梦环节已发布，但关闭着，尚无被证实的收益**。2.4 记忆老化集包含可能移动检索*质量*的两件事——把信念强度 `confidence` 折进排序权威度、对冷簇做 LLM「做梦」改写——两者都**默认关闭，且受一道尚未显示增益的召回评测门控**。我们在这里主张与 Hindsight/mcp-memory-service 的*机制*对等，而不是实测的召回或 QA 提升。
- **头条基准的可比性**。这个领域发布的数字度量的东西各不相同：

  | 工具 | 数字 | 类型 | 设置 |
  |---|---|---|---|
  | ai-memory 3.5 | LongMemEval-S hit@5 0.953 FTS / 0.940 本地（3.4.3：0.951 / 0.943；3.0：0.951 / 0.945；2.6：0.666 / 0.815） | 经捕获的检索 | 仓库内评测框架，全部 470 个问题；组件模式 FTS 0.972；本地方差在 #1854 跟踪 |
  | MemPalace | 96.6% R@5 raw，98.4% 留出（450 问） | 仅检索 | 不同评测框架；`v3.12.0` 修正了 NDCG 归一化 |
  | agentmemory | 2026-10-28 BM25：84.7% strict recall-all@5，91.7% fractional，96.2% any-hit@5（470 问） | 检索，组件 | 整段原始会话，无守护进程/钩子/向量/重排器，`.ndjson.gz` 回执（取代更早的 95.2% README 头条）；`coding-agent-life-v1` BM25 14/15 vs `grep` 15/15 |
  | Mem0 | LongMemEval 94.4，LoCoMo 92.5（BYOK 表：88.0–93.5%，$0.86–$158.55 / 1k adds），BEAM 64.1（1M）/ 48.6（10M） | 端到端 QA，LLM 评审 | 托管平台，top-200 预算；评测框架默认 gpt-4o 阅读器与评审；BYOK 表里 10.2–18.5s p95 add 延迟 |
  | Zep | LongMemEval 90.2%，LoCoMo 94.7% | 端到端 QA，LLM 评审 | gpt-5.4 阅读器与评审、交叉编码器重排、约 5K 上下文 token；无公开评测框架 |
  | Hindsight | LongMemEval-S 94.6%，LoCoMo 92.0%，BEAM-10M 64.1%；AMB `sdebench` 60–61/61 | 端到端 QA 与编码任务 | AMB 评测框架（LongMemEval 上约 43.6K token/问）；`sdebench`（61 任务 × 3 次）显示解决率持平、修正更少、每任务会话 $ 更低（不含服务器 LLM 花费） |
  | EverOS | LongMemEval-S 94.00，LoCoMo 94.42（v1.7.0 重评为 94.61%） | 端到端，LLM 在回路 | 重评 LoCoMo 用 `dial481/locomo-audit`；`v1.8.0` 还发布了 169k 记忆下 14–16 混合 RPS / 120–140 关键词 RPS |
  | Cognee | LoCoMo 90.7–91.3% 经审计（1,762 问）/ 85.2–85.6% 未过滤（1,986 问）；BEAM 0.79（20 问）/ 0.67（10M） | 端到端 QA，LLM 评审 | `gpt-5-mini` 摄取/QA、`gpt-5.1` 评审；报告披露 chunk 日期标注、`top-k 20`、归属规则，且评审规则在同一 10 段对话上调过 |
  | ClickHouse Loom | LongMemEval-S 98.6% R@30，92.0% 固定 `gpt-5` 阅读器，96.6% `memory.ask`；LoCoMo 89.6% | 检索与端到端 QA | 自报，取 top-200 记忆（`gpt-5` 阅读器）；编码评测不计服务器抽取/ClickHouse 成本 |
  | Caura | LongMemEval-S 92.2%（GPT-4o 评审）/ 90.2%（Gemini 3.5 Flash-Lite），LoCoMo 77.9% | 端到端 QA，LLM 评审 | 厂商 `BENCHMARKS.md` |
  | Supermemory | 95% Recall@15（README），97%「Recall@20」（研究页） | 混合 | `memorybench #96` 把 LoCoMo 评审切到 Mem0 的主题匹配提示词，并把对抗样本排除出头条得分 |

  这些数字没有一个是同口径的，只有我们的与 agentmemory 2026-10-28 的 BM25 组件跑附带可复现的仓库内脚本与逐问题回执。
- **没有 VLM 事实抽取**。因为默认路径零 LLM，ai-memory 不做事实抽取器与要求 LLM 的系统所依赖的逐回合 LLM 原子抽取。整编是选择启用的，且以页面为形状。
- **不是图数据库**。ai-memory 在 SQLite 上选择双时态精简版（bi-temporal-lite），而不是完整的时序知识图谱。它覆盖有用的 80%，不带图查询面。
- **单服务器，不是 SaaS**。没有托管多区域层，也没有企业控制台。这是刻意的（数据归你、一个二进制），但如果你想要托管基础设施，这一点就有影响。

如果这里的某条具体对比读起来不公平或已过时，欢迎开 issue。这些数字与主张本来就是用来对照链接的调研与可复现的评测框架逐项核查的。
