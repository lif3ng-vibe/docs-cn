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
| B1 | SDK 指南·入门+构建（index/architecture/desktop/server/providers/tools/sessions/subagents/attachments/streaming） | 10 | ⬜ | |
| B2 | SDK 指南·部署（deployment/railway/edge-inspection/private-kubernetes/aws/gcp/azure） | 7 | ⬜ | |
| B3 | SDK 指南·安全治理+运维（openshell/guardrails/alignment/compliance/observability/releases/upgrades/reference/troubleshooting） | 9 | ⬜ | |
| B4 | Desktop 指南·入门+模型语音（index/first-task/how-it-works/models/local-models/voice/coworkers） | 7 | ⬜ | |
| B5 | Desktop 指南·协作+安全（coding/sessions-files/connectors/skills-memory/automations/security/machines/run-location/sandbox/native-sandbox） | 10 | ⬜ | |
| B6 | Desktop 指南·收尾（openshell/approvals/privacy/troubleshooting）+ 侧边栏导航标签（navigation.mjs + desktop-navigation.mjs） | 4+nav | ⬜ | |
| B7 | UI 文案中文化（StudioDocs.astro/SourceDrawer.astro/404.astro/src/scripts/*.ts/render-guide.mjs/product.mjs label/lang） | — | ⬜ | |
| B8 | 营销页就地翻译（marketing/index.html + desktop/index.html）+ 残留扫描 | 2 | ⬜ | |
| B9 | 全站终检（构建+锚点+残留+CJK 粗体闭合+**渲染产物扫字面 \*\***）+ README | — | ⬜ | |
| C | 并入 hub 五处同步（sites.json/gen-index/deploy-pages.yml/README×3/最终 merge master） | — | ⬜ | |

## 阶段

- 当前阶段：A（翻译）
- GLOSSARY：初版已建（B0），终检补充批次待回写
- 锚点回修：全 docs 仅 sessions.md 一处页内锚点链接（#tool-changes-and-saved-sessions），随 B1 译时重算；锚点映射逐文件落 .anchor-maps/
- 残留检查：每批跑 residue-check.cjs；终检跑 dist 扫 `**`

## 已译文件清单

（随批次回填）

## 下一步

执行 B1：SDK 入门+构建 10 篇（子代理 ≤2 并发、一回复一文件），批后构建+残留检查+commit+push+回帖。
