# B9 锚点映射——ui-design-system.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/ui-design-system.md（299 行英文）为新增页：H1 `Web UI design system: Memory Archive` 落进 frontmatter title「Web UI 设计系统：Memory Archive」（任务指定 H1 主题「Web UI 设计系统」），H1 不在正文重复。结构 = 引言 3 段 + 11 个 ## 节（所在表 2 列 × 8 行 + bash 代码块；调色板 3 步编号 + 4 个 ###：随主题 token 表 4 列 × 18 行、主题无关 token 表 3 列 × 9 行、主体色相表 2 列 × 6 行、官网未定义状态表 2 列 × 10 行；字体排印 2 张表 + 2 段；几何 5 项；主题 5 项 + 1 段；组件表 3 列 × 24 行 + 1 个 ### 图标段；断点表 2 列 × 9 行 + 1 段；使用规则 7 项；对比度 2 张表 + 1 段；参考文献 6 项），全部逐段完整翻译，无跳段、无删行；表格取值列（hex 值、比值、`green`/`violet` 等色相名、`--ma-*` token 名）保留原文，表头与说明列翻译。
本页自锚链接 0 处。站内出链 2 处：[ui-redesign-audit.md](ui-redesign-audit.md) → `/ui-redesign-audit/`、[ui-redesign-implementation.md](ui-redesign-implementation.md) → `/ui-redesign-implementation/`（均为本批次同步落地页）；aimemory.sh、ai-memory-web 仓库 4 个 GitHub blob 绝对链接（global.css、design-system.md、2026-10-15-memory-archive-implementation.md、CircuitIcon.astro）为上游原文外链，保持原样。
术语：事实来源（source of truth）、渐进增强无涉、衬底填充（soft fill，超出术语表新增措辞）、鲜明层（vivid tier，随 V2 口径）、捕获到召回分隔线（capture-to-recall rule，超出术语表新增）、眉标（eyebrow，组件类名保留英文）、chip/pill/badge/callout/kicker/ghost 等组件名不译；`--ma-*`/`--dash-*`/`--mg-*`/`--hue`/`--hue-soft`/`--hue-vivid`、`data-hue`、`data-theme`、`html.dark`、`[data-theme="dark"]`、`prefers-color-scheme`、`prefers-reduced-motion`、`color-scheme`、`localStorage["ai-memory-management-theme"]`、`theme.js`、`_theme.html`、`<meta name="theme-color">`、`text-muted`/`bg-tint`/`border-line`/`text-green`/`bg-amber-soft`/`text-slate-500`、`dark:`、`@theme inline`、`@layer components`、`@font-face`、`font-variant-ligatures: none`、`vector-effect: non-scaling-stroke`、`text-wrap: balance`、`::selection`、`:focus-visible`、`:user-invalid`、`aria-busy`/`aria-hidden`、`currentColor`、`tabular figures`、`clamp(...)`、`system-ui`、`#2003`、Chakra Petch/IBM Plex Sans/JetBrains Mono/Instrument Sans/Bricolage Grotesque/Commit Mono、`@fontsource` 5.3.0、OFL/SIL、Tailwind、`TAILWIND_BUILD=1 cargo build -p ai-memory-web`、`design_tokens.rs`、`CircuitIcon`、`_icon_*.html`、`{% include "_icon_folder.html" %}`、WOFF2、`crates/ai-memory-web/static/...` 各路径均不译。
粗体闭合红线核对：正文粗体仅 Memory Archive 一处（「**Memory Archive**：石墨建筑……」）——闭合 ** 后接全角冒号再续文，冒号不在粗体内、闭合 ** 前为 CJK 字「Archive」后半角字母 e，无句读收尾，不触 `**……。**后文` 红线；其余强调均为列表/表格内普通文字，无违规。

## Where things live | 各项内容的所在 | 各项内容的所在
## Palette | 调色板 | 调色板
### Themed tokens | 随主题变化的 token | 随主题变化的-token
### Theme-invariant tokens | 主题无关 token | 主题无关-token
### Subject hues | 主体色相 | 主体色相
### States the site does not define | 官网未定义的状态 | 官网未定义的状态
## Typography | 字体排印 | 字体排印
## Geometry | 几何 | 几何
## Themes | 主题 | 主题
## Components | 组件 | 组件
### Icons | 图标 | 图标
## Breakpoints | 断点 | 断点
## Rules of use | 使用规则 | 使用规则
## Contrast | 对比度 | 对比度
## References | 参考文献 | 参考文献
