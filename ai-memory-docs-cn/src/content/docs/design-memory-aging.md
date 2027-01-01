---
title: "设计：记忆老化——衰减曲线、降层、做梦环节、访问加权（2.4）"
description: "2.4 已实现的记忆老化设计：零 LLM 衰减/压缩/去重与选择启用的 LLM 做梦环节，影响排名或损耗性的行为按设计保持默认关闭，以 R2 召回评测框架为门。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-memory-aging.md"
---


**状态：已在 2.4 实现**。零 LLM 老化集合与选择启用的 LLM 做梦（dream）环节已交付；影响排名与损耗性的行为按设计保持默认关闭。标注「现状」的各节与分阶段 PR 计划保留了实现前的基线。当前特性状态与 R2 结果见 [`competitive-parity.md`](/competitive-parity/#既有缺口与当前状态)。

这是 2.4 特性集的记录设计（design-of-record），改进 ai-memory 处理**老旧**记忆的方式：衰减/压缩/整编（consolidation）与按访问加权的保留。它如实说明哪些已经交付、哪些处于休眠、哪些是提案；关于当前行为的每一条主张都引用代码。它列出三个特性桶（bucket）与分阶段 PR 计划，并把每一项影响排名或触及 LLM 的变更门控在 R2 召回评测框架（recall-eval harness）之上，然后才允许默认开启。

实现这里任何东西之前必须先读的仓库内先前技术（prior art）：[`design-hindsight-borrowings.md`](/design-hindsight-borrowings/)（信念强度（belief-strength）/ `page_evidence` 设计及其 R2 门）、[`competitive-parity.md`](/competitive-parity/)（什么在休眠、为什么），以及 [`research-2026-landscape.md`](/research-2026-landscape/) 的 R2/R7 路线图条目（§§R2、R7）。

---

## 现状（对照代码核实——不要重建它）

老化机制比初读印象走得更远。已存在的东西：

### 保留公式与其输入

`crates/ai-memory-store/src/decay.rs` 计算一个纯保留分数：

```
retention = salience·exp(−λ·age_days)
          + σ·ln(1+access_count)·exp(−μ·days_since_access)·breadth
```

默认 `DecayParams`（`decay.rs:35-46`）：`λ=0.02`（约 35 天半衰期（half-life））、`σ=0.6`、`μ=0.04`、`salience_default=1.0`、`cold_threshold=0.20`、`hard_delete_after_days=180`。`breadth` 因子（`retention_score_with_breadth`，`decay.rs:94-120`）是 `1 + breadth_weight·ln(1+ max(distinct_actors,1)−1)`，在 `breadth_weight=0.0`（默认）时为恒等，所以在操作者调高权重之前，启用逐行为者表不改变任何分数；不存在需要绕行的逐出断崖。显著度（salience）钳位在 `[0.25, 2.0]`、步长 `0.25`（`SALIENCE_MIN/MAX/STEP`，`decay.rs:126-130`）；`salience_after_feedback`（`decay.rs:141-154`）在 `Helpful`/`NotHelpful` 上按步移动，在 `Stale`/`Wrong` 上直接跌到下限。

输入出处（全部反规范化到 `pages` 上，除广度外无热路径 join）：`pages.updated_at` → `age_days`；`pages.access_count` 与 `pages.last_accessed_at`（V03，`migrations/V03__decay.sql`）；`pages.salience`（V37，`migrations/V37__page_feedback.sql`）；广度经 `page_access(page_id, actor)` 表（V43，`migrations/V43__page_access_by_actor.sql`）。

**关键范围事实：`retention_score` 只被遗忘清扫（forget-sweep）与策展器（curator）消费，从不被检索排名消费。** `reader.rs:3957-3975`（`decay_candidates`）把清扫的输入交给它；读/搜索路径不读这个分数。任何想让老化影响*排名*的提案都是新行为，不是重新接线。

### 访问强化——已建成（M8），有一个缺口

`ops::bump_access_for_pages_for_actor`（`ops.rs:2151`，在 `ops.rs:2190` 插入 `page_access`）更新 `access_count` + `last_accessed_at` + 逐行为者的广度行。它经单写入器行为者（actor）**异步、即发即忘**地运行（`spawn_access_bump`，`server.rs:5237`，`tokio::spawn` → `writer.bump_access_for_actor`）**限2357流**为每个 `(page, operator)` 每 60 秒至多一次（`ACCESS_BUMP_COOLDOWN`，`server.rs:5133`；`select_bumpable`），并且**豁免 FTS**（bump 从不改写搜索索引）。这是获准的读路径写模式，已经遵守不变量 #2/#3/#13/#16。

它接进了 **`memory_query`**（`server.rs:2463`，外加 `2545` 的原始观察兜底）与 **`memory_recent`**（`server.rs:2715`），除此之外别无他处。它**没有**接进 `memory_read_page`（`server.rs:3612`）、它执行的关联遍历（`related_walk`，`server.rs:3688`，走 `page_links`）、或 `memory_explore`（`server.rs:4701`）。这就是用户所问的缺口：人类直接打开的页面、或图遍历呈现的页面，今天得不到任何强化。（桶 C1。）

### 遗忘清扫及其层级

`crates/ai-memory-consolidate/src/sweep.rs` 按顺序运行：一次 **TTL 环节**（frontmatter `expires_at` 已过期 → 无视层级或置顶硬删文件+行，V36）；一次**仅情节性（episodic）的衰减环节**（保留度 `< cold_threshold` → 移除 Markdown，把最新一行变成衰减墓碑（tombstone））；一次**硬删环节**（墓碑 + 超过 `hard_delete_after_days` 的取代（supersession）谱系）；以及一次选择启用的**观察修剪**，放在最后运行，因此本轮被逐出的页面保住其原始捕获。层级为 `working` / `episodic` / `semantic` / `procedural`（V01）**s3206emantic 与 procedural 永不衰减**（「semantic 会复利累积」），且**置顶页面豁免**、无视层级。逐出是穿过 wiki 层的破坏性操作，所以它走取代与 git，败者保持可达直到硬删。

### 休眠基底（在磁盘上存在，今日对排名惰性）

- **摘要嵌入**（V61，`page_abstract_embeddings`，`abstract:` frontmatter）：页面正文可与一段短摘要分离；`abstract_vectors` 检索流**默认关闭**。
- **`page_evidence`**（V63，`source_kind` 含 `reconsolidation`）与**`salience`**（V37）：两者都已持久化，都**对排名惰性**：它们移动清扫，不移动结果。见 `competitive-parity.md` 与 `design-hindsight-borrowings.md`：信念强度曾被设计并推迟在 R2 之后，没有交付进排名。

### 整编（「做梦」）环节的挂接点

- `experience.rs`（`apply_eval_gate` 在 `:195` → `apply_batch`）：既有的跨会话 LLM 环节，在评测门（eval gate）之下把观察变成页面。
- `curator.rs`（`:147`）：已经发出一份 **`cold_episodic`** 发现清单：对清扫会逐出什么的预测，这使它成为压缩/合并环节现成的工作队列。
- `Wiki::write_page` / `Wiki::apply_batch`：唯一获准的 wiki 变更路径（取代、准入、归因（attribution）、git、索引）；这是一条不变量。
- `auto_improve.rs`：批准门控的学习循环。

### 约束下文一切的不变量

任何读路径写都留在获准的异步/限流/FTS 豁免路径上（不变量 #2 单写入器无 N+1，#3 返回后不建索引）。系统必须在**没有 LLM 提供方**（provider）时保持工作（#13）。多会话/多用户正确性（#16）意味着访问强化、合并与取代不得变成逐操作者的读过滤器：`page_access` 是逐行为者的，为了*广度*，不是为了*可见性*。

---

## 竞品佐证（机制，引注到我们的调研文档）

对该领域如何处理老旧记忆的简明地图。标 *(自我报告)* 的数字是厂商主张，不是我们的测量。来源：[`research-2026-landscape.md`](/research-2026-landscape/)、[`competitive-parity.md`](/competitive-parity/)、[`research-hindsight.md`](/research-hindsight/)、[`research-agentmemory.md`](/research-agentmemory/)。

| 工具 | 老化 / 衰减 | 压缩 | 去重 / 合并 | 强化 | 信念 / 矛盾 | 做梦触发 |
|---|---|---|---|---|---|---|
| **mcp-memory-service** | 依类型 TTL 365/180/90/30 天；多视界调度 | 抽取式 500 字符 + 正则 | DBSCAN、自适应 eps | 访问 + 连接 + 质量加成 | confidence = support − contradict − decay；矛盾经 0.4–0.75 相似带 | 调度 |
| **Honcho Dreamer** | — | — | ≥2 证据归纳 | — | 惊讶度优先排序 | 事件 + 空闲，有活动即取消 |
| **Supermemory** | TTL 过期 | — | Updates / Extends / Derives 取代 | — | 取代类型 | 空闲即做梦 |
| **Letta sleep-time** | `forgetAfter` | 空闲共享块改写 | 块改写 | — | — | 空闲 |
| **Hindsight** | 信念衰减 | — | 扩展/合并信念 | 证明计数强化 | 信念强度（证明计数）**失5068败 = 信念固化** | — |
| **OpenViking** | L0/L1/L2 渐进层级 | 降层（tier-down） | 创建 / 合并 / 跳过 | — | — | — |
| **agentmemory** | 指数衰减（印证我们的设计） | **零 LLM 压缩默认** | — | 访问加成 | — | — |
| **A-MEM / Mem0** | 无（不衰减） | — | 链接演化 / 写时整编 | — | — | 写时 |

塑造本设计的要点：(1) 依类型保留是跨过单一 λ 之后近乎普遍的下一步（mcp-memory-service、Letta、OpenViking）；(2) 抽取式、零 LLM 压缩在别处是已交付的默认（agentmemory、mcp-memory-service），所以我们无需提供方就能做；(3) 带自适应 eps 的 DBSCAN 是冷簇去重的领域标准；(4) 做梦环节的共识是**事件+空闲、有活动即取消**与**惊讶度优先**排序；(5) 信念强度有记录的失败模式是**固化**（entrenchment，原始证明计数获胜）。那是 Hindsight 自己的警告，我们的 B1 必须针对它设计。

---

## 设计——三个桶

每个条目陈述**什么 / 为什么 / 机制 / schema 增量 / 不变量 / R2 门槛 / 失败模式**。磁盘上最新迁移是 V64；新迁移从 **V65** 开始。

### 桶 A——零 LLM 衰减 / 压缩（不变量 #13 完好）

A 中的一切无需提供方即可工作，也不要求排名变更。

**A1. 依类型/层级的保留曲线。**
- *什么*：把单一 `λ` 换成逐 `(tier, kind)` 的半衰期查找表，由配置驱动，仿照 mcp-memory-service 的 365/180/90/30 形状。
- *为什么*：单一 λ 对 working 层的暂存内容保留过久、对重要的情节性历史保留不足；领域已跨过全局常量。
- *机制*：给 `DecayParams` 扩展一个可选的 `half_lives: HashMap<Tier, f64>`（也可按 kind），在 `Config::load()` 解析一次；`retention_score_*` 从查找表取每页 λ，回退到标量 `lambda`。**不加新列**：tier 已经在每页上（V01）；kind 已在 frontmatter。默认映射 = 当前行为（所有层级 λ=0.02），所以在操作者设置曲线之前分数逐字节相同。
- *不变量*：纯函数变更；#13 完好；恒等默认保住 #16（无逐出断崖）。
- *R2 门槛*：*交付*默认值（未变）无需门槛，但操作者希望被认证为推荐预设的任何非默认曲线必须在 R2 上无召回回退。
- *失败模式*：调错的曲线逐出承重的情节性历史 → 由恒等默认与 C1/C2 强化抬高访问项来缓解。

**A2. 冷情节性页面的抽取式降层（替代逐出）。**
- *什么*：情节性页面变冷时，**压缩**它而不是立墓碑：保留 V61 摘要（L0）、保留首段/frontmatter 摘要（L1）、保留正则挖出的**保留 token**（keep-token）集合（标识符、文件路径、URL、代码片段、错误码），丢掉散文正文。
- *为什么*：正文是昂贵、低信号的部分；agentmemory 与 mcp-memory-service 在没有 LLM 的情况下交付抽取式压缩。降层胜过逐出，因为耐久事实得以幸存。
- *机制*：一个新的清扫环节，在衰减逐出环节之前，经 wiki 的条件批量写改写页面（取代 + git 保留原件，所以**可逆**：完整正文留在版本链与 git 历史里）。每个替换都以所选来源 `PageId` 为条件，写入器在同一个 SQLite 事务里校验整批：一个被并发用户改过的页面会让整批替换为下一次清扫保持未写。正则保留 token 挖掘器住在净化器（sanitizer）模式旁。需要一个 **`tier_state`/`compacted` 标记**（frontmatter 旗标 + `pages` 一列，V65），使清扫与 `curator.rs` 能区分*故意短小*的页面与*变冷*的页面，绝不重复压缩或误读为冷。
- *Schema 增量*：V65 `pages.compacted_at`（可空）+ frontmatter 镜像。
- *不变量*：只经 wiki 层变更（#16 取代使败者可达）；批次一个条件写入器事务（#2 与 #3）；零 LLM（#13）。
- *R2 门槛*：压缩不得在 R2 上相对压缩前语料降低召回（保留 token 集合是假设：事实幸存，散文无关紧要）。
- *失败模式*：保留 token 挖掘器丢掉承重句 → 原件距一次取代恢复仅一步之遥；`restore-page` 覆盖它。重复压缩循环 → `compacted_at` 标记阻止它。并发用户更正 → 所选来源 id 不再匹配，整批延后重试而不是覆盖更正。

**A3. 冷簇去重（DBSCAN，自适应 eps）。**
- *什么*：按嵌入把近乎重复的冷页聚簇，经取代/合并注记把每簇塌缩为一页。
- *为什么*：长寿项目积累近乎重复的情节性页面；带自适应 k-distance eps 的 DBSCAN 是领域标准，且避免 O(N²) 全对比较。
- *机制*：在 `curator.rs` 的 `cold_episodic` 候选集上运行（有界，不是全语料）。自适应 eps 取自 k-distance 拐点。塌缩 = 写一个幸存者，其余以指向幸存者的合并注记取代。零 LLM：幸存者是保留分最高的成员，正文按 A2 的抽取规则挑选；簇的 *LLM* 改写是 B2，选择启用。每个替换都以其所选来源版本为条件。若任一来源在写入前变更，整批去重保持未应用并记入报告；那些被选中的页面不被同一次清扫逐出或压缩。带 `expires_at` 的页面绝不加入簇——这里与 B2 都是：幸存者只保留自己的 frontmatter，合并要么把临时事实变永久，要么把永久事实放到别的页面的 TTL 上。
- *Schema 增量*：除 A2 标记外无；合并出处（provenance）进 `page_evidence`（`source_kind`）与取代。
- *不变量*：#2（在已物化的冷集上聚簇，一次批量写）；#16（取代，绝不删除）。
- *R2 门槛*：去重不得降低召回（被塌缩的重复页仍应经幸存者找到）。
- *失败模式*：过度积极的聚簇合并了不同页面 → 保守 eps + 幸存者同时保留两份正文的保留 token；经取代可逆。

**A4. 整编之前的熵 / 样板预过滤。**
- *什么*：在低信息观察/页面（近乎空、样板化、高重复）到达整编或去重环节之前丢弃它们。
- *为什么*：廉价降噪，改善每个下游环节；与 A3 互补。
- *机制*：整编管线中、`experience.rs` 之前的香农熵 + 样板模式门。纯函数，可单元测试。
- *不变量*：#13；无 schema。
- *R2 门槛*：无召回回退（它只应移除噪声）。
- *失败模式*：过滤掉一条简短但重要的笔记 → 阈值调低；保持其建议性（跳过整编，而非删除）。

**A5. 零 LLM 相似性候选。**
- *什么*：把 0.4–0.75 余弦带内的冷页对（mcp-memory-service 的启发式）呈现为 `similarity_candidate` lint 发现。仅凭相似性不构成矛盾或取代。
- *为什么*：给操作者一个有界评审队列，而不夸大嵌入证据能证明什么。显式 `contradicts` 边仍是独立的 `contradiction` 发现。
- *机制*：冷簇内两两比较（有界）；只发出建议性 lint 发现。绝不从时间戳推断先后。
- *Schema 增量*：无；候选在 lint 时计算，不持久化任何边。
- *不变量*：#13；lint 保持建议性（#16：矛盾不是删除）。
- *R2 门槛*：检测无需门槛；若该边日后进入*排名*（按 [`design-hindsight-borrowings.md`](/design-hindsight-borrowings/) §4），那一步单独过 R2 门。
- *失败模式*：假阳性带 → 只出建议性输出；由操作者/lint 决定。

**分类夹具**（[RFC #1685](https://github.com/akitaonrails/ai-memory/issues/1685)）。现有 `contradiction_lint` 套件还运行 [`contradiction_evidence.json`](https://github.com/akitaonrails/ai-memory/blob/main/crates/ai-memory-consolidate/tests/fixtures/contradiction_evidence.json)，一个小型人工标注的英语、葡萄牙语与中文语料。其向量是受控输入，不是嵌入模型的输出。夹具记录当前分类，包括带内兼容对与带外冲突对；它们不估计生产精度，也不提出新的响应契约。

矛盾预测只是 `contradiction` 发现；`similarity_candidate` 发现单独计数。正例包含同一设置与作用域下不兼容的同时取值；兼容的活跃对是负例。被取代的、过期的与外来项目的对单独测试资格，不进入分类指标。已声明边的对照包含冲突散文且没有嵌入。预期计数记录当前行为；标签保持独立于分类器输出。

```bash
cargo test -p ai-memory-consolidate labeled_evidence_pairs_record_current_classification -- --nocapture
cargo test -p ai-memory-consolidate labeled_evidence_pairs_timing_receipt -- --ignored --nocapture
```

第一条命令报告混淆计数、precision、recall、F1 与假阳性/假阴性率，并检查重复分类的一致性。可选的第二条命令在预热之后报告每个隔离对 20 次运行的 lint p50/p95，不含夹具创建。两者都离线运行、无 LLM。计时没有通过阈值，也不是对完整存储的基准测试。运行期间两者都不改变 lint 的分类。
### 桶 B——LLM「做梦」环节（选择启用，默认关闭，R2 门控）

B 的一切默认关闭，且触及排名或 LLM；每一项都以 R2 为门。

**B1. 激活信念强度（休眠的 `page_evidence` + `salience`）。**
- *什么*：把 `page_evidence` 证明计数与 `salience` 变成排名中的**钳位权威因子**（证据强化 / 削弱 / 扩展一个页面）。
- *为什么*：基底存在且惰性（`competitive-parity.md`）；Hindsight 表明证明计数是真实信号。
- *机制*：严格按 [`design-hindsight-borrowings.md`](/design-hindsight-borrowings/) §3 的设计：一个有界乘数，按**不同行为者与新近度加权，而非原始计数**，带置信度上限。这就是反固化守卫（Hindsight 有记录的失败模式）。
- *Schema 增量*：无（V37/V63 已存在）；变更在排序器里。
- *不变量*：排名变更 → 没有 R2 数字就**不得**默认开启；广度加权保住 #16（团队的页面胜过一个嗓门大的操作者的）。
- *R2 门槛*：默认之前在 R2 上证明 triple/QA 差值；在那之前藏在配置旗标之后交付。
- *失败模式*：**信念固化**（错误页面凭许多证明把自己钉死）→ 逐行为者 + 新近度加权与置信度上限；`Stale`/`Wrong` 反馈仍把显著度打到下限。

**B2. 跨会话 LLM 合并/改写冷簇。**
- *什么*：取 A3 的簇，让 LLM 把每簇改写成一篇连贯页面。
- *为什么*：抽取式塌缩（A3）保住事实但不保散文连贯；LLM 在真正可合并的簇上才物有所值。
- *机制*：路由经 `experience.rs` → `apply_eval_gate` → `apply_batch`（既有的、带门的环节）。**原件保持可达**，经取代；先 `dry_run`。只用 JSON-schema 结构化输出（#7）。
- *不变量*：#7（结构化输出）、#16（绝不删除来源）、#13（只在配置了提供方时运行；零 LLM 路径是 A3）。
- *R2 门槛*：合并后语料必须在 R2 上胜过合并前语料才可默认开启。
- *失败模式*：**幻觉合并**（它发明一个任何来源里都没有的事实）→ 绝不删来源、`dry_run`、R2 门、`page_evidence` 记录哪些来源喂了这次合并。

**B3. 事件 + 空闲调度，有活动即取消。**
- *什么*：把做梦环节排在空闲时、由累积事件触发，并在**操作者一变为活跃的瞬间取消**（Honcho/Supermemory 形状）。
- *为什么*：整编昂贵，绝不能与实时工作争用。
- *机制*：既有客户端活动信号之上的空闲检测器（`CLIENT_ACTIVITY_FLUSH`，`server.rs:843`）；去抖触发；新活动到来即丢弃的取消令牌。无无界扇出（#5 精神）。
- *不变量*：#2（一切写经行为者）、#5（有界、可取消）。
- *R2 门槛*：调度是机制不是质量；它继承 B1/B2 的门。
- *失败模式*：**静默窗口 bug**（一次环节悄悄跑坏）→ 每次运行都发出可观察的 `SweepReport` 式结果（触及、合并、取代了哪些页面），坏运行可见而非无声。

**B4. 惊讶度优先排序。**
- *什么*：做梦环节的工作队列按惊讶度（surprisal，新颖性）优先排序。
- *为什么*：Honcho 发现最有信息量的整编发生在最令人惊讶的材料上。
- *机制*：代理惊讶度 = 到最近既有页面的嵌入距离（已有嵌入）；按它为 `cold_episodic`/簇队列排序。
- *不变量*：只排序；无 schema。
- *R2 门槛*：继承 B2 的门。
- *失败模式*：代理偏离真实惊讶度 → 它只是*排序*有界工作，最坏情形是次优排序，不是错误输出。

### 桶 C——访问加权保留（用户的具体诉求；大部分已建成）

**C1. 补上读路径强化缺口。**
- *什么*：把 `spawn_access_bump` 接进 `memory_read_page`（`server.rs:3612`）、关联遍历（`related_walk`，`server.rs:3688`）与 `memory_explore`（`server.rs:4701`）——今天什么都不强化的三条读路径。
- *为什么*：人类直接打开的页面、或图遍历呈现的页面同样被*使用*，理应像搜索命中一样抵抗衰减。
- *机制*：复用完全相同的获准路径：`spawn_access_bump(ids, actor)`，异步、由 `ACCESS_BUMP_COOLDOWN` 限流、FTS 豁免。对关联遍历，遍历过的页面（不只是种子）都 bump，按操作者键控。
- *Schema 增量*：无（V03/V43 已存在）。
- *不变量*：#2/#3（模式已遵守）、#13（无 LLM）、#16（逐行为者广度是归因，不是读过滤器）。
- *R2 门槛*：无，因为这是强化输入，不是排名变更；但要做一次召回抽查，确认被强化的页面能在一次原本过不了的清扫中幸存。
- *失败模式*：读放大（遍历 50 页 bump 50 次）→ 每 `(page, operator)` 60 秒的限流已经界定它；必要时给遍历 bump 的广度设上限。

**C2. 连接 / 图度加成。**
- *什么*：让链接良好的页面（`page_links` 度数高）抵抗衰减。
- *为什么*：mcp-memory-service 的「connection boost」；枢纽页面即便不常被直接命中也是承重的。
- *机制*：把一个有界的度数项折进保留公式（第二个类广度因子），清扫时从 `page_links` 计算（不在热读路径上；清扫本就做批量遍历）。
- *Schema 增量*：无（`page_links` 已存在）；度数在清扫中计算。
- *不变量*：#2（清扫时批量，无热路径 N+1）；默认权重 0 → 恒等，无逐出断崖（#16）。
- *R2 门槛*：度数若进入*排名*须过 R2 门；仅用于保留时需要对清扫逐出集做无回退检查。
- *失败模式*：流行度/枢纽偏置固化陈旧枢纽 → 权重保持小而有界；`Stale` 反馈仍把它打到下限。

**C3. 守卫（这些轴保持分离）。**
- 为置顶/关键页面设受保护的**下限**，让流行度偏置压不沉它们（已有：置顶豁免清扫）。
- 访问上保持**对数压缩**（`ln(1+access_count)`），让失控的读取者无法独大。
- 把**访问→保留**与**证据→置信度**保持为**分离的轴**（C 对 B1）：强化说的是「仍在被使用」，信念强度说的是「仍然为真」。混同两者会重新制造固化失败。
- 访问**不得阻塞 TTL 清理**：带 `expires_at` 的页面无论多热都会删除（现行 TTL 环节顺序已经强制这一点）。

---

## Schema 增量汇总

| 迁移 | 用途 | 桶 |
|---|---|---|
| V65 | `pages.compacted_at`（可空）+ frontmatter `compacted` 标记 | A2（A3 也读） |
| V66 *（仅在需要时）* | `contradicts` 边类型（若尚不可表达） | A5 |
| — | 无 | A1、A3 合并出处（复用 `page_evidence`）、A4、B1–B4（复用 V37/V61/V63）、C1–C3（复用 V03/V43/`page_links`） |

本设计的大部分**不带新列**就能交付：基底（V37 salience、V43 逐行为者访问、V61 摘要、V63 证据、`page_links`）已经存在且未被充分利用。唯一确定的新列是 A2 的压缩标记。

---

## 分阶段 PR 计划（release/2.4；各自 TDD、CHANGELOG `### Added`、相关处带 R2 差值）

排序是先最便宜最安全。每个触及 LLM 或改变排名的 PR 都以**选择启用 / 默认关闭**交付，在 **R2 框架**（已建成，#771/#772；`crates/ai-memory-consolidate/tests/recall_eval.rs`）证明 triple/QA 差值之前不默认开启。

**阶段 1：便宜、零 LLM、安全（无排名变更）：**
- **PR：C1 全读路径访问强化**：把 `spawn_access_bump` 接进 `memory_read_page`、关联遍历与 `memory_explore`，走既有限流异步单写入器路径。测试：被强化的页面能在一次原本过不了的清扫中幸存；限流被遵守；多行为者广度被记录。
- **PR：A1 依类型/层级保留曲线**：配置驱动的逐 `(tier,kind)` 半衰期，恒等默认。测试：默认映射 = 逐字节相同分数；表驱动的逐层级逐出。

**阶段 2：零 LLM 深度：**
- **PR：A2 抽取式降层**（+ V65 标记）：压缩冷情节性页面而非逐出；可逆性测试（从取代恢复）；不重复压缩。
- **PR：A3 + A4 冷簇去重 + 熵预过滤**：在 `cold_episodic` 集上做自适应 eps 的 DBSCAN；取代而非删除；熵门。测试：无 O(N²)、保守 eps、经幸存者保住召回。
- **PR：A5 零 LLM 矛盾边**：0.4–0.75 带 → `contradicts` 边 → `memory_lint` 发现，时间戳裁决仅建议性。

**阶段 3：LLM 做梦环节（选择启用，R2 已证）：**
- **PR：B1 信念强度激活**：钳位权威因子（逐行为者 + 新近度加权、置信度上限），按 [`design-hindsight-borrowings.md`](/design-hindsight-borrowings/) §3；有 R2 数字之前藏在旗标后。
- **PR：B2 + B3 + B4 做梦环节**：经 `experience.rs`/`apply_eval_gate`/`apply_batch` 的冷簇 LLM 改写（`dry_run`、来源保持可达）+ 事件/空闲调度带活动即取消 + 惊讶度优先排序。默认关闭；每次运行发出可观察的结果报告。

每个影响排名或触及 LLM 的 PR（阶段 3 全部，以及任何非默认 A1 曲线或 A5 边进排名）都把 **R2 差值写进 CHANGELOG/PR 正文**，且只在 R2 显示无召回回退、并在其声称质量之处有正 triple/QA 差值之后才默认开启。见 [`research-2026-landscape.md`](/research-2026-landscape/) §R2 与 §R7 的渐进披露工作（A2 的 L0/L1/L2 降层为其供料）。

---

## 迁移与升级安全（既有存储不得损坏或丢数据）

交付这些内容的 2.4 升级必须能干净地打开一个大体量、已迁移的存储，保持每个索引一致，并且什么也不丢——与 V62/#776 上线时被要求的同一条杠。本节按阶段把这些保证写明，并编码那次事故的教训。

### 1. 迁移只做增量 DDL；回填惰性 / 幂等 / 可续跑 / WAL 有界

新迁移从 **V65** 开始，且都是增量的。A2 的 `compacted_at` 是 `ADD COLUMN`（可空）：瞬时完成，无表重写，大存储上不加锁。任何已交付迁移的 SQL 从不就地编辑：那样会触发 refinery 的分歧检查。V62 是历史例外。其精确的 v2.2.1 校验和在运行器启动之前被修复为嵌入式校验和（#1443），此后 `set_abort_divergent(true)` 使任何未知编辑都是致命的。`set_abort_missing(true)` 还让*领先于*二进制的存储失败即拒绝（fail-closed）。未来的变更绝不能就地编辑已交付迁移、也不能放宽窄的 V62 修复；`scripts/check-migrations-immutable.sh` 在 CI 里强制这条规则。

**任何数据回填都在启动路径上运行，不在迁移事务里**：分块、可续跑、WAL 检查点，仿照 #776 对 V62 的先例：`backfill_page_windows` / `backfill_page_windows_in_batches`（`ops.rs:861`、`:867`），它在有界批次里提交（`PAGE_WINDOW_BACKFILL_BATCH`，`ops.rs:824`）并在每批之后对 WAL 做检查点，因此不会在超大存储上累积无界 WAL，且被中断时从游标续跑（`ops.rs:830-839`）。回填在不需要它的存储上是**快速空操作**（没有行匹配谓词）。A2 是这里唯一触及页面正文的阶段，而且它是经清扫懒惰地做；没有一次性正文回填；标记列随清扫压缩而填充，不在启动迁移里。

### 2. 升级不给既有用户带来行为变化惊吓

- **A1 依类型/层级保留曲线：默认复现当前行为。** 默认 `half_lives` 映射是对每个层级都一样的单条约 35 天曲线，与今天的标量 `λ=0.02` 逐字节相同（`decay.rs:38`）。因此升级**不会**在升级后第一次遗忘清扫时大规模逐出情节性记忆。更激进的逐层级曲线严格经 `[decay]` 配置选择启用。（情节性逐出本就是可恢复的冷→墓碑→180 天宽限路径，且置顶/semantic/procedural 豁免，但显式规则无论如何都成立：任何升级都不大规模逐出。）
- **A2 抽取式降层：可逆、非破坏。** 完整正文留在 git 历史与取代链里，所以压缩前版本可达（不变量 #16，败者保持可达；`restore-page` 可恢复它）。只有情节性页面被压缩，绝不压缩置顶/semantic/procedural。`compacted_at` 标记（V65）把故意短小的页面与变冷的页面区分开，使清扫绝不双重处理或重复压缩。降层是选择启用/带门的。
- **A3 冷簇去重 + A5 矛盾边：注记，绝不销毁。** A3 经取代塌缩（被合并掉的重复页保持可达），绝不硬删来源；A5 只写一条边与一个 lint 发现（时间戳裁决是建议性的）。两者都用保守阈值且选择启用。
- **B1 信念强度 → 排名：默认关闭。** 这是唯一改变*检索排名*的桶，所以它默认关闭，并在允许默认开启之前以一个 R2 数字为门。既有用户在选择启用之前看不到任何排名变化。
- **B2 做梦改写/合并：绝不删除来源。** 原件活在 git 与取代链里；先 `dry_run`；R2 门控；选择启用的 LLM。零 LLM 默认路径（#13）不受影响；无提供方的存储从不运行 B2。每次合并都在批次写入时检查每个所选来源版本仍然最新。任一成员变更则整簇跳过并计入报告；更新的编辑与未变更的同伴保持完好，留给下一轮。
- **C1 更多读路径上的访问强化：严格非破坏。** 它只抬高保留分数（让记忆多留一会儿）；它永远不能降低分数或删除任何东西，也仍不能阻塞 TTL 清理（TTL 环节无视页面多热照常运行）。它留在限流/异步单写入器路径上，因此没有热路径或数据完整性风险。

### 3. 恢复与证明

`serve` 启动时在应用迁移之前，**仅在 1.x→2.0 OKF 路径上**写整个数据目录的**迁移前安全归档**（#633；`ai-memory-wiki/src/backup.rs`，`create_pre_migration_backup` 在 `:125`，回执（receipt）`pre-migration-backup.json`，`:21`），wiki 错误路径会把卡住的用户指向恢复它（`ai-memory-wiki/src/error.rs:51`）；任何其他启动时的 schema 迁移不带包运行，而当那即将发生时启动警告会点名 schema 版本。除此之外，每个触及状态的步骤都把其来源保持为 **git 里可 diff、经取代可达**，直到既有的 180 天墓碑宽限 + 硬删（`DecayParams::hard_delete_after_days`，`decay.rs:43`）。

**携带这些特性的任何发行之前的证明杠**（#776 / 2.3.2 模型）：精确 RC SHA 上全跨平台 CI 矩阵全绿**并16560且**对真实 marvin 存储做一次活体部署 + 验证（大存储干净打开、索引一致、无数据丢失），正如 V62/#776 当年被验证的那样。对任何会变更已存内容的改动，单元测试全绿是不够的。

### 4. 降级注记

增量列加 `migrations::run` 里的 `set_abort_missing(true)`，意味着更旧的二进制打开更新的存储会**失败即拒绝**，抛出可操作的 `StoreError::DataSchemaAhead`（由 `classify_run_error` 引发）。它点名已应用与所支持的版本并拒绝打开，而不是静默损坏一个它不理解的存储。每个新迁移都必须保住这条保证。

## R2 验收

R2 是可复现的 LongMemEval-V2 召回评测框架（`crates/ai-memory-consolidate/tests/recall_eval.rs`，建于 #771/#772）。它是这项工作的门：

- **无回退门（任何改变已存内容或排名的东西都必须过）**：A2 压缩、A3 去重与 A4 过滤不得相对变更前语料降低召回。如果保留 token 是正确的假设，召回就守得住。
- **质量门（B1/B2 默认开启之前必须过）**：必须显示正的 triple 准确率 / QA 差值，而不只是「没有更差」。数字存在之前藏在旗标后交付。
- **排序/调度（B3/B4）**：无独立 R2 杠，因为它们继承 B2 的门；正确性由单元/集成测试证明（活动即取消、有界工作、每次运行可观察的结果）。
- **访问强化（C1/C2）**：强化是清扫的*输入*，不是排名变更，所以没有 R2 质量杠；它带一个针对性回归测试（被使用的页面能在一次原本过不了的清扫中幸存）代替。

诚实的底线：桶 A 与桶 C 现在就能在我们的零 LLM 阵地上交付，并补上真实的缺口（C1 的读路径强化空洞、A1 的单 λ 衰减）。桶 B 激活一直被刻意休眠在这个框架背后的基底，在 R2 说它配得上之前不会默认开启。
