# B6 锚点映射——competitive-parity.md（B6 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/competitive-parity.md（450 行）：H1 `Competitive parity & migration-worthiness` 落进 frontmatter title「竞争对位与迁移价值」，H1 不在正文重复。中文成品 217 行，9 个 ## 节 + 1 个 ### 节（推进、借鉴、忽略），3 张大表（24 行迁移判定表、27 行成熟度表、26 行借鉴想法审计表、40 行缺口取舍表），1 个 8 条编号列表，逐段完整翻译（段落/列表项/表格行与上游逐一对齐，无跳段）。上游段落为硬换行长段，中文按现网惯例合并为单行。
链接处理：站内既有/本批页直连——`comparison.md` → `/comparison/`（本批同步落地，issues-agentmemory 已先按此 slug 预链）；`frontend-api.md`（§10 以正文文字保留）→ `/frontend-api/`。本同步清单内未落地页 slug 直连不带锚点：`research-2026-landscape.md`（含 `#popularity-and-maintenance-signal-as-of-2026-11-30` 锚点，目标页未译，降级为页级链接）→ `/research-2026-landscape/`；design 系 `design-hindsight-borrowings.md`（§3 以正文文字保留）→ `/design-hindsight-borrowings/`、`design-memory-aging.md` → `/design-memory-aging/`。清单外目标一律上游 GitHub blob 绝对链接：`benchmarks/README.md`、`benchmarks/retrieval-ab-r2.md`、`benchmarks/longmemeval-s-decomposition-2026-10-12.md`、`benchmarks/longmemeval-s-3.5.0-release.md`。页内无自锚。

## The migration bar | 迁移门槛 | 迁移门槛
## ai-memory's verified moat (the "extra") - real in code | ai-memory 经验证的护城河（「额外的东西」）——在代码里真实存在 | ai-memory-经验证的护城河额外的东西在代码里真实存在
## Migration verdicts, by competitor | 按竞争者给出的迁移判定 | 按竞争者给出的迁移判定
## Maturity and maintenance (as of 2026-11-30) | 成熟度与维护状态（截至 2026-11-30） | 成熟度与维护状态截至-2026-11-30
## Did we copy without improving? - the borrowed-ideas audit | 我们是否照抄而没有改进？——借鉴想法审计 | 我们是否照抄而没有改进借鉴想法审计
## Prior gaps and current status | 既有缺口与当前状态 | 既有缺口与当前状态
## Gap decisions (2026-10, refreshed 2026-11-30) | 缺口取舍（2026-10，2026-11-30 刷新） | 缺口取舍2026-102026-11-30-刷新
### Step up, borrow, ignore | 推进、借鉴、忽略 | 推进借鉴忽略
## Bottom line | 结论 | 结论
