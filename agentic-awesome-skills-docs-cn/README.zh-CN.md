# agentic-awesome-skills-docs-cn

aaskills.tech（Agentic Awesome Skills 官方站）的中文镜像（非官方翻译）。

- 原站：<https://aaskills.tech/>
- 上游仓库：<https://github.com/sickn33/agentic-awesome-skills>（快照 `6cf6489` / v23.1.0，2026-12-23 增量同步；首轮快照 `8d8669e`，2026-12-20）
- 部署路径：<https://lif3ng-vibe.github.io/docs-cn/agentic-awesome-skills/>
- 任务：docs-cn hub issue #23（首轮全量）；issue #26（增量同步，S1 文档 + S2 技能目录已完成；S3 站点工程 v23 升级留待另立 run）

## 形态与范围

上游官方站是 React 19 SPA（Vite + react-router，站点工程在 `apps/web-app`），部署时把全部
3924 个路由预渲染成静态 HTML。本镜像走**原班工具链重建**：上游站点工程入仓不动框架，
汉化只改内容源——

- `docs/users/*.md`（30 篇用户文档）：全量翻译（锚点重算，映射在 `.anchor-maps/`）；
- `apps/web-app/src`（UI 组件与页面）：全部用户可见文案汉化（含 SEO meta、预渲染回退正文）；
- 数据文件：`docs.json`、`workflows.json`、`packJourneys.ts`、`informationPages.json`、
  `seoLandingPages.json`、`catalogFaq.js` 等页面数据全译；
- **技能目录正文保留英文**：`skills/**/SKILL.md`（3873 个，约 32.5MB）是上游第三方技能定义
  （先例口径同 herdr 画廊 / diagram-design 样张），页面 UI 全中文，正文页内有「查看源文件」
  回跳上游。`skills.json` 目录元数据（name/description）汉化批次预留，可经 `/continue` 推进；
- `agentSetups.json`（安装深链 prompt 载荷）与 `llms.txt`、`sitemap.xml` 等数据层按红线保留原样。

## 本地构建

```bash
npm ci --ignore-scripts                # 根：tools 脚本依赖（parse5 等）
node tools/scripts/setup_web.js        # skills_index.json + skills/**/SKILL.md → apps/web-app/public/
npm --prefix apps/web-app ci --ignore-scripts
cd apps/web-app
VITE_BASE_PATH=/docs-cn/agentic-awesome-skills/ \
SEO_SITE_URL=https://lif3ng-vibe.github.io/docs-cn/agentic-awesome-skills \
npm run build                          # typecheck + vite + 3924 页预渲染 + verify:docs + verify-discovery
```

产物在 `apps/web-app/dist/`（自包含：`skills/`、`api/info.json` 均由 setup_web 生成）。
本地零 base 构建可省略两个 env。上游 verify 链（verify-docs / verify-discovery /
seo-content 断言）全链生效，期望串已随翻译同步为中文。

## 结构

```
agentic-awesome-skills-docs-cn/
├── apps/web-app/          # 上游站点工程（唯一构建单元）
├── docs/users/            # 30 篇中文文档（站点 docs 区内容源）
├── docs/…、plugins/、schemas/、tools/、data/  # 构建引用的上游仓库文件子集
├── skills/                # 3873 个 SKILL.md（英文原文，运行时 fetch + 预渲染源）
├── skills_index.json      # 目录索引（setup_web 复制为 public/skills.json）
├── CHANGELOG.md、package.json、package-lock.json
├── GLOSSARY.md            # 术语表（翻译注入材料 + 终检清单）
└── .translation-state/    # STATUS/progress.md/锚点回修脚本等流水线台账
```

## 说明

- 一次性快照，不做上游持续同步；以后同步按 `upstreamSha` 手动 diff。
- 上游 verify-docs 校验文档内链/锚点/预渲染一致性；verify-discovery 校验目录、FAQ 与落地页；
  两者期望串已中文化（`tools/scripts/seo-content.js`、`apps/web-app/scripts/verify-discovery.js`）。
- 翻译期台账与锚点回修：`.translation-state/progress.md`、`remap-cross-anchors.cjs`、
  `apps/web-app/scripts/check-bold-render.mjs`（站点同款 remark 解析器校验 CJK 粗体闭合）。
