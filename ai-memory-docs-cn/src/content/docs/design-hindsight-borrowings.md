---
title: "设计/实现计划：借鉴自 Hindsight 研究的要点"
description: "Hindsight 研究点名五个可借鉴项，对照 `release/2.2` 代码其中三项已部分或全部建成；本计划把其余收拢为 P1 类型化脱敏标签、P2 `page_evidence` 证据底座、P3 类型化边检索、P4 常驻答案简报与 P5 免 API key 订阅定位，各自有界、可独立交付。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-hindsight-borrowings.md"
---

*状态：**已在 `release/2.2` 线实现（2.2.0）**，全部为增量添加，默认行为不变。已交付**P3411** 类型化脱敏标签（`[REDACTED:<kind>]`）**P3672** `page_evidence` 底座（V63）外加一个 `evidence_count` explain 字段，对排名无影响**P4033** `graph_via.edge` explain 里的类型化边 kind，排名不变**P4734** 选择启用的 `settled_first` 简报（默认关）**P5225** 免 API key 的订阅文档。R2 测量框架现已存在并已运行。P2 的置信度到权威度因子在 2.4 接到了默认关的 `belief_authority_weight` 之后；其零 LLM 的 R2 增量为 `0.000`，因为那个语料没有任何整编证据，所以它保持关闭，等待一个已整编语料上的结果。P3 的类型化边排名加权与 `contradicts` 上限仍未建造。原始实现计划面向 `release/2.2` 线（2.2.x；这里的每一项都是增量添加）。内容取自 [`research-hindsight.md`](/research-hindsight/) §11（「值得借鉴的优点」）与 [`research-2026-landscape.md`](/research-2026-landscape/) 的全景建议 R3/R5。它扩展并一致于 [`design-page-ingestion-windows.md`](/design-page-ingestion-windows/)（该文已把其中两项标记为后续工作）与 `docs/temporal.md`。这里没有任何东西暗示重新架构；Hindsight 研究的主要发现是：一个有论文背书的竞争者收敛到了我们的底座上。本计划把四个可借鉴的想法变成有界、可独立交付的阶段。*

## 0. 首先，已有的东西（所以我们不重建它）

Hindsight 分析点名了五个可借鉴项。对照 `release/2.2` 上的代码逐一核实后，**其中三项已部分或全部建成**，而那正是本计划的起点：

| 可借鉴项（research-hindsight §11） | release/2.2 上的现状 | 本计划填补的缺口 |
|---|---|---|
| 双时态／「回忆六月」 | **已交付。** `entity_page_links` 窗口（V56/V58）+ 页面窗口（V62，`valid_from`/`valid_to`）+ `as_of` FTS（`reader.rs:1968`）。 | 无（R4 已完成，不在本文范围） |
| 持续重写的「心智模型」（跨会话反思回路） | **基本已交付。** `experience.rs::run_experience_review` 评审最近 N 个会话页面并重写 procedures/rules/preferences；已接进调度器 tick（`auto_improve_schedule.rs:190-251`），按节奏门控（`experience_pass_due`、`min_new_sessions`），状态在 `V57`。 | **P4**：常驻答案语义 + 启动露出 + 信念强度 |
| 信念强度／证据计数整编 | **缺失。** 页面携带 `salience`（反馈，V37）、观察携带 `importance`（1..10），但页面或信念上**没有任何证据／证明／置信度**。`confidence`/`evidence_json` 只存在于自动改进的*提案*表上。 | **P2**：新机制 |
| 类型化因果边*检索* | **数据存在，检索无视它。** `Relation{Causes,Fixes,Contradicts}`（`page.rs:208`）持久化为 `links.link_type` 行（`ops.rs:1052`）；lint 读取 `contradiction_edges`（`reader.rs:6247`）。但 `graph_neighbors_for_project_explained`（`reader.rs:4165`）连接 `links` 时**不带 `link_type` 过滤**：只有一跳邻居扩展，没有 `fixes`/`causes` 遍历，排名里没有 `contradicts`。 | **P3**：`design-page-ingestion-windows.md` §8 的后续工作 |
| 类型化脱敏标签（`[REDACTED:<kind>]`） | **缺失。** `sanitize.rs` 用单一常量 `"[REDACTED]"`（`scrub()` :229）替换每个匹配，模式来自扁平的 `BUILTIN_PATTERN_STRS`（:51）。 | **P1**：一个小的清晰度改进 |

于是本计划是：**一个小清晰度修复（P1）、一个新机制（P2）、一个已排期的检索后续（P3）、一个对既有子系统的扩展（P4），以及一篇定位文档（P5）。** 双时态（R4）什么都不缺。

## 1. 每个阶段都必须守住的不变量

重述自 `AGENTS.md`，因为它们约束下文的每个设计：

- **零 LLM 默认路径（#13）。** 任何阶段都不得让捕获、检索或持久计数*必须*依赖一个提供方。P2 的证据计数是规则化的；P4 的反思环节保持 LLM 选择启用，与 `experience.rs` 的现状完全一致。
- 每一处新写入都用**单写入器 actor（#2）****索2689引在数据事务里提交（#3）****原2708子 wiki 写入经 `Wiki::write_page`/`apply_batch`（#10，wiki 变更规则）**。
- **迁移以备份为门（#9 / #633 排序）。** 任何新列/新表都是一个 `V63__*.sql` refinery 步骤，位于迁移前归档之后，外加 `api_credentials.rs:414` 处的 pin 提升（当前为 `62`）。
- **本计划把 MCP 工具数量冻结在 23**（由 `MCP_TOOL_NAMES` 与 `server.rs` 里的注册路由器测试强制）。这些阶段没有一个需要*新*工具；它们扩展既有表面（`memory_query` explain、`memory_status`、`memory_lint`、调度器）。如果 P2 哪天确实需要一个专用工具，那是一个单独的决策，伴随计数提升与两处提示面更新。
- **Semver。** 全部为增量 → **2.2.x minor**，落在 `release/2.2`。没有一项是 patch（P1 改变持久的净化输出；其余添加表面）。

## 2. P1——类型化脱敏标签（`[REDACTED:<kind>]`）

**借鉴：** Hindsight 的 Memory Defense 脱敏成一个*类型化*标记（`[REDACTED:github_token]`），让后来的读者知道*当时存在哪一类*秘密而不泄露它，这严格地比匿名遮罩更有用。

**设计。**

- 把 `BUILTIN_PATTERN_STRS: &[&str]`（`sanitize.rs:51-148`）改为 `&[(&str, &str)]`（模式，标签），例如 `("gh[pousr]_…", "github_token")`、`("AKIA|ASIA…", "aws_key")`、`("eyJ[…]", "jwt")`。
- 把 `SanitizerInner.patterns: Vec<Regex>`（:156）改为 `Vec<(Regex, &'static str)>`；`scrub()`（:219-235）在 :229 处改为格式化 `format!("[REDACTED:{label}]")` 而不用那个常量。操作者的 `extra_patterns`（SanitizeConfig，:173）默认标签为 `custom`。
- **向后兼容／输出变化注记（这就是为什么它是 minor 而不是无声的 patch）：** 净化后的字符串是*持久的*：它被存进页面与观察。旧行保留 `[REDACTED]`；新写入得到 `[REDACTED:<kind>]`。这可以接受（两者都不是秘密），但它是一个可见的格式变化，所以它随一个 minor 交付并带 CHANGELOG 注记，而不是悄悄进行。
- **测试表面：** 检查 `contains("[REDACTED]")` 的断言（`sanitize.rs:368-598`）会坏掉，因为 `[REDACTED:jwt]` **并不**包含确切的子串 `[REDACTED]`。正向用例改为 `contains("[REDACTED")`（开括号前缀）；负向的 `!contains(...)` 无误报测试不受影响。为每个标签加一个断言 `kind` 正确的测试。

**成本：** 小，无迁移，单文件加测试**风4137险：** 低（信任边界 #6 保持不变：它仍是从不可信文本到存储的唯一路径，也仍是 fail-safe 的，因为未知/`extra` 模式回退到标签 `custom`，绝不回退到泄露）。

## 3. P2——页面上的信念强度／证据计数（新机制）

**借鉴：** Hindsight 的观察是*有证据背书的信念*（引文加一个**证明计数**），并且「新信息强化、削弱或扩展现有信念，而不是无声地取代它」。我们做的是新版本取代（supersession，一条版本链）；我们不追踪*当前版本背后有多少证据*。

**为什么值得。** 「团队决定不使用队列」不该只是最新一页；它应该是一个带 N 条支持性 sighting 的页面，其中单独一条矛盾 sighting *削弱*它而不是立刻*取代*它。这个信念强度正是 (a) 排名权威度与 (b) `contradicts` lint 缺失的输入。它也是 [`design-page-ingestion-windows.md`](/design-page-ingestion-windows/) §7 被搁置的 Phase B `confidence` 所指向的底座，现在有了一条零 LLM 的填充途径。

**设计（先评测；设计文档先于 PR，本文即是）。**

- **新的只追加表 `page_evidence`**（`V63`）：`(page_id, source_kind CHECK('session'|'observation'|'feedback'|'reconsolidation'), source_id, created_at)`，在 `(page_id, source_kind, source_id)` 上唯一**与4738页面 upsert 在同一事务里**写入（整编器的 `write_page`/`apply_batch` 路径，`consolidator.rs:199/564`），来源是产生该页面的会话/观察。纯规则化（无 LLM），所以零 LLM 路径也能填充它。这是「证明计数」的对应物；保留来源 id（而不只是一个整数）让后来的读者能看到*什么*在支持一个信念，也让新近度加权得以工作（见下）。
- **读取时推导 `confidence`**，而不是存储一个可变标量（避免每次访问都在热路径上写入，也避免第二个事实来源）：`confidence = f(evidence_count, distinct_sessions, age_of_newest_evidence, unresolved_contradiction_count)`。从简单且单调开始：更多不同的支持会话 ⇒ 更高；一条未解决的 `contradicts` 边（来自 `contradiction_edges`，`reader.rs:6247`）⇒ 更低。
- **经既有的 `PageAuthority`**（`reader.rs:209`**把5386它喂进排名**，作为又一个有界因子，钳制在当前的 `[0.55, 1.50]` 之内，绝不是一个新的乘数塔。在 `SearchExplain`（`reader.rs:547`）里把它作为 `confidence` + `evidence_count` 与 `authority` 并列报告，使它可以经 `memory_query(explain=true)` 检视，绝不是黑箱。计数也在 `memory_status` 里露出。
- **强化／削弱／扩展语义：**
  - *强化*：从新会话再整编同一路径会追加一行 `reconsolidation`/`session` 证据（计数上升）。这已是取代路径的形状；P2 只是记录来源。
  - *削弱*：一条未解决的 `contradicts` 边落地会降低推导出的置信度（不写入；它是一个读取时输入）。
  - *扩展*：取代机制不变（正文增长/变化）；P2 不改变版本化。
- **盘踞失效模式**（[`research-hindsight.md`](/research-hindsight/) §5 标记过）：一个流行但错误的信念可能在投票中压过一个正确的更正。内建于 `f` 的缓解：证据按新近度加权（最新的 sighting 权重更大），以及**取代总是获胜，与计数无关**：人/智能体的更正替换版本；证据计数只给*排名*着色，绝不门控*更正是否生效*。置信度影响排名；它绝不阻止写入。这保持了不变量 #16 的「分叉写入是取代，绝不销毁」完好无损。

**成本：** 中：一个备份门控的迁移（V63 + pin 提升）、一个写入路径钩子（事务性的证据插入）、一个读取时推导加 explain 字段、留存交互（页面清除时证据行像链接一样级联删除）**风6070险：** 中；在触及默认排名之前先过一道评测门（置信度进权威度真的改善了 R2 测量框架上的检索，还是只添噪声？），与 [`design-page-ingestion-windows.md`](/design-page-ingestion-windows/) §7 对新鲜度施加的纪律相同。先交付*表 + 计数 + explain 字段*（对排名惰性），只有背后有数字时才打开权威度因子。

## 4. P3——类型化因果边检索 + 排名中的 `contradicts`

**借鉴：** Hindsight 在实体/时态/**因果**链接上运行一个图检索策略，而不只是邻居扩展。我们的类型化边（`causes`/`fixes`/`contradicts`）作为数据存在，但检索看不见它们。

**设计。**

- **教会图流认识边的类型。** `graph_neighbors_for_project_explained`（`reader.rs:4165`）当前连接 `links` 时不带 `link_type` 过滤。把边的 kind 加进遍历：在 `GraphVia`（`reader.rs:508`）里露出 `link_type`，使 `explain` 显示一个邻居*为什么*浮现（一条 `fixes` 边对照一个裸 `references`），并让类型化边贡献**比普通引用更强的 RRF 排名**（对一个 bug/决策查询，`fixes`/`causes` 邻居比一个偶然的 wikilink 更相关）。
- **有界的 `fixes`/`causes` 链遍历。** 可选地多跟一跳 `fixes`（bug → 修复 → 修复自己的页面），严格深度封顶（≤2），并放在与 `abstract_vectors` 相同的 `[retrieval]` 选择启用门风格之后，使默认扇出保持有界（不变量：不允许无界图遍历）。
- **`contradicts` 进排名**：[`design-page-ingestion-windows.md`](/design-page-ingestion-windows/) §8 点名的显式后续（「类型化 contradicts 边进排名：页面窗口一旦存在就是自然的后续」）。位于 `contradicts` 边未解决一侧的页面吃一个权威度上限（类似 `PageAuthority` 里既有的 `superseded → 0.65` 上限），于是被矛盾但仍是最新的页面在其挑战者之下排名，直到矛盾解决。这与 P2 的置信度直接组合（一次矛盾同时削弱排名与置信度）。

**成本：** 小到中：无迁移（边已存在），改动局部化到图流构建器 + `PageAuthority` + `GraphVia`/explain**风7279险：** 低到中；保持链遍历选择启用且深度封顶；在设为默认之前先在 R2 测量框架上证明类型化边排名加权（同样的「先基线后变更」规则）。

## 5. P4——「心智模型」：智能体启动所依据的常驻答案页面

**借鉴：** Hindsight 的最高层是一页*已敲定*知识的 markdown 页面，智能体从它「启动」，而不是每个会话重新发现上下文。

**范围。** 我们已经有反思回路：`experience.rs::run_experience_review` 评审一个项目最近 N 个会话页面并重写 procedures/rules/preferences（`EXPERIENCE_SYSTEM_PROMPT`），在调度器 tick 里按节奏门控。与 Hindsight 的心智模型相比，两个差距是：

1. **常驻答案语义。** 给经验环节一个显式的输出车道：一小组持久的、逐项目的「我们已敲定什么」页面（`PageKind`/层级已经存在：`rule`/`decision` 携带最高的 `PageAuthority`；复用它们，不要发明新层级）。该环节*维护*这些页面而不是创建新的情节性页面，而 P2 的证据计数正是让「已敲定」可度量的东西（一条有许多支持会话的规则是已敲定的；一次性的不是）。
2. **启动露出。** `memory_briefing`（既有工具，不加新表面）就是「从一页已敲定知识启动」的接缝：让它偏向以高置信度的常驻答案页面打头（P2 供此输入），使新会话以已敲定知识开场，正是 Hindsight 的「一页已敲定知识，而不是每个会话重新发现它」。

**成本：** 中，但主要是在既有子系统之上加提示词 + 选择 + 简报接线，不加新调度器也不加新子系统。依赖 P2 提供「已敲定」信号**风8052险：** 中；经验环节是 LLM 选择启用的并保持如此（零 LLM 安装仍得到会话页面 + 简报，只是没有抽象车道）。防范该环节每个 tick 都翻搅常驻页面（既有的节奏门 + 「只在证据变化时才重写」已覆盖这一点）。

## 6. P5——「用你已经在付费的订阅」（定位）

**借鉴：** Hindsight 宣传经 ChatGPT Plus / Claude Pro / Copilot 订阅的免 API key 上手。我们已经支持 Copilot 与 Anthropic-OAuth token，所以这是一个**文档/定位**改动，不是代码：把「用你已有的 Claude Pro / Copilot 订阅，不需要 API key」提升为 `docs/install.md` 与提供方设置里的一等条目，并确认 OAuth/Copilot 路径在 `install-mcp`/配置里是一行即可**成8384本：** 微不足道（文档）**风8523险：** 无。把它收进来是为了不让这项研究的上手洞见流失。

## 7. 排序与各阶段如何独立交付

按最小优先，每项都是一个独立的 2.2.x PR：

1. **P1**（类型化脱敏标签）：无依赖，无迁移。立即可做。
2. **P3**（类型化边检索 + `contradicts` 排名）：无迁移；即已排期的 §8 后续。设为默认之前先在 R2 上证明排名加权。
3. **P2**（证据表 + 计数 + explain，对排名惰性）：V63 迁移；先交付计数 + `explain`/`status` 露出，权威度因子放在一道评测之后。
4. **P4**（常驻答案车道 + 简报偏向）：依赖 P2 的「已敲定」信号；扩展 `experience.rs`。
5. **P5**（订阅上手文档）：随时可做；微不足道。

R2（可复现的 LongMemEval 测量框架，[`research-2026-landscape.md`](/research-2026-landscape/) R2）是把 P2 的权威度因子与 P3 的排名加权*默认打开*的前提；两者都按「表/流先行，只有带数字才改排名」门控。这让我们避开研究所标记的 mempalace 陷阱。

## 8. 明确不借鉴的东西（来自 research-hindsight.md §12）

- **要求 LLM 的捕获**：我们拥有零 LLM 区段；P2 的计数与 P1 是规则化的，P4 保持选择启用。不要跟随 Hindsight 走进提供方强制的写入。
- **Postgres／企业底座**：单个自包含二进制仍是家庭实验室（homelab）的差异点。
- **严格的 bank 隔离**：那是 issue #708（按项目授权），单独追踪；那里的设计在我们的项目内共享模型（不变量 #16）*之上*再叠一层边界，它不用 Hindsight 式隔离取代共享。#709（项目身份）是它的前提。
- **处置特质（disposition traits**（9372怀疑/字面主义/共情）：在消融实验给出相反结论之前，这是未经证明的「隐喻当作架构」；不做计划。

## 9. 开放问题（写任何代码之前请维护者定夺）

1. **P1 的输出变化**：考虑到它改变存储的文本并触及 #6 信任边界，从 `[REDACTED]` 到 `[REDACTED:<kind>]` 的持久变化到底要不要做？（备选：保留 `[REDACTED]`，只在一个结构化侧车里加 kind，但那会失去正文内的可读性，而那才是要点。）
2. **P2 置信度的安放**：读取时推导（本计划的推荐，无热路径写入，唯一事实来源在 `page_evidence`）对照物化的 `pages.confidence` 列（读更便宜，但要多养一个可变标量的诚实性，且每次访问多一次写入）？V62 文档为对称性选择了物化；这里读取推导选项避免热路径写入，是相反的取舍，值得一个决断。
3. **P2 的粒度**：证据挂在*页面*上（本计划）还是挂在类型化*边*/实体链接上（更接近 Hindsight 的逐信念证明计数，但改动更大）？页面正是我们排名已经按权威度加权的单位，这就是本计划从那里开始的原因。
4. **P3 默认还是选择启用**：类型化边排名加权一旦经评测证明，应该默认打开，还是像 `abstract_vectors` 那样作为 `[retrieval]` 选择启用？
5. **P4**：在 `memory_briefing` 里做一个独立的常驻答案露出是否可取，还是在既有简报内按 P2 置信度偏向就足够、无需一个可见的新车道？

## 10. 验收（逐阶段，每个 PR 落笔时）

- **P1：** 每个 builtin 模式断言自己的 `kind`；操作者 `extra_patterns` 默认 `custom`；无误报测试仍然成立；CHANGELOG `### Added`/`### Changed` 记录输出格式变化。
- **P2：** `page_evidence` 与页面同事务填充（测试：再整编时证据计数上升，不受普通读取影响）；清除时级联删除证据；`confidence` 出现在 `explain`/`status` 里**在10233权威度因子被显式地用一个 R2 数字启用之前，排名保持不变**；V63 迁移备份门控 + pin 提升 + 幂等回填测试。
- **P3：** `explain` 在 `graph_via` 里显示边的 `link_type`；夹具查询上类型化边排在裸引用之前；`contradicts` 给被矛盾页面的权威度设上限（用已解决对照未解决的对照来测试）；链遍历深度封顶且选择启用。
- **P4：** 经验环节维护（而不是翻倍）常驻答案页面；`memory_briefing` 以高置信度的已敲定页面打头；零 LLM 安装仍得到会话页面 + 简报。
- **P5：** `docs/install.md` 记录免 API key 订阅路径；对照既有的 Copilot/Anthropic-OAuth 支持验证。
- **全部：** 按 `AGENTS.md` 跑完整本地门；每次合并跑快速 Linux CI；2.2.0 tag 之前在候选发布 SHA 上跑完整 macOS/Windows 矩阵。
