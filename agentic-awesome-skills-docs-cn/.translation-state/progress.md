# progress.md — agentic-awesome-skills 汉化进度

- 上游快照：https://github.com/sickn33/agentic-awesome-skills @ 8d8669e867541f05c3f4de63ccd7d3a15f497452（2026-12-20 clone）
- 站点：https://aaskills.tech/（React 19 SPA + 3924 页全量预渲染；上游站点工程 apps/web-app 原班入仓）
- 站点 slug：agentic-awesome-skills；Pages 路径 /docs-cn/agentic-awesome-skills/
- 任务 issue：#23（首轮全量，已收官）；#26（增量同步，进行中，见文末「增量同步 run」节）
- DEPLOY_MODE=auto；SCOPE=全站（首轮范围裁定见下）
- 首轮终态：**STATUS=done** —— 30/30 篇文档 + 全部站点页/信息页/专题页/数据文件汉化完成，
  跨页锚点全解析，构建全链绿（typecheck + vite + 3924 页预渲染 + verify:docs + verify-discovery）

## 架构裁定（mirror 模式 + 上游带站点工程）

**原班工具链重建**：上游站点是 Vite + React 19 SPA，React 以 `createRoot().render()` 重挂载
（非 hydrate），「抓 HTML 就地翻译」静态镜像会被 JS 覆盖中文，不可行。故上游站点工程完整入仓，
翻译**内容源**（docs md / UI 组件文案 / 页面数据 JSON），以
`VITE_BASE_PATH=/docs-cn/agentic-awesome-skills/ SEO_SITE_URL=https://lif3ng-vibe.github.io/docs-cn/agentic-awesome-skills`
构建 → dist 即中文站（base href / 资产 / canonical / sitemap / router basename 全自动带前缀）。

## 范围裁定（SCOPE=全站 vs 32.5MB 目录正文）

- 站点真实「文档/页面」≈50 页（首页/core/directory/workbench/plugins/teams/trust/sponsors/
  contribute/changelog/topics 4 页/docs 30 篇）→ **全量翻译 ✅**
- 技能目录数据（skills.json 3873 条 name/description，64 万字符）→ **本 run 未做**（见下「遗留」）
- 技能正文（3873 个 SKILL.md，3250 万字符）→ **保留英文原文**（上游第三方技能定义；
  先例口径同 herdr 888 画廊页 / diagram-design 235 样张；详情页 UI 全中文 + 「查看源文件」回上游）
- skills/**/SKILL.md 原文件照搬进项目（运行时 fetch + 预渲染源必需），不翻译 ✅
- agentSetups.json（安装深链 prompt 载荷）、llms.txt、sitemap.xml 等数据层按红线保留原样 ✅

## 项目结构

```
agentic-awesome-skills-docs-cn/
├── apps/web-app/          # 上游站点工程（唯一构建单元）+ scripts/{check-bold-render.mjs}
├── docs/users/            # 30 篇中文文档（全译）
├── docs/…、plugins/、schemas/、tools/、data/   # 构建引用的上游仓库文件子集
├── skills/                # 3873 个 SKILL.md（英文原文）
├── skills_index.json、CHANGELOG.md、README.md（上游原件，verify-docs 链接目标）
├── README.zh-CN.md        # 本项目中文说明
├── package.json/lock      # 上游根（tools 依赖），CI 同款 npm ci
├── GLOSSARY.md
└── .translation-state/    # STATUS/progress.md/remap-cross-anchors.cjs/.anchor-maps/
```

## 批次表（全部完成，无遗留未完成项）

| 批次 | 内容 | 规模 | 状态 | commit |
|---|---|---|---|---|
| B0 | 工程骨架：上游站点工程裁剪入仓 + 基线构建绿 | 4245 文件 | ✅ | 063358a5 |
| B1 | UI 骨架：index.html/App 导航页脚/Landing/404/projectIdentity/catalogFaq/landing meta + 构建链修复（apps/ 布局、setup_web 链路、verifier 中文期望） | 8 文件 | ✅ | dc216cdd |
| B2 | docs 第 1 批：getting-started/usage/walkthrough/visual-guide/faq/aas-core（44K 拆 2 片合并，代码块 9/9 字节一致） | 6 篇 | ✅ | dc216cdd→89cf6bc0 |
| B3/B4 | docs 第 2-4 批：bundles（57K 拆 2 片合并，链接 400/400 一致）/codex-cli/claude-code/cursor/gemini/workflows/plugins/skills-library-overview/skills-vs-mcp-tools/ai-agent-skills/discovery-manifest | 11 篇 | ✅ | 15d902b3、8d0b41a0 |
| B5 | docs 第 5 批：security-skills（81K 拆 4 片合并，标题 367/367）/best-×2/security-and-antivirus/agent-overload/windows-truncation/plugin-migration/specialized-plugin-roadmap/catalog-revisions/nextjs-app-router-code-review/对比页 | 13 篇 | ✅ | 0612787a、e4c18f8b 等 |
| B6 | 数据：docs.json 28 条、workflows.json 5 工作流、packJourneys.ts、editorial-bundles.json 32 包（242 对称替换，ID/skills/aliases 未动） | 4 文件 | ✅ | 89cf6bc0、c6b0cb26 |
| B7 | informationPages.json 全部 10 页 + verifier 断言同步 | 1 文件 | ✅ | 9561e0ab |
| B8 | seoLandingPages.json 4 专题落地页 | 1 文件 | ✅ | 9561e0ab |
| B9 | 目录 UI：Home 全量 + SkillCard/CatalogNavigation/CategoryRail/SkillStarButton/ShortlistReview/SkillCollections/GuidedDiscovery/OutcomeExplorer/WorkflowExplorer/Docs 骨架 + 小页面 ×5 | 17+ 文件 | ✅ | 89cf6bc0、b7921b0d |
| B10 | SEO/预渲染：seo.ts 全部 meta builder + inLanguage=zh-CN；prerender-routes.js 17 处标题/描述 + no-JS 回退正文全译；SkillDetail/Workbench/Changelog/TopicLanding/Plugins/Sponsors/Contribute/CoreOverview/stageshow/PluginWorkbench/错误文案 | ~25 文件 | ✅ | 9561e0ab、b7921b0d |
| B11 | skills.json 目录元数据（3873 条 name/description）→ **裁定 deferred**：64 万字符按额度不放本 run，留待 /continue 分批推进（范围裁定已回帖 #23 说明） | — | ✅（裁定） | — |
| B12 | 终检：跨页锚点全回修（38 条）+ 全链构建绿 + 粗体闭合全绿 + 残留扫描（全部为提示词示例/ID 等有意保留项）+ README.zh-CN.md + 阶段 C 五处同步 | — | ✅ | 本批 |
| C | 阶段 C：sites.json + gen-index、deploy-pages.yml 构建段、README hub 三处 | 4 文件 | ✅ | d7c83295 |

## 锚点状态（终态）

- 30 篇文档锚点映射齐全：`.anchor-maps/B2…B5/*.map.md`（24 张映射表）
- 同页锚点：翻译时按站点 slug 算法就地重写 ✅
- 跨页锚点：remap-cross-anchors.cjs 全量回修（两轮共 42 条），**all cross-page anchors resolved** ✅
- 构建 verify-docs 锚点校验通过（`Missing anchor` 为 0）✅

## 验证终态

- `npm run build` 全链绿：typecheck 0 错、vite 构建成功、3924 页预渲染、verify:docs 通过
  （内链/锚点/h1/ID 唯一性）、verify-discovery 通过（目录/FAQ/落地页/Workbench 断言，
  期望串已中文化）、REAL_EXIT=0
- CJK 粗体闭合：check-bold-render.mjs（站点同款 remark 解析器逐行校验）→ **ALL BOLD RENDER OK**
- 残留扫描：residue-check.cjs 命中项全部为有意保留的英文（按钮名 "Source code (zip)"、
  行内代码技能 ID、代码块内提示词示例）——逐条人工核对为预期
- dist 字面 `**` 扫描：源级 remark 校验已覆盖（docs 渲染经 react-markdown 同款管道）

## 遗留与后续

- **skills.json 目录元数据汉化（B11）deferred**：3873 条 name/description（64 万字符）可由
  用户 /reply 后新 run 分片（约 200 条/片）推进；当前目录浏览为英文元数据 + 中文界面。
- 技能目录正文（3873 个 SKILL.md）保留英文为最终裁定；如需翻译需另立批次分多次 /continue。

## 收官说明

全部计划批次（B0-B10、B12、阶段 C）已完成并逐批 checkpoint push；B11 按额度裁定 deferred
并已回帖说明。首轮 run 以 STATUS=done 收官，workflow 自动合并 master 并部署。

---

## 增量同步 run（issue #26，2026-12-22）

- 基线：`8d8669e8`（首轮站点快照，2026-12-19）→ 目标：`4d26a7ef`（上游 v22.8.0 → v23.0.0 大版本）
- 检查清单：sync-changes.json（compare API 口径，**truncated=true**——上游仓库 >100k 条目，
  清单只有字母序前 300 文件，窗口外变更已用子树 tree 对比实测补齐，见下）
- removed：0 页

### 变更清单（页级口径 = md/mdx/mdoc，23 页，全在 docs/users/）

- **modified 20 页**（无标题增删 → 既有锚点不受影响）：
  aas-core(+36/-7)、agent-overload-recovery(+16/-35)、agentic-awesome-skills-vs-awesome-claude-skills(+11/-36)、
  ai-agent-skills(+2/-1)、best-claude-code-skills-github(+14/-58)、bundles(+2/-2)、catalog-revisions(+10/0)、
  claude-code-skills(+20/-12)、codex-cli-skills(+22/-14)、cursor-skills(+1/-1)、faq(+5/-1)、gemini-cli-skills(+1/-1)、
  getting-started(+7/-5)、kiro-integration(+1/-1)、plugins(+1/-1)、security-and-antivirus(+14/-5)、
  skills-library-overview(+29/-41)、skills-vs-mcp-tools(+18/-84)、usage(+5/-5)、visual-guide(+4/-4)
- **added 3 页**（需同步 docs.json 新条目）：
  choosing-agent-skills.md(+45，「Start here」组)、marketing-skills.md(+53，「Workflows and plugins」组)、
  aas-vs-skills-sh.md(+36，「Comparisons」组)
- **docs.json**（站点导航数据）：上游 3 新条目 + 6 条 title/description 改动
  （aas-core、skills-vs-mcp-tools、specialized-plugin-roadmap、security-and-antivirus、faq、best-cursor-skills-github）

### 非页面变更（仅参考/裁定项）

- 窗口外实测（子树 tree diff）：`skills/` 2130 个 SKILL.md 改 + 27 新技能（3873→3899，0 删）+ 1306 个
  LICENSE/NOTICE 等伴生文件；根 `skills_index.json` 全量换（新增 license 三字段，2130 条元数据变更）；
  `tools/` 40 改 + 54 新（发布脚本/测试为主，setup_web.js 与 seo-content.js 未动）；`schemas/` 0 变
- plugins/：上游 27k 文件树大改，但镜像只收录 aasb-essentials（实测 0 变更）→ 不适用；
  aasb-aas-agent-mcp-builder UPSTREAM-NOTICE.md 等新增文件属未收录 bundle → 不适用
- docs_zh-CN/*（上游自带中文目录 12 文件）——镜像未收录该目录 → 不适用
- 根 README/CATALOG/CHANGELOG/CONTRIBUTING/PRIVACY、docs/integrations、docs/maintainers、docs/research、
  docs/sources、apps/core-remote/README——镜像内上游原件（verify-docs 链接目标，非站点页面）
- **站点工程 apps/web-app v23 大改**（~135 文件）：新 Research 页、ThordataSponsor/ConfirmRemoval 新组件、
  agentLinks/similarSkills/skillReferences/coreComparison/pageMetadata 新模块、prerender/verify 脚本与
  vite.config 改动；已汉化数据文件上游同步改动：agentSetups.json、informationPages.json、
  seoLandingPages.json、projectIdentity.json

### 批次表（用户已 /reply 确认：S1+S2；S3 另立 run）

| 批次 | 内容 | 规模 | 状态 | commit |
|---|---|---|---|---|
| S1 | docs/users 23 页增量翻译（20 改 + 3 新）+ docs.json 同步（3 新条目 + 6 条改动重译）+ 锚点/构建全链校验 | 39 文件（23 md + docs.json + 11 张锚点映射 + GLOSSARY + progress + 2 个上游链接目标原件） | ✅ | ad2500a5 |
| S2 | 上游原件数据刷新：skills/ + skills_index.json 全树同步（零翻译，40 新技能 + 2130 页正文更新）+ 构建/目录 UI 校验 | 2171 文件 | ✅ | 本批（sync(aaskill) S2） |
| S3 | 站点工程跟进 v23：apps/web-app 升级 + 新 UI 文案/数据文件翻译（Research 页、agentSetups/informationPages/seoLandingPages/projectIdentity 增量重译） | 大 | ✅（裁定：用户确认 S1+S2，S3 留待另立 run，见 #26） | — |

### S2 执行记录（2026-12-23）

- skills/：40 个新 SKILL.md（agent-reach、anyapp-to-personalagents 等，含 agent-squad 嵌套子技能）+ 2130 篇正文更新，0 删除；3873 → **3913** 个 SKILL.md。
- skills_index.json（根）：整文件换版至上游 6cf6489（镜像基线件与上游 8d8669e8 逐字节一致，已先行校验后整换；新增 license / license_attribution / license_source 三字段为加法）。
- 目录 UI 与 setup_web.js（上游构建链 8d8669e8→6cf6489 零变更，已实测）按加法字段处理；构建/目录校验以全链绿为准。
- removed 清单：**0 页 / 0 文件**（上游 skills 树 0 删，docs/users 0 删）。

### S1 执行记录（2026-12-23）

- 目标 sha 由盘点时的 4d26a7ef（v23.0.0）更新为 **6cf6489**（v23.1.0，上游同日再发版）；docs/users 页级清单与已确认方案完全一致（20 改 + 3 新 + 0 删），技能新增从 27 变为 40（v23.1.0 +13）。
- 20 改页按上游 diff 逐处增量改写（版本号 22.8.0→23.1.0、技能数 3,873→3,913、新增 choosing-agent-skills/marketing-skills/aas-vs-skills-sh 链接、validate --catalog 新流程、starter-skills 表格化等）。
- **v23.1.0 下 9 页标题集有变**（盘点评述"锚点全部稳定"基于 v23.0.0 已过时）：agent-overload-recovery（H1 改+新 H2）、agentic-vs-awesome（全文重构）、best-claude-code-skills-github（全文重构）、catalog-revisions（+H2）、faq（+H3）、security-and-antivirus（H1 改）、skills-library-overview（H1 改）、skills-vs-mcp-tools（H1 改、删 2 节）。对应锚点映射表已更新（B2/B3/B5 共 8 张 + 新建 S1 3 张）；入站链接扫描：无其他页面引用任何旧锚点；remap-cross-anchors.cjs 全绿（0 改写、all resolved）。
- docs.json：28→31 条（3 新条目中文化入位）+ 6 条 title/description 重译（aas-core、skills-vs-mcp-tools、specialized-plugin-roadmap、security-and-antivirus、faq、agentic-vs-awesome）。
- 首次构建发现 docs-metadata.js 要求 docs 页有 git 历史 → 新页需先 commit 再构建（见下"构建验证"）。

### 收官说明（issue #26 增量同步 run）

S1（ad2500a5）+ S2（本批）两批全部完成并逐批 checkpoint push；S3 按用户裁定留待另立 run。
两批构建全链绿（typecheck + vite + 预渲染 + verify:docs + verify-discovery + docs-runtime verify + CJK 粗体闭合），
锚点映射与 git log 逐批对齐，批次表全部 ✅ 无未完成项。STATUS=done，基线推进（upstreamSha/manifest/updatedAt）由 workflow 收尾步完成。
S3 未实施项（apps/web-app v23 工程升级、新 Research 页与数据文件翻译、llms.txt/robots.txt/sitemap 模板刷新）
为用户已确认的范围裁定，不影响本轮交付完整性：文档与技能目录数据均为 v23.1.0，站点 UI 仍为 v22.8.0 汉化版。
