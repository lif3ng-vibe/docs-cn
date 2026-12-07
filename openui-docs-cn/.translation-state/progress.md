# openui 文档站汉化 — 进度状态（progress.md）

- 任务：issue #8 · 上游 https://github.com/thesysdev/openui · 站点 https://www.openui.com/ · SLUG=openui · DEPLOY_MODE=auto · RESUME=0
- 上游快照：main@9230764（2026-12-07 探边）
- 形态判定：上游仓库 `docs/` 即 www.openui.com 源码（Next.js 16 + Fumadocs 16 + Tailwind 4，
  pnpm monorepo 子包 `@openuidev/docs`）→ 按源码构建静态导出（openship / agent-desktop 先例口径），
  不走 HTML 抓站（抓站在 Next 水合下会被 flight 数据回写英文，属红线专项）
- 交付口径：全站汉化——docs 119 篇 MDX + blog 12 篇 + 营销页 TSX + UI 文案 + 4 页 benchmarks；
  托管 demo 为外部 Vercel 应用不在源内 → NEXT_PUBLIC_DEMOS_DISABLED=1 出桩页跳 demo-unavailable
- Pages 路径：/docs-cn/openui/（NEXT_BASE_PATH，Next+fumadocs 自动加前缀，无需 sed）
- 导出改造清单（B0，最小分叉，env 开关不设即回上游行为）：
  - `docs/next.config.mjs`：NEXT_OUTPUT=export → output/trailingSlash/images.unoptimized；
    NEXT_BASE_PATH；headers/redirects/rewrites 导出模式置空
  - `docs/lib/site-url.ts`：BASE_URL 读 NEXT_PUBLIC_SITE_URL（canonical/sitemap/OG/llms.txt）
  - 删 `docs/proxy.ts`、`docs/app/api/`（search/waitlist/github-stars；静态导出服务器能力，星标有 fallback）
  - `docs/app/sitemap.ts`：demos 离线时不产 /demo/* 条目
  - `docs/lib/analytics.ts`：PostHog 上报默认关闭（NEXT_PUBLIC_POSTHOG_KEY 显式开启才启用）
  - `docs/scripts/export-stubs.mjs`（新增）：导出后把 redirects 生成 meta-refresh 桩页 + /demo/* 桩页
  - 根级补齐 vendoring：`shared/`、`scripts/`（packages 构建引用）
- repo 权重：docs/public 172M（媒体，含 59M 视频，正文/营销页引用，保留不裁）

## 批次表

| 批次 | 内容 | 状态 |
|---|---|---|
| B0 | 脚手架 vendoring + 导出改造 + 依赖链/基线构建 | ✅ a5a3abd1 |
| B1 | docs 根级 8 篇（index/getting-started/deploy/production/autofix/channels + mcp/ + integrations/）+ docs meta.json 侧栏 | ✅ 29766b3a |
| B2 | openui-lang/ 29 篇（含 examples/ 2、specification/ index+v0.1+v0.5）+ openui-lang meta.json | ✅ 4982b87a |
| B3 | agent/ 16 篇（该批的 api-reference 5 篇 / blog 1 篇仅锚点回修波及，未翻译） | ✅ 3a7b17ed |
| B4 | build-agents/ 13 篇 | ✅ 3a7b17ed |
| B5 | gateway/ 15 篇译文（api/ 下无 index 页，实测 15 mdx；映射 38 处） | ✅ 58af3630 |
| B6 | dashboards/ 14 篇 + reliability/ 4 篇（映射 99 处，存 b6/dashboards/ + b6/reliability/） | ✅ 6a021ad3 |
| B7 | api-reference/ 15 篇全量（映射 147 处；server 654 行/react-lang 601 行大文件分两次写入已校验） | ✅ 56e896c9 |
| B8 | cookbooks/ 3 篇 + demos/ 1 篇 + blog/ 12 篇全量 + 组件/数据 12 个（blog/components 7 + cookbook 图示 3 + showcase 3 + lib 数据 2，cards.tsx 无需改动）；同时修复 B5-fix 引入的 separator 硬编码断点（docs-navigation.ts）与全批次锚点对账 8 处漂移 | ✅ （本批 commit） |
| B9 | 营销页 TSX（home/pricing/cloud/champions/dashboards/openclaw-os/appless/labs/oui-1）+ UI 文案（navbar/footer/搜索/复制反馈）+ benchmarks 4 页 + demo-unavailable/debug | ⬜ |
| B10 | 终检（残留/锚点/粗体闭合）+ README + 阶段 B 构建演练 | ⬜ |
| B11 | 阶段 C 五处同步（sites.json/deploy-pages.yml/README 三处/gen-index）+ master 合流 + done | ⬜ |

> 篇数为 2026-12-07 续跑核对实测（find 实数，首轮估算 33/17/15/19/13/5 与实际有偏差，以本表为准）。

## 当前阶段

阶段 A（翻译）——B8 完成，B9 营销页待开（RESUME=1 续跑，issue #8 用户已 /continue）

## 下一步

- [x] 依赖链构建通过 + 导出模式静态导出成功（B0 432 页；B8 复建 233 页目录 + 78 桩 + 119 .mdx 端点，0 导出错误）
- [x] 资产/链接前缀治理：原生 `<a>`/`<img>`/`<video>`/数据对象/MDX JSX 属性全量补 /docs-cn/openui 前缀；Link/Button/Card/fumadocs 内容链接走框架自动前缀（构建产物全量扫描 0 漏前缀、0 双前缀）
- [x] B0–B4 commit + push checkpoint + issue 回帖（B3+B4 后 429 中断，用户 /continue 续跑）
- [x] 续跑核对：已提交 71 篇为权威，不重译（本文件批次表已回填 commit 号）
- [x] B5：gateway/ 15 篇 ✅ 58af3630
- [x] B6：dashboards/ 14 篇 + reliability/ 4 篇 ✅ 6a021ad3
- [x] B7：api-reference/ 15 篇全量 ✅ 56e896c9
- [x] B8：cookbooks 3 + demos 1 + blog 12 全量 + 组件/数据 12 个 ✅（本批 commit）
  - 全量构建首次在 B5-fix 之后跑通：暴露并修复 `docs-navigation.ts:214` 硬编码 separator `"Chat UI"` → `聊天界面`（B5-fix 译 meta.json 触发，getNestedDocsTree 抛错致导出失败；test fixtures 同步）
  - 锚点全批次对账（verify-anchors 全量跑）8 处漂移清零：b1/b6 map col3 旧英文 slug 改实测 id、b8 how-claude col3 笔误、b2 syntax 幻影行（上游本无正文 h1）删除、b7 15 个平铺 map git mv 至 b7/api-reference/ 镜像结构（平铺名与根级 channels/index 撞 exact-match，channels 2 个同页链接据此漏修，归位后补修）
  - verify/repair 工具补占位行/自述行跳过；跨页回修两轮共 69 处
  - 终态：构建绿（BUILD_EXIT=0、0 Export error）、ANCHORS OK 全批次、dist 字面 ** = 0、产物抽检 title 中文、前缀无误
- [ ] B9：营销页 TSX（清单 b9-marketing-files.txt 151 个，剔除已归 B8 的 3 个 cookbook 组件）+ UI 文案 + benchmarks 4 页；注意 grep 数据驱动文案的代码引用再译
- [ ] B10：终检 + README + 阶段 B 构建演练
- [ ] B11：阶段 C 五处同步 + master 合流 + done

## 已译文件清单

（随批追加，格式：路径 — commit；以下 66 篇译文均相对 `docs/content/`）

### B1（29766b3a）docs 根级 8 篇

- docs/index.mdx、docs/getting-started.mdx、docs/deploy.mdx、docs/production.mdx、docs/autofix.mdx、docs/channels.mdx、docs/mcp/index.mdx、docs/integrations/index.mdx — 29766b3a
- docs/meta.json（侧栏）、docs/integrations/meta.json — 29766b3a / a5a3abd1

### B2（4982b87a）openui-lang/ 29 篇

- docs/openui-lang/{index,overview,quickstart,architecture,actions,benchmarks,comparison,defining-components,developer-tools,evolution-guide,functions,incremental-editing,interactivity,message-protocol,patterns,queries-mutations,reactive-state,reliability,renderer,system-prompts,telemetry,troubleshooting,whats-new}.mdx — 4982b87a
- docs/openui-lang/specification/{index,v0.1,v0.5}.mdx、docs/openui-lang/examples/design-systems/shadcn.mdx、docs/openui-lang/examples/miscellaneous/react-email.mdx、docs/openui-lang/meta.json — 4982b87a

### B3（3a7b17ed）agent/ 16 篇 + api-reference 5 篇 + blog 1 篇

- docs/agent/getting-started/{introduction,quickstart}.mdx、docs/agent/core-concepts/{artifacts,conversations,generative-ui}.mdx、docs/agent/guides/{custom-artifacts,open-ended-html}.mdx、docs/agent/customize/{message-rendering,sidebar,welcome-and-starters}.mdx、docs/agent/reference/{adapters-and-formats,agentinterface-props,components,define-artifact-renderer,hooks,self-hosting}.mdx — 3a7b17ed
- （3a7b17ed 同时对 api-reference 5 篇与 blog 1 篇做了跨页锚点回修，正文未译，归 B7/B8 重译）

### B4（3a7b17ed）build-agents/ 13 篇

- docs/build-agents/{index,how-it-works,ui-generation,chat-ui,assistant-ui,copilotkit,custom-chat-ui,conversation-history,tools}.mdx、docs/build-agents/frameworks/{langgraph,pi,vercel-ai-sdk,vercel-eve}.mdx — 3a7b17ed

### B8（本批 commit）cookbooks 3 + demos 1 + blog 12 + 组件/数据 12

- docs/cookbooks/{conversational-analytics,document-comparison,booking-assistant}.mdx、docs/demos/index.mdx — 本批
- blog/{beyond-the-chatbar,oui-1,generative-ui-benchmark,intelligent-ui-needs-a-new-html,mcp-apps-put-the-interface-at-the-wrong-level,the-llm-is-not-your-query-engine,build-ai-dashboards-into-your-app,rust-wasm-parser,state-of-generative-ui-report,stop-making-ai-write-json,how-claude-dashboards-work,how-chatgpt-intelligent-ui-works}.mdx — 本批
- blog/components/{live-filter-demo,claude-dashboards-figures,architecture-diagram,image-resolution-demo,slider-interaction,stream-timeline}.tsx、components/{cookbook-analytics-architecture,cookbook-comparison-diagram,cookbook-booking-diagram,showcase/demos,showcase/examples,showcase/run-locally}.tsx、lib/{demo-projects,lab-projects}.ts — 本批
- how-chatgpt-intelligent-ui-works.mdx 的 faq: frontmatter（BlogFaq 渲染为可见内容）主线程补译 — 本批
- 代码侧：docs/lib/docs-navigation.ts separator 断点修复 + docs-navigation.test.ts fixtures 同步 — 本批
- 判断键保留英文（终检批统一处置）：showcase 的 `tag/status === "Featured"/"Community"/"Official"`（CSS 高亮与 showcase-markdown.ts 生成端共用）、lab-projects 的 `type === "App"` 等；lab-projects 的 `link.label === "Website"` 已双侧同步译为 `网站`（逻辑与数据同文件，无外部依赖）
- 工具侧：tools/{repair-cross-anchors,verify-anchors}.mjs 补占位/自述行跳过；.anchor-maps/b7/ 平铺 15 map 归位为 b7/api-reference/ 镜像结构；b1/b2/b6/b8 4 处 map 数据修正

## 锚点映射

`.anchor-maps/<批次>/<file>.mdx.map.md`（行格式：`原英文标题 | 中文标题 | 新锚点`），随批提交。
fumadocs 标题锚点由 github-slugger 生成（保留 CJK、空格转连字符）；MDX 页内 `#锚点` 链接需按映射回修。
