# B9 锚点映射——ui-redesign-implementation.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测，`Rust` 标题 slug 为小写 `rust`）。
上游 docs/ui-redesign-implementation.md（157 行英文）为新增页：H1 `Web UI redesign: implementation record` 落进 frontmatter title「Web UI 重设计实施：实施记录」（任务指定 H1 主题「Web UI 重设计实施」），H1 不在正文重复。结构 = 引言 1 段 + 12 个 ## 节（摘要 6 项；文件含 5 个 ###：样式表 2 列 × 6 行、模板表 2 列 × 9 行、Rust 表 2 列 × 3 行 + 1 段、测试表 2 列 × 5 行、文档 1 段；依赖 1 段；顺带修复 1 段 + 5 项；验证表 2 列 × 14 行 + 1 段；已知局限 5 项粗体引导；未改动 4 项；待办 2 项），全部逐段完整翻译，无跳段、无删行；表格文件/命令/取值列保留原文。
本页自锚链接 0 处。站内出链 2 处：[ui-redesign-audit.md](ui-redesign-audit.md) → `/ui-redesign-audit/`、[ui-design-system.md](ui-design-system.md) → `/ui-design-system/`（均为本批次同步落地页）；「文档」节提及的 `docs/ui-redesign-audit.md`、`docs/ui-design-system.md`、`docs/management-ui.md`、`docs/security-boundaries.md`、`CHANGELOG.md` 为上游行内代码指名，按原文保留不做链接；清单外目标 0 处，外链 0 处。
术语：事实来源无涉、经验环节无涉、评审器无涉、Humanizer 不译（维护者侧润色环节名）、渐进增强无涉、衬底无涉；`--ma-*`/`--dash-*`/`--mg-*`、`data-hue`、`@font-face`、`@layer components`、`TAILWIND_BUILD=1`、`tailwind.config.js`、`input.css`、`tailwind.css`、`static/fonts/`、`font-licenses.txt`、`_icon_*.html`、`_icon_envelope.html`、`base.html`/`projects.html`/`project.html`/`page.html`/`graph.html`/`search.html`/`namespace.html`/`session.html`/`retrievals.html`/`history.html`/`health.html`/`pending.html`/`workstreams.html`/`login.html`/`change_password.html`/`not_found.html`/`admin_required.html`/`_header_search_scoped.html`/`_agent_cards.html`/`_usage_panel.html`/`inbox.html`/`agent.html`/`documentation_*.html`/`management/*.html`、`font_file()`、`GET /static/{font}`、`--ma-font-sans`/`--ma-font-display`、`every_stylesheet_font_is_embedded`、`src/routes/statics.rs`、`src/management/mod.rs`、`tests/suite/design_tokens.rs`/`management.rs`/`history_replay.rs`/`routes.rs`/`mod.rs`、`button-secondary`、`float:right`、`markdown-body`、`breadcrumbs`/`badge`/`callout`/`section-label`/`field-control`/`topbar-search`、`fill="#2563eb"`、`theme-color`、`bg-white`/`text-slate-*`、`dark:`、`text-xs`、`badge`/`eyebrow`/`terminal-block` 等组件类、Chakra Petch/IBM Plex Sans/JetBrains Mono/Instrument Sans/Bricolage Grotesque/Commit Mono、`@fontsource/chakra-petch`/`@fontsource/ibm-plex-sans`/`@fontsource/jetbrains-mono` 5.3.0、SIL Open Font License 1.1、SHA-512、integrity、134 KB、`cargo fmt --all -- --check`、`git diff --check`、`cargo test -p ai-memory-web`、`cargo test -p ai-memory-cli --features management-ui`、`cargo clippy ... -D warnings`、`clippy::result_large_err`、`#[must_use]`、`cargo tf`（nextest）、Rust 1.99/1.95、CDP、Chromium、`/hook`、`write-page`、`--data-dir`、端口 49399/74px/56px/16px、360/390/768/1440px、1440px/390px、U+FF0B、`h1`、`# Title`、`editing`、`Changed`、#2003、skip link、Escape 均不译。
粗体闭合红线核对：已知局限 5 项粗体引导按红线改写为「**无语法高亮**：」「**图谱交互**：」「**本地 clippy**：」「**完整层**：」「**Humanizer**：」——冒号移出粗体，闭合 ** 前无全角标点、闭合后不直接紧跟文字；摘要/其他列表粗体仅此节，无 `**……。**后文` 违规。

## Summary | 摘要 | 摘要
## Files | 文件 | 文件
### Styling | 样式 | 样式
### Templates | 模板 | 模板
### Rust | Rust | rust
### Tests | 测试 | 测试
### Documentation | 文档 | 文档
## Dependencies | 依赖 | 依赖
## Pre-existing defects fixed on the way | 顺带修复的既有缺陷 | 顺带修复的既有缺陷
## Verification | 验证 | 验证
## Known limitations | 已知局限 | 已知局限
## Not changed, noticed while testing | 测试中注意到、但未改动的地方 | 测试中注意到但未改动的地方
## Pending | 待办 | 待办
