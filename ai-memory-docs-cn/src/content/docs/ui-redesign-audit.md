---
title: "Web UI 重设计审计：Memory Archive"
description: "把内置 Web 界面（`/web` 与可选 `/manage` 控制台）迁上机构官网 Memory Archive 标识之前所做的审计：前端架构、既有组件、官方设计系统取值、应用与参照的差异、回归风险与实施策略。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/ui-redesign-audit.md"
---

对内置 Web 界面（`/web`，外加可选的 `/manage` 控制台）迁上机构官网 Memory Archive 标识之前的审计。写于任何界面文件被改动之前。

- 应用：`release/3.5`（`eec72287`）上的 `crates/ai-memory-web`。
- 参照：[`akitaonrails/ai-memory-web`](https://github.com/akitaonrails/ai-memory-web) 在 `39f30475`（2026 年 11 月 4 日），读自 `src/styles/global.css`、`docs/design-system.md`、`docs/color-study.md`、`src/components/` 与 `docs/research/2026-10-15-memory-archive-implementation.md`。

## 1. 现有前端架构

界面是服务器端渲染的。没有 SPA，也没有 JavaScript 构建。

| 层 | 位置 | 说明 |
|---|---|---|
| 路由 | `src/routes/*.rs`，由 `src/mount.rs` 挂载 | Axum 处理器渲染 askama 模板。静态资产公开（`/static/*`）。 |
| 模板 | `templates/*.html`（含 partial 共 32 个）、`templates/management/*.html`（3 个） | askama，编译进二进制。`base.html` 是每个 `/web` 页面的外壳。 |
| 样式表 | `static/input.css` -> `static/tailwind.css` | Tailwind CSS 3.4.17，standalone CLI 在 `build.rs` 里钉版并经校验和验证。编译产物 vendored；`TAILWIND_BUILD=1 cargo build -p ai-memory-web` 重新生成它，过期时 CI 失败。`tailwind.config.js` 扫描 `templates/**/*.html`，`darkMode: 'class'`，无主题扩展。 |
| 脚本 | 模板里的内联 `<script>` 块；`static/management/theme.js` | 只做渐进增强（progressive enhancement）：主题、导航抽屉、标签切换、过滤器、用量刷新、收件箱操作、待决决策、会话 scrubber。 |
| 字体 | `static/management/*.woff2` | Instrument Sans、Bricolage Grotesque、Commit Mono（Latin 子集，OFL）。由 `src/routes/statics.rs`（`/web/static/{font}`）与 `src/management/mod.rs`（`/manage/static/{asset}`）里的固定匹配表提供。 |
| Logo | 由 `statics.rs` 嵌入的 `docs/logo.png` | 与官网同一幅脑形画。 |
| Markdown | `src/markdown.rs`（pulldown-cmark 0.13） | 表格、脚注、删除线、任务列表、智能标点。无语法高亮。搜索摘录以带 `<mark>` 高亮的转义文本到达。 |
| 图谱 | `templates/graph.html` | 服务器计算的布局画成内联 SVG：线、圆、文字、每节点一条链接。无缩放、平移、图例或客户端脚本。 |

## 2. 技术

Rust（askama、axum）、Tailwind CSS 3.4 工具类加手写组件 CSS、原生内联 JavaScript、自托管的 WOFF2 字体。AGENTS.md 禁止服务器交付的任何东西使用 Node 工具链、打包器或框架；Tailwind CLI 是唯一钉住的例外。

## 3. 既有组件

两套样式系统并存。

**`input.css` 里的语义组件类**，token 驱动（`--dash-*`）：`app-sidebar`、`app-brand`、`app-nav`、`nav-label`、`nav-bottom`、`app-topbar`、`topbar-search`、`theme-switch`、`language-select`、`app-content`、`app-footer`、`page-heading`、`eyebrow`、`breadcrumbs`、`metric-grid`/`metric-card`、`section-block`/`section-heading`、`surface`、`panel-heading`、`subtle-pill`/`status-pill`、`primary-button`、`secondary-button`、`quiet-button`、`project-toolbar`、`project-card`、`project-navigation`/`project-tabs`、`agent-card`、`coverage-bar`、`empty-state`、`ops-table`、`usage-panel`/`usage-table`、`inbox-layout`、`mail-row`、`composer`、`field-label`/`field-input`、`segmented-tabs`、`knowledge-layout`、`docs-*`、`markdown-body`、`insight-banner`、`capture-health`、`knowledge-evidence`。

使用者：`base.html`、`projects.html`、`project.html`、`agent.html`、`inbox.html`、`_agent_cards.html`、`_usage_panel.html`、`_knowledge.html`、`documentation_*.html`。

**硬编码调色板色的裸 Tailwind 工具类**与 `dark:` 颜色对：893 个颜色工具类（`slate`、`blue`、`amber`、`emerald`、`green`、`red`、`rose`、`yellow`）散布于 17 个模板：`project.html`（126）、`pending.html`（108）、`page.html`（94）、`search.html`（89）、`history.html`（81）、`session.html`（70）、`retrievals.html`、`workstreams.html`（60）、`projects.html`（56）、`graph.html`（53）、`namespace.html`（42）、`change_password.html`（36）、`login.html`（27）、`health.html`（26）、`not_found.html`、`admin_required.html`、`_header_search_scoped.html`。这些页面各自内联地重新实现徽章、提示、按钮、输入框与节标签，每份拷贝都略有不同。`page.html` 用一个 20 行的 arbitrary-variant 类清单（`[&_h1]:text-3xl ...`）给渲染后的 Markdown 定样式，重复了文档页面的 `.markdown-body`。

`graph.html` 硬编码节点填充（`#2563eb`）。`base.html` 硬编码 `theme-color`（`#0f766e`）。`pending.html` 从 JavaScript 切换 `bg-green-50`/`bg-red-50`。

**管理控制台**（`management-ui` feature）：自己的 `.management` 作用域，带用 `light-dark()` 写成的 `--mg-*` token、同样三个字体，以及 `style-src 'self'` 的 CSP，因此没有内联样式。

**导航**：固定的 228px 侧栏（品牌、三个带标签的分组、收件箱通知、「留下来的上下文」页脚），在 960px 以下变成画布外抽屉；粘性顶栏带面包屑说明文字、搜索、退出登录、语言与主题开关。图标是 Unicode 符号（`▦ ⑂ ⌕ ⌘ ☷ ⌁ ▤ ↻`），需要平台符号字体（#2003）。

**主题**：`templates/_theme.html` 在样式表之前于 `<head>` 中运行，读取 `localStorage["ai-memory-management-theme"]`，设置 `data-theme`（`light|dark|system`），切换 `html.dark` 与 `color-scheme`，在跟随系统时实时跟随 `prefers-color-scheme`，并跨标签页同步。没有错误主题的闪烁。控制台用同一存储键的 `theme.js`。

**响应式**：`input.css` 里 640、700、960、1080、1250、1400 与 1700px 的断点；工具类模板里的 Tailwind `sm`/`lg`。表格在包装器内滚动；指标网格在手机上收成两列。

## 4. 承载视觉标识的文件

`static/input.css`、`tailwind.config.js`、`static/tailwind.css`（生成物）、`templates/base.html`、`templates/_theme.html`、第 3 节列出的每个模板、`templates/management/base.html`、`static/management/*.woff2` 与 `font-licenses.txt`，以及 `src/routes/statics.rs` 与 `src/management/mod.rs` 的字体表。

## 5. 找到的官方设计系统

下列全部取值读自 `src/styles/global.css`——`docs/design-system.md` 指定它为颜色的家。

**调色板**。浅色（「矿物纸」）/ 深色（「石墨」）：

| Token | 浅色 | 深色 | 角色 |
|---|---|---|---|
| `--bg` | `#e4e7e3` | `#11181b` | 页面地面 |
| `--surface` | `#f0f1ec` | `#192226` | 卡片、表格、输入框 |
| `--tint` | `#d6ded9` | `#202d30` | 交替地面、表头、行内代码 |
| `--line` | `#a7b3b3` | `#435054` | 边框、分隔线 |
| `--text` | `#202e33` | `#e5e9e8` | 正文 |
| `--muted` | `#45565b` | `#b4bfc0` | 次要文字 |
| `--green` = `--teal` = `--azure` | `#28685f` | `#7cd9c6` | 捕获、输入框、链接 |
| `--violet` | `#685184` | `#c3a2ed` | 召回、智能体、历史 |
| `--rose` | `#774b50` | `#dfbfc3` | 安全 |
| `--amber-ink` | `#795034` | `#dbad82` | 记忆、操作（文字） |
| `--focus` | `#795034` | `#edc49e` | 焦点轮廓 |
| `--green-soft` | `#dae6e3` | `#203b35` | teal 的衬底 |
| `--teal-soft` = `--azure-soft` | `#d6ded9` | `#202d30` | |
| `--violet-soft` | `#dfe2e8` | `#30273f` | |
| `--rose-soft` | `#e9dfe0` | `#40323c` | |
| `--amber-soft` | `#ecdfd2` | `#40372e` | |
| `--shadow` | `0 8px 24px #202e3314` | `0 8px 24px #00000026` | 仅弹层（popover） |

主题无关（技术面板、主操作）：`--amber #dbad82`、`--amber-hi #edc49e`、`--on-amber #18242a`、`--ink #10191e`、`--panel-text #f0f4f3`、`--panel-muted #b4bfc0`、`--panel-line #72878d`、`--panel-surface #26383f`、`--capture #7cd9c6`、`--recall #c3a2ed`，鲜明色 `--v-azure #92bccb`、`--v-violet #bd99e8`、`--v-rose #bd969d`。

`docs/color-study.md` 已过时：其 OKLCH 靛蓝调色板与对比度表格早于 2026 年 10 月 15 日的 Memory Archive 刷新，不再匹配 `global.css`。其规则仍然适用（每个色相三层、amber 保留给主操作、每个主体一个色相、正文对比度目标 7:1、强调 4.5:1）。重设计只从 `global.css` 取值。

**字体**。标题与短标签用 Chakra Petch 500/600，阅读与控件用 IBM Plex Sans 400/500/600，代码与技术标签用 JetBrains Mono 400/500；全部为 `@fontsource` 5.3.0、Latin。标题字重 500，行高 1.04（h3/h4 1.15），字距 -0.012em，`text-wrap: balance`。官网下限：正文 18px，控件 16px，标签 14px。

**几何**。卡片、chip、按钮与标签页 2px 圆角（「方正的控件共享设备面板的几何」）；1px `--line` 边框；ghost 按钮与 pill 1.5px 边框；卡片无阴影。

**组件**。`.btn-primary`（amber 地面、`--on-amber` 文字、`--amber-hi` 悬停、按下时 `scale(.97)`）、`.btn-ghost`（1.5px 线边框、悬停时文字色边框）、`.card`、`.badge` + `data-hue`（soft 填充、ink 文字、鲜明圆点）、`.kicker`（1.75rem × 3px 鲜明杠之后的 mono 标签）、`.pick`（带 `aria-pressed`/`aria-selected` 的开关）、`.table-wrap`/`.table-site`、`Callout`（soft 填充上 4px 行内起始方向的鲜明色分隔线）、`CodeBlock`（两种主题下均为深色 `--ink` 终端）、`.signal-panel`（两种主题下均为深色地面加面板 token）、`CircuitIcon`（120px 网格、2.5 描边、方端帽）、页面 hero 之下的捕获到召回 3px 分隔线、焦点轮廓 2px `--focus` 加 3px 偏移、amber `::selection`。

**原则**。石墨与烟熏玻璃、铜质导管、开放的电路走线；不用霓虹、CRT 效果、环境辉光或彩虹标题；开放布局优先于盒子；卡片给可点击的东西；amber 保留给主操作。

**断点**。Tailwind 默认值外加 600、700、767 与 900px。移动优先；在 360px 测试过，页面无横向滚动。

## 6. 应用与参照的差异

| 方面 | 应用现状 | Memory Archive |
|---|---|---|
| 中性色 | 冷蓝灰（`#f5f7fa`/`#101720`）与 Tailwind slate | 矿物纸 / 石墨 |
| 强调色 | teal `#0c786a` 加 Tailwind blue `#2563eb`，用于链接、按钮、图谱 | teal `#28685f`/`#7cd9c6` 用于捕获与链接，violet 用于召回与智能体，copper 用于记忆与操作 |
| 主按钮 | teal 或 blue 填充，白字 | amber 填充，`--on-amber` 文字 |
| 字体 | Instrument Sans、Bricolage Grotesque、Commit Mono | IBM Plex Sans、Chakra Petch、JetBrains Mono |
| 圆角 | 7-12px | 2px |
| 卡片阴影 | 每张卡 `0 4px 24px -16px` | 只有边框 |
| 小字 | 通篇 9-11px 的标签 | 14px 下限 |
| 节标签 | 大写、加字距的 sans | 带色相杠的 mono kicker |
| 代码块 | 着色盒子 | 两种主题下均为深色终端 |
| 状态 | Tailwind amber/emerald/red | 主体色相，soft 层填充 |
| 图标 | 需要符号字体的 Unicode 符号 | 内联 SVG 线框图标 |
| 深色模式 | 两套并行系统（`--dash-*` token 与 `dark:` 工具类） | 一套 token 一起翻转 |

## 7. 回归风险

1. **读取标记或 CSS 的测试**：`localization.rs` 断言 `.language-select` 规则用 `--dash-line`、`--dash-soft`、`--dash-text` 与 `--dash-accent`；`management.rs` 请求三个现行字体文件；`statics.rs` 检查以 `Management Sans` 或 `Management Display` 开头的字体栈会到达一个符号字体；`history_replay.rs` 匹配一个链接的完整类字符串。其他测试匹配结构性类（`project-panel`、`mail-row`、`usage-results`、`usage-note`、`send-button`）。缓解：保留 `--dash-*` 作为应用的语义 token 名，保留每个结构性类，并有意识地更新那四处断言。
2. **级联**：`input.css` 的组件规则位于 `@tailwind utilities` 之后，因此在同等特异性时胜过工具类。新的共享辅助类放进 `@layer components`，让逐元素的工具类仍可覆盖它们。
3. **清除（purge）**：Tailwind 只发出它在 `templates/` 里找到的工具类。从 JavaScript 设置的类必须字面出现在某个模板里。
4. **JavaScript 钩子**：脚本按 id、`data-*` 与结构性类选择（`.pending-item`、`.mail-row`、`.status-pill`、`.usage-scroll`、`#token-usage .usage-metrics`）。这些保持不变。
5. **字体替换**：字体面被嵌入并由固定匹配表提供。更换它们是一次 Rust 变更（见第 9 节）。
6. **符号字形**：留在内容里的 Unicode 符号（箭头、`↗`、`·`）仍需要 #2003 的符号回退字体栈。
7. **管理 CSP**：那里的 `style-src 'self'` 禁止内联样式。
8. **本地化**：大写 eyebrow 字符串住在 Fluent 目录里；文案保持原样。

## 8. 实施策略

1. **token**：把官方调色板加进 `input.css`，作为以官网 token 命名的原语（`--ma-bg`、`--ma-surface`、…… `--ma-panel-*`），由 `html.dark`、`[data-theme="dark"]` 或未存储浅色选择时的系统偏好切到深色。把应用既有的语义 token（`--dash-*`）与控制台的 `--mg-*` 指向它们，使组件 CSS 保住自己的名字、两个外壳共享一套调色板。
2. **Tailwind 主题**：用同样的 token 扩展 `tailwind.config.js` 作为颜色（`bg`、`surface`、`tint`、`line`、`text`、`muted`、`teal`、`violet`、`rose`、`amber-ink` 与 soft 层、`amber`、`on-amber`、`ink`）、三个字族、2px 圆角与一套仪表盘字号阶梯。这镜像官网的 `@theme inline` 块。
3. **模板**：用 token 工具类替换硬编码调色板工具类，并删掉由此多余的 `dark:` 颜色对。重复的内联模式移到取自官网的共享类：`badge` + `data-hue`、`callout` + `data-hue`、`primary-button` / `secondary-button` / `danger-button`、`field-input` / `field-control`、`section-label`。`page.html` 改用 `.markdown-body`。标记结构、id、`data-*` 属性、路由与脚本保持原样。
4. **外壳**：重定样式——侧栏（两种主题下均为深色 signal 面板，CircuitIcon 网格上的 SVG 线框图标）、顶栏、面包屑、页脚、主题开关、页面标题（kicker eyebrow 与捕获到召回分隔线）。
5. **内容**：Markdown 的阅读样式（Chakra 标题、Plex 正文、深色终端代码块、官网表格、任务列表、`mark`）、图谱颜色取自 token、搜索高亮、状态徽章、diff 颜色。
6. **字体**：vendor 七个 `@fontsource` 5.3.0 Latin WOFF2 文件与其 OFL 声明，从一张共享表提供，移除旧字体面。
7. **验证**：`cargo fmt`、`clippy -D warnings`、完整测试层、所用每一对配对的对比度检查、两种主题下桌面与手机宽度的浏览器截图，前后各一份。

## 9. 待修改的文件

- `crates/ai-memory-web/static/input.css`、`tailwind.config.js`、`static/tailwind.css`（重新生成）。
- `crates/ai-memory-web/templates/*.html` 与 `templates/management/base.html`。
- `crates/ai-memory-web/static/fonts/`（新 WOFF2 文件与许可证），移除 `static/management/` 里三个旧字体面。
- `crates/ai-memory-web/src/routes/statics.rs` 与 `src/management/mod.rs`：仅字体查找。这是唯一一处 Rust 变更。它是必需的，而非装饰：二进制必须保持自包含与离线，官网本身排除字体 CDN，而字体到达浏览器的唯一途径就是这张嵌入表。一个共享函数替换两份拷贝。任何路由、处理器、API 或认证路径都不变。
- 断言字体名或 token 名的测试（第 7 节第 1 条）。
- `docs/ui-design-system.md`、`docs/ui-redesign-implementation.md`、`CHANGELOG.md`（`Changed`）。

## 10. 新增依赖

无。字体是 SIL Open Font License 1.1 下的静态文件，取自官网在 `package-lock.json` 里锁定的同一批 `@fontsource` 5.3.0 包。不加语法高亮器（那会是一个新依赖）；代码块按终端处理、不带 token 颜色。
