# openworker 汉化进度（progress.md）

- 上游：https://github.com/andrewyng/openworker（commit 83dc779，main）
- 站点：https://openworker.com（marketing 首页/desktop 页为闭源静态 HTML，就地翻译；docs 为上游仓库内 Astro 工程，原班工具链）
- 项目：./openworker-docs-cn/（docs-site=上游 Astro 站；docs=翻译内容源；harness/examples/quickstart=SourceDrawer 数据源；marketing=营销页镜像）
- 部署路径：`/docs-cn/openworker/`（营销页在根，docs/sdk、docs/desktop 各自 OW_DOCS_BASE 构建）
- 快照日期：2026-12-08

## 批次表

| 批次 | 内容 | 页数 | 状态 | commit |
|---|---|---|---|---|
| B0 | 脚手架（上游拷入 + npm ci + EN 基线双构建通过 + verify-built 双绿 + GLOSSARY） | 47+2 | ✅ | 待填 |
| B1 | SDK 指南·入门+构建（index/architecture/desktop/server/providers/tools/sessions/subagents/attachments/streaming） | 10 | ✅ | 384fe0cc |
| B2 | SDK 指南·部署（deployment/railway/edge-inspection/private-kubernetes/aws/gcp/azure） | 7 | ✅ | ca1a6b26 |
| B3 | SDK 指南·安全治理+运维（openshell/guardrails/alignment/compliance/observability/releases/upgrades/reference/troubleshooting） | 9 | ✅ | ddd1d19b |
| B4 | Desktop 指南·入门+模型语音（index/first-task/how-it-works/models/local-models/voice/coworkers） | 7 | ✅ | b5a5e49b |
| B5 | Desktop 指南·协作+安全（coding/sessions-files/connectors/skills-memory/automations/security/machines/run-location/sandbox/native-sandbox） | 10 | ✅ | 6175c16d |
| B6 | Desktop 指南·收尾（openshell/approvals/privacy/troubleshooting）+ 侧边栏导航标签（navigation.mjs + desktop-navigation.mjs）+ 跨产品绝对内链改镜像路径 + verify-built 同胞树豁免 | 4+nav | ✅ | 926e7c67 |
| B7 | UI 文案中文化（StudioDocs.astro/SourceDrawer.astro/404.astro/src/scripts/*.ts/render-guide.mjs/product.mjs label/lang/字体 CJK fallback/测试适配） | — | ✅ 布局+脚本+字体完成（导航标签随 B6） | 待填 |
| B8 | 营销页就地翻译（marketing/index.html 约 300 处 + desktop/index.html 约 100 处）+ 残留扫描 + 术语统一（沙箱→沙盒、同事→协作者） | 2 | ✅ | 本批 |
| B9 | 全站终检（构建+锚点+残留+CJK 粗体闭合+渲染产物扫字面 **）+ README | — | ✅ dist 扫 ** =0；双产品 verify 绿；营销页残留均产品名误报；README 落盘 | 本批 |
| C | 并入 hub 五处同步（sites.json/gen-index/deploy-pages.yml/README×3/最终 merge master） | — | ✅ | bcf25403 |

## 阶段

- 当前阶段：A/B9 完成（docs 47/47 + 营销 2/2 + UI 层 + 终检全绿）；待 C 阶段五处同步
- 锚点专项：sessions.md 页内锚点已重算；跨页 fragment 已按映射统一 resolver 改写（tools/sessions/index 旧值清零）；StudioDocs「Build with AI」按钮锚点已随标题改（#用你的编程智能体构建）；coding agent 统一译「编程智能体」（desktop/server 分歧已并轨）。dist 现存 fragment 失败仅剩未译页（alignment 等）指向已译锚点——属批次间中途态，B3 翻译时按映射清零，verify-built 终检兜底
- GLOSSARY：初版已建（B0），终检补充批次待回写
- 锚点回修：全 docs 仅 sessions.md 一处页内锚点链接（#tool-changes-and-saved-sessions），随 B1 译时重算；锚点映射逐文件落 .anchor-maps/
- 残留检查：每批跑 residue-check.cjs；终检跑 dist 扫 `**`

## 已译文件清单

- B1（docs/harness/guides/）：index、architecture、desktop、server、providers、tools、sessions、subagents、attachments、streaming（锚点映射在 .anchor-maps/b1/）
- B2（docs/harness/guides/）：deployment、railway、edge-inspection、private-kubernetes、aws、gcp、azure（锚点映射在 .anchor-maps/b2/）
- B3（docs/harness/guides/）：openshell、guardrails、alignment、compliance、observability、releases、upgrades、reference、troubleshooting（锚点映射在 .anchor-maps/b3/）
- B4（docs/desktop/guides/）：index、first-task、how-it-works、models、local-models、voice、coworkers（锚点映射在 .anchor-maps/b4/）
- B5（docs/desktop/guides/）：coding、sessions-files、connectors、skills-memory、automations、security、machines、run-location、sandbox、native-sandbox（锚点映射在 .anchor-maps/b5/；machines→connectors、sandbox/coding→native-sandbox 跨页 fragment 已互改）
- B6（docs/desktop/guides/）：openshell、approvals、privacy、troubleshooting（锚点映射在 .anchor-maps/b6/；automations→approvals、privacy→troubleshooting fragment 已互改）+ navigation.mjs/desktop-navigation.mjs 标签全译
- B8（marketing/）：index.html、desktop/index.html（script/style/JSON/URL/JS 注入代码未动；法务页指回源站）
- B9：README.md 落盘；GLOSSARY 补 coding agent=编程智能体
- B7：StudioDocs.astro、SourceDrawer.astro、404.astro、guide.ts、docs-search.ts、source-explorer.ts、render-guide.mjs、product.mjs、code-tabs.mjs、studio.css/editorial-preview.css 字体、2 个测试适配

## 收官说明

全部批次完成：B0 脚手架（6ccf3cdf）→ B7 UI 层（2d20a491）→ B1 SDK 入门+构建 10 篇（384fe0cc）→ B2 SDK 部署 7 篇（ca1a6b26）→ B3 SDK 安全治理+运维 9 篇（ddd1d19b，SDK 26/26）→ B4 Desktop 入门+模型语音 7 篇（b5a5e49b）→ B5 Desktop 协作+安全 10 篇（6175c16d）→ B6 Desktop 收尾+导航（926e7c67，docs 47/47）→ B8+B9 营销页+终检（73ec8b10）→ C 五处同步（bcf25403）。

终态：SDK 26 页 + Desktop 21 页 + 营销 2 页全量汉化；双产品 verify-built 全绿；dist 渲染产物扫字面 ** =0；13 个站点测试全绿；跨页/跨产品锚点全部经映射 resolver 对齐。merge origin/master 已确认 up to date。STATUS=done，workflow 接手 auto 合并上线。
