# gstack-site（gstack 设计版并行站）进度

- 模式：design（源站 `./gstack-docs-cn/` 译文已完整，**全程只读不动**；本目录出设计稿，按确认方向自建并行站）
- 任务 issue：#17 · 源站 slug：gstack · 并行站 slug：gstack-site
- 上线方式：auto · 设计倾向补充：无 · compare 登记：本模式跳过（试用期变体，不进 docs-compare）
- 技术栈（既定口径）：Astro Starlight 标准变体，主题层按选定方向定制（CSS 变量/字体/首页布局与 config，不 fork 框架）；页面路径与源站保持一致，内容原样复用源站中文 md，站内链接改写为本站路径

## 批次表

| 批次 | 内容 | 状态 | commit |
|---|---|---|---|
| D1 | 读源站（49 页中文 Starlight 站，代码块/表格密度高）+ impeccable Read mode 口径 + 三方向单文件 mockup（首页 hero + 文档页，全部用源站真实中文内容渲染）+ Playwright 全页截图 | ✅ | 7dd4192e |
| D2 | 回帖三方向 + 内嵌截图；用户回复 `/reply 选 A`（工程操作手册） | ✅ | —（回帖无产物） |
| D3 | 按方向 A 建站：Starlight 0.42 标准变体；49 页内容**字节级复制**源站（零改动），plugins 原样复用；主题层 = custom.css（token→Starlight CSS 变量）+ `src/overrides/PageTitle.astro`（首页 hero）；Playwright 截图核对（hero/文档页/表格/代码条/移动端）后修正：hero 判定改用 `entry.id`（0.42 无 route.slug）、EC 空帧头隐藏、品牌小注尺寸、`:has` 排除首页双重 opener | ✅ | 79705f77 |
| D4 | 阶段 B：本地带 base 构建演练（DOCS_BASE=/docs-cn/gstack-site/）——50 页构建绿；dist 校验：内链/`_astro`/图片全部带 `/docs-cn/gstack-site/` 前缀、无根路径残留、canonical/sitemap 正确、mermaid vendor 前缀正确；base 版 preview 200 + 截图冒烟通过 | ✅ | （本批） |
| D5 | 阶段 C：五处同步入 hub——sites.json 新条目（name「gstack · 设计版」、desc 注明与 /docs-cn/gstack/ 并行对照、orig/repo/tags/meta 沿用源站、pages 49 页）、`node scripts/gen-index.cjs`（38 站）、deploy-pages.yml 加 cache+build 段（同 gstack 标准变体，免 sed）、README 三处（收录表/结构树/访问地址） | ✅ | （本批） |
| D6 | merge origin/master（`41fc8fb9` 已在分支祖先链内，Already up to date、零冲突）→ 最终 push → STATUS=done | ✅ | （本批） |

## D3 主题层实现备忘（后续迭代参考）

- Starlight 0.42（Polaris 重构）：`overrides` 键已更名 **`components`**；`defaultTheme`/`footer` 配置已删——浅色锁定走 head 内联脚本（localStorage 按 origin 共享，别站暗色偏好会污染，故钉回 light）+ CSS 对明暗两档输出同一套 token；页脚铭牌行走 `main footer::after`。
- 覆写组件判定首页**不能用 `starlightRoute.slug`**（0.42 无此字段，恒 undefined）；用 `entry.id`（首页被 normalizeIndexSlug 归一为 `''`）。
- EC 代码块帧头（终端圆点行）在 `figcaption.header`，本站内容所有 title 均为空，整行 `display:none` 即得平纸命令条。
- 首页正文前三段（引言/角色/byline 已完整进 hero）用 `main:has(.gs-hero) .sl-markdown-content > p:nth-of-type(-n+3)` 隐藏；正文从「接下来读」起。
- 未分层 custom.css 按 cascade 规则压过 Starlight `@layer` 分层样式（含 `:root[data-theme='light']` 档），`:root` 一处覆盖明暗两档。
- 首页大黑图 = 内容自带的 hero-loop.gif（暗色终端实录分镜），非主题问题。

## 设计稿三方向（design-drafts/，截图 1280×800 全页）

| 方向 | 世界 | 配色 | 字体 | 导航模型 | 签名动作 |
|---|---|---|---|---|---|
| A 工程操作手册 | 机械/工程操作手册传统 | 冷纸白 #F1F4F4 + 墨黑 + 信号橙 #C24A0C（Restrained） | Archivo + Noto Sans CJK SC + JetBrains Mono | 左栏手册目录（§ 编号 + 当前节高亮）+ 右页边注栏 | § 编号节首 opener、墨条表头规格表、▲ 注意警示框、页边 xref 交叉引用 |
| B 评测学报 | 学术期刊/实验报告装置（预注册评测文化） | 纸白 #FAF8F3 + 墨黑 + 学报红 #8B2A1F（Restrained） | Spectral + Noto Serif CJK SC（衬线正文）+ Fragment Mono | 顶部栏目 tabs（学报栏目），无侧栏；右边注（sidenotes）+ 文末脚注编号 | booktabs 三线表（无竖线）、双线刊头、引文块、边注编号装置 |
| C 暗夜命令目录 | 终端 + 工具目录（man 页传统；深夜跑编队的屏幕即环境光，暗色由使用场景正当化） | 暖炭黑 #131110 + 暖白 + 琥珀 #FFB224（Committed，无发光效果） | Bricolage Grotesque + Noto Sans CJK SC + Geist Mono | 状态栏 + 命令行栏目导航，无侧栏树；文档页用窄锚点轨道（页内目录） | `$` 提示符贯穿标题/导航/上下页、man 式命令账簿两栏条目、评测数字以运行日志块呈现 |

- 三方向缩略图可辨：A 冷白+左栏橙高亮、B 暖白衬线+顶栏+红、C 全暗+琥珀。
- **可实现性**（Starlight 0.42 主题层）：A/B 最低——CSS 变量 + 自定义首页（astro 页面覆写 hero）+ 表格/代码块样式 + B 的 header 换 tabs（覆写 SiteTitle/头部组件）即达；C 可实现但改动量最大——Starlight 侧栏是框架核心结构，「窄锚点轨道替代侧栏树」需覆写 sidebar 相关组件并在 config 关掉默认侧栏，仍属 theme 层、不 fork，但以 mockup 完全还原为准工作量 A < B < C。

## 下一步（收官）

全链完成：D1-D6 全 ✅。设计版并行站按方向 A「工程操作手册」建成并五处同步入 hub，分支已含最新 master，STATUS=`done`——workflow 将按 DEPLOY_MODE=auto 直接合入 master 并部署到 `https://lif3ng-vibe.github.io/docs-cn/gstack-site/`，与默认版 `/docs-cn/gstack/` 并行对照。

后续可能的本目录动作（均不在本轮范围）：
- 上线后人工验收两站对照；若用户决定**只保留设计版**，需另行清理源站（`gstack-docs-cn/` 本轮全程未动）并重跑 gen-index。
- 迭代意见（`/reply 修改：…`）→ 新 run 按同一分支续跑，主题层改动以本文件「D3 主题层实现备忘」为起点。
- compare 登记：design 模式跳过（试用并行站不进 docs-compare），保留后另行 `workflow_dispatch mode=compare`。
