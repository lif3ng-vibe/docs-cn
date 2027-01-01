# B5 锚点映射——okf.md（B5 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/okf.md（318 行）：H1 `OKF conformance (2.0)` 落进 frontmatter title「OKF 一致性（2.0）」，H1 不在正文重复。中文成品 119 行，9 个 ## 节 + 1 个 ### 节、1 张 11 行字段映射表、1 个 bash 块，逐段完整翻译（对照脚本按节对齐：段落/表格行/列表项计数逐一相等，无跳段）。H1 与首个 ## 之间保留上游的 `---` 分隔线。
链接处理：上游无 markdown 页间链接——spec 仓库（`open-knowledge-format/open-knowledge-format`、`GoogleCloudPlatform/knowledge-catalog`）、§ 节号、`MIGRATION-2.0.md`、`export-okf` / `export --okf` / `import --okf`、`okf::conform_frontmatter`、`ops::upsert_page_in_tx`、`WikiMigration` 等均以内联代码原样保留（`MIGRATION-2.0.md` 上游即内联代码而非链接，未造链接；将来可指向 `/migration-2-0/`）。OKF 不译（GLOSSARY 不译名单）。页内无自锚；入站引用（index.md 以页面级 `/okf/` 链接）不受标题变动影响。

## What this buys you | 这能给你带来什么 | 这能给你带来什么
## Target: OKF v0.3 | 目标：OKF v0.3 | 目标okf-v03
## Field mapping | 字段映射 | 字段映射
## Bundle boundary | 包边界（bundle boundary） | 包边界bundle-boundary
## Enforcement: one choke point | 强制执行：一个收口点 | 强制执行一个收口点
## Migration of existing stores | 既有存储的迁移 | 既有存储的迁移
### Repairs to already-migrated stores | 对已迁移存储的修复 | 对已迁移存储的修复
## Reconcile-delete safety net (opt-in, #929) | 对账删除安全网（选择启用，#929） | 对账删除安全网选择启用929
## Tests (each with a control that must fail on a broken build) | 测试（每一项都带一个在构建损坏时必须失败的对照） | 测试每一项都带一个在构建损坏时必须失败的对照
