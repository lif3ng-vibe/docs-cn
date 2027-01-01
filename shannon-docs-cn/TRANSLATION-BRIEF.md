# shannon-docs-cn 翻译规范（每个批次必读）

目标：把 `site/` 下的 keygraph.io 英文静态镜像（营销站 + Starlight docs 双截合一）原位翻译成中文。这是**渲染后 HTML/JS 原位编辑**，任何改写都要保证标签结构与 JS 字节不被破坏。

## 工作方式（对子回放，不手改 HTML）

1. 提取器已把每页可译单元导出到 `/tmp/shannon-extract/<rel>.json`（`k`=block/text/attr，`s`=原始字节串，`d`=解码预览）
2. 译者按单元产出**对子文件** `pairs/<组名>.json`：JSON 数组 `[{ "s": <原文原始串>, "cn": <译文> }]`
   - `s` 必须与提取文件里的 `s` **逐字节一致**（含标签、实体、空白）
   - `cn`：text/attr 单元填纯文本；block 单元填**保留内联标签**的 HTML 片段（只译标签之间的文字）
3. 应用：`node tools/apply-pairs.mjs pairs/<组名>.json site/<目标...>`（script/style/pre/code 自动隔离）

## 铁律

1. **绝不触碰**：标签名、class、id、href/src/URL、data-* 属性、`<script>` 内容、`<style>` 内容、`<pre><code>` 代码内容（应用器已 vault，但译者构造 cn 时也别把代码写进译文）。
2. **id 属性保持英文原样**（标题文字翻译，id 不动，页内锚点才不炸）。
3. 要译：可见正文、`<title>`、meta description/og:title/og:description、`alt`、`aria-label`、按钮/链接/占位文本、图注、表格单元格正文。
4. `<title>` 一律加后缀「（汉化版）」，如 `Shannon Quick Start | Shannon Docs` → `Shannon 快速开始（汉化版）| Shannon Docs`。
5. JSON-LD（`application/ld+json`）不译；docs 的 pagefind 索引与 llms*.txt 保持英文（README 已知限制）。
6. 代码块/命令/路径/文件名/环境变量/正则不译；代码块内英文注释保持英文。
7. 译文中的链接只译链接文字，href 一律不动（改写段统一加前缀）。
8. 术语以 `GLOSSARY.md` 为准；同一英文串全站同译（对子天然保证）。
9. 标题里若有内联 `<a>`/`<code>`，cn 里保留这些标签，只译文字内容。
10. 数字/型号/版本号不译：Shannon 3.0、CVE-2026-29023、54k+。

## docs 页专属（site/docs/**）

- 正文在 `<article>`；标题/段落/列表/表格逐块翻译
- 侧边栏标签是全站共享 chrome（首对子文件已统一处理），docs 批次只处理正文与页特有串
- Starlight 的 "Section titled" aria 串、prev/next、theme 选择器等 chrome 同上
- 术语与上游仓库 docs/ 目录中文语义对齐（参考 `/tmp/shannon-upstream/docs/*.md`，仅参考不必逐字）

## 营销页专属（site 根）

- 营销短语讲究节奏感，但**不添加原文没有的承诺**；功能名以 docs 术语为准
- 动效文字在 `public/scenes/*.js` 字符串字面量里（chrome 批次统一处理），页面批次不用碰 JS
- 价格/数字/对比表：数值列不译，表头与说明列译

## 交付自检（每组必做）

- `node tools/apply-pairs.mjs pairs/<组>.json site/<页...>` 零 ZERO-HIT（或确认列表可接受）
- `git diff --stat` 只落在预期页面
- 抽查 1-2 页 diff：标签完好、无英文残留句、无粗体 `**` 字面
