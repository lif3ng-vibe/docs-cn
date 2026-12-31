# shannon-docs-cn 进度

- 任务：keygraph.io（营销站 31 页 + Starlight docs 35 页，共 66 页 HTML）全站镜像汉化
- 上游仓库：https://github.com/KeygraphHQ/shannon（CLI 源码，docs/ 11 篇 md 仅作术语参考；站点源码未开源 → 镜像管线）
- 模式：mirror（orca-mirror-cn 先例口径：site/ 产物入库零构建，Pages 路径 /docs-cn/shannon/）
- 快照：2026-12-31 抓取（67 页含 /docs 重定向页 + 151 资产 + pagefind 索引 81 文件，~9.2MB）
- 状态文件：STATUS（done / paused:needs-input / paused:quota）

## 管线（tools/）

- `crawl.mjs`：抓取器（双 sitemap 种子 + HTML/CSS/JS 资源发现 + pagefind hash 解析补抓）✅
- `extract-nodes.mjs`：parse5 可译单元提取（block/text/attr 三类，--global 跨页去重）✅
- `apply-pairs.mjs`：对子回放器（script/style/pre/code vault 隔离，长串优先，ZERO-HIT 报告）✅
- `rewrite-base.mjs`：部署前根相对 → /docs-cn/shannon/ 前缀（/demo → 官方 cal.com）⬜ 翻译完后跑
- `serve.mjs`：本地带前缀预览（:4173）✅
- `residue-check.mjs`：英文残留扫描（Shannon/keygraph 白名单）⬜
- `sync-check.mjs`：逐页部署校验（链接可解析/CJK/title 汉化版标记/粗体残留）⬜

## 批次表

| 批次 | 内容 | 页数 | 状态 |
|---|---|---|---|
| B0 | 脚手架 + 抓站 + 工具链 + 规范文件 | 66 | ✅ d8c8129a8 |
| B1 | chrome 全站框架（营销 nav/footer 63 串 + docs 侧边栏 30 标签 + 自家 JS 文案）+ 漏网补丁 | 66 | ✅ 907d99121 + 099d88248 |
| B2 | 营销：index + agentic-whitebox/sast/blackbox + sca（W1） | 5 | ✅ 692a24973+09ef6f287 |
| B3 | 营销：security-scanner/cve-mcp/open-source/attestation/shannon-benchmark（W2） | 5 | ✅ 01254d1a5+bd45227f4 |
| B4 | 营销：enterprise/integrations/pricing/community-program（W3） | 4 | ✅ 764d4aa1e |
| B5 | 营销+法务：trust/code-security-posture/terms（W4）+ privacy/dpa/subprocessors（W5）+ about/contact（W7） | 8 | ✅ 1253d172c+17d63e5eb+96865b568 |
| B6 | 营销：4 个 keygraph-vs-* 对比页（W6+W7） | 4 | ✅ a8b751140+96865b568 |
| B7 | blog：索引 + 4 篇博文（W9b） | 5 | ✅ 09bfab725 |
| B8 | docs：docs/ 索引 + tutorials 4 页（W8） | 5 | ✅ 86c18ad55 |
| B9 | docs：how-to 前 6 页（W9 波次：howto-index/configuration/source-build/authenticated-testing/check-login/platforms） | 6 | ✅ 692a24973+01254d1a5（第6页随下批提交） |
| B10 | docs：how-to 后 6 页含补漏 llm-gateway（W10+W6） | 7 | ✅ 567550f40+a8b751140 |
| B11 | docs：reference 5 + security 2（W11+W14） | 7 | ✅ 9164cf738+776d1f365 |
| B12 | docs：explanations 前 5 页（W12） | 5 | ✅ 3d95dbea1 |
| B13 | docs：explanations 后 5 页（W13） | 5 | ✅ e93d4f785 |
| B14 | 收尾：终检清单全项 + aside 统一 + Copy/Section titled 清零 + rewrite-base（9273+132 处改写）+ sync-check 66 页全绿 + 冒烟 7 URL 全 200 | 66 | ✅ 本批 |
| B15 | 阶段 C：五处同步（sites.json/deploy-pages.yml/README×3/gen-index）+ merge master | - | ⬜ |

## 翻译单元账本

- 提取总量：13075（66 页）/ 全局去重 5869
- chrome（≥33 页共享）：125 串 → B1
- 页面正文：~5744 串 → B2-B13（子代理 ≤2 并发，每批注入 GLOSSARY + TRANSLATION-BRIEF）

## 已知限制（终态口径，写进 README）

- 站内搜索索引（pagefind，1.5MB）保持英文——搜索只匹配英文关键词（orca-mirror 先例）
- docs 的 llms.txt / llms-full.txt / llms-small.txt（AI 索引）保持英文
- Mermaid 图表的数据层（页面内嵌 JSON/script）保持英文，图内标签不译（数据层红线）
- cookie 同意横幅文案在 cookie-consent.js 字面量里，随 B1 翻译
- /demo（302 → cal.com 预约页）改写为官方绝对 URL
- 外域资源（typekit 字体、cal.com、GitHub、Discord）不镜像，保持官方

## 终检清单（B14 执行）

- [ ] docs/explanations/keygraph-platform aside 标题「曾遭入侵」→「遭到入侵」（与 how-to/ai-providers 同原文统一；W13 完成后改）
- [ ] aside Note 两译统一复核（备注 ×4 多数派 / 注意 ×3 → 注意 改备注；W13/W14 页面完成后全站扫一遍）
- [ ] 残留英文终扫：residue-check 全站 + 抽查改写前 diff
- [ ] rewrite-base（前缀改写 + /demo → 官方 cal.com + sitemap/robots → 镜像 URL）
- [ ] sync-check 全站（链接可解析/CJK/title（汉化版）标记/粗体残留）
- [ ] serve.mjs 本地冒烟（首页/docs/对比页/pagefind 资源）
- [ ] README 终态数字刷新

## 下一步

W13（explanations 后 5）与 W14（keygraph-cli + security 2 + aside 修正 3 处）进行中；完成后 B14 终检 → B15 阶段 C 五处同步。
