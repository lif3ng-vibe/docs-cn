# progress.md — gpui-docs-cn 翻译状态（权威）

- 上游：https://github.com/zed-industries/gpui（快照 commit 96d5a490dcbda44d216a09ef2865414f26aa94d2，main@96d5a49）
- 在线站：https://gpui.rs/（上游仓库 website/ 工程 + 仓库根 docs/ mdBook 章节）
- 任务 issue：#10；分支 translate/gpui；DEPLOY_MODE=auto；Pages 路径 /docs-cn/gpui/
- 栈：Astro 7 + React + Tailwind 4 + astro-pagefind；内容 = docs/src/*.md（mdBook 式，含 frontmatter title/description）+ website/src/markdown/*.md + .astro/.tsx UI 文案

## 结构要点（翻译时必读）

- **章节 frontmatter title 必须与 SUMMARY.md 同章条目标题一致**（sidebar 取自 SUMMARY）
- docs-navigation.ts 把 examples 章在 Getting Started 组改名为 "Examples"（UI 串，B3 译）
- gpui-docs.mjs `introductionChapter.title = "Introduction"`：quick-start.md 的 H1 渲染时被替换为该常量（B2 译为「引言」类中文名并同步测试）
- 所有 docs 章节标题带 `{#english-anchor}` 自定义锚点 → 译后锚点不变；正文 `#锚点` 链接保持原样
- introduction.md **不译**：未被 docsChapters() 路由（quick-start.md 才是 /docs/ 的内容）；仅 collection 解析
- docs/README.md、docs/AGENTS.md、website/README.md、website/design/、demos/、tests/ 为工程侧文件，不影响站点，不译
- 内链已全部 baseHref 化（免 sed）：gpui-docs.mjs baseHref/chapterHref/chapterMarkdownHref、BaseLayout、DocsSearch、ChapterList、docs-navigation、community.ts、LandingNavLinks、HowItWorks、ExampleGallery、ProjectHome、CounterPreview、Platforms.tsx；新增 scripts/fix-redirect-base.mjs 修 meta refresh（package.json build 已挂）
- 构建：`DOCS_BASE=/docs-cn/gpui/ DOCS_SITE=https://lif3ng-vibe.github.io pnpm build`（website/ 下，pnpm 10.12.1）
- pagefind 结果 URL 为 dist 相对路径，DocsSearch 运行时已做 BASE 归一化+重前缀
- /docs/<id>.md 原始 markdown 端点保留（GitHub Pages 无自定义 header，Content-Type 与上游不同，可接受）
- counter 演示（wasm/trunk 构建）不在本管线构建 → 落地页优雅降级「Live preview not built.」（B3 译文案）；后续如需完整演示可从 gpui.rs 镜像已构建产物

## 批次表

| 批次 | 内容 | 状态 |
|---|---|---|
| B0 | 脚手架 + baseHref 机制 + EN 基线构建 + dist-en 快照 | ✅ 6b73a0fd |
| B1a | docs：quick-start / installation / troubleshooting | ✅ 本 commit |
| B1b | docs：concepts/ 8 章（overview/entities/contexts/views-elements/focus/actions/async/testing） | ✅ 22a10e0b + 本 commit 收尾 |
| B1c | docs：app/accessibility + platforms/ 4 章 + examples + reference/versioning + contributing | 🔄 accessibility/macos 翻译中 |
| B2 | SUMMARY.md + website/src/markdown/*.md + sidebar/*.md + introductionChapter.title + docs-navigation "Examples" | ⬜ |
| B3 | 落地页/UI 文案全量（Hero/ProjectHome/HowItWorks/导航/页脚/搜索/按钮 aria/lang=zh-CN 等） | ⬜ |
| B4 | 终检：residue-check + dist 字面 `**` 扫描 + 锚点核对 + tests 适配（base+中文）+ README + 术语终检 | ⬜ |
| C | 五处同步（sites.json/gen-index/deploy-pages.yml/README×3）+ merge origin/master + done | ⬜ |

## 下一步

B1b 剩余：concepts/{views-elements,focus,actions,async,testing}.md → B1c → B2 → B3 → B4 终检 → 阶段 C 五处同步

## 已译文件清单

- docs/src/quick-start.md（快速上手）✅
- docs/src/installation.md（安装）✅
- docs/src/troubleshooting.md（故障排查）✅
- docs/src/concepts/overview.md（概览）✅
- docs/src/concepts/entities.md（🔄 翻译中）
- counter 演示镜像入库：website/public/demos/counter/（gpui.rs 已构建产物，资源相对路径改写 + 去 Cloudflare 统计信标，.gitignore 对应行解除）

## 锚点状态

- 所有章节标题自定义锚点 `{#...}` 保留英文 → 译文标题不变锚点；正文 `#锚点` 链接不动
- EN 基线快照：/tmp/dist-en（CI 不进 git，续跑用 `DOCS_BASE=/docs-cn/gpui/ DOCS_SITE=https://lif3ng-vibe.github.io pnpm build` 重建）
- EN 基线下上游 tests 5/6 失败为预期（root-base+英文假设）；B4 改写为 base-aware 中文断言后作为终检门
