---
title: "时间有效性（bi-temporal-lite）"
description: "双时态精简版：实体索引携带摄取时间（ingestion-time）有效性窗口，页面版本在页面粒度携带同一窗口，`as_of` 把实体时间线与按版本过滤的全文检索融合起来，让「截至六月我们对 X 知道什么」可以从存储里得到回答。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/temporal.md"
---


*2.0 条目 4。* 实体索引携带一个**摄取时间**（ingestion-time）有效性窗口，所以「截至六月我们对 X 知道什么」可以从存储里得到回答。在主流图阵营机制（Zep/Graphiti）之中，这是在我们这个规模下值得拥有的那一个。

*2.2，issue #656。* 页面版本在页面粒度携带同一窗口（`pages.valid_from` / `valid_to`，V62），而 `as_of` 把实体时间线与按版本过滤的全文检索融合起来。术语口径钉死在 `docs/design-page-ingestion-windows.md` 里：这是**摄取时间**（ingestion time，即「存储当时视为现行的那个版本」），从来不是世界时间有效性；「valid-time」仍然留给被推迟的 Phase B。

## 如实的适用范围

- **只有摄取时间。** `valid_from` / `superseded_at`（链接粒度）与 `valid_from` / `valid_to`（页面粒度）记录的是 ai-memory 何时*得知*并*取代*一条事实，而不是它在现实世界里何时为真。世界时间拆分（由 LLM 抽取 Graphiti 式的 `valid_at`/`invalid_at`）被刻意留在范围之外：它要求信任一个 LLM 给事实定日期，而我们的零 LLM 默认路径永远无法填充它。
- **两种粒度，一套语义。** 实体链接继承其页面版本的时间线（V56，经 V58 修复）；页面版本现在直接把它物化出来（V62）。类型化关系边（条目 3）随其页面版本一同消亡，而后者本身已是一条时间线，所以它们暂时还不需要额外的列。
- **删除就是删除。** 被清除（purge）的页面会把其实体链接级联带走；显式清除之后时间线不复存在（这里 purge 的含义正是如此；见清除相关文档）。

## 表结构

`entity_page_links` 携带两个增量添加的列：

| 列 | 含义 |
|---|---|
| `valid_from` | 该链接所属页面版本的 `created_at` |
| `superseded_at` | 取代它的那个版本的 `created_at`；该版本仍是最新版本时为 `NULL` |

回填（backfill）是 refinery 里的一次性数据迁移：`valid_from` 取自被链接版本的 `created_at`；`superseded_at` 取自取代版本的 `created_at`（经 `pages.supersedes` 找到），最新版本则为 `NULL`。新写入在插入时填充 `valid_from`，而取代路径会在同一个事务里关闭被取代版本的窗口，所以一条链接的窗口在被取代的版本上绝不可能保持开口。

`pages` 在页面粒度携带同一窗口（V62，issue #656）：

| 列 | 含义 |
|---|---|
| `valid_from` | 版本自己的 `created_at` |
| `valid_to` | 取代版本的 `created_at`；无后继退役时的退役时刻；该版本仍是最新版本时为 `NULL` |

对既有的无后继退役，V62 首先使用衰减标记，其次使用最早记录到的实体链接关闭时刻，最后在没有退役时间戳幸存时退而用 `updated_at` 作近似。Reorg 与 move-regenerate 在历史上只把关闭时刻记录在实体链接里。

这个端点命名为 `valid_to` 而不是 `superseded_at`，因为 `pages.superseded_at` 已经存在且含义不同：它是 V03 的衰减墓碑驱逐标记，恰好写在 `supersedes IS NULL` 的时候。每条退役路径都会在同一个事务里关闭两种粒度（supersede、decay、reorg graveyard、move-regenerate）；V62 回填以同样的规则覆盖既有存储。不需要重建 FTS：`pages_fts_*` 触发器本来就对每个版本行建立索引（包括被取代的行），所以按版本过滤的检索只是 join 谓词的改动，而不是索引的改动。

## 什么时候用它

普通的 `memory_query` 回答「我们现在知道什么」，99% 的情况下它都是正确的选择。`as_of` 用于审计与复盘：「那个决策做出来的时候 wiki 是怎么说的」「这次事故之前我们是不是早就知道这个 gotcha」。

## 一个示例

一个项目先记录了 `postgres` 是它的数据库，后来迁移了：

```jsonc
// 六月：notes/db.md 写着 "we use postgres"    （实体：postgres）
// 八月：该页面被取代——"we migrated to sqlite" （实体：sqlite）

memory_query { "query": "postgres" }
// → 无命中：当前知识已经向前走了

memory_query { "query": "postgres", "as_of": "2026-07-01T00:00:00Z" }
// → notes/db.md 的六月版本——即七月开始时携带 `postgres`
//   实体的那个页面，尽管它此后已被取代
```

实体这一路需要实体：只有当查询点名了该版本所携带的某个被跟踪实体时，它才会给出回答。FTS 这一路覆盖其余情况：一个没有 `entities:`/`tags:` frontmatter 的版本，或者一个没有用那个被退役术语的精确措辞来提问的问题（「停机期间我们用的是哪个数据库？」），仍然可以通过 T 时刻存活的文本得到解答。

## 查询

`memory_query` 接受 `as_of`（ISO-8601）。带上它之后，查询就变成一次**用两条流对历史版本做的查找**：

- **实体时间线**：窗口包含该时刻的链接（`valid_from <= T AND (superseded_at IS NULL OR superseded_at > T)`），返回当时携带这些匹配实体的页面版本；
- **按版本过滤的 FTS**：页面粒度窗口包含该时刻的页面版本（`valid_from <= T AND (valid_to IS NULL OR valid_to > T)`），即使没有实体元数据，也能靠词面匹配回答问题。

两条流用默认路径的 RRF（k=60）合并，外加同样的有界权威度调整，而 `explain=true` 会在 `streams_active`（`["entity", "fts"]`）里报告这两条流，附上每条流的排名与 RRF 贡献。时间过滤器选出的是历史版本，但 FTS5 BM25 用的是当前索引的统计信息，包括更晚的版本和其他项目。因此，更晚的写入可能改变同一个 T 的排序与有限的结果集。这检索到的是历史内容；它并不能重现 T 时刻一次搜索本会返回的排名。

仍然不在 `as_of` 之内的：向量（嵌入是当前文本的现在时产物；按版本作用域的向量是另一个独立项目）、图邻居（按构造就是最新作用域），以及裸观察回退。审计读取不抬升访问计数，也不做重排。省略 `as_of` 则一切照旧。

一次 `as_of` 查询只读一个项目：当前项目，或者由 `workspace` + `project` 点名的那个。把它与 `global=true` 或 `scopes` 组合会被当作无效参数拒绝。仓库的 `[recall] default_global` 标记设置不会把它扩展成跨项目检索。

有一个不对称需要知道：FTS 这一路会隐藏在 T 时刻已经 TTL 过期的页面（即在 T 时刻求值的普通 `not_expired` 谓词）；实体这一路忽略 TTL，理由是一个在 T 时刻有效的页面，即使在那时之后过期了，也仍然是我们在 T 时刻所知道的东西。

## 实体从哪里来

`as_of` 与实体检索流读取的都是实体索引，所以只有当页面真的携带实体时，它们才有答案。实体是一个页面所*谈论*的显著名词（salient nouns），它们在写入时从每个页面的 frontmatter 填充：

- 一个显式的 `entities:` 列表，当 LLM 整编器输出这样一个列表时；以及
- 页面的 `tags:` 列表，几乎每个页面都带着它。标签*就是*「这个页面在谈什么」，所以它们以确定性的方式播种实体索引，不需要 LLM 环节，也不需要重新整编。

宽泛的标签不会扭曲排序：实体流按逆页面频率给每个匹配加权，所以一个被很多页面共享的标签，其贡献按比例地小。

既有存储会自愈。升级后的第一次启动时，一次性的、幂等的回填会扫描还没有实体链接的最新页面，从同一套 frontmatter 推导它们的实体，并把每条链接的有效性窗口开启在页面版本自己的 `created_at` 上，所以 `as_of` 在历史上就能工作，而不只是从升级那一刻向后有效。一个所有页面都经当前路径写入的存储找不到候选，这一轮就是无操作。不需要运行任何命令；只有当你刻意清空过索引时，才需要手动 `reindex`。
