# progress.md — agentic-awesome-skills 汉化进度

- 上游快照：https://github.com/sickn33/agentic-awesome-skills @ 8d8669e（2026-12-20 clone）
- 站点：https://aaskills.tech/（React SPA + 预渲染产物镜像；上游站点工程 apps/web-app 完整保留）
- 站点 slug：agentic-awesome-skills；Pages 路径 /docs-cn/agentic-awesome-skills/
- 任务 issue：#23；DEPLOY_MODE=auto；SCOPE=全站（见「范围裁定」）

## 架构裁定（mirror 模式 + 上游带站点工程）

**原班工具链重建**（translate-docs-site 已预授权决策）：上游站点是 Vite + React 19 SPA，
3920 页全部预渲染成静态 HTML；React 以 `createRoot().render()` 重新挂载（非 hydrate）——
若走「抓 HTML 就地翻译」静态镜像，JS 加载即覆盖中文。故改为：完整保留上游站点工程，
翻译其**内容源**（docs md / UI 组件文案 / 页面数据 JSON），以
`VITE_BASE_PATH=/docs-cn/agentic-awesome-skills/ SEO_SITE_URL=https://lif3ng-vibe.github.io/docs-cn/agentic-awesome-skills`
构建 → dist 即中文站。基线双构建（'/' 与子路径）已验证：base href / 资产 / canonical /
sitemap / react-router basename 全部自动带上子路径，零改写。

## 范围裁定（SCOPE=全站 vs 32.5MB 目录正文）

- 站点真实「文档/页面」：首页 + core + directory + workbench + plugins(5) + teams + trust +
  sponsors + contribute + changelog + topics(4) + docs(30 篇) ≈ 50 页 → **全量翻译**（本 run）
- 技能目录数据（skills.json 3873 条 name/description，64 万字符）→ **翻译**（批次靠后，按额度推进）
- 技能正文（3873 个 SKILL.md，3250 万字符 / 165MB）→ **保留英文原文**。
  先例口径（publishing-docs-cn 闭源站模式第 6 步：有先例照抄先例）：herdr 912 页（888 画廊页
  模板汉化、样张英文）、diagram-design 480 页（样张英文）。目录正文属上游第三方技能定义，
  页面 UI 全中文、正文英文，页内有「View source」回上游。用户如需目录正文汉化，
  可 /reply 另立批次分多次 /continue 推进。
- skills/**/SKILL.md 原文件照搬进项目（运行时 fetch 渲染正文必需），不翻译。

## 项目结构

```
agentic-awesome-skills-docs-cn/
├── web-app/          # 上游 apps/web-app 原班工程（Vite+React，唯一构建单元）
├── docs/users/       # 30 篇文档（翻译对象 B1）
├── docs/examples/    # Workbench 页引用的示例 JSON
├── CHANGELOG.md      # 发布日志（vite.config/release-archive 读取）
├── skills_index.json # 目录索引（vite define 目录计数）
├── skills/           # 3873 个 SKILL.md（英文原文，运行时 fetch + 预渲染源）
├── data/             # editorial-bundles / workflows（页面数据）
├── schemas/aas-v1/   # selection-evidence schema（Workbench 引用）
├── tools/            # 构建引用的上游 tools 子集
├── package.json      # 桩（vite.config/releaseLinks 读 version）
├── GLOSSARY.md
└── .translation-state/
```

## 批次表

| 批次 | 内容 | 页/文件数 | 状态 | commit |
|---|---|---|---|---|
| B0 | 工程骨架：上游站点工程裁剪入仓 + 基线构建绿 | — | ✅ | 063358a5 |
| B1 | UI 骨架文案：index.html、App 导航/页脚、Landing、404、projectIdentity、catalogFaq、landing meta + 构建链修复（apps/ 布局、setup_web 链路、verifier 中文期望同步） | 8 文件 | ✅ | （本批） |
| B2 | docs/users/*.md 第 1 批：getting-started / usage / walkthrough / visual-guide / faq / aas-core（拆 2 片已合并） | 6 篇 | ✅ | dc216cdd + 本批 |
| B6 | 数据文件：docs.json 28 条（标题/分组/摘要）、workflows.json 5 工作流、packJourneys.ts、catalogFaq 已随 B1；agentSetups.json 按数据层红线保留原文（深链 prompt 载荷不译） | 4 文件 | ✅ | 本批 |
| B9 | 目录 UI：Home.tsx（搜索/筛选/排序/空态/选择条）、SkillCard、CatalogNavigation、CategoryRail、SkillStarButton、ShortlistReview、SkillCollections、GuidedDiscovery、OutcomeExplorer、WorkflowExplorer、Docs.tsx 骨架、canonical 改本站 | 17 文件 | ✅ | 本批 |
| B10 | SEO meta 与预渲染：seo.ts 全部 meta builder、prerender-routes.js（17 处标题/描述 + no-JS 回退正文）、inLanguage=zh-CN、verify 期望同步（plugins/workbench/landing/404） | 3 文件 | ✅ | 本批 |
| B3 | docs/users/*.md 第 2 批（Skills 概念：skills-library-overview, ai-agent-skills, skills-vs-mcp-tools, discovery-manifest, bundles, plugins, workflows） | 7 篇 | ⬜ | |
| B4 | docs/users/*.md 第 3 批（各宿主：codex/claude/cursor/gemini/kiro/local-config/plugin-migration/catalog-revisions） | 8 篇 | ⬜ | |
| B5 | docs/users/*.md 第 4 批（安全/专题/SEO：security-*, agent-overload-recovery, windows-truncation-recovery, nextjs-app-router-code-review, best-*-skills-github, agentic-awesome-skills-vs-awesome-claude-skills, specialized-plugin-roadmap） | 9 篇 | ⬜ | |
| B6 | docs.json（标题/分组/摘要）+ agentSetups.json + workflows.ts + packJourneys.ts | 4 文件 | ⬜ | |
| B7 | informationPages.json 全部 10 页（teams/trust/aas-core 插件/privacy/terms/support/sponsors/contribute/changelog/aas-core）+ 校验器断言同步（插件页 title、'仅可发现'） | 1 文件 | ✅ | 本批 |
| B8 | seoLandingPages.json 4 个专题落地页（prose/keywords 译，relatedTerms/slug/featuredSkillIds 数据保留） | 1 文件 | ✅ | 本批 |
| B9b | 补充 UI：stageshow 演示（打字文案/工具标题/校验状态）、PluginWorkbench 状态串、Workbench.tsx（子代理，title 逐字对齐预渲染） | 4 文件 | ✅ | 本批 |
| B2b | docs 累计 9/30：+ codex-cli-skills、claude-code-skills | 2 篇 | ✅ | 本批 |
| B9 | Catalog/Directory/SkillDetail 等目录 UI 文案 | ~10 文件 | ⬜ | |
| B10 | Core/Contribute/Sponsors/Changelog/Workbench 等页面文案 + SEO meta 串 | ~12 文件 | ⬜ | |
| B3b | docs 进行中：cursor-skills、gemini-cli-skills（进行中）；其余 19 篇排队（security-skills 81K 拆 4 片） | 21 篇 | 🔄 | |
| B11 | skills.json 目录元数据汉化（3873 条 name/description，分片子代理；按额度推进，可留待后续 /continue） | 1 文件 | ⬜ | |
| B12 | 终检：跨页锚点回修收尾 + 构建全链绿 + 残留扫描 + `**` 闭合扫描 + README + 阶段 C 五处同步 | — | ⬜ | |

## 锚点状态

- docs/users/*.md 内 `#锚点` 链接随翻译重算；每篇产出锚点映射存 `.anchor-maps/<批次>/<file>.map.md`
- slug 算法为站点自带（非 github-slugger）：`label.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu,'').replace(/\s/g,'-')` + 重复 `-2` 后缀；emoji 标题剥 emoji、前导空格变前导连字符（如实行为）
- 同页锚点：子代理就地重写 ✅
- 跨页锚点：翻译期间保留英文并记入各 map 的「跨页待回修」；全部翻完后跑
  `node .translation-state/remap-cross-anchors.cjs` 统一回修（脚本已备），构建的 verify-docs 会校验全部锚点

## 验证方式（本栈适配）

- 构建链 = 上游原班：根 `npm ci --ignore-scripts` → `node tools/scripts/setup_web.js`（SKILL.md 入 public/skills/）→ `cd apps/web-app && npm ci --ignore-scripts && VITE_BASE_PATH=… SEO_SITE_URL=… npm run build`（= typecheck + vite + prerender 3924 页 + verify:docs + verify-discovery）
- verify-docs 校验 docs 内链/锚点/预渲染 HTML 一致性；verify-discovery 校验目录/FAQ/落地页内容——期望串已随翻译同步为中文（tools/scripts/seo-content.js）
- dist 抽查：中文出现在正文与 UI；skill 页正文保留英文属预期
- dist 字面 `**` 扫描（剥 script/style/code/pre）在 B12 终检执行
- 翻译期构建可红（跨页锚点待回修属预期），B12 全链绿才算数

## 下一步

B2 收尾（faq 子代理进行中、aas-core 拆 2 片派发）→ B3/B4/B5 其余 docs 批次（大文件 security-skills/bundles/aas-core 已拆片于 /tmp/aask-parts）→ 跨页锚点回修 + 全链构建绿。
