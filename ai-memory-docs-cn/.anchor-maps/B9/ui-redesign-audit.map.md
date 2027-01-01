# B9 锚点映射——ui-redesign-audit.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测，编号小数点被去除为 `1-现有前端架构` 形态）。
上游 docs/ui-redesign-audit.md（267 行英文）为新增页：H1 `Web UI redesign audit: Memory Archive` 落进 frontmatter title「Web UI 重设计审计：Memory Archive」（任务指定 H1 主题「Web UI 重设计审计」），H1 不在正文重复。结构 = 引言 1 段 + 2 项要点 + 10 个 ## 编号节（架构表 3 列 × 9 行；技术 1 段；既有组件 3 段粗体引导 + 1 段 + 4 个粗体小节；承载文件 1 段；官方设计系统：调色板表 4 列 × 18 行 + 3 段 + 5 个粗体小节；差异表 3 列 × 13 行；回归风险 8 项编号；实施策略 7 步编号；待修改文件 6 项；新增依赖 1 段），全部逐段完整翻译，无跳段、无删行；表中取值列（hex、`9-11px`、`7-12px`、类名清单）保留原文。
本页自锚链接 0 处。站内出链 0 处（正文提及的 `docs/ui-design-system.md`、`docs/ui-redesign-implementation.md` 为上游行内代码指名，按原文保留不做链接）；ai-memory-web 仓库 1 处 GitHub 仓库链接 + 2 处 blob 绝对链接为上游原文外链，保持原样；#2003、issue/commit 号均行文提及不做链接。
术语：事实来源无涉、渐进增强（progressive enhancement）、衬底（soft tier/fill，超出术语表新增措辞）、鲜明色（vivid，随 V2 口径）、捕获到召回分隔线（capture-to-recall rule，超出术语表新增）、眉标（eyebrow，类名/字符串名保留英文）、校验和钉住（checksum-pinned，随术语表口径「钉版并经校验和验证」）；askama、axum、Tailwind CSS 3.4.17、standalone CLI、pulldown-cmark 0.13、SPA、CSP、OFL、WOFF2、OKLCH、Fluent、AGENTS.md、Node、vendor/vendored、SVG 不译；`crates/ai-memory-web/...`、`static/management/*.woff2`、`templates/_theme.html`、`src/routes/statics.rs`、`src/management/mod.rs`、`templates/graph.html`、`src/markdown.rs`、`base.html` 等模板文件名、全部类名清单（`app-sidebar`……`knowledge-evidence`）、`--dash-*`/`--mg-*`/`--bg` 等官网 token 名、`light-dark()`、`darkMode: 'class'`、`dark:`、`[&_h1]:text-3xl`、`bg-green-50`/`bg-red-50`、`theme-color`、`#2563eb`/`#0f766e`、`localStorage["ai-memory-management-theme"]`、`data-theme`、`prefers-color-scheme`、`.btn-primary`/`.btn-ghost`/`.badge`/`.kicker`/`.pick`/`.table-wrap`/`.table-site`/`Callout`/`CodeBlock`/`.signal-panel`/`CircuitIcon`、`text-wrap: balance`、`scale(.97)`、`aria-pressed`/`aria-selected`、`@fontsource` 5.3.0、`@tailwind utilities`、`@layer components`、`tailwind.config.js`、`style-src 'self'`、`Management Sans`/`Management Display`、`release/3.5`、`eec72287`、`39f30475`、`--dash-line` 等断言键、`project-panel`/`mail-row`/`usage-results`/`usage-note`/`send-button` 等结构性类、`sm`/`lg` 均不译。
粗体闭合红线核对：第 3 节粗体引导词改写为「**`input.css` 里的语义组件类**，token 驱动（`--dash-*`）：」「**硬编码调色板色的裸 Tailwind 工具类**与 `dark:` 颜色对：」「**管理控制台**（`management-ui` feature）：」——句读/括注均在粗体外，闭合 ** 前无全角标点；第 5 节粗体小节「**调色板**。」「**字体**。」「**几何**。」「**组件**。」「**原则**。」「**断点**。」句号保留在粗体内、闭合 ** 后为半角空格而非正文（按 commonmark 右侧斜侧规则可渲染，不属 `**……。**后文` 红线形态）；第 7 节风险项标题句读移出粗体为「**读取标记或 CSS 的测试**：」等形态，无 `**……。**后文` 违规。

## 1. Current frontend architecture | 1. 现有前端架构 | 1-现有前端架构
## 2. Technologies | 2. 技术 | 2-技术
## 3. Existing components | 3. 既有组件 | 3-既有组件
## 4. Files that carry the visual identity | 4. 承载视觉标识的文件 | 4-承载视觉标识的文件
## 5. The official design system found | 5. 找到的官方设计系统 | 5-找到的官方设计系统
## 6. Differences between the app and the reference | 6. 应用与参照的差异 | 6-应用与参照的差异
## 7. Regression risks | 7. 回归风险 | 7-回归风险
## 8. Implementation strategy | 8. 实施策略 | 8-实施策略
## 9. Files to be modified | 9. 待修改的文件 | 9-待修改的文件
## 10. Additional dependencies | 10. 新增依赖 | 10-新增依赖
