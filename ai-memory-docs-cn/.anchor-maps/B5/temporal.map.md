# B5 锚点映射——temporal.md（B5 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/temporal.md（162 行）：H1 `Temporal validity (bi-temporal-lite)` 落进 frontmatter title「时间有效性（bi-temporal-lite）」，H1 不在正文重复。中文成品 86 行，6 个 ## 节、2 张两列表格、1 个 jsonc 示例块，逐段完整翻译（对照脚本按节对齐：段落/表格行/代码块计数逐一相等，无跳段；仅代码块内的说明性 `//` 注释随译文重排合行）。
链接处理：上游无 markdown 页间链接——`docs/design-page-ingestion-windows.md`、`pages.valid_from`、`pages.supersedes`、`entity_page_links`、`memory_query`、`as_of`、V56/V58/V62/V03、issue #656、RRF（k=60）、FTS5、ISO-8601 等均以内联代码或行文原样保留（代码/键名/迁移号不译）。页内无自锚；入站引用（现网暂无；index.md 比较表以行文「双时态精简版（bi-temporal-lite…）」提及，未造链接）均为页面级 `/temporal/`。

## Honest scope | 如实的适用范围 | 如实的适用范围
## Schema | 表结构 | 表结构
## When to reach for it | 什么时候用它 | 什么时候用它
## A worked example | 一个示例 | 一个示例
## Query | 查询 | 查询
## Where entities come from | 实体从哪里来 | 实体从哪里来
