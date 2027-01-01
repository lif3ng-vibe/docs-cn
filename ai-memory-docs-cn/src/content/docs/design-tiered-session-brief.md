---
title: "分层 L0/L1/L2 SessionStart 简报"
description: "把启动简报的 `max_chars` 预算改成覆盖优先的抽取式 L0/L1 打包，剩余字节再提升到整段正文，同一预算装下更多常驻页面，仍是零 LLM。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-tiered-session-brief.md"
---

**状态**：已在 3.1 由 PR [#1264](https://github.com/akitaonrails/ai-memory/pull/1264) 实现；本文是记录在案的设计（design of record）。下文的基线、上线与 PR 计划各节描述的是评审通过的提案，不是未完成的工作。当前行为总结在 [`ARCHITECTURE.md`](/architecture/#数据流)。

本设计完成了全景研究（landscape）R7 剩余的工作：在选择启用的 SessionStart 项目简报上消费抽取式 L0/L1/L2 层级。提案基线已在 `main` 的 `dbe928e3`（`release: v3.0.0`）上核对。

思路仅取自 OpenViking 的渐进披露层级与 Letta-code 的 MemFS 目录延迟，不引入任何一家的代码树（OpenViking 是 AGPLv3）。没有 `viking://` URI 方案，没有 VLM 边车，没有 TrieHI 索引，也没有落盘的 `MEMORY.md` 约定。

## 问题

`crates/ai-memory-hooks/src/router.rs` 的 `render_session_brief`（约 2391 行）把 `[briefing] max_chars`（默认 4000，钳制 1500-20000）花在至多 24 个核心页面（置顶 / `_rules/` / `_slots/`）的完整 L2 正文上，然后是至多 10 个近期页面的纯标题，最后是一条省略后缀。

打包是贪心且按后缀截断的。它把每个核心页面写成 `## {title} (`{path}`)` 加 `page.body.trim()`。第一个放不下的正文用 `BRIEF_TRUNCATED_NOTICE` 截断，其后每个核心页面都被省略成路径指针。于是一篇长的 `_rules/` 页面吃掉整个预算；后面的常驻页面即便一句话摘要放得下，也变成被省略的指针。

OpenViking 报告的 34-91% 输入 token 削减几乎全部来自延迟全文。Letta-code MemFS v2 每回合编译根目录 `*.md`，把子目录藏到索引文件后面。全景 R7（`docs/research-2026-landscape.md`，约 592-615 行）早已点名这个缺口。2.4 部分实现了它——为冷情节页面*持久化*抽取式层级（`docs/design-memory-aging.md` 的 A2）。剩下的 R7 是在启动简报上*消费*这些层级（以及从未压缩页面上的同一批抽取式兜底）。

这是热路径上的 token 效率改动：每个选择启用的会话启动都同步执行，在 `GET /handoff` 预算之内（shell 钩子 `curl --max-time 1.0`，见 `hooks/_lib.sh`；原生的 `DEFAULT_HANDOFF_TIMEOUT` 是 3 秒，见 `crates/ai-memory-cli/src/commands/hook.rs`）。

## 已有的东西（不要重建）

### SessionStart 简报渲染器

已在 `crates/ai-memory-hooks/src/router.rs` 核实：

- `BRIEF_BUDGET_DEFAULT = 4_000`、`BRIEF_BUDGET_MIN = 1_500`、`BRIEF_BUDGET_MAX = 20_000`（UTF-8 字节，经 `truncate_at_char_boundary` 在码点边界截断；标记键名是 `max_chars`）。
- `BRIEF_CORE_PAGES_LIMIT = 24`、`BRIEF_RECENT_PAGES_LIMIT = 10`。
- `render_requested_session_brief`（约 2051 行）只在查询旗标 `briefing` 为真时运行。它钳制 `briefing_budget`，经 `session_brief_pages_with_slot_visibility` 取数，然后调 `render_session_brief`。
- 今天的打包优先级从高到低：闭合不受信任围栏 + 智能体脚注（经 `brief_tail_len` 预留）→ 安全前置段 + `UNTRUSTED_MEMORY_NOTICE` → 完整页面正文 → 省略指针 → 近期标题。正文打包之前，可变区域的三分之一先留给指针各节，没用上再还回去。
- 一旦某个核心页面放不下，其后每个都被省略。省略集合始终是 `core` 的一个后缀。
- 不受信任正文里的围栏标记被 HTML 转义（`escape_untrusted_history_tail`）；转义只会变长，所以最后对不受信任区域（绝不是前置段，绝不是闭合围栏）做一次钳制，在转义之后守住预算。
- 测试：`render_session_brief_enforces_budget`、`render_session_brief_never_exceeds_budget`、`brief_budget_floor_clears_the_mandatory_scaffold`（约 16281 行）。下限必须超过脚手架，且仍给页面内容留下 ≥500 字节。按当前常量重算的 `brief_scaffold_len` 是 816 字节（`BRIEF_PREAMBLE_TITLE` 是 85 个 UTF-8 字节：罗盘 emoji U+1F9ED 占四字节，标题的 U+2014 占三字节）。`BRIEF_BUDGET_MIN` 下的剩余是 684。脚注加上「 or `memory_read_page`」是 22 字节（剩余 662），仍 ≥500。commit 4 在那个 SHA 上从 `brief_scaffold_len()` 重算。
- 安全提示、两个不受信任历史标记与 `BRIEF_AGENT_FOOTER` 都不可用预算交换。

### 存储取数

`crates/ai-memory-store/src/reader.rs` 的 `BriefPageBody`（约 1720 行）是 `{path, title, body, pinned, updated_at}`。只有完整正文。没有摘要（abstract）、summary 或 frontmatter。

`session_brief_pages` / `session_brief_pages_with_slot_visibility`（约 7703-7760 行）：

```sql
SELECT path, title, body, pinned, updated_at
FROM pages
WHERE workspace_id = ?1 AND project_id = ?2 AND is_latest = 1
  AND not-expired
  AND (path GLOB '_rules/*'
       OR (pinned = 1 AND path NOT GLOB '_slots/*')
       OR slot-visibility-sql)
ORDER BY pinned DESC, path ASC
LIMIT ?3
```

核心集合 = 置顶页面（除 `_slots/` 分支之外的任意路径，该分支有自己的谓词）、`_rules/` 下的一切，以及可见的 `_slots/`。未置顶的 `gotchas/`、`decisions/`、`procedures/` 页面不在此集合中，除非被置顶。近期行只有标题，最新的在前，按 slot 过滤，覆盖整个项目。

隔离：兄弟项目绝不泄漏（`crates/ai-memory-store/src/lib.rs` 的 `session_brief_pages_selects_core_pages_and_isolates_projects`）。slot 可见性：`crates/ai-memory-core/src/slots.rs` 的 `SlotVisibility::for_viewer`，在 SQL 里应用（`slot_visibility.rs`）。

`pages.body` 是不含 YAML frontmatter 的 markdown（`crates/ai-memory-core/src/page.rs` 的 `NewPage.body`）。摘要存放在 `pages.frontmatter_json`。当前的 SELECT 看不到 `abstract:` 或 `summary:`。

wiki 写入自动置顶 slot。`Wiki::write_page` 做 `pinned = pinned || is_slot_path(&path)`（`wiki.rs` ~2683），reindex 的 `IndexMetadata` 也 OR 同样的条件（`wiki.rs` ~2995-2999）。因此生产环境的 `_slots/` 行落在 `ORDER BY pinned DESC` 前缀里。未置顶的 slot 只存在于仅入库的夹具（store-only fixtures）里（`session_brief_pages_selects_core_pages_and_isolates_projects` 的 `sample_page` 不经过那个 OR）。简报仍把 `is_slot_path` 当特权对待，以免夹具或裸 upsert 让一个 slot 排在未置顶的 `_rules/` L1/L2 之后被丢掉。生产的 SessionStart 不会把一个 slot 省略在 `_rules/` L0 之后，除非 24 个置顶页面已经填满 `BRIEF_CORE_PAGES_LIMIT`（既有的取数上限）。

### 抽取式 L0/L1 已存在于三处

它们在截取大小与散文粒度上并不一致。

| 位置 | 顺序 | 散文兜底 | 截取 |
|---|---|---|---|
| Profile digest 的 `ProfileEntry::from_page`（`profile.rs` ~452-475） | `summary`，其次 `abstract`，再其次第一行散文（再不行用标题） | `first_prose_line`：跳过标题、`---`、ADR 元数据字段 | 240 **字节**，省略号（`ENTRY_STATEMENT_MAX_BYTES`） |
| A2 压缩的 `summary_line`（`crates/ai-memory-consolidate/src/compaction.rs` ~68-91） | `summary`，其次 `abstract`，再其次第一个非空、非标题的**段落** | 折叠空白 | `MAX_SUMMARY_LEN = 500` 字节，省略号 |
| V61 / wiki 的 `frontmatter_abstract`（`wiki.rs` ~3099，在 `embed.rs` 里重复） | 仅 `abstract` | 无 | 存储上限 `MAX_PAGE_ABSTRACT_LEN = 1024`（`page.rs` ~166） |

A2 压缩（`build_compacted_markdown`）：保持 L0 `abstract:` frontmatter 不动，在新正文顶部写一行 L1 摘要行，把正则挖出的 keep-token 当 L2 标识符，丢掉尾部散文，设 `compacted: true`。V65 的 `pages.compacted_at` 在 upsert 收口点（`ops.rs` ~1719-1729）从那个 frontmatter 镜像派生。经 `[decay] compact_cold_episodic` 选择启用（默认关）。可通过取代（supersession）/ `restore-page` 逆转。

复用 profile 的顺序做 L1，用 A2 的 500 字节段落截取做简报的 L1 预算。OpenViking 的 4000 字符 L1 overview 相当于本项目整个默认简报，作为这里逐页面的 L1 太大。

### 标记文件与每会话一次的门

`.ai-memory.toml`：

```toml
[briefing]
inject_on_session_start = true
max_chars = 4000
```

选择启用，缺省即关（`HandoffQuery.briefing`，由 `crates/ai-memory-cli/src/commands/hook_capture.rs` ~650-720 的 `marker_query_suffix_impl_from_selection` 转发）。真值判断与钳制都在服务器侧。`inject_on_session_start` 与 `max_chars` 已在标记文件的边界键列表里（`marker.rs` 的 `declares_more_than_capture`）。

每会话一次是客户端的门：Claude 类的 SessionStart 注入一次；Kimi（SessionStart 的 stdout 被丢弃）只在第一条用户提示词上发 `&briefing=`（`hook.rs` ~1072-1130，`briefed/<key>` 哨兵）。只要旗标为真，服务器就会重组简报。`/clear` 在 Claude 上会重新简报；Kimi v1 不会；本设计不改这一点。

### 其他看似 L0/L2 的面

- `memory_query` 的片段：FTS5 `snippet(..., 24)`（约 24 词）。全景研究称它为 L0。那个片段是围绕命中词的搜索命中窗口。页面摘要在 frontmatter 里。
- `memory_read_page`：完整正文（L2），可选 `include_related`。
- `memory_briefing`：结构化 JSON 快照（计数、`rules`/`slots`/`recent` 标题、选择启用的 10 条 `pinned` 列表、选择启用的 `settled_first`）。空的 `pinned` 省略；`settled_first` 默认关。与 `render_session_brief` 是不同的代码路径。v1 保持它的 JSON 形状不变。
- `memory_explore`：在该快照上生成 LLM 散文；没有提供方时降级为 JSON。不要把 SessionStart 简报放到这条路径上。
- MCP 工具：冻结在 23 个（`crates/ai-memory-mcp/src/server.rs` ~7940 的 `MCP_TOOL_NAMES`）。脚注已经让智能体调 `memory_query` 拿细节。

### R7 已经花掉的

A2 为冷情节页面持久化了 L0/L1/L2 *形状*。V61 的 `page_abstract_embeddings` 加 `[retrieval] abstract_vectors`（默认关）是覆盖 `abstract:` 文本的检索排序流。两者都不是 SessionStart 简报。本工作不需要摘要嵌入。

磁盘上最新的迁移是 V76。新表会是 V77 且受备份门控。本设计不加任何表。

## 本设计必须守住的不变量

从 `AGENTS.md` 复述，因为它们约束打包：

1. **单一配置读取路径（#1）**。标记的 `[briefing]` 随请求转发。服务器用既有常量钳制。渲染器内部不新增环境变量重读。
2. **钩子有界（#5）**。`POST /hook` 保持即发即忘（脚本超时 ≤200 ms，202/429）。简报在 `GET /handoff` 上编译，那已经是一个同步的 SessionStart 读取（shell 1 秒 / 原生 3 秒）。保持廉价：不调 LLM，不加网络，不上 VLM，不加 SQL 表，同样的 24 正文取数。抽取只是对取数已在内存里的内容做字符串操作。
3. **净化器是唯一入口（#6）**。简报输出是不受信任的历史数据。安全提示、两个围栏标记、转义环节与脚注都不可用预算交换。检索到的记忆永远不是指令。
4. **零 LLM 默认（#13）**。捕获、搜索和这份简报在没有提供方时也要工作。只用抽取式 L0/L1。
5. **页面共享，接力棒自有（#16）**。简报不按 `author_id` 过滤页面。slot 可见性保持既有的 `SlotVisibility::for_viewer` SQL 谓词。
6. **MCP 工具数在本提案中冻结在 23**。不加 `memory_brief_expand`。脚注已经指向后续工具。
7. **wiki 变更仍走 `Wiki::write_page` / `apply_batch`**。本设计不写 wiki 文件，只读最新行。

## 目标与非目标

### 目标

- 同样的 `max_chars` 装下更多常驻页面，被省略的 `_rules/` 与置顶页面更少，仍是零 LLM。
- 以逐页面 L0（放得下时加 L1）开头；预算还有剩余时才扩展到 L2 正文，且有一个定义明确的特权集合优先拿到深度。
- 一个抽取式助手，让简报、profile digest 的 frontmatter 顺序与 A2 的 L1 截取保持一致。
- 为拥挤的非特权页面族提供目录索引*呈现*，只在渲染器里做。
- 回滚 = 还原渲染器。没有数据迁移。

### 非目标

- 新 MCP 工具，或任何让 `MCP_TOOL_NAMES.len()` 偏离 23 的改动。
- `memory_query detail=` / `path_prefix=` 的 SQL LIKE（R7 的 OpenViking TrieHI 半边）。本设计落地后跟进。本设计最后一节只是一个指针，没有查询 schema。
- 用 LLM 或 VLM 边车生成 L0/L1。
- 收录 OpenViking 或 Letta 代码；`viking://` URI；TrieHI；VLM。
- 在 v1 改 `memory_briefing` 的 JSON（空 `pinned` 省略，`settled_first` 默认关）。
- memU 的 procedure-evolve、Hindsight 的 `is_stale` / delta、Graphiti 的 window-close。
- 调高 `MAX_PAGE_ABSTRACT_LEN`（1024）或 `BRIEF_CORE_PAGES_LIMIT`（24）。
- 新的落盘 `MEMORY.md` / `.abstract.md` / `.overview.md` 约定。
- 在 v1 把核心取数扩展到未置顶的 `gotchas/` / `decisions/` / `procedures/`。
- 版本号提升 / 发布标签。

## 关键决策

1. **L0/L1 抽取来源与截取**。L0：frontmatter `abstract:` 非空则用之，否则 `summary:` 非空则用之，否则用开头散文，以 `truncate_utf8_bytes` 截到 **256 个 UTF-8 字节**（省略号算在上限内）。L1：`summary:`，其次 `abstract:`，再其次开头散文，截到 **500 个 UTF-8 字节**，与 A2 的 `MAX_SUMMARY_LEN` 一致。不调高 `MAX_PAGE_ABSTRACT_LEN`。只在简报侧截取。L2：现在的 `pages.body`（已经剥掉 frontmatter）。理由：OpenViking 的 L0 就是 abstract；操作者写的 `summary:` 是 `abstract:` 缺失时的自然兜底。把第一段排在 `summary:` 之前，会让操作者已经总结过的页面 L0 比 L1 还差。我们存的摘要可能有 1024 字节，会把整个默认简报花在四个页面上。OpenViking 的 4000 字符 L1 就是我们的全部默认预算。L0 与 L1 用同一条短摘要是一次零增量升级（no-op）。
2. **L2 提升的特权集合**。`pinned == true` 或 `is_slot_path(path)`（`_slots/…`）的页面是特权页面。未置顶的 `_rules/` 页面走覆盖优先：在特权集合之外任何人拿 L1/L2 之前，它们全部先拿到 L0。理由：pin 是操作者的深度信号；slot 按构造就是常驻热上下文（且 wiki 写入会自动置顶它们）。未置顶的 `_rules/` 正是今天互相饿死的页面。`is_slot_path` 留在谓词里，作为对仅入库夹具的纵深防御。
3. **目录索引是纯渲染压缩**。不新增 wiki 文件。计价按**独立**的 `## {title} (`{path}`)` 标题加层级文本计。五个赋值步骤都做完之后，如果 `{_rules, gotchas, decisions, procedures}` 同一第一路径段里仍有 ≥4 个非特权页面停在 L0，就把它们渲染成一个紧凑的 `path + L0` 列表。不要拿这些节省再去做提升（不动点）。剩余字节给省略助手，再给近期。v1 里唯一真正以非特权身份出现的拥挤族是 `_rules/`。特权与 L1/L2 兄弟页面在各自的存储顺序位置保留自己的标题。
4. **`BriefPageBody` 增加助手需要的原始材料**。加 `frontmatter_json: serde_json::Value`。渲染器调一个核心助手。存储仍只做取数。理由：抽取必须只活在一个地方；`ai-memory-store` 不该拥有截取策略。更早的草稿还带一个 `compacted` 旗标；打包不读它，所以不取。
5. **briefing 开着分层就开着**。不加 `[briefing] tiered` 开关。briefing 本身就是「在每个会话启动上花 token」的选择启用。小 wiki 仍拿完整正文：页面少时特权 L2 提升就能填满预算。pin 与 `max_chars` 仍是深度旋钮。今天承诺 L2 优先的标记文件与 cookbook 句子和打包器同一个 commit 落地（见 commit 4）。
6. **不加新 MCP 工具**。扩展 `BRIEF_AGENT_FOOTER`，在 `memory_query` 旁边点名 `memory_read_page`。把省略标题指向 `memory_read_page`（调用方已有路径）。近期/搜索的框架文本保持 `memory_query`。后续线索留在受信任框架里（前置段、提示、脚注、省略/近期标题）。目录索引标题不带工具指令。工具数保持 23。
7. **不做 schema 迁移**。frontmatter 加正文已经装着文本。V61 嵌入用于排序。A2 已把压缩后的正文持久化在 git 里。最新迁移是 V76；我们不需要 V77。
8. **Semver：minor（3.1）**。CHANGELOG `### Changed`（选择启用的简报打包方式变了）。工作目标是 `release/3.1`，即下一个 minor 的常驻分支。
9. **L0 环节之后，省略常驻规则的指针仍被预留**。今天渲染器让省略先拿——被挤出去的 `_rules/` 页面是智能体没收到的常驻规则。L0 优先在最大截取下仍会省略一个后缀（标题加 256 字节 L0 约 330-360 字节；4000 字节简报对取来的 24 页大概装 8-9 个最大尺寸 L0）。L0 环节之后，先为那个后缀预留省略节，至少是纯计数行，然后才做任何 L1/L2 提升。提升不得把省略节吃光。命名公式（`recent_cap`、`count_only_floor`、`remaining`）在 §3。
10. **只有标题的页面渲染为一行路径**。空正文且空 frontmatter：单行 `- `{path}``，与省略列表同一语法。把这一行计价。拒绝空白 `##` 标题。该页面算作已在最大深度，因此不阻塞兄弟页面的 L2。
## 提案设计

### 1. `ai-memory-core` 里的抽取式助手

新模块 `crates/ai-memory-core/src/excerpt.rs`，无 IO，从 `lib.rs` 导出。与 profile digest 相同的 frontmatter 键与散文跳过清单，截取是简报专属的。

```rust
pub const BRIEF_L0_MAX_BYTES: usize = 256;
pub const BRIEF_L1_MAX_BYTES: usize = 500; // A2 MAX_SUMMARY_LEN

pub struct PageExcerpt {
    pub l0: Option<String>,
    pub l1: Option<String>,
}

pub fn excerpt_from_page(
    frontmatter: &serde_json::Value,
    body: &str,
) -> PageExcerpt { /* … */ }

pub fn leading_prose(body: &str) -> Option<String> { /* … */ }

pub fn frontmatter_nonempty<'a>(
    frontmatter: &'a serde_json::Value,
    key: &str,
) -> Option<&'a str> { /* trim, reject empty */ }
```

**L0**：`abstract` 非空则用之，否则 `summary` 非空则用之，否则 `leading_prose(body)`。用 `truncate_utf8_bytes(..., 256)` 截取。

**L1**：`summary` 非空则用之，否则 `abstract` 非空则用之，否则 `leading_prose(body)`。用 `truncate_utf8_bytes(..., 500)` 截取。

`leading_prose` 逐个走 `\n\n` 块，像 A2 的 `summary_line`（`compaction.rs` ~79-89），并且跨块继续读，直到超出 L1 截取能装下的量。无论在哪一行，它都跳过 `#` 标题行、孤立的 `---` 行与 `is_metadata_field`（`profile.rs` 里已是 `pub`；调用它，不要搬走 `ADR_METADATA_LABELS`），其余照 A2 现状折叠（`split_whitespace` 用空格连接）。`# Title\n\nUse nextest.` 产出 `Use nextest.`。更早的草稿在第一段就停；风险评审发现有的规则页以一句自我介绍开头（"This page collects the security rules."），之后每条规则都丢了，所以这个走读会继续读进列表。

另外跳过修剪后以 `_Extractively compacted from a cold episodic page`（A2 脚注前缀）开头的块并继续。不要把 `COMPACTION_FOOTER` 引进 `ai-memory-core`。一个只剩这条脚注的压缩正文没有散文，落到纯标题。

必需的走读测试（全部用空 frontmatter，让 L0/L1 来自正文）：

- `# Title\n\nUse nextest.` → L0 与 L1 都是 `Use nextest.`
- `profile.rs` ~1066-1072 的 ADR 模板（`# Title`、带 HTML 注释的 status 字段、`## Context`，然后 `Readers blocked the writer under load.`）→ L0/L1 是 `Readers blocked the writer under load.`
- 无空行 ADR：`**Status:** Accepted` 与决策句在同一个 `\n\n` 块里 → L0/L1 是决策句。

空的 abstract/summary 不得产出空白的 `Some("")`。只有空白等于缺失。

**助手 PR 不改 profile digest 输出**。`ProfileEntry::from_page` 可以为 `summary` → `abstract` 的查找调 `frontmatter_nonempty`，并保留 `first_prose_line` 加 240 字节截取。digest 是一句话陈述；简报是一段话。共享键序就是契约。把 digest 换成段落会改变每一次 profile SessionStart，超出范围。

**A2 压缩**可以在后续 PR 里把 `summary_line` 换成 `excerpt_from_page().l1`，只要测试套仍然全绿。不要让简报阻塞那次迁移。A2 已经符合 L1 顺序与 500 字节截取。简报走读也跳过 ADR 元数据行，并在块剩余为空时继续。

**压缩过的页面**。`excerpt_from_page` 只吃 frontmatter 与正文，所以压缩页面不需要旗标就有非空 L0/L1。A2 把 `abstract:` 留在 frontmatter，把 L1 行放在正文顶部，然后是 keep-token，然后是 `COMPACTION_FOOTER`。典型结果：L0 来自 abstract（或 summary，或 L1 行截到 256），L1 来自 summary/abstract/开头散文（A2 行，然后保留的事实），L2 是整个压缩正文含 keep-token。提升到 L2 正是 keep-token 到达智能体的方式。绝不把压缩页面当「跳过抽取」处理（那正是页面变成空节的方式）。

如果 L0 与 L1 会是同一个字符串，两个字段可以都装它；打包器把零增量提升当 no-op。正文已经 ≤500 字节时 L1 与 L2 同理（短规则、没有 keep-token 尾部的压缩页面）。

### 2. 存储取数

扩展核心 SELECT：

```sql
SELECT path, title, body, pinned, updated_at, frontmatter_json
```

把 `frontmatter_json` 解析成 `serde_json::Value`；解析失败用 `{}`（只有正文的摘录）。每次写入都经 `serde_json` 序列化这一列，近期页面查询已经在它上面跑 `json_extract`，所以坏行不是这次取数的新失败模式。

保持限制、顺序、过期、slot SQL 与项目隔离。限制仍是 24 / 10。不取 `page_abstract_embeddings`。

`BriefPageBody` 仍是进程内类型（`Serialize` derive 在线上没用）。加字段不改变 `memory_briefing` 的 JSON（`BriefingPage` / `BriefingSnapshot` 是快照类型）。

commit 3 落字段与 SELECT，此时渲染器仍只读 `path`、`title`、`body`、`pinned`。既有简报测试到 commit 4 为止逐字节不变。

### 3. 打包算法

把流入缓冲的 L2 循环换掉。给每个核心页面赋一个层级，然后渲染一次。

层级：`Omitted | TitleOnly | L0 | L1 | L2`。

**计价模型（权威）**。赋值把**独立**标题加层级文本对预算计价。每个收录的 L0/L1/L2 页面计价为：

```text
\n## {title}{pin} (`{path}`)\n{tier text}\n
```

纯标题页面计一行 `- `{path}``。目录索引不在这个计价模型里。赋值期用的 `rendered_len` 因此高估：它绝不假设会有索引，所以后面的渲染不会因为一次提升溶掉一组而超出预算。索引节省是剩余字节，不再花在进一步提升上（不动点）。赋值之后，剩余先给 `render_brief_omitted_section`，再给 `render_brief_recent_section`。

围栏转义仍是唯一不可预测的增长；既有的转义后钳制处理它。`rendered_len` 是转义前的。

**预留**。命名的量，从既有助手算出。

```text
prefix_len = BRIEF_PREAMBLE_TITLE.len()
           + BRIEF_PREAMBLE_BOUNDARY.len()
           + UNTRUSTED_MEMORY_NOTICE.len()
           + "\n\n".len()
           + UNTRUSTED_HISTORY_START.len()
           + 1
           // 475 at dbe928e3; equals brief_scaffold_len() - brief_tail_len()

content_ceiling  = budget.saturating_sub(brief_tail_len())
variable_region  = content_ceiling.saturating_sub(prefix_len)

recent_full      = render_brief_recent_section(recent, usize::MAX).len()
recent_cap       = min(recent_full, variable_region / 4)

count_only_line(n) = format!(
    "\n**{n} core page(s) omitted by budget** (read via `memory_read_page`)\n"
)
count_only_floor = count_only_line(core.len()).len()
                 // The L0 pass does not yet know the suffix length; core.len()
                 // bounds it, so this is the most digits the line can need.
                 // 0 when core is empty.

l0_spent     = prefix_len + sum of standalone costs of assigned pages
remaining    = content_ceiling.saturating_sub(l0_spent)
full_omitted = render_brief_omitted_section(suffix, usize::MAX).len()

omitted_reserve =
    0                          if suffix is empty
    min(full_omitted, remaining / 4)
      .max(count_only_line(suffix.len()).len())
      .min(remaining)          otherwise

recent_reserve = min(recent_full, remaining.saturating_sub(omitted_reserve) / 4)
```

闭合围栏 + 脚注仍然第一（`content_ceiling`）。`recent_cap` 是 L0 环节的扣留（可变区域全额 / 4）。`recent_reserve` 是 L0 之后的值（省略下限之后的剩余 / 4）。L1/L2 提升只与 `content_ceiling - omitted_reserve - recent_reserve - l0_spent` 竞争。

渲染时，省略节拿到剩余减 `recent_reserve`（提升留了空间的话，它可以从纯计数长成路径列表），然后近期拿省略没用掉的。这保住了今天「省略先拿」的策略，同时不吞掉近期份额。

**赋值，按序**。

1. **L0 覆盖**。按存储顺序（`pinned DESC, path ASC`）走 `core`。每个页面算 L0 文本。若 `l0` 是 `None`，候选是 TitleOnly 路径行。一段比自己的 L0 更便宜的非空正文（frontmatter `abstract:` 或 `summary:` 可以比它描述的正文还长）直接按 L2 覆盖，按自身计价（#1360）。对照 `l0_ceiling = content_ceiling - recent_cap - count_only_floor` 贪心装入（候选放得下指 `l0_spent + cost(candidate) <= l0_ceiling`）。放不下就停。之后每个页面都是 `Omitted`。省略集合仍是定义良好的 **`core` 后缀**，现在是 L0 粒度。

   然后按上面公式算 `remaining`、`omitted_reserve`、`recent_reserve`。后缀为空时 `omitted_reserve` 是 0，没用掉的 `count_only_floor` 留在 `remaining` 里给提升。

   不需要回走。覆盖上限已经扣住了 `recent_cap + count_only_floor`，所以环节之后 `remaining` 至少装得下任意后缀的纯计数行，且 `omitted_reserve` 加 `recent_reserve` 按构造不超过 `remaining`。
2. **特权 L1**。对已收录的特权页面按序：当 `l1` 比 `l0` 长且增量装进预留后的余量时，L0→L1。
3. **特权 L2**。对已收录的特权页面按序：只有*整个* L2 放得下才升级到完整 `body.trim()`。本环节绝不截断 L2。截断一个正文正是今天后面页面挨饿的原因。L2 放不下页面停在 L1。比该页面当前显示的 L1 更便宜的正文总能放下：这种交换是免费的，省下的字节回到余量。第 (5)、(6) 步同理。
4. **非特权 L1**。对其余已收录页面同 (2)。
5. **短正文**。按存储顺序，把任何整个正文比当前显示多出不超过 `SHORT_BODY_SLACK`（128）字节的非特权页面补完。它在 (6) 的门之前运行，所以一个 L1 没放下的页面不会拖住只值一个标题的正文。
6. **非特权 L2**。同 (3)，且只在每个已收录页面都到达其最大有用深度之后：L1（或 L1 是零增量 no-op 时的 L0），或 TitleOnly。纯标题与零增量页面算作已在最大深度，不阻塞兄弟页面的 L2。页面按最便宜的增量优先（存储顺序打破平局），所以剩下的空间能显示尽量多的整页。

风险评审（同一批夹具上新旧渲染器对比）量出了这个排序的取舍：24 条 300-800 字节规则、预算 8000 字节时，旧渲染器显示 12 个完整正文、省略 11 页；覆盖优先的打包器显示全部 24 条，其中完整整页的更少。第 5、6 步只从覆盖用不到的字节里回收完整正文；它们绝不为了另一页的正文把某页逐出简报。

**赋值期间不做 L2 截断**。页面文本剩下的唯一裁剪是 (a) L0/L1 截取本身，(b) 不受信任区域的转义后钳制，与今天相同：一次无声的 `truncate_at_char_boundary`**没17188有**提示。今天的 `BRIEF_TRUNCATED_NOTICE` 只在循环内 L2 截断路径上发出（`router.rs` ~2447-2454）。那条路径消失，所以在打包器 PR 里删掉该常量（或仅当同 PR 清理会让 diff 变大时用 `#[allow(dead_code)]`）。不要把提示挂在钳制上：钳制绝不能吃掉闭合围栏，且当前钳制是无声的。重写 `render_session_brief_enforces_budget`，让 `BRIEF_BUDGET_MIN` 下 2000 字节的首个正文成为一个 L0，后面的 `_rules/` 页面以 L0 出现；删掉 `[truncated by `[briefing] max_chars`]` 断言。

**空项目**。`core.is_empty() && recent.is_empty()` 仍返回 `None`（什么都不注入）。

默认 4000 字节预算、816 字节脚手架、`variable_region` 3184、`count_only_floor` 69、`recent_cap` = `min(recent_full, 796)` 下的算例：

- 今天：一篇 3500 字节的 `_rules/architecture.md` 被截断；`_rules/testing.md` 被省略。
- 分层、短摘要：12 篇带 80 字节摘要的 `_rules/` 页面以 L0 放下（每篇带标题约 150 字节 ≈ 1800 字节）。一篇 400 字节的置顶 `_slots/focus.md` 提升到 L2。两篇置顶 ADR 提升到 L1（500）。剩余可能把一篇未置顶规则提升到 L1。同样的 4000 字节预算装下十二篇常驻页面。
- 分层、最大 L0：24 篇带 256 字节 L0 的 `_rules/` 页面。约 8-9 篇以独立 L0 放下；后缀被省略。省略节仍至少发出纯计数行。若有 L1/L2 提升，只在那条下限之上的字节里运行。

`BRIEF_BUDGET_MIN`（1500，脚手架后剩 684；脚注加 `memory_read_page` 后剩 662）：几个 L0 仍胜过一个被截断的 L2。下限测试保留：脚手架加 ≥500 字节页面空间。

**目录索引算例（计价 vs 渲染）**。五篇非特权 `_rules/` 页面，路径序 `a.md` … `e.md`。赋值计五个独立 H2+L0 块。一篇（`b.md`）提升到 L1；四篇停在 L0。按存储顺序渲染：

- `a.md` 是 `_rules/` 的第一个索引成员（四个 L0 兄弟）：整组 `### `_rules/`` 一次发出（`a`、`c`、`d`、`e` 作为 `- `{path}`: {l0}`）。
- `b.md` 是 L1：在这个存储顺序位置保留它的 `##` 标题。
- `c.md` / `d.md` / `e.md`：跳过，已在组里。

索引节省是给省略再给近期的剩余字节。不要拿这些节省再提升第五篇。

### 4. 渲染形状

保持前置段、安全提示、围栏和脚注。不受信任区域之内：

**L1/L2（以及不在索引里的 L0 页面）的标题**：

```markdown
## {title}{pin} (`{path}`)
{tier text}
```

`{pin}` 在置顶时是 ` 📌`，与今天一致。注入文本里没有 `L0`/`L1`/`L2` 标签（那些名字是维护者词汇）。脚注是后续线索。

**纯标题**（空正文、空 frontmatter、无可抽取 L0）：

```markdown
- `{path}`
```

与省略列表同一列表语法。绝不 `## {title}` 后跟一个空行。

**目录索引**（非特权、同族、≥4 个成员、全部仍 L0，赋值之后应用）：

```markdown
### `{family}/`
- `{path}`: {l0}
- `{path}`: {l0}
```

这个标题里没有工具名。后续线索住在脚注里，在不受信任围栏之外。前置段、提示、省略/近期标题与脚注是受信任框架；把工具线索混进不受信任区域、紧挨着页面摘要，会教智能体把那个区域当系统文本。

整组在其第一个 L0 成员的存储顺序位置发出一次。跳过该组后面的 L0 成员。特权与 L1/L2 兄弟在各自存储顺序位置保留独立标题，不进索引。阈值 4：三条短规则作为普通 L0 标题可读；一打 `_rules/` H2 浪费标题字节。

**省略节**。同一助手，同一降级（完整路径列表 → 部分 + 余量 → 纯计数）。只有路径。把完整标题（`BRIEF_OMITTED_HEADER`）与纯计数变体都从 `memory_query` 改成 `memory_read_page`：被省略的页面恰恰是路径已知的那些。后缀非空且预留下限放得下时（纯计数行），保持省略节非空。在下限已被预留的情况下不得降级成空串。给省略行挂 L0 摘要的成本与直接收录相同。

**近期节**。标题不变（`memory_query` 正是「这些标题可以搜索」的后续）。

**脚注**。最后一个分句改为：

```text
call `memory_query` or `memory_read_page` for detail beyond this brief.
```

`memory_query` 仍是搜索路径（L0 片段）。`memory_read_page` 是被延迟正文的 L2 路径。重测 `brief_scaffold_len`，让 `BRIEF_BUDGET_MIN` 仍以 ≥500 字节页面空间过下限。多出的 22 字节剩 662，仍 ≥500。

**转义与钳制**。不变：从 `history_start` 起 `escape_untrusted_history_tail`，然后若 `buf.len() > content_ceiling` 在字符边界截断不受信任区域，再追加闭合围栏与脚注。

```mermaid
flowchart TD
  start[GET /handoff briefing=1] --> fetch["session_brief_pages_with_slot_visibility<br/>24 core + 10 recent"]
  fetch --> excerpt["excerpt_from_page<br/>frontmatter + body"]
  excerpt --> l0["Assign L0 / TitleOnly prefix of core<br/>suffix = omitted"]
  l0 --> reserves["omitted_reserve + recent_reserve"]
  reserves --> privL1[Upgrade privileged to L1]
  privL1 --> privL2["Upgrade privileged to full L2<br/>only if entire body fits"]
  privL2 --> restL1[Upgrade remaining to L1]
  restL1 --> restL2[Upgrade remaining to L2]
  restL2 --> render["Render standalone headings<br/>index compresses leftover L0 families<br/>omitted then recent"]
  render --> fence[Escape fence markers in untrusted region]
  fence --> clamp[Silent clamp of untrusted region to content_ceiling]
  clamp --> tail[Append closing fence + footer]
```

```mermaid
sequenceDiagram
  participant Hook as SessionStart hook
  participant Handoff as GET /handoff
  participant Store as ReaderPool
  participant Core as excerpt_from_page
  participant Out as Agent context
  Hook->>Handoff: briefing=1, briefing_budget=N
  Note over Hook,Handoff: 1s shell / 3s native. No LLM.
  Handoff->>Store: session_brief_pages_with_slot_visibility
  Store-->>Handoff: BriefPageBody + frontmatter_json
  Handoff->>Core: extract L0/L1 per page
  Core-->>Handoff: PageExcerpt
  Handoff-->>Out: fenced brief (untrusted historical data)
  Note over Out: memory_query / memory_read_page for deferred L2
```

### 5. 默认行为与上线

分层对每个已经选择启用 briefing 的请求运行。没有新标记键。想要旧「倾倒 L2 直到撑爆」形状的操作者，把必须完整出现的页面置顶并调高 `max_chars`（仍钳到 20000）。这与他们现在有的旋钮相同；它开始对更多页面生效。

CHANGELOG 桶：`[Unreleased]` 下的 `### Changed`。这是对既有选择启用的用户可见变化。Semver：minor，3.1 线上的增量渲染。补丁留在 `main`。

回滚：还原渲染器（必要时连同额外的 SELECT 列）。wiki 与 SQLite 行不受影响。已压缩的 A2 页面两种状态都有效。

特性旗标：无。briefing 本身就是旗标。

### 6. 延迟与负载

- 取数：一次既有的读池查询，24 个正文加一个行上已有的 JSON 列。没有额外往返。
- CPU：对 ≤24 页抽取 + 打包，每段正文本就为 L2 在内存里。目标：新增远低于 50 ms，让整个 `GET /handoff`（交接 + 简报 + profile digest）留在 1 秒 shell 预算内。每页的工作由预算而非页面界定：散文走读至多读前 16 KiB，并在超出 L1 截取一个字节处停；各节按算术计价；长于 `BRIEF_BUDGET_MAX`（永远装不下整段）的正文既不转义也不复制。一次隔离压测（24 篇 200 KB 核心页面上 200 并发简报，debug 构建）抓到过早期版本 p50 4.9 s；有了这些界限后与改动前渲染器持平（p50 ~0.37 s，p99 ~0.58 s，由取数主导）。两个复杂度测试把它钉住。
- 存储：磁盘上零新字节。
- Token：默认 4000 字节按项目 ~4 字符/token 的启发式仍约 1k token。这些 token 装很多 L0，预算还有剩才有 L2。调高 `max_chars` 的操作者仍撞 20k 天花板。

不要在每页热路径上加既有 SessionStart debug 事件之外的追踪。一条带 `included_l0`、`included_l1`、`included_l2`、`omitted` 计数的 `tracing::debug!` 就足以诊断打包，而不记录页面正文（正文不受信任，且可能含有净化在入口已剥掉的机密，但简报不该成为它们的第二份日志）。

## API / 接口改动

**标记文件**。没有新键。`[briefing] inject_on_session_start` 与 `max_chars` 仍是契约。`declares_more_than_capture` 不增长。

**HTTP**。`GET /handoff?briefing=&briefing_budget=` 不变。

**MCP**。23 个工具。`memory_briefing` JSON 不变。`memory_query` / `memory_read_page` schema 不变。

**Rust（内部）**。

- `ai_memory_core::excerpt::{excerpt_from_page, PageExcerpt, BRIEF_L0_MAX_BYTES, BRIEF_L1_MAX_BYTES}`
- `BriefPageBody { frontmatter_json, …既有字段 }`
- `render_session_brief` 签名可保持 `(core, recent, budget) -> Option<String>`。它会读新字段。

**脚注文案**。增量提及 `memory_read_page`。省略标题换成 `memory_read_page`。重跑脚手下限测试。

**提示面**。`SNIPPET_BODY` / `MEMORY_INSTRUCTIONS` 已把 briefing 当不受信任历史数据。它们不描述 L2 打包。没有工具数断言变化。除非回归测试开始要求新脚注（不应如此；脚注是钩子注入的），否则不要动那些字符串。

## 数据模型改动

无。没有 V77。没有新列、新表或 wiki 路径。

读已有的 `frontmatter_json` 与 `compacted_at`（frontmatter 自 V01 时代的页面起；`compacted_at` 自 V65）。

若未来某次跟进想要存储的 L0/L1 *列*，以便简报取数不用搬运正文，那将是一次受备份门控的迁移，且要有「frontmatter 不够用」的书面理由。它只在一种性能优化下不够用，而 24 行的规模我们不需要这种优化。

## 考虑过的替代方案

### A. 继续倾倒 L2 正文；调高 `max_chars`

文档便宜，每个会话都贵。默认 4000 存在的原因是简报注入每一次选择启用的启动（`BRIEF_BUDGET_MAX` 上的注释：无界预算会让一行标记在一次 `/clear` 里烧掉五位数的 token）。把默认调高到装下 24 篇完整 `_rules/` 页面会常态落在 10k-20k 区间。OpenViking 的数字是延迟的胜利：同样的窗口，更多页面。否决作为主修。覆盖优先打包之后，调高 `max_chars` 仍是操作者拿深度的旋钮。

### B. 永远 L0 的简报（不做 L2 提升）

覆盖最大、实现简单。它让智能体饿死在小型 wiki 本可完整收到的常驻规则上（几篇短 `_rules/` 加一个 slot，今天在 4000 下*装得下*）。特权 L2 提升保住小 wiki 行为，同时修好大 wiki 的饿死。否决作为默认打包。非特权页面*从* L0 起步，预算仍有剩时照样提升。

### C. 用 LLM 摘要简报（`memory_explore` 已存在）

违反默认路径上的不变量 #13。在 1 秒 GET 里加提供方延迟。`memory_explore` 是 JSON 快照上的选择启用 LLM digest，且没有提供方时已会降级。SessionStart 不得调它。

### D. 新 MCP 工具 `memory_brief_expand`

会打破当时的 23 工具冻结。重复 `memory_read_page`（按路径）与 `memory_query`（按搜索）。脚注已点名后续。否决。

### E. 持久化编译好的 L0/L1 边车文件（OpenViking `.abstract.md` / `.overview.md`）

重复 git 事实来源。frontmatter `abstract:` / `summary:` 加抽取兜底已经是边车，就在操作者编辑的页面里。A2 压缩经 wiki 层（取代）就地重写正文。每页再多一个文件会让监视器事件翻倍，且让手改困惑。否决。

### F. 新标记开关 `[briefing] tiered = true`

以默认关闭覆盖优先打包为代价，为既有选择启用保留今天 L2 优先的打包。几乎没人会打开它。briefing 已经是「在会话启动花 token」的同意。小 wiki 经特权提升仍能装下 L2。v1 否决（在开放问题里列为 confirm-or-override）。

### G. 把核心取数扩展到未置顶的 `gotchas/` / `decisions/` / `procedures/`

L0 变便宜后很诱人。它既改简报*考虑哪些*页面，也改它们怎么打包，且与 24 行上限竞争。这些族里被置顶的页面已经出现且是特权的。把扩展留作省略率证据之后的跟进。

## 安全与隐私

**威胁模型（不变）**。wiki 页面与钩子捕获的文本是不受信任的历史数据。恶意页面可以尝试闭合不受信任围栏、注入指令，或把简报挤满让一条常驻规则消失。

**本设计保留的缓解**。

- `UNTRUSTED_MEMORY_NOTICE` 先于围栏（`ai_memory_core::UNTRUSTED_MEMORY_NOTICE`）。
- 不受信任区域包在 `<!-- ai-memory:untrusted-history:start/end -->` 里。
- 正文里的围栏标记字符串在写闭合围栏之前被转义；测试已断言只有一对真标记（`router.rs` ~6464）。
- 脚注位于闭合围栏*之后*，所以页面无法覆盖「对照检出核对」与「把简报当上下文」的指令。
- 转义之后钳制，绝不靠丢脚手架。
- 净化器仍是*进入*存储的唯一路径。本工作只读最新页面。

**新的残余风险**。覆盖优先打包每个会话显示*更多*不受信任页面（很多 `_rules/` 的摘要，预算还有剩才有完整正文）。这是更大的提示注入面，而人类浏览简报时的上下文散文更少。严重度：中。缓解：围栏与提示仍包住整个不受信任区域；摘要很短；脚注仍要求对照规范指令核实。更密的简报仍是不受信任历史数据。

**认证**。`GET /handoff` 已有的同一 `authorize_resolved(..., ProjectAccess::Read)`。没有新路由。

**Slot 隐私**。`per_user` slot 仍由 SQL 过滤。不要在渲染器里再过滤。

**不要在新 debug 计数器里记录页面正文**。

`docs/security-boundaries.md`：没有新的隔离维度。扩展既有的简报预算/围栏测试（它们正是丢掉脚手架时会咬合的测试）。除非实现 PR 削弱围栏（绝不允许），清单行不变。

## 可观察性

- 渲染简报上一条 `debug` 事件：预算、已用字节、逐层级计数、省略计数、是否发出了目录索引。不需要路径；路径级追踪属于测试。
- 既有 SessionStart warn 路径（scope、slot、profile）保持。
- 没有按页面路径的指标基数。若未来加计数器，是全服务器级：`session_brief_render_bytes`、`session_brief_omitted`。v1 不要求。
- 告警：无。打包 bug 表现为省略掉常驻规则，而省略节已把这一点报给智能体。

## 上线计划

1. 落本设计（commit 1，仅文档，无 CHANGELOG）。
2. 助手（commit 2）与存储字段（commit 3），钩子行为无变化。
3. 渲染器加合并门文档（commit 4）：打包翻转、CHANGELOG `### Changed`，以及每一句面向用户的 briefing 文档（`docs/marker-file.md`、`docs/cookbook.md` / `docs/usage.md`、`docs/ARCHITECTURE.md` 的 SessionStart 简报小节）。AGENTS.md 要求它们与行为变化同一 commit。
4. 全景 R7 句子、`docs/competitive-parity.md` 与 `docs/comparison.md`（commit 5）随后。它们是竞品调研记账，不是选择启用简报的合并门契约。

没有按百分比分阶段上线（单二进制，逐仓库选择启用）。回滚是渲染器的 git revert。没有备份步骤（没有迁移）。

合并后维护者冒烟：一个夹具 wiki，一篇 8k `_rules/` 页面加十篇短 `_rules/` 页面加一个 slot，`inject_on_session_start = true`，`max_chars = 4000`。预期十篇短的以 L0（或一个 `_rules/` 索引）出现，slot 在 L1/L2，8k 页面在 L0/L1，且短篇仍在场。

## 实现 PR 必须补的测试

钩子渲染器（`crates/ai-memory-hooks/src/router.rs` 测试，紧挨既有三个）：

- 预算绝不被超出：用混合 L0/L1/L2 赋值、一个目录索引与带围栏正文扩展 `render_session_brief_never_exceeds_budget`。仍 `out.len() <= budget`，仍是合法 UTF-8，仍有两个围栏标记与提示。
- 脚注获得 `memory_read_page` 之后，脚手架对 `BRIEF_BUDGET_MIN` 仍不可协商。从 `brief_scaffold_len()` 重测。
- 长 L2 正文不再饿死后面的 `_rules/` 页面：它们至少以 L0 出现（标题或目录索引行），路径不只出现在省略列表里。删掉 `[truncated by `[briefing] max_chars`]` 断言；该提示随循环内 L2 截断一起消失。
- `BRIEF_BUDGET_DEFAULT` 下 24 篇最大尺寸 L0 `_rules/` 页面仍至少发出纯计数省略行，且仍装进预算。
- 抽取兜底：abstract 存在（即便 summary 存在，L0 也用它）；summary 存在而 abstract 缺失（L0 与 L1 都用 summary；≤256 字节时零增量）；两者皆无（开头散文）；空/纯空白的 abstract 与 summary 不注入空节。
- 压缩过的 A2 正文（L1 行 + keep-token + 脚注，`compacted: true`）仍产出非空 L0/L1，提升到 L2 时仍含 keep-token 节。只剩 A2 脚注的压缩正文（无 summary、无 keep-token、无 abstract）是纯标题，而不是把那条脚注当 L0。
- 围栏转义仍会变长且仍钳制。在 `abstract:` / `frontmatter_json` 里也放一个围栏标记，不只放在 `body`：L0 文本才是长页面真正注入的东西。
- 纯标题页面（空正文、空 frontmatter）发出 `- `{path}``（或被省略）。绝不出现空白 `##` 节。
- 目录索引：≥4 篇非特权 `_rules/` 以 L0 渲染成一个 `### `_rules/`` 列表，标题无工具名；一篇置顶的 `_rules/` 兄弟保留 H2 且不在列表里。三篇非特权 `_rules/` 保持普通 L0 标题。五篇非特权 `_rules/` 其一提升到 L1：四篇 L0 的索引加一个 H2 在 L1 页面的存储顺序位置；索引节省不资助又一次提升。
- 特权提升：置顶页面与 `_slots/` 页面先于未置顶 `_rules/` 页面向 L2 升级。保留一个合成未置顶 slot 夹具（`pinned: false`，`is_slot_path`）让谓词被测试；不要声称生产 SessionStart 会把 wiki 写入的 slot 省略在 `_rules/` L0 之后（wiki 自动置顶 slot）。
- 零增量提升：40 字节正文是整段文字的单节。纯标题与零增量页面不阻塞兄弟页面的 L2。
- UTF-8：4 字节 emoji 正文仍在字符边界截断（既有断言）。
- 空项目仍 `None`。

存储（`session_brief_pages_*`）：

- `frontmatter_json` 往返（abstract/summary 在场）。
- slot 可见性与跨项目隔离不变（`slot_visibility.rs`、`session_brief_pages_selects_core_pages_and_isolates_projects`）。

核心助手（`excerpt.rs` 单元测试）：

- 表驱动 L0/L1 顺序与截取（256 / 500）、省略号、字符边界、空键、标题跳过、ADR 元数据跳过、空白折叠。
- 空 frontmatter 的 `# Title\n\nUse nextest.`：L0 与 L1 都是 `Use nextest.`（越过只有标题的首块继续）。
- `profile.rs` ~1066-1072 的 ADR 模板（`# Title`、带 HTML 注释的 status 字段、`## Context`，然后负载句）：L0/L1 是 `Readers blocked the writer under load.`
- 无空行 ADR：`**Status:** Accepted` 与决策句同段；L0/L1 是决策句。
- 只有脚注的压缩正文：跳过 A2 脚注前缀，无散文（打包器处纯标题）。
- 不调高也不依赖改动 `MAX_PAGE_ABSTRACT_LEN`。

客户端 / MCP：

- 每会话一次的门不变（既有 Kimi/Claude 测试；首次投递之后不要丢 `&briefing=`）。
- `MCP_TOOL_NAMES.len() == 23` 仍成立。没有新名字。

不要加 security-boundaries 行。要扩展已守卫该行「简报不受信任」主张的围栏/预算测试。

## 实现 PR 里要更新的文档

与渲染器同一批改动，按 AGENTS.md：

合并门文档，**与打包器同一 commit**（commit 4）：

- `CHANGELOG.md` `[Unreleased]` → `### Changed`，过去时，`(#NNN)`。
- `docs/ARCHITECTURE.md`：加一节短的 SessionStart 简报小节（选择启用、抽取式 L0/L1 然后 L2 提升、围栏不可协商）。~204 行是 **profile digest** 段（「after the project brief」）；不要改指向它。顺带提及（如 ~139）若只说简报有围栏，可保持原样。
- `docs/marker-file.md` `[briefing]` 注释块（约 139-165 行）：现在说「Page bodies are served first」。改为覆盖优先 L0/L1 然后 L2 提升。保留钳制数字。
- `docs/usage.md` / `docs/cookbook.md`：「如果项目的 `.ai-memory.toml` 选择启用启动简报，规则被前置」的配方（`cookbook.md` ~51）应说常驻页面的摘要被前置，放得下时给完整正文，其余用 `memory_read_page`。把一条规则置顶以保特权。
- `docs/agent-messaging.md` 启动热上下文句（~168）：「compiled project brief of pinned / `_rules/` / `_slots/` pages」仍然为真；加上正文是分层的。

跟进，非合并门（commit 5）：

- `docs/research-2026-landscape.md` R7 剩余工作句（约 607-615 行）：commit 4 合并后，分层启动简报不再是「仍是代码之前的设计文档」。TrieHI / `path_prefix` 留作剩余半边。
- `docs/competitive-parity.md` borrowed-ideas 表：加一行渐进披露启动简报（OpenViking L0/L1/L2 + Letta MemFS 目录延迟），结论类似 **默认路径上 BETTER**（零 LLM、文件优先、可逆的 A2 基础、不收 AGPL）。`docs/comparison.md` 的「From Hindsight / OpenViking」段目前只把 L0/L1/L2 映射到抽取式*降层*；上线后把它扩展到启动简报。

本设计文件就是「代码之前的设计文档」。实现不得先于 commit 1。

那些文档里新增与重写的散文过 humanizer 技能。已发布的 CHANGELOG 节保持冻结。

## 风险

| 风险 | 严重度 | 缓解 |
|---|---|---|
| 依赖完整首篇 `_rules/` 页面的智能体现在看到它的 L0/L1 | 中 | 把该页面置顶（特权 L2）。调高 `max_chars`。脚注点名 `memory_read_page`。小 wiki 仍能装下 L2。 |
| 256 × 24 的 L0 加标题在 4000 字节下仍省略一条尾巴 | 中 | 按覆盖数学这是预期。L0 环节之后至少预留纯计数省略行，让这些常驻规则仍以计数出现。在 `BRIEF_BUDGET_DEFAULT` 下用 24 个最大尺寸 L0 测试。典型摘要 <120 字节（约 15-20 页）。调高 24 行取数上限是跟进。 |
| 更密的简报 = 更大注入面 | 中 | 围栏、提示、脚注、转义、钳制不变。摘要很短。 |
| 抽取的开头散文是一句无用的类标题句 | 低 | 跳过 `#` 标题与 ADR 元数据。操作者可设 `abstract:`。 |
| A2 压缩页面被二次摘要成空 | 高（若上线） | 显式测试；抽取绝不跳过压缩页面，且 L2 携带其 keep-token。 |
| 脚注增长破坏 `BRIEF_BUDGET_MIN` | 低 | 脚手架今天 816 字节，剩余 684；`memory_read_page` 加 22 剩 662，仍 ≥500。commit 4 从 `brief_scaffold_len()` 重测。 |
| `BriefPageBody` 结构体字面量测试编译失败 | 低 | commit 3 更新每个字面量（hooks 测试约 6465 与 16216+）。 |
| GET /handoff 超 1 秒 | 低 | 与今天同样的 24 正文取数；抽取是微秒级。无 LLM。 |
| profile digest 意外变化 | 中 | commit 2 不得把它换成段落；只共享键序。`profile.rs` 快照测试（`entry_from_page_prefers_summary_then_first_prose_line`）。 |

## 落地后的后续（本文不规定）

**目录限定的 `memory_query`**。R7 的 OpenViking TrieHI 半边：在 `memory_query` 上加一个项目内有界的 `path_prefix`（也许还有 `detail=l0|l1|l2`）过滤器。简报教会智能体 `_rules/` 是可查询的索引之后就有用。它需要自己的设计：SQL `GLOB` 对 FTS、与 `scopes` / `global=true` 的交互，以及 `detail` 是否会是 3.1 的第一个 MCP schema 增加。不要在简报 PR 里启动它。

可能的后续简报微调，各是独立决策：把 `BRIEF_CORE_PAGES_LIMIT` 提到 24 以上；以仅 L0 收录未置顶 `gotchas/` / `decisions/` / `procedures/`；让 A2 调 `excerpt_from_page` 拿 `summary_line`。

## 开放问题

操作者已于 2026-10-13 确认全部四个推荐默认值。

1. **briefing 开着分层就开着**（推荐），对比新 `[briefing] tiered = true` 默认关。只有当既有选择启用仓库必须保持 L2-直到撑爆的打包、直到它们翻转一个键时才覆盖。无论哪种，标记文件与 cookbook 的 L2 优先句子都与打包器同一 commit 落地**231034026-10-13 已解决**：briefing 开着分层就开着。没有 `[briefing] tiered` 开关。
2. **未置顶 `_rules/` 走覆盖优先**（推荐）：它们为所有人拿 L0，然后 L1，然后只在特权页面拿过深度之后才 L2。若常驻规则必须仍在 slot 之前倾倒完整正文则覆盖。（置顶规则已是特权。**231251026-10-13 已解决**：未置顶 `_rules/` 走覆盖优先。特权 = 置顶或 `_slots/`。
3. **L1 截取 500 字节，与 A2 一致**（推荐），对比 400 或 800。默认 4000 下 800 装得下的提升更少；400 比我们已上线的压缩环节更苛刻**231416026-10-13 已解决**：L1 截取是 500 UTF-8 字节（A2 `MAX_SUMMARY_LEN`）。
4. **目录索引阈值 4**（推荐）。若首次冒烟看着吵，用 3 或 6 覆盖**231553026-10-13 已解决**：目录索引阈值是 4。

没有剩余的需要从代码库取新事实的阻塞项。

## 参考

- `docs/research-2026-landscape.md` §R7（约 592-615 行）与 OpenViking 阵营条目（约 173-206 行）
- `docs/design-memory-aging.md` §A2 抽取式降层
- `docs/design-hindsight-borrowings.md`（MCP 冻结、不变量）
- `docs/design-boot-backfill.md`（本仓风格：状态、问题、已有的东西）
- `docs/competitive-parity.md`、`docs/comparison.md`（OpenViking / Letta 定位）
- `docs/marker-file.md` `[briefing]`
- `docs/ARCHITECTURE.md` SessionStart 简报、`memory_briefing`、`memory_read_page`
- `crates/ai-memory-hooks/src/router.rs` `render_session_brief`
- `crates/ai-memory-store/src/reader.rs` `BriefPageBody`、`session_brief_pages_with_slot_visibility`
- `crates/ai-memory-core/src/page.rs` `MAX_PAGE_ABSTRACT_LEN`、`NewPage.body`
- `crates/ai-memory-core/src/profile.rs` `ProfileEntry::from_page`
- `crates/ai-memory-consolidate/src/compaction.rs` `MAX_SUMMARY_LEN`、`summary_line`
- `crates/ai-memory-mcp/src/server.rs` `MCP_TOOL_NAMES`（23）

## PR 计划

一个拉取请求，五个 commit，各自独立全绿，让整个系列可二分、逐 commit 评审。Commit 4 是行为变化。基线：`release/3.1`。

### Commit 1：落设计文档

- **标题**：`docs: design for tiered L0/L1/L2 SessionStart brief (R7)`
- **文件**：`docs/design-tiered-session-brief.md`（本文）。渲染器上线前不动 CHANGELOG。
- **依赖**：无。
- **描述**：全景 R7 剩余工作——在选择启用的项目简报上消费抽取式层级——的先设计后代码文档。无代码。

### Commit 2：`ai-memory-core` 里的抽取式 L0/L1 助手

- **标题**：`feat(core): extractive L0/L1 page excerpts for the session brief`
- **文件**：`crates/ai-memory-core/src/excerpt.rs`（新）、`crates/ai-memory-core/src/lib.rs`（mod + re-export），可选 `profile.rs` 调 `frontmatter_nonempty` 而不改 digest 截取。单元测试在 `excerpt.rs`。
- **依赖**：commit 1。
- **描述**：纯助手：L0 256（`abstract` → `summary` → 段落）/ L1 500（`summary` → `abstract` → 段落），`leading_prose` 经 `is_metadata_field` 跳过块内的元数据 / `#` / `---` 行，块剩余为空时继续到下一个 `\n\n` 块（A2 的循环）。测试 `# Title\n\nUse nextest.` 与 `profile.rs` ~1066 的 ADR 模板。空键处理，`truncate_utf8_bytes` 的 UTF-8 省略号。跳过 A2 脚注前缀而不引入 `COMPACTION_FOOTER`。钩子行为无变化。profile digest 陈述保持 240 字节首行。CHANGELOG：commit 4 之前省略，免得 `[Unreleased]` 为用户不可见的类型做广告。

### Commit 3：`BriefPageBody` 携带 frontmatter

- **标题**：`feat(store): session brief rows include frontmatter and compacted`
- **文件**：`crates/ai-memory-store/src/reader.rs`（`BriefPageBody`、`session_brief_pages_with_slot_visibility` SELECT/mapper）、`crates/ai-memory-store/src/lib.rs` 隔离测试、若构造行则加 slot 测试、`crates/ai-memory-hooks/src/router.rs` 既有测试的结构体字面量（填 `frontmatter_json`）**无33681打包变化**。
- **依赖**：commit 2 非严格必需（字段是原始的），但在 commit 2 之后落地，避免 hooks 编译后来长出助手导入。偏好 commit 2 然后 commit 3。
- **描述**：同样的 24/10 限制、顺序、过期、slot SQL。`frontmatter_json` 解析失败变 `{}`。渲染器仍只用 `body`，既有简报测试保持逐字节不变。新字段与隔离/slot 的存储测试。

### Commit 4：重写打包、CHANGELOG 与合并门简报文档

- **标题**：`feat(hooks): pack the session brief as L0/L1 with L2 promotion`
- **文件**：`crates/ai-memory-hooks/src/router.rs`（`render_session_brief`、省略/近期助手、`BRIEF_AGENT_FOOTER`、删 `BRIEF_TRUNCATED_NOTICE`、新测试）。若函数超出周边风格，可在同一 crate 加一个小打包模块。`CHANGELOG.md` `### Changed`。`docs/marker-file.md` `[briefing]` 注释。`docs/cookbook.md` / `docs/usage.md` 启动简报配方。`docs/ARCHITECTURE.md` 新 SessionStart 简报小节（不要把 ~204 的 profile 段改指向）。`docs/agent-messaging.md` 热上下文句。
- **依赖**：commit 2、commit 3、commit 1。
- **描述**：覆盖优先赋值、L0 后的省略下限、特权深度、目录索引作为纯渲染压缩、脚注与省略标题点名 `memory_read_page`、无声的转义后钳制。测试见「实现 PR 必须补的测试」。这是用户可见的翻转。AGENTS.md 合并门文档随本 commit 落地。

### Commit 5：全景 R7 句子与竞争对照注记

- **标题**：`docs: record R7 on-start brief in landscape and parity`
- **文件**：`docs/research-2026-landscape.md` R7 剩余工作句、`docs/competitive-parity.md` borrowed-ideas 行、`docs/comparison.md` OpenViking 段。
- **依赖**：commit 4。
- **描述**：打包器上线之后的竞品调研记账。不是选择启用 SessionStart 文本的合并门契约。新散文过 humanizer。无版本号提升。

Commit 4 携带 `### Changed`。没有操作者明确批准不提升 crate 版本号。
