# cinetic 汉化进度（issue #51）——from-md 自建模式 · 第 3 轮（RESUME=1）

- 上游：Leonxlnx/cinetic @ 07e41b2（Release Cinetic Studio 3.1.0，MIT）
- 用户选向：**/reply 选 A「暗场放映厅」**（05:36 回帖）；CHANGELOG 口径未答 → 默认执行（不进站、链上游原版；kit 内部 3 数据文件不进站）
- 技术栈：**Astro Starlight**（标准变体，同 openshell 范本：astro ^7.2.10 + @astrojs/starlight ^0.42.4，root locale zh-CN）
- 本 run：建站 + 全量翻译 + 阶段 B/C

## 探边清点（上游 51 个 md，14748 行）

| 分区 | 页数 | 内容 | 收录口径 |
|---|---|---|---|
| 营销 | 1 | README.md（142 行，hero gif/mp4 + 安装 + 简报示例） | ✅ 首页落地页素材（已译） |
| docs/ | 6 | setup / studio / studio-previews / evaluation / brand / release | 进站 |
| skills/cinetic-studio | 8 | SKILL + 7 references（tools 760 行最大） | 进站 |
| skills/cinetic（v2） | 31 | SKILL + references（film-grammar 857 / INDEX 805 / library-* / motion/*） | 进站 |
| examples/ | 3 | jump / launch / loop README | 进站 |
| kit 内部 | 3 | BEATS.md / CREDITS.md / films README（kit 数据文件非文档） | 不进站 |
| CHANGELOG.md | 1 | 625 行 / 104KB | 口径待用户定（设计回帖附带问题） |

图片形态：README hero 为 raw.githubusercontent 远程 gif/mp4；examples 内为相对 webp/svg（建站时入 public/）；brand 图在 docs/brand。

## 批次表

| 批 | 内容 | 页数 | 状态 |
|---|---|---|---|
| M1 探边+营销页 | GLOSSARY.md + marketing/README.zh.md + 锚点映射 | 1 | ✅ d6934c382 |
| M2 设计稿 | impeccable 3 方向 mockup + Playwright 截图（design-a/b/c）+ 设计回帖 | 3 稿 | ✅ c06e323bc |
| T1 建站骨架 | place.mjs 投放 47 页（链接改写+审计 CLEAN 1595 条）+ 主题 A custom.css + 定制首页 + 依赖安装 + 基线构建绿（48 页）+ dist-en 快照 | 47 | ✅ 本 commit |
| T2 guides 翻译 | guides/ 6 页（setup/release/brand/studio/studio-previews/evaluation，667 行） | 6 | ✅ 2126dec5e + 8c04c7b38 |
| T3 studio 技能翻译 | studio/ 8 页（SKILL + 7 参考，2334 行，tools.md 760 最大） | 8 | ✅ 3f227126c + ed6e433d0 + 73ff0ef44 |
| T4 examples+v2 小件 | examples/ 3 页 + v2 SKILL/type/formats/assets/rendering/sound-design（874 行） | 8 | ✅ 8c04c7b38 + 73ff0ef44 + c4f98c1e1 |
| T5 v2 library 翻译 | v2/ library 系 9 页 + taste/kit/worlds（3221 行） | 12 | ✅ c4f98c1e1 + d8851eddf + f6d5a197c + c26839e3e + db28cd30e |
| T6 v2 motion+大件 | v2/ motion 系 8 页 + INDEX/film-grammar（3583 行） | 10 | ✅ c903b84d3 + 1e6790be9 + cf748b865 + f9acb35b7 + bd298aa15 |
| T7 终检 | mark 术语统一 139 处 + gen-sidebar 再生 + 锚点回修（双锚点怪癖归一 210 处）+ verify-anchors 4318 锚点 0 断链 + 残留/粗体 CLEAN + dist 字面 ** 1 处误报 + audit-links 1592 CLEAN | - | ✅ 本 commit |
| T8 阶段 B | DOCS_BASE=/docs-cn/cinetic/ 构建演练：裸 base 证明需 sed（48 内链未前缀）→ CI 口径 sed 后重建 0 残留，canonical/_astro/studio-assets 全前缀，verify-anchors 4318 锚点 0 断链；sed 已还原（CI 构建时统一加前缀） | - | ✅ 本 commit |
| T9 阶段 C | 五处同步完成：sites.json 追加 cinetic 条目（51 站）+ gen-index 再生 index.html + deploy-pages.yml 构建段（sed 口径含 sidebars.generated.mjs）+ README 三处（收录表/结构树/访问地址）| - | ✅ 本 commit |

## 设计定案与建站口径（第 3 轮执行中）

- 选定：方向 A 暗场放映厅（mockup 源 design-drafts/src/design-a.html）；主题层走 Starlight custom.css 变量/字体/首页 splash 布局，不 fork 框架
- 收录：46 内容页 + 定制首页 = 47 页（docs 6 / studio skill 8 / examples 3 / v2 29 / 首页 1）
- CHANGELOG：不进站，站内链接指上游原版（用户未另答，按默认）；kit 内部 3 数据文件不进站
- 链接口径：投放时统一改写为本站绝对路径（/guides/… /studio/… /v2/… /examples/…），媒体拷 public/media，studio 交互 HTML（studies/phrasing 等 8 个）拷 public/studio-assets；.py/.zip/CHANGELOG/LICENSE/kit 指上游 GitHub blob
- 页面 slug 映射：docs/studio.md→/guides/studio、docs/setup.md→/guides/setup、studio-previews→/guides/studio-previews、evaluation→/guides/evaluation、brand/README→/guides/brand、release/README→/guides/release；skills/cinetic-studio/**→/studio/*；skills/cinetic/**→/v2/*（motion/X→v2/motion-X，references/INDEX→v2/index）；examples/*/README→/examples/*
- 检查脚本入库：scripts/place.mjs（投放）、audit-links.mjs（1595 条链接 CLEAN）、check-bold-cjk.cjs / verify-anchors.mjs（自 gstack 入库）、residue-check.cjs（translate-docs-site skill 版）

## 收官说明（第 3 轮完成，全链交付）

T1 骨架 → T2-T6 翻译 46 页（15 波次 ×2 子代理并发，每波 checkpoint）→ T7 终检（术语统一 139 处 / 锚点回修 / verify-anchors 4318 锚点 0 断链 / 残留·粗体 CLEAN / dist 字面 ** 1 处误报 / audit-links 1592 CLEAN）→ T8 带 base 演练绿（sed 口径 0 残留 + 产物锚点 0 断链）→ T9 五处同步。STATUS=done，workflow 自动合并 master 并部署到 /docs-cn/cinetic/。

迭代入口：用户可在 issue #51 `/reply 修改：…` 提迭代意见，新 run 续跑推同一分支；上游更新走常规 sync 流程（upstreamSha 07e41b240ad41e3831732b2257e491882b6c4ef3 已登记 sites.json）。

设计定案记录：impeccable 三方向（A 暗场放映厅 / B 印样台 / C 墨色样张），用户 `/reply 选 A`。mockup 源文件 `design-drafts/src/design-{a,b,c}.html`，截图 `design-drafts/design-{a,b,c}.png`。主题层落在 src/styles/custom.css（CSS 变量 + 字体 + 首页 splash 布局），未 fork 框架。

## 设计稿三方向存档（第 2 轮交付，用户选 A）

- 方向 A「暗场放映厅」：近黑片场底 + 钨丝灯琥珀 + 胶片齿孔顶栏 + 场记板代码块；Archivo/Noto Sans SC + JetBrains Mono。design-a.png / src/design-a.html
- 方向 B「印样台」：暖纸洗印所 + Serif 印刷嗓音 + 红蜡笔标记 + 接触印样帧条；Spectral/Noto Serif SC + IBM Plex Mono。design-b.png / src/design-b.html
- 方向 C「墨色样张」：冷白瑞士样张 + Cinetic 墨色系（Cobalt/Coral/Lagoon）色卡条 + 发丝线表格；Inter Tight/Noto Sans SC 900 + Fragment Mono。design-c.png / src/design-c.html
- 截图工具链备忘：本 CI 环境用 `npx playwright screenshot --browser chromium --channel=chrome --full-page --wait-for-timeout=3500`（系统 Chrome，Playwright 装不了 chromium）
