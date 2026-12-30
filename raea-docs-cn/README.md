# raea-docs-cn — raea 官网中文镜像

[raea.io](https://raea.io/)（shinyobjectz/raea）的非官方中文镜像：为编码智能体而生的免费 AI 视频与游戏引擎——视频、动态图形、3D 与游戏都用 React 和 TypeScript 写成，用自己的 GPU 渲染，兼容 Claude Code、Cursor、Codex 等编码智能体。

- **源**：https://raea.io 全站抓取（2026-12-30 快照，上游仓库 https://github.com/shinyobjectz/raea 为引擎源码，站点工程未开源）
- **形态**：闭源 SSG 静态站 → HTML 产物镜像汉化（herdr/diagram-design 先例口径）：`site/` 即整站，资源与内链带 `/docs-cn/raea` 前缀，CI 纯拷贝零构建
- **范围**：157 页全量汉化——营销页约 22（首页/video/games/desktop/why/pricing/vs/migrate/learn 等）+ 文档 135（start/tutorials/guides/concepts/reference 含 CLI 与 SDK 参考、whats-new 17 篇）+ 404 页；`/hero-stage/app/` 内嵌演示应用整镜像（应用界面为 JS 渲染，保留英文）
- **术语**：见 [GLOSSARY.md](GLOSSARY.md)（agent→智能体、composition→合成、render→渲染/成片、feed→动态等；产品名/CLI 命令/代码不译）
- **许可**：上游 Apache-2.0（见上游仓库 LICENSE）；翻译部分同样以 Apache-2.0 发布。非官方译本，以英文原文为准

## 管线（tools/）

| 工具 | 作用 |
|---|---|
| `download.mjs` | 抓站：sitemap 全量 157 页 + 资产 + hero-stage 应用（`upstream/` 英文底稿，不进 git；视频 43-57MB 级不抓，镜像内降级显示 poster 图；media.raea.io 外域指官方） |
| `extract.mjs` + `lib-seg.mjs` | TM 抽取：保护区间（script/style/code/pre/svg…）+ 行内标签 `⟦i⟧` 占位，全站 11,498 唯一字符串 |
| `shard.mjs` | 按站点分区切 38 个翻译分片（`data/shards/*.en.jsonl`） |
| `apply.mjs` | 译文回填：token 校验 → HTML 重建 → URL 前缀改写 → `lang=zh-CN` → 产出 `site/` |
| `link-check.mjs` | 站内链死链检查 |
| `residue-check-html.cjs` | 剥标签后英文残留扫描 |
| `serve.cjs` | 本地静态伺服冒烟 |

## 本地冒烟

```bash
node tools/serve.cjs site 4175
# 访问 http://127.0.0.1:4175/docs-cn/raea/（资源带前缀，需按 base 路径伺服）
```

## 已知降级与镜像机制说明

- **SPA base shim**：上游是 SSR + React SPA 混合站，客户端路由按原始路径（如 `/docs/tutorials/tour/`）匹配，镜像子路径会导致全站客户端 404。发行拷贝对 `assets/*.js` 做了一处**机械改写**：`location.pathname` 读取统一剥掉 `/docs-cn/raea` 前缀（代码逻辑零改动，`upstream/` 底稿不动的状态可随时重放）。改写后路由匹配恢复，实测渲染、导航、主题切换正常（headless 浏览器验证：营销页/文档页 hydration 后中文完整保留）。
- **bundle 内文案**：营销页（/why/ /pricing/ 等）的正文文案同时在 JS bundle 里以字符串形式存在（客户端重渲染的数据源），已按同一份术语表对发行拷贝做字符串原位替换——SSR 与客户端渲染均为中文。
- 首页/营销页的演示视频（`/media/*.mp4`，43-57MB 级）不镜像：JS 懒加载播放时 404，HTML 内 poster 静图正常显示
- 「以 Markdown 复制」按钮与 `.md` 源链接指官方站（原始英文 Markdown）
- 站点搜索对话框为 JS 数据驱动：索引数据内嵌于页面 script（未翻译），搜索结果标题为英文
- hero-stage 内嵌应用界面为 JS 渲染：保留英文（整体已镜像可交互）

## 部署

并入 [docs-cn](https://github.com/lif3ng-vibe/docs-cn) hub，部署于 `https://lif3ng-vibe.github.io/docs-cn/raea/`（CI 直接 `cp -r site → _site/raea`，无构建）。
