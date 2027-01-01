---
title: "Web UI 重设计实施：实施记录"
description: "内置 Web 界面与管理控制台迁上 Memory Archive 标识时改了什么：一套取自机构官网的 token 驱动两套主题、模板与组件类重写、三族字体替换、SVG 线框图标、2px 几何与对比度/浏览器验证。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/ui-redesign-implementation.md"
---

内置 Web 界面与管理控制台迁上 Memory Archive 标识时改了什么。其前的审计见 [`ui-redesign-audit.md`](/ui-redesign-audit/)；由此形成的规则在 [`ui-design-system.md`](/ui-design-system/)。

## 摘要

- 取自机构官网的一套 token（`akitaonrails/ai-memory-web` 的 `src/styles/global.css`，`39f30475` 处）驱动两套主题：仪表盘既有的 `--dash-*` 名字与控制台的 `--mg-*` 名字。
- Tailwind 原生调色板被这些 token 替换。893 个硬编码颜色工具类及其 `dark:` 颜色对离开模板；重复的内联模式变成取自官网的共享类（`badge`、`callout`、kicker 风格的 `eyebrow`、`section-label`、ghost 与 primary 按钮、终端块）。
- Chakra Petch、IBM Plex Sans 与 JetBrains Mono 替换 Instrument Sans、Bricolage Grotesque 与 Commit Mono。
- 侧栏、代码块、CLI 块与知识图谱在两种主题下都是深色技术面板。导航与卡片改用官网 `CircuitIcon` 网格上的 SVG 线框图标，替代 Unicode 符号。
- 方正的 2px 几何，卡片无阴影，amber 主操作，copper 焦点轮廓，12px 文字下限（此前有些地方是 9-11px）。
- 路由、API、处理器、认证、脚本行为、标记结构、id 与 `data-*` 钩子不变。主题机制就是既有那套。

## 文件

### 样式

| 文件 | 变更 |
|---|---|
| `crates/ai-memory-web/static/input.css` | 重写：七个字体面的 `@font-face`；浅色、深色与系统深色的 `--ma-*` 原语；作为语义别名的 `--dash-*`/`--mg-*`；`data-hue` API；`@layer components` 里的共享组件；既有每个组件都重定样式且选择器保留；Markdown 的阅读样式；图谱、diff 与对话框类；加载状态；reduced-motion 与粗指针规则。`.bg-white`/`.text-slate-*` 覆盖 hack 移除。 |
| `crates/ai-memory-web/tailwind.config.js` | 颜色换成 token、字族、2px 圆角、13px `text-xs`。 |
| `crates/ai-memory-web/static/tailwind.css` | 以 `TAILWIND_BUILD=1` 重新生成。 |
| `crates/ai-memory-web/static/fonts/*` | 新增：七个 WOFF2 文件与 `font-licenses.txt`。 |
| `crates/ai-memory-web/static/management/*.woff2`、`font-licenses.txt` | 移除（由 `static/fonts/` 替代）。 |

### 模板

| 文件 | 变更 |
|---|---|
| `base.html` | 侧栏、菜单按钮与搜索里的 SVG 图标；每种配色一个 `theme-color`；侧栏页脚的 chip 图标。 |
| `_icon_*.html`（12 个） | `_icon_envelope.html` 重画；十一个新图标。 |
| `projects.html`、`project.html`、`_agent_cards.html`、`_usage_panel.html`、`inbox.html` | token 工具类、带色相的徽章（agent 用 violet）、callout、指标与空态里的图标、对话框类。`agent.html`、`documentation_*.html` 与 `management/*.html` 已在用组件类，仅经样式表发生变化。 |
| `page.html` | 20 行 arbitrary-variant Markdown 类清单变成 `markdown-body`，与文档页共享。 |
| `graph.html` | 节点、边与标签的颜色从 SVG 属性（`fill="#2563eb"`）移到类；头部搜索用共享顶栏样式。 |
| `search.html`、`namespace.html`、`session.html`、`retrievals.html`、`history.html`、`health.html`、`pending.html`、`workstreams.html` | token 工具类、`breadcrumbs`、`badge`、`callout`、`section-label`、`field-control`、按钮类；CLI 命令的终端块；观察焦点样式。 |
| `login.html`、`change_password.html`、`not_found.html`、`admin_required.html` | token 工具类、按钮与字段类、认证错误的 rose callout。 |
| `_header_search_scoped.html` | 移除工具类；改由 `.topbar-search` 定样式。 |

### Rust

| 文件 | 变更 |
|---|---|
| `src/routes/statics.rs` | `font_file()` 持有七个字体面；`GET /static/{font}` 使用它。#2003 的测试改读 `--ma-font-sans` 与 `--ma-font-display`；新增 `every_stylesheet_font_is_embedded`。 |
| `src/management/mod.rs` | 控制台的资产路由改从 `font_file()` 取字体，不再用它自己那份表。 |

这两个文件是仅有的 Rust 变更。字体必须嵌入以保持二进制自包含与离线，而这张匹配表是字体到达浏览器的唯一途径。没有任何路由、处理器、API 或认证路径变更。

### 测试

| 文件 | 变更 |
|---|---|
| `tests/suite/design_tokens.rs` | 新增：模板不得使用 Tailwind 原生色阶、`dark:` 颜色对或字面颜色；第三个测试检查检测器本身。 |
| `tests/suite/management.rs` | 请求新的字体文件；一个已退役的字体名必须 404。 |
| `tests/suite/history_replay.rs`、`tests/suite/routes.rs` | 两条对完整类字符串的断言更新为 token 类；它们检查的东西（History 链接、宽屏 outline 标题）不变。 |
| `tests/suite/mod.rs` | 声明 `design_tokens`。 |

### 文档

`docs/ui-redesign-audit.md`、`docs/ui-design-system.md`、本文件、`docs/management-ui.md`（字体迁移）、`docs/security-boundaries.md` 第 24 行（共享字体表）、`CHANGELOG.md`（`Changed`）。

## 依赖

未新增也未移除。三个字族是 SIL Open Font License 1.1 下的静态文件，来自 `@fontsource/chakra-petch`、`@fontsource/ibm-plex-sans` 与 `@fontsource/jetbrains-mono` 5.3.0（官网锁定的版本）；每个 tarball 的 SHA-512 与官网 `package-lock.json` 记录的 integrity 一致。嵌入字体共 134 KB。

## 顺带修复的既有缺陷

全部是视觉问题，全部在测试中发现：

- token 用量搜索按钮用了 `button-secondary`——一个不存在的类，于是渲染成无样式。
- token 用量 call 过滤器在所有宽度下都缩到约 20px 宽。
- 项目邮箱的「Open inbox」按钮在 flex 行里带 `float:right`，毫无作用。
- 会话 scrubber 卡在 56px，wiki 页面的 outline 列卡在 16px，两者都顶到 74px 顶栏底下。
- 消息状态 `editing`、收件箱编辑器及其操作没有样式。

## 验证

| 检查 | 结果 |
|---|---|
| `cargo fmt --all -- --check` | 通过 |
| `git diff --check` | 通过 |
| `cargo test -p ai-memory-web --features management-ui` | 342 通过 |
| `cargo test -p ai-memory-web` | 341 通过 |
| `cargo test -p ai-memory-cli --features management-ui` | 2487 + 486 通过，3 忽略（挂载 Web UI 的 crate） |
| `cargo clippy -p ai-memory-web --no-deps --all-targets -- -D warnings` | 除 `clippy::result_large_err` 外干净，见局限 |
| 对比度，两种主题下的每一对配对 | 59 对配对，0 低于目标（表在 `ui-design-system.md`） |
| 浏览器扫查（经 CDP 的 Chromium）：17 页 × 360/390/768/1440px × 浅色/深色 | 136 种组合：无横向溢出、字体加载完成、无低于 12px 的文字、除缺页检查预期的 404 状态外无控制台错误 |
| 主题切换 | 浅色与深色跨重载保持；跟随系统跟随实时 OS 变更；按压态一致 |
| 键盘 | skip link 在最前；可达的每个控件上焦点轮廓可见 |
| 移动端抽屉 | 菜单按钮打开侧栏；Escape 关闭它 |
| 管理控制台 | 两种主题下检查登录屏 |
| 截图 | 前后对照，每一页，两种主题，1440px 与 390px |

浏览器检查跑在一台隔离服务器上（`--data-dir` 在临时目录、端口 49399），经 `/hook` 播种会话、经 `write-page` 播种页面以及一条消息。

## 已知局限

- **无语法高亮**：代码块按终端处理，没有 token 颜色。高亮需要依赖（Rust 高亮器或 JavaScript 高亮器），本变更不加。
- **图谱交互**：图谱是服务器渲染的 SVG，无缩放、平移、图例或选择；本变更只是给现存的东西定样式，不新增其中任何一项。
- **本地 clippy**：本机跑的是 Rust 1.99，不是钉住的 1.95。它的 clippy 在 `ai-memory-web` 的 29 个函数里报 `result_large_err`，在 `ai-memory-llm` 里报 `#[must_use]` 发现，均不在本变更触碰的代码里。CI 的钉住工具链是基准。
- **完整层**：本机未装 `cargo tf`（nextest）；web 与 CLI crate 的套件用 `cargo test` 跑。
- **Humanizer**：维护者侧的 humanizer 环节在合并时跑过新文档，发现其已不含目标模式；未改任何散文。

## 测试中注意到、但未改动的地方

- 文档页面显示两个 `h1` 元素：页面标题，以及指南自己的 `# Title`（从 Markdown 渲染）。
- 「New message」标签以目录里的 U+FF0B（全角加号）开头；未安装 CJK 字体时它渲染成缺字形。本变更之前也是如此。
- 在项目子页面上，侧栏把「Projects」与该节（图谱）都标为当前项。
- 控制台的语言选择框横跨头部宽度，把主题开关挤到第二行。

## 待办

- 在 pull request 上跑完整 CI 矩阵（`cargo tf`、Windows、macOS）。
- 可选后续：语法高亮、图谱图例、上面四项。
