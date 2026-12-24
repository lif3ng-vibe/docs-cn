# progress — n8n-docs-cn（issue #32）

- 源：docs.n8n.io 官方 `.md` 导出（llms.txt 503 页核心 + integrations sitemap 968 页）
- 快照：2026-12-24；管线：`scripts/import-n8n.mjs`（Astro 7 + Starlight 0.42 重建，tailscale 先例同款）
- 阶段：**全部完成**（A 翻译 / B 构建演练 / C 五处同步均已收官；STATUS=done）
- STATUS：见同目录 STATUS 文件

## 批次表（终态：全部 ✅）

| 批次 | 范围 | 页数 | 状态 | commit |
|---|---|---|---|---|
| B0 | 工程搭建 + 全量导入（EN 基线入库）+ 基线构建 | 1471 | ✅ | 50a63785 |
| B1 | 入门+杂项（index/choose-how-to-use/build-first-*/learning-paths/glossary/enterprise-hub/privacy/community-license） | 13 | ✅ | 485d0771 |
| B2 | Deploy① host-n8n 配置/运维（use-env-vars 全系+scaling 等） | 60 | ✅ | 174161e1 |
| B3 | Deploy② scaling/security/install-options/OEM/task-runners | 43 | ✅ | 84ffc1db |
| B4 | Deploy③ 云厂商+运维+架构+n8n Cloud | 49 | ✅ | c53fa30d |
| B5 | Build① agentic-context/agents/apps/code-in-n8n/flow-logic 头部 | 43 | ✅ | 2bd3097d |
| B6 | Build② flow-logic/integrate-ai/manage-workflows/understand-workflows | 56 | ✅ | 419dbd10 |
| B7 | Build③ understand-workflows 全系+work-with-data 全系+ways-of-building | 60 | ✅ | 54b2dd88 |
| B8 | Connect① MCP/API 概览+CLI/SDK+create-nodes reference base-files | 21 | ✅ | 7c5450e9 |
| B9 | Connect② create-nodes 余量/n8n-api 全系/workflow-sdk | 69 | ✅ | 4ee17069 |
| B10 | Administer 全部（WIP 残留 69 页核对采用 + 补译 work-with-environments） | 70 | ✅ | c8f0fbb0 |
| B11 | Contribute 全系 + changelog（4 个 release-notes 长卷口径 A：英文保留+中文导读） | 20 | ✅ | 8ccfe773 |
| B12 | 集成① core-nodes 81 + builtin 根 10 + community-nodes 10 | 101 | ✅ | ea3ec76f |
| B13 | 集成② app-nodes 312 | 312 | ✅ | adcda2d6（①）+ 22fe4d43/9ba41f8e（②-⑧ checkpoint）+ 1fcea0f4（随 B14② 验收） |
| B14 | 集成③ trigger-nodes 107 + cluster-nodes 112 | 219 | ✅ | 1fcea0f4 |
| B15 | 集成④ credentials 333 | 333 | ✅ | 1fcea0f4 |
| BZ | 终检（锚点 15 处=基线上游固有、粗体=基线 8、残留合规）+ 侧边栏组标签汉化 91 键 + 阶段 B 构建演练 + 阶段 C 五处同步 | - | ✅ | 见收官 commit |

## 已译文件清单（终态）

- 全站 1471 页中 **1465 页已完成翻译**（translated.txt 逐页登记，磁盘对账 965/965 集成文件零缺失）
- 唯余 4 个 release-notes 历史长卷按用户默认口径 A 保留英文：release-notes.md / release-notes-0-x / 1-x / 2-x（frontmatter 译文 + 页首中文导读 aside 已加，issue #32 B0/B11 回帖声明，用户未改选）
- 集成参考页统一译法约定：`.translation-state/integration-conventions.md`（Operations 取值/参数名/节点名 title 保留英文、标题译法表、样板句统一译法、锚点规则）

## 锚点状态（终态）

- 导入时保留 GitBook 显式锚点 `<a id="…"></a>` 4098 处（英文旧锚点不失效）；翻译期又为被跨页引用的无锚标题补显式锚点百余处
- 跨页锚点回修：dist-en（EN 基线构建）×新 dist×显式映射三方核对，自动配对 4853 条 + 显式映射 1247 条；`check-anchors.mjs` 终值 **15 处坏锚，全部为上游文档固有坏链**（基线 58 → 净修复 43）
- `.anchor-maps/b1…b15/` 随批提交，供后续上游同步复用

## GLOSSARY 状态

- 已建（GLOSSARY.md：核心概念/AI/部署/文档要素/不译名单/排版约定），全批次子代理统一注入
- 终检补充批次：与 B0 术语定稿一致，无新增分歧（终检 grep 各译法文件数核对过多数派）

## 板块进度（终态）

- Get started+杂项 ✅｜Deploy ✅（152）｜Build ✅（159）｜Connect ✅（90）｜Administer ✅（70）｜Contribute ✅｜changelog ✅（4 长卷口径 A）｜集成参考 ✅（967：core 81/根 10/community 10/app 312/trigger 107/cluster 112/credentials 333）

## 收官说明

1. 阶段 A 全部批次（B0-B15）已 commit + push checkpoint；阶段 B 构建演练以 `DOCS_BASE=/docs-cn/n8n/ DOCS_SITE=https://lif3ng-vibe.github.io` 全链执行（内链/canonical/资源前缀校验通过，免 sed——base-links rehype 插件）
2. 阶段 C 五处同步完成：sites.json n8n 条目 + `gen-index.cjs` 重生成、deploy-pages.yml n8n 构建段（npm 标准变体 + 免 sed + DOCS_BASE/DOCS_SITE env）、README 三处（项目表/结构树/访问地址）
3. BZ 终检附加项：侧边栏组标签 group-labels.json 91 键全汉化（集成产品名组保留英文回退）
4. 后续维护：上游快照重取与重译流程见本项目 README「更新流程」节；迭代意见可 `/reply 修改：…` 续跑同一分支
