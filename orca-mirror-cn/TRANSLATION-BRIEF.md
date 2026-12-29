# orca-mirror-cn 翻译规范（每个批次必读）

目标：把 `site/` 下的英文 Next.js 静态站原位翻译成中文。这是**渲染后 HTML 原位编辑**，任何一次改写都要保证标签结构不被破坏。

## 铁律

1. **只用 Edit 做小片段替换**，禁止整文件重写（Write 仅限新建文件，如本规范与 README）。每次 old_string 控制在几行内、带足上下文保唯一。
2. **绝不触碰**：标签名、class、id、href/src/URL、data-* 属性、`<script>` 内容（含 RSC payload `self.__next_f.push` 全部数据层）、`<style>` 内容、`<pre><code>` 代码内容。
3. **id 属性保持英文原样**（如 `<h2 id="your-first-session">`——标题文字翻译，id 不动，页内锚点才不炸）。
4. 要译：可见正文、`<title>`、`meta description`、`alt`、`aria-label`、按钮/链接/占位符文本、图注、表格单元格正文、`<meta property="og:title|og:description">`。
5. `<title>` 一律加后缀「（汉化版）」，如 `What is Orca? — Orca Docs` → `什么是 Orca？（汉化版）— Orca Docs`；`<html lang="en">` → `lang="zh-CN"`。
6. **JSON-LD（`application/ld+json`）不译**（数据层）。
7. 代码块/命令/路径/文件名/环境变量/正则不译；命令名不译（`orca`、`npx orca ...`）；产品名不译：Orca、Claude Code、Claude、Codex、Gemini CLI、Cursor、Copilot、GitHub、macOS、Windows、Linux、Android。
8. 译文中的站内链接保持 href 不动，只译链接文字；链接目标已由改写段统一加前缀，翻译阶段不碰 href。
9. 术语以 `GLOSSARY.md` 为准（worktree 不译、agent=智能体、session=会话、hibernation=休眠 等）。
10. 改完每个文件即保存；一个批次 = 一组文件，全部做完才 commit。

## docs 页专属（site/docs/**）

- docs 页正文在 SSR `<article>` 中；标题/段落/列表/表格逐块翻译，与 `orca-docs-cn/src/content/docs/`（同源 Starlight 重建站的 md 中文译文，见该目录）保持同一术语与风格，可直接复用其表述
- `<title>` 按铁律 5 加「（汉化版）」；frontmatter 的 title 已在 `<h1>`/`<nav>` 中体现
- docs 的 `<header>/<nav>/<footer>` 站点框架文案在首次出现时翻译，同一文案跨页保持一致（如「Search docs」→「搜索文档」）
- 代码示例（终端命令、配置文件）原样保留；代码块内注释若为英文，保持英文（impeccable 先例）

## changelog / plugins 页

- changelog 详情为版本发布说明：标题句、条目列表逐条译
- 插件页：插件名（Orca Midnight、Nord for Orca）与作者/仓库名不译；描述性文案、安装说明译；「Install」「Open in Orca」等按钮译（首次出现统一：Install → 安装，Copy → 复制，View source → 查看源码）
- 插件分类标签（Themes / File editors / Languages...）译

## 全站框架统一文案表（header/footer/docs 框架，跨页必须一字不差）

营销站 <header>/<footer>（每页都有，照表替换）：

| 英文 | 中文 |
|---|---|
| Bots | Bots（产品名不译） |
| Docs | 文档 |
| Changelog | 更新日志 |
| Enterprise | 企业版 |
| Plugins | 插件 |
| Download | 下载 |
| The agent development environment. Free and open source for macOS, Windows, and Linux. | 智能体开发环境。免费开源，支持 macOS、Windows 与 Linux。 |
| Product | 产品 |
| Community | 社区 |
| Company | 公司 |
| Stably | Stably（品牌名不译） |
| Backed by Y Combinator. Built in San Francisco. | Y Combinator 支持，构建于旧金山。 |
| All rights reserved. | 保留所有权利。 |

docs 站框架（/docs 页统一）：

| 英文 | 中文 |
|---|---|
| Search docs | 搜索文档 |
| View source | 查看源码 |
| On this page | 本页目录 |
| Docs | 文档 |
| Previous / Next | 上一页 / 下一页 |
| Edit this page | 编辑此页 |

其余一次性出现的界面词按语义译，多个子代理并行时以本表为唯一口径。
