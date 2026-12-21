# progress — contextmode.ai 镜像汉化（issue #18）

任务：SITE_MODE=mirror 闭源镜像管线（herdr 先例）。UPSTREAM_REPO（mksglu/context-mode）为 Engine 插件仓库，不含网站源码——网站是独立商业站，纯抓站镜像。
源站：https://contextmode.ai/ · 服务端渲染手写静态站（无框架，正文直接在 HTML）· 122 页（sitemap 实测）· ≤150 预算内，SCOPE=全站。
目标：`site/` 静态镜像（资源带 `/docs-cn/context-mode` 前缀，herdr 口径），CI 纯拷贝零构建。

## 阶段

- [x] 探边：sitemap 122 页；正文 SSR 直接在 HTML（无 JS 渲染红线）；nav(19.7KB)/footer(2.3KB)/signup-dialog(2.4KB) 全站字节一致 → 模板层一次翻译批量回填
- [x] 基建：tools/download.mjs（抓站）/ rewrite.mjs（前缀改写）/ serve.cjs（本地伺服）/ residue-check-html.cjs（残留扫描）
- [ ] 模板层（chrome）：nav + footer + dialog 一次翻译，apply-chrome.mjs 批量回填 122 页
- [ ] 批次翻译（每批：子代理就地译 `<main>` + head meta → 残留扫描 → commit+push+回帖）
- [ ] 阶段 B：本地 serve 冒烟（/docs-cn/context-mode/ 子路径）+ 全站残留/泄漏终检
- [ ] 阶段 C：五处同步（sites.json + gen-index + deploy-pages.yml + README×3）→ merge master → STATUS=done

## 批次表

| 批次 | 范围 | 页数 | 状态 | commit |
|---|---|---|---|---|
| B0 | 基建 + 抓站 + 前缀改写 + 模板层回填 | 136 | ✅ | 8201cab9 |
| B1 | 首页 + 产品页（/, context-saving, code-mode, protect, memory, recall, instructions, active-context, skills, search, engine, session-resume, try, pricing） | 14 | ✅ | b638a121（B1.5 try.js：b2944cd4） |
| B2 | docs 顶层（docs, quick-start, cli, ci, plans-and-limits, how-saving-works, protect, memory, recall, skills, search, session-resume, active-context, instructions, benchmarks, landscape, prompt-caching） | 17 | ✅ | 63e1498b（前 8 页）+ 4e4c1ef8（中 8 页）+ 6b609a10（landscape 收官） |
| B3 | docs/engine/*（engine 及 14 子页） | 15 | ✅ | 26e10bdd |
| B4 | guides×2 + open-source×2 + brand/about/contact/privacy/security/partners×6 + compare×2 + benchmarks×2 | 14 | ✅ | 26e10bdd（compare/benchmarks/guides）+ e92cea12（brand/open-source/company×6） |
| B5 | solutions（索引 + 13 子页） | 14 | ✅ | aa61a061 |
| B6 | use-cases（索引 + 18 子页） | 19 | ✅ | 0c3038f0 |
| B7 | blog（索引 + 28 篇） | 29 | ✅ | ad873d79 |
| C | 阶段 B 验证 + 阶段 C 五处同步 + 收官 | — | ✅ 补漏（evidence 9 + benchmarks 5）221db02d；五处同步 a5645aef | 221db02d / a5645aef |

## 已译文件清单

B1（14 页全译，含 title/desc/og/twitter/aria/alt；lang=zh-CN、og:locale=zh_CN 全站 136 页已批量更新）：
- site/index.html（首页，含 hero/工作原理/基准/开始使用/保护/免费插件/CTA 各节）
- site/{context-saving,code-mode,active-context,skills,memory,recall,search,session-resume,protect,instructions,engine,try,pricing}/index.html

待办备注：
- ✅ 跨页锚点契约已收口：how-saving-works 36 对 + benchmarks 7 对 id 重写后，全站入站 href 已机械回填（35 页），tools/check-links.cjs 全站 LINKS-OK
- ✅ B1.5 try 页运行时文案：site/try/try.js 17 处 + option data-text 3 处已汉化（node --check 通过；任务标识/URL/错误消息原文保留）
- 全站术语统一：存档→归档（index/search 已改）；system prompt=系统提示词、tool server=工具服务器（GLOSSARY 高频技术词表）

## GLOSSARY 状态

已建：GLOSSARY.md（产品名/特性名/核心术语/UI 文案逐字定稿表）。模板层回填后，子代理仅需译 `<main>` + head meta，注入 GLOSSARY 约束术语与 UI 词。

## 锚点状态

HTML 镜像无 md 锚点重算问题；站内 `#锚点` 为页面内 id 引用，标题翻译会破坏页内目录（doc-toc）跳转——**子代理译文必须同步更新同页内 `href="#..."` 引用与对应 `id="..."`**（以每页实际 id 为准，译后用构建外脚本抽查 toc 链接与 id 的匹配）。

## 终态（收官说明）

全部 136 页 HTML 全量汉化完成（sitemap 122 + evidence 9 + benchmarks 附属 5；另有每页 .md 副本/llms.txt/JSON 机器面向内容随站镜像保留英文）。
- 阶段 B 终检：residue-check 34 条命中全部为红线保留（命令演示/应用菜单路径/字体规格/ctx-doctor 输出原文/规则 token 列表/产品名清单/演示数据值）；tools/check-links.cjs 全站 LINKS-OK（链接/跨页锚点/资源零死链）；CJK 覆盖 136/136 页（无 <20 页）；伺服冒烟 200（页面/JS/资产/数据文件）。
- 模板层：nav/footer/dialog 双变体全站一次翻译批量回填；script src 前缀盲区已修复并验证（stats.js/try.js 等伺服 200）。
- 附加交付：try.js 运行时文案汉化、lang=zh-CN 全站、GLOSSARY 全程回写。
- 下游：workflow 按 DEPLOY_MODE=auto 合并 master 并部署，/docs-cn/context-mode/ 上线后可用 tools/serve.cjs 本地核对。 `<main>` + head meta（GLOSSARY 注入，≤2 并发，每批残留扫描 + commit + push + 回帖）。
