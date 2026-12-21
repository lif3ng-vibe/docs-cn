# progress.md — gpui-docs-cn 翻译状态（权威·终态）

- 上游：https://github.com/zed-industries/gpui（快照 commit 96d5a490dcbda44d216a09ef2865414f26aa94d2，main@96d5a49）
- 在线站：https://gpui.rs/（上游仓库 website/ 工程 + 仓库根 docs/ mdBook 章节）
- 任务 issue：#10；分支 translate/gpui；DEPLOY_MODE=auto；Pages 路径 /docs-cn/gpui/
- 栈：Astro 7 + React + Tailwind 4 + astro-pagefind；内容 = docs/src/*.md（mdBook 式）+ website/src/markdown/*.md + .astro/.tsx UI 文案
- 翻译规模：20 个文档章节 + 4 个站点 markdown + 落地页/UI 19 文件，全站汉化完成

## 结构要点（续跑者必读）

- 章节 frontmatter title 必须与 SUMMARY.md 条目一致（已对齐，见下方清单）
- docs-navigation.ts 把 examples 章在快速开始组改名为「示例」（docsGuides 标签同为「示例/社区/API 文档」）
- gpui-docs.mjs introductionChapter.title =「引言」：quick-start.md 的 H1 渲染时替换为该常量，id 随 slug 为 `引言`（上游为 introduction；无可引用方，无碍）
- 所有章节标题自定义锚点 `{#english-anchor}` 保留 → 锚点与上游一致；标题行 `{#}` 前必须有空格（linux.md 曾踩坑已修）
- introduction.md 不译不渲染（上游路由不包含它）；docs/README.md、AGENTS.md、website/README.md、design/、demos/、tests/ 为工程侧文件不译
- 内链 baseHref 化（免 sed）：gpui-docs.mjs（baseHref/chapterHref/chapterMarkdownHref/站内绝对链接前缀）、BaseLayout、DocsSearch、ChapterList、docs-navigation、community.ts、LandingNavLinks、HowItWorks、ExampleGallery、ProjectHome、CounterPreview、Platforms.tsx；meta refresh 由 scripts/fix-redirect-base.mjs 补前缀（已挂进 build）
- **Astro 会缓存渲染后的 Markdown（缓存键只含示例 .rs 与 md 内容）**：改 src/lib/*.mjs 后必须 `rm -rf node_modules/.astro .astro` 再 build，否则改动不生效
- 构建：`DOCS_BASE=/docs-cn/gpui/ DOCS_SITE=https://lif3ng-vibe.github.io pnpm build`（website/ 下，pnpm 10.12.1）
- 终检门：同 env 下 `node --test tests/docs.test.mjs`（镜像版 6 用例：章节链接/锚点/Rust 片段/侧边栏分组/示例画廊/pagefind zh 索引/og 元信息/.md 端点）
- pagefind 语言键为 `zh-cn`；搜索结果 URL 在 DocsSearch 运行时做 BASE 归一化+重前缀
- counter 演示为入库镜像产物（public/demos/counter/，相对路径+去 CF 信标）
- patterns.astro 修复上游死锚点（导航指向 examples.md 实际小节）

## 批次表

| 批次 | 内容 | 状态 |
|---|---|---|
| B0 | 脚手架 + baseHref 机制 + EN 基线构建 + dist-en 快照 | ✅ 6b73a0fd |
| B1a | docs：quick-start / installation / troubleshooting（+counter 演示镜像） | ✅ c30761f5 |
| B1b | docs：concepts/ 8 章全译 | ✅ 22a10e0b（6 章）+ 268c8df7（async/testing 收尾） |
| B1c | docs：无障碍 + 平台 4 章 + 示例画廊 + 版本管理 + 贡献 | ✅ 268c8df7 / a7b76457 / a284dbc4 / b3331353 |
| B2 | SUMMARY + 社区页 + sidebar 片段 + 导航标签 + patterns 死锚点修复 + 站点示例页 | ✅ b3331353 / a853f042 |
| B3 | 落地页与全站 UI 19 文件 | ✅ b0fad0a2 |
| B4 | 终检：tests 镜像化 6/6 绿 + linux.md 锚点空格修复 + Astro 缓存清理流程 + README + GLOSSARY 终检回写 | ✅ 本 commit |
| C | 五处同步（sites.json/gen-index/deploy-pages.yml/README×3+标签注册表）+ merge origin/master + done | ✅ e586c95a（merge origin/master：Already up to date，无冲突） |

## 下一步

收官：本任务全部完成。STATUS=done；workflow 按 DEPLOY_MODE=auto 自动合并 master 并部署到 https://lif3ng-vibe.github.io/docs-cn/gpui/ 。后续迭代意见可回帖 `/reply 修改：…` 续跑。

## 已译文件清单（终态）

docs/src（20 章，frontmatter 标题=侧边栏条目）：
- quick-start.md 快速上手 / installation.md 安装 / troubleshooting.md 故障排查
- concepts/：overview.md 概览 / entities.md 实体与数据流 / contexts.md 上下文 / views-elements.md 视图与元素 / focus.md 焦点 / actions.md 动作与按键绑定 / async.md 异步与后台工作 / testing.md 测试
- app/accessibility.md 无障碍
- platforms/：macos.md macOS / windows.md Windows / linux.md Linux / web.md Web
- examples.md 示例画廊 / reference/versioning.md 版本管理与发布 / contributing.md 为 GPUI 做贡献
- SUMMARY.md（组标题与条目全译，Quick Start 条目显示名由 introductionChapter 接管为「引言」）

website/src：
- markdown/community.md 社区 / markdown/examples.md（示例模式页，六节显式英文锚点）/ markdown/sidebar/{contributing,made-possible-by}.md
- UI 19 文件（B3 清单见 commit b0fad0a2）：index.astro、Hero、HowItWorks、AppShowcase、ProjectHome、GetStartedCallout、CounterPreview、DemoFrame、LiveCounter、Platforms.tsx、CommunityLinks.tsx、DocsSearch、ThemeSwitcher、MobileDrawer、LandingFooter、SiteFooter、LandingNav、LandingNavLinks、ExampleGallery、DocsNav、ChapterList、PageOutline、DocsLayout、DocsChapterLayout、BaseLayout（lang=zh-CN、默认描述、跳到正文）

工程侧改动：
- astro.config.mjs（DOCS_SITE/DOCS_BASE env）、gpui-docs.mjs（baseHref 机制 + 引言 + 站点 md {#} 锚点支持）、docs-navigation.ts、community.ts、scripts/fix-redirect-base.mjs（新增）、package.json（build 挂修复脚本）、tests/docs.test.mjs（镜像终检门 6/6 绿）、website/.gitignore（演示产物入库）、website/public/demos/counter/（镜像产物）
- 不译：introduction.md（未渲染路由）、docs/README.md、docs/AGENTS.md、website/README.md、website/design/、demos/counter 源码（用镜像产物）、上游 .github/

## 锚点状态（终态）

- 全部章节标题自定义锚点保留英文 → 与上游锚点完全一致，外链/书签不断；正文 `#锚点` 引用未动
- .anchor-maps/：B1a 3 份、B1b 8 份、B1c 9 份、B2 2 份锚点映射齐备
- patterns.astro「本页内容」导航改为 examples.md 实际小节锚点（上游死链修复）
- EN 基线快照 /tmp/dist-en 已完成使命（锚点全保留，未用到回修路径）

## 验收记录（终态）

- `DOCS_BASE=/docs-cn/gpui/ DOCS_SITE=https://lif3ng-vibe.github.io pnpm build`：22 页 + pagefind zh-cn 索引绿
- `node --test tests/docs.test.mjs`：6/6 pass
- residue-check docs/src：CLEAN（introduction.md 为声明不译文件）
- dist 英文 UI 残留扫描：0；字面 `**` 扫描：0
- 重定向桩 3 页 meta refresh 均带 /docs-cn/gpui 前缀
- og:url/og:image 全站 https://lif3ng-vibe.github.io/docs-cn/gpui/... 正确
