# progress — n8n-docs-cn（issue #32）

- 源：docs.n8n.io 官方 `.md` 导出（llms.txt 503 页 + integrations sitemap 968 页）
- 快照：2026-12-24；管线：`scripts/import-n8n.mjs`（Starlight 0.42 重建，tailscale 先例同款）
- 阶段：**A 翻译中**（B0 已完成工程搭建；基线构建通过与否见下）
- STATUS：见同目录 STATUS 文件

## 批次表

| 批次 | 范围 | 页数 | 状态 | commit |
|---|---|---|---|---|
| B0 | 工程搭建 + 全量导入（EN 基线入库）+ 基线构建 | 1471 | ⬜ | |
| B1 | 入门+杂项（index/choose-how-to-use/build-first-*/learning-paths/glossary/enterprise-hub/privacy/community-license） | 14 | ⬜ | |
| B2 | Deploy① cloud+hosting 安装 | ~50 | ⬜ | |
| B3 | Deploy② configure+troubleshoot | ~50 | ⬜ | |
| B4 | Deploy③ 剩余 | ~52 | ⬜ | |
| B5 | Build① understand-workflows+ways-of-building+manage-workflows | ~55 | ⬜ | |
| B6 | Build② flow-logic+work-with-data | ~40 | ⬜ | |
| B7 | Build③ code-in-n8n+integrate-ai+agents+apps | ~60 | ⬜ | |
| B8 | Connect① n8n-api+cli+sdk+mcp | ~45 | ⬜ | |
| B9 | Connect② create-nodes | ~45 | ⬜ | |
| B10 | Administer 全部 | 70 | ⬜ | |
| B11 | Contribute + changelog 迁移指南（口径待用户：release-notes 历史长卷 37 万字节是否全译） | 10+ | ⬜ | |
| B12+ | 集成节点参考 integrations/*（967 页，按子目录分批） | 967 | ⬜ | |
| BZ | 终检（锚点+残留+CJK 粗体）+ 阶段 B 构建 + 阶段 C 五处同步 | - | ⬜ | |

## 已译文件清单

（随批刷新；git 已提交内容为权威）

- 无（B0 为英文基线）

## 锚点状态

- 导入时保留 GitBook 显式锚点 `<a id="…"></a>` 4098 处（英文锚点不丢）
- 无显式锚点的标题（"Related resources" 等常用节 ~3066 处）：翻译批次按锚点映射表回修，映射写 `.anchor-maps/<批次>/`

## GLOSSARY 状态

- 已建（GLOSSARY.md，核心概念/AI/部署/文档要素/不译名单/排版约定）
- 终检补充批次：未开始

## 下一步

1. 基线构建通过后：B0 commit+push+回帖（含全站规模数据与 changelog 口径问题）
2. B1 起按批次表推进：每批 2 并发子代理 → 构建校验 → commit+push+回帖
3. 全部批次完 → 阶段 B（`DOCS_BASE=/docs-cn/n8n/` 构建演练）→ 阶段 C 五处同步 → done
