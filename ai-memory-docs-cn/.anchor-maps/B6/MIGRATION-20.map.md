# B6 锚点映射——MIGRATION-2.0.md（B6 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/MIGRATION-2.0.md（176 行英文）为新增页：H1 `Upgrading to 2.0` 落进 frontmatter title「升级到 2.0」，H1 不在正文重复。**文件名保持 `MIGRATION-2.0.md`**（Astro slug 剥点成 migration-20，与站内 v03-roadmap 先例一致）。结构 = 引言 2 段 + 1 条 blockquote + 7 个 ## 节，含 1 个 5 项有序列表（第 1 项嵌套代码块与 3 个续段）与 4 个代码块，全部逐段翻译，无跳段。
上游格式瑕疵修正 1 处：列表第 1 项内 `The archive is flushed and fsynced...`（第 35–37 行）上游顶格脱离列表，按语境折回第 1 项续段（3 空格缩进），与 38–46 行的续段同级；内容一字未删。
本页自锚链接 0 处。站内出链 3 处：`upgrading-to-3.0.md` → `/upgrading-to-3.0/`（本同步同批落地页）、`okf.md` → `/okf/`（B5 已落地页）、`local-embeddings.md` → `/local-embeddings/`（本同步清单内、尚未落地页，页级链接）。清单外目标 0 处。代码块保留英文原文；两处 bash 块内 `#` 注释按口径翻译（`# 服务器健康，页面计数不变`、`# 无输出 = 所有页面都已声明 type`、恢复步骤 4 条 `#` 注释、`# 或者直接从数据卷的宿主路径读取`）。
术语：bundle=包（bundle）、receipt=回执（receipt）、supersession=新版本取代（supersession）、embedding=嵌入（embedding）、嵌入提供方（embedding provider）、补跑（backfill）、本地嵌入（local embeddings）；`wiki_migrations`、`NewerWikiFormat`、`pre-okf-migration checkpoint`、`AI_MEMORY_BACKUP_DIR` 等键/值/报错不译。

## What happens on the first 2.0 start | 2.0 首次启动时会发生什么 | 20-首次启动时会发生什么
## Embeddings on by default | 默认开启嵌入 | 默认开启嵌入
## Running in a server or container (docker deploys) | 在服务器或容器中运行（docker 部署） | 在服务器或容器中运行docker-部署
## After the migration | 迁移之后 | 迁移之后
## Restoring the backup | 恢复备份 | 恢复备份
## Downgrade guard | 降级守卫 | 降级守卫
## Sharing bundles | 分享包（bundle） | 分享包bundle
