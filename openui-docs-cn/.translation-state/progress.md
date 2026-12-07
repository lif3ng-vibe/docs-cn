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
| B3 | agent/ 16 篇 + api-reference/ 框架页 5 篇（cli/react/vue/angular/svelte-lang）+ blog 1 篇（how-claude-dashboards-work） | ✅ 3a7b17ed |
| B4 | build-agents/ 13 篇 | ✅ 3a7b17ed |
| B5 | gateway/ 16 篇（含 api/ 6 篇） | ⬜ |
| B6 | dashboards/ 14 篇 + reliability/ 4 篇 | ⬜ |
| B7 | api-reference/ 剩余 10 篇（a2ui/assistant-ui/channels/devtools/index/langchain/react-email/react-headless/react-ui/server） | ⬜ |
| B8 | cookbooks/ 3 篇 + demos/ 1 篇 + blog/ 剩余 11 篇 | ⬜ |
| B9 | 营销页 TSX（home/pricing/cloud/champions/dashboards/openclaw-os/appless/labs/oui-1）+ UI 文案（navbar/footer/搜索/复制反馈）+ benchmarks 4 页 + demo-unavailable/debug | ⬜ |
| B10 | 终检（残留/锚点/粗体闭合）+ README + 阶段 B 构建演练 | ⬜ |
| B11 | 阶段 C 五处同步（sites.json/deploy-pages.yml/README 三处/gen-index）+ master 合流 + done | ⬜ |

> 篇数为 2026-12-07 续跑核对实测（find 实数，首轮估算 33/17/15/19/13/5 与实际有偏差，以本表为准）。

## 当前阶段

阶段 A（翻译）——B5 进行中（RESUME=1 续跑，issue #8 用户已 /continue）

## 下一步

- [x] 依赖链构建通过 + 导出模式静态导出成功（432 页预渲染 + OG 图 + 85 桩页 + 119 个 .mdx 端点）
- [x] 资产/链接前缀治理：原生 `<a>`/`<img>`/`<video>`/数据对象/MDX JSX 属性全量补 /docs-cn/openui 前缀；Link/Button/Card/fumadocs 内容链接走框架自动前缀（构建产物全量扫描 0 漏前缀、0 双前缀）
- [x] B0–B4 commit + push checkpoint + issue 回帖（B3+B4 后 429 中断，用户 /continue 续跑）
- [x] 续跑核对：已提交 71 篇为权威，不重译（本文件批次表已回填 commit 号）
- [ ] B5：gateway/ 16 篇开翻
- [ ] B6：dashboards/ 14 篇 + reliability/ 4 篇
- [ ] B7：api-reference/ 剩余 10 篇
- [ ] B8：cookbooks/ 3 + demos/ 1 + blog/ 剩余 11 篇
- [ ] B9：营销页 TSX + UI 文案 + benchmarks 4 页
- [ ] B10：终检 + README + 阶段 B 构建演练
- [ ] B11：阶段 C 五处同步 + master 合流 + done

## 已译文件清单

（随批追加，格式：路径 — commit；以下 71 篇均相对 `docs/content/`）

### B1（29766b3a）docs 根级 8 篇

- docs/index.mdx、docs/getting-started.mdx、docs/deploy.mdx、docs/production.mdx、docs/autofix.mdx、docs/channels.mdx、docs/mcp/index.mdx、docs/integrations/index.mdx — 29766b3a
- docs/meta.json（侧栏）、docs/integrations/meta.json — 29766b3a / a5a3abd1

### B2（4982b87a）openui-lang/ 29 篇

- docs/openui-lang/{index,overview,quickstart,architecture,actions,benchmarks,comparison,defining-components,developer-tools,evolution-guide,functions,incremental-editing,interactivity,message-protocol,patterns,queries-mutations,reactive-state,reliability,renderer,system-prompts,telemetry,troubleshooting,whats-new}.mdx — 4982b87a
- docs/openui-lang/specification/{index,v0.1,v0.5}.mdx、docs/openui-lang/examples/design-systems/shadcn.mdx、docs/openui-lang/examples/miscellaneous/react-email.mdx、docs/openui-lang/meta.json — 4982b87a

### B3（3a7b17ed）agent/ 16 篇 + api-reference 5 篇 + blog 1 篇

- docs/agent/getting-started/{introduction,quickstart}.mdx、docs/agent/core-concepts/{artifacts,conversations,generative-ui}.mdx、docs/agent/guides/{custom-artifacts,open-ended-html}.mdx、docs/agent/customize/{message-rendering,sidebar,welcome-and-starters}.mdx、docs/agent/reference/{adapters-and-formats,agentinterface-props,components,define-artifact-renderer,hooks,self-hosting}.mdx — 3a7b17ed
- docs/api-reference/{cli,react-lang,vue-lang,angular-lang,svelte-lang}.mdx、docs/blog/how-claude-dashboards-work.mdx — 3a7b17ed

### B4（3a7b17ed）build-agents/ 13 篇

- docs/build-agents/{index,how-it-works,ui-generation,chat-ui,assistant-ui,copilotkit,custom-chat-ui,conversation-history,tools}.mdx、docs/build-agents/frameworks/{langgraph,pi,vercel-ai-sdk,vercel-eve}.mdx — 3a7b17ed

## 锚点映射

`.anchor-maps/<批次>/<file>.mdx.map.md`（行格式：`原英文标题 | 中文标题 | 新锚点`），随批提交。
fumadocs 标题锚点由 github-slugger 生成（保留 CJK、空格转连字符）；MDX 页内 `#锚点` 链接需按映射回修。
