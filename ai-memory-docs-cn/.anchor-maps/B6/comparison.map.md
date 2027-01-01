# B6 锚点映射——comparison.md（B6 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点）。
上游 docs/comparison.md（598 行）：H1 `How ai-memory compares` 落进 frontmatter title「ai-memory 与同类工具的对比」，H1 不在正文重复。中文成品 169 行，6 个 ## 节（无 ### 节），2 张大表（16 行「按阵营对比」表 + 27 行成熟度表）+ 1 张缩进嵌套的头条基准可比性表，逐段完整翻译（正文段落/列表项/表格行与上游逐一对齐，无跳段）。上游段落为硬换行长段，中文按现网惯例合并为单行；两处 H1 后无 `---` 分隔线。
链接处理：站内既有页直连——`okf.md` → `/okf/`、`agent-messaging.md` → `/agent-messaging/`、`temporal.md` → `/temporal/`、`typed-edges.md` → `/typed-edges/`、`auto-improvement-loop.md` → `/auto-improvement-loop/`、`cookbook.md#coming-from-agentmemory` → `/cookbook/#来自-agentmemory`（取自 B5 cookbook.map.md）、`competitive-parity.md` → `/competitive-parity/`（本批同步落地）。本同步清单内未落地页 slug 直连不带锚点：`research-2026-landscape.md`（含 `#4-research-developments-worth-knowing`、`#popularity-and-maintenance-signal-as-of-2026-11-30` 两处锚点，目标页未译、中文锚点未知，均降级为页级链接）→ `/research-2026-landscape/`；`experience.md` → `/experience/`；`design-memory-aging.md` → `/design-memory-aging/`（design 系）。清单外目标一律上游 GitHub blob 绝对链接：`benchmarks/README.md`、`benchmarks/longmemeval-s-3.5.0-release.md`、`benchmarks/longmemeval-s-decomposition-2026-10-12.md`、`benchmarks/retrieval-ab-r2.md`。页内自链 `#where-were-behind-or-different-by-choice` 重算为 `#我们落后或有意不同的地方`。

## The short version | 简版结论 | 简版结论
## By camp | 按阵营对比 | 按阵营对比
## Maturity and maintenance | 成熟度与维护状态 | 成熟度与维护状态
## How the field validates the approach | 领域如何印证这条路线 | 领域如何印证这条路线
## Coming from another tool? | 从另一款工具迁来？ | 从另一款工具迁来
## Where we're behind, or different by choice | 我们落后或有意不同的地方 | 我们落后或有意不同的地方
