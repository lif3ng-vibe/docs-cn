# nimbus 增量同步进度（issue #19）

- 任务：git 站增量同步（sync label），DEPLOY_MODE=auto，RESUME=1（续跑），OVER_THRESHOLD=1
- 基线：上游快照 `4bec97ad`（2026-09-27，首轮收录基线）→ `516fe1ae`（本轮目标，2026-12）
- 状态：**running**——用户已 `/reply 都按照推荐。并确保会发布的文档中代表文档内容的部分都翻译了`（Q1=A 全量快照推进；Q2=A B 类原样不译，翻译收敛 A 类 137 页；发布内容全译为硬要求）
- 清单来源：仓库根 `sync-changes.json`（检查脚本生成，files 共 1609 条）
- 续跑提示：上游克隆于 `/tmp/nimbus-upstream`（checkout `516fe1aeabac917c04edd9230d2d95839db58268`）；批次清单存 `/tmp/nimbus-sync/lists/*.txt`（丢失可由 sync-changes.json + classify 逻辑重建：md/mdx/mdoc + `apps/www/src/content/` 前缀 = A 类，其余 md = B 类）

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
| 0 快照推进（机械，不翻译） | 非 md 全量推进至 `516fe1ae` + B 类 md 原样落盘 + removed 全部删除（含 A 类 19 篇与引用清理）+ `pnpm install --frozen-lockfile` 两段构建冒烟 | — | ✅ 5f9708c1 |
| 1 改·核心文档 | docs 17 篇（旧译文复用，4 篇大改重译） | 17 | ✅ 0ecf8c7b |
| 2 改·组件 | components 29 篇（多为新增段增量翻译） | 29 | ✅ 0e8125fa |
| 3 增·新一级分区 | reference 6 + api-reference 13（含 openapi 7）+ content-sources 3 + publish 6 + deploy 4 | 32 | ✅（批次 4 commit 回填 sha） |
| 4 增·docs 其余分区 | style-guide 10 + ai 6 + styling 6 + docs 根 5（quickstart/why-nimbus/migrate/glossary/community-recipes）+ writing 2 + navigation 2 + partials 1 | 32 | ⬜ |
| 5 增·blog+组件 + 终检 | blog 4 + components 4 + 残留扫描 + CJK 粗体闭合 + 带 base 构建演练 + progress 收官 → STATUS=done | 8 | ⬜ |

## 批次 0 实录（2026-12-16）

- rsync 全量推进 `/tmp/nimbus-upstream`（`516fe1ae`）→ 站点树；排除清单 = 46 篇 A 类 changed（旧译文原样保留，供增量复用）
- 删除 44 个 removed 文件（38 个 git 跟踪 + 6 个首轮未收录的 untracked：.changeset×3、.github×3）
- 树校验：上游 1852 文件全部落位；ours = 上游全集 + GLOSSARY.md，零缺失零多出（46 篇保护文件确认未被覆盖且与上游版本有差异）
- 死链核查：19 篇删除页的全部站内引用都落在清单内文件（7 篇 changed 随批次 1-2 重译换链接，blog×2/migrate 为新增页本就指向新分区），清单外旧译零死链
- 构建冒烟：`pnpm install --frozen-lockfile`（pnpm 9→10.34.9，5.5s）→ `@cloudflare/nimbus-docs` 8.4s ✅ → `@nimbus/www`（DOCS_BASE=/docs-cn/nimbus/）25.9s ✅，200 页 HTML / Pagefind 197 页
- 注：批次 0 将 72 篇 A 类 added 以英文态落盘（保证树=快照、构建绿），批次 3-5 逐批译为中文——分支未上线，中间态英文页不外露

## 待确认决策（已回帖 issue #19）

- **Q1 快照推进口径**：非 md 1371 个变更是否原样同步进树？推荐 A=全量推进（否则 pnpm-lock 与 workspace 不同步，`--frozen-lockfile` 装不上，新分区导航/路由缺失）；候选 B=仅同步构建必需最小集。
- **Q2 外围 md 翻译范围**：B 类 101 篇是否翻译？推荐 A=原样同步不翻译（demo 不上线、changeset/registry 非页面内容，首轮即未译）；候选 B=全部翻译（+101 页，其中 36 页不上线）。

## 下一步

用户 `/reply` 确认 Q1/Q2（或「按推荐执行」）→ 新 run RESUME=1 → 批次 0 快照推进起步。已 commit 批次绝不重做。

## 批次 1 实录（2026-12-16）

- docs 17 篇增量更新完成：4 篇大改整体重写（cli/sidebar/publish-markdown/markdown-and-mdx/override-markdown/docs-for-agents——其中 docs-for-agents 新增 6 节），11 篇小幅增量（新增段翻译+旧文保留）
- 顺带修复首轮缺陷：cli.mdx 旧译文漏译了整个 `nimbus-docs check` 节，本次已补全
- 锚点映射同步更新（新增章节：Check links、Heading ids and math、Agent discovery、Restyle sidebar rows、键盘快捷键 等）
- 跨文件锚点约定（后续批次翻译时必须兑现）：/writing/collections#添加一个集合、#集合-url；/reference/configuration#链接与尾斜杠（及#自定义生成的-markdown 待定）；/styling/package-api#url、#在你的页面上显示-api-侧边栏；/styling/add-components（添加组件）
- dlx→exec 机械替换随上游完成（remote-mcp.mdx 的 dlx 为上游有意使用，批次 3 译时保留）
- 残留扫描：剥 frontmatter/代码/组件标签后 17 篇 CJK 全覆盖，0 可疑

## 批次 2 实录（2026-12-16）

- components 29 篇增量完成：统一新结构 = import 后插「安装」节（`<ComponentInstall>`）+ 尾插「API 参考」节（`<ComponentProps>`，24/29 篇；card-grid/file-tree/layer-card/search/theme-toggle 仅安装节）
- props frontmatter 增量：pagination +3 props（required 移除）、card +href、aside +icon、link-card/steps 描述增补、code 删 raw/lineNumbers props 与「行号」节
- 示例更新：pagination（/reference/configuration、/quickstart、keys={false}）、breadcrumbs（/api-reference 层级）、toc（Installation/Preview 示例）、card（链接型节）、package-managers（exec 节）
- 残留扫描 0 可疑；死链清零

## 批次 3 实录（2026-12-16）

- 32 篇全新翻译完成（两个子代理并行：reference+api-reference 19 篇 / content-sources+publish+deploy 13 篇），标题结构与上游一一配对（锚点表生成器 0 错位）
- 三个锚点约定标题落位：reference/configuration「链接与尾斜杠」「自定义生成的 Markdown」、openapi/setup「用配方安装」；package-api 约定（「URL」「在你的页面上显示 API 侧边栏」）由批次 4 代理执行中
- 工具化锚点回修：github-slugger 校验器 + en→zh 映射改写器（/tmp 临时工具，不入库）；本轮修复 44 条跨页英文锚点 → 中文 slug（含批次 1 遗留的 cli.mdx→linting#检查链接）
- 生成式锚点表 78 份落盘 .anchor-maps/b6-sync-generated/（批次 1-3 全部文件）
- 残留扫描：32 篇剥离代码后 CJK 全覆盖（两篇 index 落地页为短链表页，符合预期）
