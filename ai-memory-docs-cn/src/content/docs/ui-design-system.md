---
title: "Web UI 设计系统：Memory Archive"
description: "内置 Web 界面（`/web`）与可选管理控制台（`/manage`）共享机构官网的 Memory Archive 视觉标识：三层 token、三族字体、2px 几何、双主题、组件清单、断点与对比度目标，官网是事实来源。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/ui-design-system.md"
---

内置 Web 界面（`/web`）与可选管理控制台（`/manage`）共享机构官网 [aimemory.sh](https://aimemory.sh) 的视觉标识。官网称之为 **Memory Archive**：石墨建筑、烟熏玻璃与铜质导管环绕着最初的脑形 logo，点缀取自 logo 本身的克制强调色。

官网是事实来源（source of truth）。其 token 在 [`src/styles/global.css`](https://github.com/akitaonrails/ai-memory-web/blob/main/src/styles/global.css)，其规则在 [`docs/design-system.md`](https://github.com/akitaonrails/ai-memory-web/blob/main/docs/design-system.md)。本页记录仪表盘如何应用它们、以及在哪里不得不有所不同，因为管理仪表盘比落地页密得多。官网上的值变了，就把它抄进 `crates/ai-memory-web/static/input.css`；绝不在这里先挑一个新值。

下列值取自 commit `39f30475`（2026 年 11 月 4 日）时的 `akitaonrails/ai-memory-web`。该仓库的 `docs/color-study.md` 早于 Memory Archive 刷新，其表格不再与 `global.css` 匹配；以 `global.css` 为准。

## 各项内容的所在

| 内容 | 文件 |
|---|---|
| 字体、token、主题、组件 | `crates/ai-memory-web/static/input.css` |
| Tailwind 主题（token 颜色、字体、圆角、字号阶梯） | `crates/ai-memory-web/tailwind.config.js` |
| 编译出的样式表（vendored，重新生成） | `crates/ai-memory-web/static/tailwind.css` |
| 字体文件与其 OFL 声明 | `crates/ai-memory-web/static/fonts/` |
| 图标 | `crates/ai-memory-web/templates/_icon_*.html` |
| 主题脚本（首次绘制前运行） | `crates/ai-memory-web/templates/_theme.html`、`static/management/theme.js` |
| 防止 Tailwind 原生色 | `crates/ai-memory-web/tests/suite/design_tokens.rs` |

改动其中任何一项后，重新生成样式表：

```bash
TAILWIND_BUILD=1 cargo build -p ai-memory-web
```

## 调色板

三层，让模板永远不必写出一个十六进制值。

1. **原语（primitives**（1581`--ma-*`）：官网的 token，名字相同、加 `--ma-` 前缀；浅色定义在 `:root` 上，深色定义在 `html.dark`、`[data-theme="dark"]` 与系统深色偏好上。
2. **语义角色**（仪表盘用 `--dash-*`，控制台用 `--mg-*`）：组件 CSS 已经在用的名字，现在指向原语。仅品牌类取值（amber、ink、panel、capture、recall）直接从 `--ma-*` 读取。
3. **Tailwind 颜色**：`tailwind.config.js` 用原语替换 Tailwind 的调色板，如同官网的 `@theme inline` 块。`text-muted`、`bg-tint`、`border-line`、`text-green`、`bg-amber-soft` 等随主题自行切换，模板因此不再携带 `dark:` 颜色对。

### 随主题变化的 token

| Token | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--ma-bg` | `#e4e7e3` | `#11181b` | 页面地面（矿物纸 / 石墨） |
| `--ma-surface` | `#f0f1ec` | `#192226` | 卡片、面板、输入框、表格 |
| `--ma-tint` | `#d6ded9` | `#202d30` | 表头、行内代码、中性 chip、悬停填充 |
| `--ma-line` | `#a7b3b3` | `#435054` | 边框、分隔线、禁用文字 |
| `--ma-text` | `#202e33` | `#e5e9e8` | 正文 |
| `--ma-muted` | `#45565b` | `#b4bfc0` | 次要文字、占位符 |
| `--ma-green`（= `--ma-teal`、`--ma-azure`） | `#28685f` | `#7cd9c6` | 链接、捕获、成功 |
| `--ma-violet` | `#685184` | `#c3a2ed` | 智能体、召回、编辑中 |
| `--ma-rose` | `#774b50` | `#dfbfc3` | 失败、破坏性操作 |
| `--ma-amber-ink` | `#795034` | `#dbad82` | 记忆、注意、眉标（eyebrow） |
| `--ma-focus` | `#795034` | `#edc49e` | 焦点轮廓 |
| `--ma-green-soft` | `#dae6e3` | `#203b35` | green 的衬底填充 |
| `--ma-teal-soft`（= `--ma-azure-soft`） | `#d6ded9` | `#202d30` | 在 Memory Archive 中等于 tint |
| `--ma-violet-soft` | `#dfe2e8` | `#30273f` | violet 的衬底填充 |
| `--ma-rose-soft` | `#e9dfe0` | `#40323c` | rose 的衬底填充 |
| `--ma-amber-soft` | `#ecdfd2` | `#40372e` | amber 的衬底填充、高亮 |
| `--ma-shadow` | `0 8px 24px #202e3314` | `0 8px 24px #00000026` | 仅模态对话框 |

### 主题无关 token

| Token | 值 | 用途 |
|---|---|---|
| `--ma-amber` | `#dbad82` | 主按钮、当前项标记、kicker 杠 |
| `--ma-amber-hi` | `#edc49e` | 主按钮悬停、深色面板上的焦点 |
| `--ma-on-amber` | `#18242a` | amber 之上的文字 |
| `--ma-ink` | `#10191e` | 技术面板的地面 |
| `--ma-panel-text` / `-muted` / `-line` / `-surface` | `#f0f4f3` / `#b4bfc0` / `#72878d` / `#26383f` | 面板上的文字、标签、分隔线与抬升项 |
| `--ma-capture` | `#7cd9c6` | 捕获轨、图节点、成功分隔线 |
| `--ma-recall` | `#c3a2ed` | 召回轨 |
| `--ma-v-green`、`-v-teal`、`-v-azure`、`-v-violet`、`-v-rose` | `#7cd9c6`、`#7cd9c6`、`#92bccb`、`#bd99e8`、`#bd969d` | 鲜明层（vivid tier）：分隔线与圆点，绝不作文字 |

### 主体色相

官网的 `data-hue` API 原样可用。把 `data-hue` 放在容器上，然后读取 `--hue`（文字）、`--hue-soft`（填充）与 `--hue-vivid`（分隔线或圆点）。

| 色相 | 在此表示 |
|---|---|
| `green` | 知识、捕获、成功、链接 |
| `violet` | 智能体、召回、进行中的编辑 |
| `amber` | 记忆、操作、任何等待注意的东西 |
| `rose` | 失败、拒绝、安全 |
| `teal` | 可用；其 soft 层等于 tint |

### 官网未定义的状态

官网没有 success、warning、error、hover、active 或 disabled 的 token。我们没有发明任何新 token；每一个都映射到既有 token 上。

| 状态 | 处理 |
|---|---|
| 成功 | green 色相：`--ma-green` 置于 `--ma-green-soft` 上，`--ma-capture` 分隔线 |
| 警告、注意 | amber 色相：`--ma-amber-ink` 置于 `--ma-amber-soft` 上，`--ma-amber` 分隔线 |
| 错误 | rose 色相：`--ma-rose` 置于 `--ma-rose-soft` 上，`--ma-v-rose` 分隔线；交互后（`:user-invalid`）无效字段获得 `--ma-rose` 边框 |
| 信息 | 中性：`--ma-muted` 置于 `--ma-tint` 上 |
| 悬停 | ghost 控件：边框变 `--ma-text`（官网 `.btn-ghost`）；可点卡片：边框变 `--ma-amber-ink`（官网 `.directory-link`）；行与菜单项：`--ma-tint` 填充 |
| 激活（按下） | `transform: scale(.97)`（官网 `.btn:active`）；选中标签：`--ma-tint` 轨道上的 `--ma-surface`（官网 `Tabs`）；当前导航项：`--ma-panel-surface` 加 3px `--ma-amber` 标记 |
| 焦点 | 2px 实线 `--ma-focus`，3px 偏移（官网 `:focus-visible`）；深色面板上用 `--ma-amber-hi` |
| 禁用 | 50% 不透明度，`not-allowed` 光标 |
| 加载 | 表单处于 `aria-busy` 时其下方的一道 2px amber 扫掠（reduced motion 下没有） |

## 字体排印

| 字族 | 字重 | 用途 |
|---|---|---|
| Chakra Petch | 500、600 | 标题、页面标题、大数字、品牌 |
| IBM Plex Sans | 400、500、600 | 阅读文字、导航、控件 |
| JetBrains Mono | 400、500 | 代码、标识符、路径、面包屑、eyebrow、节标签 |

三者都是官网锁定的 `@fontsource` 5.3.0 Latin 子集，嵌入二进制并从 `/web/static/` 与 `/manage/static/` 提供。没有字体 CDN 请求。字体栈续以 `system-ui` 与平台符号字体，因为 Latin 子集缺少部分文字用到的箭头与符号（#2003）。

官网设定 18px 正文、16px 控件、14px 下限。仪表盘每屏显示的东西多得多，因此字号阶梯小一档：

| 角色 | 字号 |
|---|---|
| 页面标题（`h1`） | `clamp(1.75rem, 1.35rem + 1.3vw, 2.375rem)` |
| 节标题（`h2`） | 1.375rem |
| 卡片标题 | 1.125rem |
| 大数字 | 1.875rem（Chakra Petch 600，等宽数字 tabular figures） |
| 阅读文字（Markdown） | 1rem，行高 1.75，段落上限 46rem |
| 界面文字 | 0.9375rem，行高 1.6 |
| 控件 | 0.875rem |
| 元数据、说明文字（`text-xs`） | 0.8125rem |
| 大写 mono 微标签（侧栏分组、品牌标签） | 0.75rem |

任何东西都不以低于 12px 渲染。标题用 600 字重与 -0.012em 字距，并配平衡换行；官网对长展示标题用 500，在仪表盘字号下显得太轻。代码里连字（ligature）关闭（`font-variant-ligatures: none`）：否则 JetBrains Mono 会把 `->` 与 `!=` 画成单个字形，而记忆工具展示的命令必须读起来与键入的一致。

## 几何

- 圆角：处处 2px（`--ma-radius`、Tailwind `rounded`、`rounded-md` 与 `rounded-lg`）。圆形只保留给圆点。
- 边框：1px `--ma-line`；ghost 按钮与开关 1.5px。
- 阴影：卡片无阴影。`--ma-shadow` 只出现在模态对话框下方。
- 分隔线：3px 彩色分隔线标记一个主体（`.eyebrow::before`、callout、当前项、卡片顶边）。顶栏末端收于官网那条 2px 的捕获到召回分隔线。
- 间距：两个项目经 Tailwind 共用的 0.25rem 阶梯；`--ma-space-1` 到 `--ma-space-7` 为手写 CSS 使用的档位命名。

## 主题

浅色、深色与跟随系统，在顶栏（以及控制台头部）选择。

- `_theme.html` 在样式表之前于 `<head>` 中运行。它读取 `localStorage["ai-memory-management-theme"]`，设置 `data-theme`（`light`、`dark` 或 `system`），切换 `html.dark` 并设置 `color-scheme`，因此首次绘制就已带上正确主题。
- 跟随系统实时跟随 `prefers-color-scheme`，且是默认值。选择跟随系统会移除存储值。另一个标签页里的变更也会在此应用。
- 控制台的 `theme.js` 用同一个键并设置 `data-theme`。
- 没有 JavaScript 时，仅媒体查询就能选出主题。
- `<meta name="theme-color">` 为每种配色给浏览器 chrome 提供 `--ma-bg`。

技术面板在两种主题里都保持深色 ink 地面，与官网一致：侧栏、Markdown 代码块、CLI 命令块与知识图谱。

## 组件

| 类 | 是什么 | 官网出处 |
|---|---|---|
| `app-sidebar`、`app-nav`、`nav-label`、`nav-bottom` | 带线框图标与 amber 当前项标记的深色导航面板 | `.signal-panel`、hero |
| `app-topbar` | 页面地面的栏：搜索、语言、主题；下方为捕获到召回分隔线 | `Nav`、`PageHero` rule |
| `eyebrow` | 1.75rem amber 杠之后的 mono 标签 | `.kicker` |
| `page-heading`、`section-heading`、`breadcrumbs` | 页面与节标题、mono 面包屑轨迹 | `PageHero`、`Section` |
| `primary-button` | amber 填充、`--ma-on-amber` 文字 | `.btn-primary` |
| `secondary-button` | 1.5px 线边框，悬停时文字色边框 | `.btn-ghost` |
| `quiet-button` | 纯文字操作 | |
| `danger-button` | 用于破坏性操作的 rose ghost 按钮 | rose 色相 |
| `field-input`、`field-control`、`field-label`、`field-hint` | 堆叠与行内的表单控件 | `.card` 几何 |
| `badge` + `data-hue` | 状态与元数据 chip；带色相时加一个鲜明圆点 | `.badge` |
| `status-pill`、`subtle-pill`、`message-*` | 带状态圆点的会话与消息状态 | `.badge` |
| `callout` + `data-hue` | soft 填充上带 4px 分隔线的提示块 | `Callout` |
| `insight-banner` | 带图标与标题的 amber 提示块 | `Callout` |
| `section-label` | 列表或表格上方的小 mono 标题 | 技术标签 |
| `surface`、`metric-card`、`project-card`、`agent-card`、`docs-card` | 带边框的面；卡片是可点击的东西 | `.card` |
| `project-tabs`、`segmented-tabs`、`theme-switch` | 标签轨道与开关 | `Tabs`、`.pick`、页脚主题开关 |
| `ops-table`、`usage-table` | 带 tint 表头的表格 | `.table-site` |
| `markdown-body` | 页面与指南的阅读样式 | `.prose-site` |
| `terminal-block`、`.markdown-body pre` | 深色终端 | `CodeBlock` |
| `graph-canvas`、`graph-edge`、`graph-node` | ink 面板上的知识图谱 | `.memory-diagram` |
| `dialog-backdrop`、`dialog-panel` | 烟熏 ink 之上的模态 | |
| `empty-state` | 虚线轮廓加图标方块 | |
| `icon`（`_icon_*.html`） | 18px 线框图标 | `CircuitIcon` |

### 图标

`folder`、`terminal`、`chip`、`file`、`search`、`server`、`shield`、`branch` 与 `clock` 复用官网 `CircuitIcon` 的路径（120 单位网格、方端帽、圆拐角）。`graph`、`envelope` 与 `menu` 按同样的规则画在同一网格上。每个图标都 `aria-hidden`、伴随文字标签，继承 `currentColor`，并在任何尺寸下保持 1.75px 描边（`vector-effect: non-scaling-stroke`）。用 `{% include "_icon_folder.html" %}` 引入一个。

## 断点

应用保留自己的断点；布局在这些宽度上变化：

| 宽度 | 变化 |
|---|---|
| ≥ 1700px | 内容列居中 |
| ≤ 1400px | 文档大纲移到文章上方 |
| ≤ 1250px | 顶栏说明文字隐藏；项目卡每行两张；指标每行三个 |
| ≤ 1080px | 收件箱撰写器移到列表下方 |
| ≤ 960px | 侧栏变成抽屉（菜单按钮，Escape 关闭） |
| ≤ 700px | 知识树与文档并成一列 |
| ≤ 640px | 每行一张卡；指标每行两个；紧凑顶栏 |
| 粗指针（coarse pointer） | 按钮与字段至少 44px 高 |

360px 下没有页面横向滚动；表格与代码在各自的盒子里滚动。

## 使用规则

- 用 token 工具类（`text-muted`、`bg-surface`、`border-line`、`text-green`、`bg-amber-soft`）或组件类。绝不用 Tailwind 原生色阶（`text-slate-500`）、`dark:` 颜色对或模板里的十六进制值；`design_tokens.rs` 对三者都会报错。
- amber 是主操作。每个视图一个主按钮。
- 给轨、边框或圆点上色，而不是给块上色：色相填充只留在 chip、callout 与当前项上。
- 优先开放布局与分隔线，而不是盒子。把某样东西包进卡片，仅当它是你点击的东西、或一条自包含的记录。
- 代码、路径、id 与命令用 mono；散文用 sans；标题与数字用 Chakra Petch。
- 新颜色从官网开始。若某个状态需要官网没有的颜色，像上表那样把它映射到一个主体色相。
- 不用霓虹、辉光、CRT 效果、多彩渐变或装饰性动效。动效仅限于状态变化与加载扫掠，并在 `prefers-reduced-motion` 下停止。

## 对比度

界面用到的每一组配对的 WCAG 2.x 比值，从 `input.css` 计算。目标随官网：正文 7:1，强调与次要文字 4.5:1，焦点轮廓与非文字标记 3:1。

| 配对 | 浅色 | 深色 | 目标 |
|---|---|---|---|
| text on bg / surface / tint | 11.23 / 12.33 / 10.21 | 14.66 / 13.21 / 11.59 | 7 |
| muted on bg / surface / tint | 6.16 / 6.76 / 5.60 | 9.53 / 8.59 / 7.54 | 4.5 |
| green on bg / surface / green-soft | 5.20 / 5.72 / 5.07 | 10.76 / 9.70 / 7.25 | 4.5 |
| violet on surface / violet-soft | 5.97 / 5.22 | 7.48 / 6.53 | 4.5 |
| rose on bg / surface / rose-soft | 5.79 / 6.36 / 5.54 | 10.58 / 9.54 / 7.12 | 4.5 |
| amber-ink on bg / surface / amber-soft | 5.59 / 6.15 / 5.33 | 8.81 / 7.94 / 5.72 | 4.5 |
| text on amber-soft / green-soft / rose-soft | 10.70 / 10.94 / 10.73 | 9.51 / 9.87 / 9.86 | 7 |
| focus on bg / surface / tint | 5.59 / 6.15 / 5.09 | 11.10 / 10.01 / 8.78 | 3 |

| 主题无关配对 | 比值 | 目标 |
|---|---|---|
| on-amber on amber / amber-hi | 7.78 / 9.81 | 7 |
| panel-text on ink / panel-surface | 16.05 / 11.01 | 7 |
| panel-muted on ink | 9.45 | 4.5 |
| amber on ink | 8.74 | 4.5 |
| amber on panel-surface（标记） | 6.00 | 3 |
| amber-hi on ink（焦点） | 11.01 | 3 |
| capture on ink（图节点） | 10.68 | 3 |
| panel-line on ink（图边） | 4.72 | 3 |

## 参考文献

- 官网 token：[`src/styles/global.css`](https://github.com/akitaonrails/ai-memory-web/blob/main/src/styles/global.css)
- 官网规则：[`docs/design-system.md`](https://github.com/akitaonrails/ai-memory-web/blob/main/docs/design-system.md)
- 批准记录：[`docs/research/2026-10-15-memory-archive-implementation.md`](https://github.com/akitaonrails/ai-memory-web/blob/main/docs/research/2026-10-15-memory-archive-implementation.md)
- 图标几何：[`src/components/CircuitIcon.astro`](https://github.com/akitaonrails/ai-memory-web/blob/main/src/components/CircuitIcon.astro)
- 重设计之前的审计：[`ui-redesign-audit.md`](/ui-redesign-audit/)
- 改了什么：[`ui-redesign-implementation.md`](/ui-redesign-implementation/)
