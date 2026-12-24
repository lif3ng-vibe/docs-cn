# progress — n8n-docs-cn（issue #32）

- 源：docs.n8n.io 官方 `.md` 导出（llms.txt 503 页 + integrations sitemap 968 页）
- 快照：2026-12-24；管线：`scripts/import-n8n.mjs`（Starlight 0.42 重建，tailscale 先例同款）
- 阶段：**A 翻译中**（B0 已完成工程搭建；基线构建通过与否见下）
- STATUS：见同目录 STATUS 文件

## 批次表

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
| B12 | 集成① core-nodes 81 + builtin 根 10 + community-nodes 10 | 101 | ⬜ | |
| B13 | 集成② app-nodes 312 | 312 | ⬜ | |
| B14 | 集成③ trigger-nodes 107 + cluster-nodes 112 | 219 | ⬜ | |
| B15 | 集成④ credentials 333 | 333 | ⬜ | |
| BZ | 终检（锚点+残留+CJK 粗体）+ 阶段 B 构建 + 阶段 C 五处同步 | - | ⬜ | |

## 已译文件清单

（随批刷新；git 已提交内容为权威；另见 .translation-state/translated.txt）

- B1（13 页）：index.md、choose-how-to-use-n8n.md、build-your-first-workflow.md、build-your-first-agent.md、learning-paths.md、key-concept-glossary.md、enterprise-hub.md、integrations.md、n8n-community-license/community-license.md（+license-faq.md）、privacy-and-security/{incident-response,privacy,what-you-can-do}.md
- B1 附加：post-import-fixes（HTML CDN 图补下载 96 张+改写 158、图标清除 15、非 .md 内链归化 10）、跨页锚点回修 v2（自动配对 152 条）
- B2（60 页）：deploy/host-n8n 全系配置与运维（环境变量参考 30 页、配置示例 15 页、scaling/队列模式/持久化调度器等 15 页）
- B3（43 页）：scaling 5 + security 15 + set-up-apps/assistant 2 + task-runners/CLI/用户管理 4 + OEM 4 + AI starter kit 1 + install-options 12（install-with-npm 标题 id 数 +1（译员补显式锚点），自动配对跳过、显式映射兜底）
- B9（69 页）：create-nodes 余量 18 + n8n-api 全系 47（build-and-run/instance-operations/instance-settings/models/pagination）+ workflow-sdk 3 + CLI 1（API 参考页 OpenAPI JSON/端点/参数名原样保留）
- B10（70 页）：administer 全板块——environments 13、manage-credentials 7、manage-users-and-access 22、observe-and-log 3、policies-and-limits 8、readme/understand-feature-availability/use-source-control-and-environments 全系 17（显式锚点 189 处保留；understand-feature-availability 入站锚点约 60 条由自动配对回修）

## 锚点状态

- 导入时保留 GitBook 显式锚点 `<a id="…"></a>` 4098 处（英文锚点不丢）
- 无显式锚点的标题（"Related resources" 等常用节 ~3066 处）：翻译批次按锚点映射表回修，映射写 `.anchor-maps/<批次>/`

## GLOSSARY 状态

- 已建（GLOSSARY.md，核心概念/AI/部署/文档要素/不译名单/排版约定）
- 终检补充批次：未开始

## 板块进度

- Get started+杂项 ✅｜Deploy ✅（152）｜Build ✅（159）｜Connect ✅（90）｜Administer ✅（70）｜Contribute ✅｜changelog ✅（4 个 release-notes 长卷按默认口径 A：保留英文 + 页首中文导读，用户未改选）｜集成参考 ⬜（967：core-nodes 40/81 进行中）｜

## BZ 终检清单（新增）

- group-labels.json 组标签仍全英文（`__section__Get started`/`Deploy` 等 + 内容目录组）——终检时译顶层板块与内容组标签（集成产品名组保留）

## 下一步

1. B12 集成①（core-nodes 余 41 页 + builtin 根 10 + community 10）→ B13 app-nodes 312 → B14 trigger+cluster 219 → B15 credentials 333；每子批链 = 2 并发子代理 → fix-bold → 构建 → repair-inbound-anchors → 重建校验（锚点差分+粗体）→ commit+push+回帖
2. 全部批次完 → 终检（含 BZ 清单）→ 阶段 B（`DOCS_BASE=/docs-cn/n8n/` 构建演练）→ 阶段 C 五处同步 → done
