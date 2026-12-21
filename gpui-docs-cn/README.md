# gpui-docs-cn — GPUI 中文文档（非官方镜像）

GPUI（Zed 的 GPU 加速 Rust UI 框架）官方文档站 https://gpui.rs/ 的中文镜像。
上游快照：[zed-industries/gpui](https://github.com/zed-industries/gpui) `main@96d5a49`（2026-12-11 抓取）。

**本站为社区非官方翻译**，与 Zed 官方无关；以官方英文站为权威，翻译滞后或理解偏差以原文为准。

## 在线阅读

https://lif3ng-vibe.github.io/docs-cn/gpui/

## 覆盖范围

- 文档全书 20 章（快速上手 / 安装 / 故障排查 / 核心概念 8 章 / 无障碍 / 平台支持 4 章 / 示例画廊 / 版本管理与发布 / 参与贡献）
- 社区页、示例模式页、侧栏片段
- 落地页与全站 UI 文案（导航、页脚、搜索、主题切换、aria 标签）
- counter 交互演示：直接入库 gpui.rs 已构建的 wasm 产物（相对路径改写、去上游统计信标）
- 每个文档页保留 `/docs/<id>.md` 原始 Markdown 端点（GitHub Pages 无自定义 header，Content-Type 与上游不同）
- 搜索（pagefind）支持中文；章节锚点与上游一致（标题自定义锚点原样保留，书签/外链不断）

## 本地运行

前置：Node ≥ 22.23.4、pnpm 10（`npm i -g pnpm@10.12.1`）。

```sh
cd website
pnpm install --frozen-lockfile
pnpm dev          # 根路径开发服务器
```

镜像部署形态（hub Pages 子路径）构建：

```sh
DOCS_BASE=/docs-cn/gpui/ DOCS_SITE=https://lif3ng-vibe.github.io pnpm build
```

产物在 `website/dist/`。`DOCS_BASE`/`DOCS_SITE` 未设置时按上游原样（gpui.rs 根路径）构建——内链前缀由 `src/lib/gpui-docs.mjs` 的 `baseHref` 统一注入，无需 sed；redirect 页的 meta refresh 由 `scripts/fix-redirect-base.mjs` 补前缀（build 已挂）。

## 结构说明

- `docs/src/`：文档全书章节（mdBook 式，`SUMMARY.md` 驱动侧边栏；章节 frontmatter `title` 必须与 SUMMARY 条目一致）
- `crates/gpui/examples/`：章节里 `{{#include}}` 引用的 Rust 示例源码（构建期展开）
- `website/`：Astro 7 站点工程（上游整拷，仅做汉化与 base 前缀机制）
- `website/public/demos/counter/`：入库的演示 wasm 产物
- `.anchor-maps/`：翻译期锚点映射（标题对照，供校对）
- `.translation-state/`：CI 翻译任务状态（progress.md / STATUS）

## 翻译说明

- 术语表见 [GLOSSARY.md](./GLOSSARY.md)（entity=实体、view=视图、element=元素、context=上下文、action=动作……；代码标识符/命令/feature 名不译）
- `docs/src/introduction.md` 未翻译：上游路由不渲染该文件（`/docs/` 的内容实际来自 `quick-start.md`）
- 已知上游问题修正：patterns 页「本页内容」导航上游指向不存在的小节锚点，镜像改为指向实际小节
- 讲座/视频标题保留英文原题；平台名（macOS/Windows/Linux/Web）、产品名不译
