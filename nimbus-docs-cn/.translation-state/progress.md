# nimbus 增量同步进度（issue #19）

- 任务：git 站增量同步（sync label），DEPLOY_MODE=auto，RESUME=0，OVER_THRESHOLD=1
- 基线：上游快照 `4bec97ad`（2026-09-27，首轮收录基线）→ `516fe1ae`（本轮目标，2026-12）
- 状态：**paused:needs-input**——规模超限 + 两个口径决策待确认，已回帖 issue #19 附证据与分批建议，等 `/reply` 后按批执行
- 清单来源：仓库根 `sync-changes.json`（检查脚本生成，files 共 1609 条）

## 变更清单摘要（页级口径 md/mdx/mdoc，共 238：136 增 / 78 改 / 24 删）

### A 类：线上站内容 `apps/www/src/content/**`（首轮已译 65 页所在范围，共 137 页）→ 翻译

| 分组 | 改 | 增 | 删 | 说明 |
|---|---|---|---|---|
| components | 29 | 4 | 0 | 改动多为 +12~31 行小新增段（旧译文复用 + 增量翻译） |
| docs 核心文档 | 17 | 59 | 19 | 4 篇大改（cli 152+/54-、markdown-and-mdx 93+/42-、override-markdown 75+/62-、sidebar 99+/23-）；新增 9 个分区（style-guide/api-reference+openapi/reference/publish/deploy/content-sources 等），+5.3k 行 |
| blog | 0 | 4 | 0 | 全新博客 4 篇 |

A 类 removed 19 篇：docs 根 7 页（get-started/index/installation/philosophy/configuration/adding-components/api-reference）+ ai/metadata-and-seo + writing/frontmatter + writing/recipes 全部 10 篇。上游结构大改：configuration.mdx 移入 reference/，metadata-and-seo 移入 publish/（旧译文可复用作底稿）。

### B 类：外围 md（共 101）→ 建议原样同步不翻译（首轮即未译，见 Q2）

| 分组 | 数量 | 说明 |
|---|---|---|
| apps/demo/** | 36 增（另有 241 个非 md） | 全新 demo 应用，不部署到 Pages（CI 只构建 @nimbus/www） |
| apps/www/registry/** | 16 改 + 5 增 | registry 清单，CLI 消费；上游 grep 确认站内仅 migrate.mdx 提及 |
| .changeset/** | 13 增 + 3 删 | release notes，工具消费 |
| packages/** | 9 改 + 6 增 + 2 删 | starter/templates/fixtures 内嵌内容 |
| 根 meta | 6 改 | README/CONTRIBUTING/CLAUDE/AGENT/.github PR 模板/apps/www AGENTS.md |
| skills + fixtures | 3 增 + 2（1 增 1 改） | agent skill 模板与测试夹具 |

### 非 md 文件：1371 个（857 增 / 494 改 / 20 删）——见 Q1

含 `pnpm-lock.yaml`、`pnpm-workspace.yaml`、`apps/www/src/components/ui`（66 改 + 16 增）、`[...slug].astro`、框架包 `packages/nimbus-docs`（397 增 + 237 改）等。

## 分批方案（待 /reply 确认后执行；每批 commit+push+回帖）

| 批次 | 内容 | 页数 | 状态 |
|---|---|---|---|
| 0 快照推进（机械，不翻译） | 非 md 全量推进至 `516fe1ae` + B 类 md 原样落盘 + removed 全部删除（含 A 类 19 篇与引用清理）+ `pnpm install --frozen-lockfile` 两段构建冒烟 | — | ⬜ |
| 1 改·核心文档 | docs 17 篇（旧译文复用，4 篇大改重译） | 17 | ⬜ |
| 2 改·组件 | components 29 篇（多为新增段增量翻译） | 29 | ⬜ |
| 3 增·新一级分区 | reference 6 + api-reference 13（含 openapi 7）+ content-sources 3 + publish 6 + deploy 4 | 32 | ⬜ |
| 4 增·docs 其余分区 | style-guide 10 + ai 6 + styling 6 + docs 根 5（quickstart/why-nimbus/migrate/glossary/community-recipes）+ writing 2 + navigation 2 + partials 1 | 32 | ⬜ |
| 5 增·blog+组件 + 终检 | blog 4 + components 4 + 残留扫描 + CJK 粗体闭合 + 带 base 构建演练 + progress 收官 → STATUS=done | 8 | ⬜ |

## 待确认决策（已回帖 issue #19）

- **Q1 快照推进口径**：非 md 1371 个变更是否原样同步进树？推荐 A=全量推进（否则 pnpm-lock 与 workspace 不同步，`--frozen-lockfile` 装不上，新分区导航/路由缺失）；候选 B=仅同步构建必需最小集。
- **Q2 外围 md 翻译范围**：B 类 101 篇是否翻译？推荐 A=原样同步不翻译（demo 不上线、changeset/registry 非页面内容，首轮即未译）；候选 B=全部翻译（+101 页，其中 36 页不上线）。

## 下一步

用户 `/reply` 确认 Q1/Q2（或「按推荐执行」）→ 新 run RESUME=1 → 批次 0 快照推进起步。已 commit 批次绝不重做。
