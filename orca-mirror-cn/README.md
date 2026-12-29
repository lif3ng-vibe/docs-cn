# orca-mirror-cn — Orca 线上官网镜像中文版

[orca.dev](https://orca.dev/) 线上全站构建产物的**非官方中文镜像**——营销页 + docs 文档站 + changelog + 插件目录逐页汉化，交互与动效零损伤。

> **非官方声明**：学习用途的汉化镜像，Orca 的名称、设计与内容版权归 [Lovecast Inc. d/b/a Stably AI](https://stably.ai) 所有。官方站请访问 orca.dev。

## 快照口径

- 抓取自线上站构建产物，**2026-12-26 快照**
- 营销站 Next.js（App Router）+ docs 文档站（fumadocs，/docs-static 资源前缀）双截合一镜像
- 页面构成（以 sitemap 实际为准）：营销页约 8 + changelog 24 篇 + 插件页约 49 + docs 75 页 + 平台下载页 6
- docs 正文与现有 Starlight 重建站 `orca-docs-cn/`（2026-12-13 快照）同源，翻译对照其 md 译文复用
- 注意：上游已自 www.onorca.dev 迁域到 orca.dev，本镜像与 `orca-docs-cn` 的 orig 均以 orca.dev 为准

## 结构与工具链

```
site/                 # 镜像本体（部署即此目录，无构建步骤）
tools/crawl.mjs       # 抓取器（双 sitemap 种子 + HTML 属性/CSS url()/JS 字符串资源发现，
                      #   next/image 优化器 URL 解码直取源图，二进制安装包不入镜像）
tools/rewrite-base.mjs # 部署前改写：根相对链接 → /docs-cn/orca-mirror/ 前缀；
                      #   二进制下载与 /api/* → 官方绝对 URL；sitemap/robots → 镜像 URL
tools/serve.mjs       # 本地带前缀预览（node tools/serve.mjs 4173）
tools/residue-check.mjs # 英文残留检查（剥 script/style/pre/code 后逐行扫描）
tools/sync-check.mjs  # 逐页部署校验（链接可解析 / 汉化标记 / 残留扫描）
```

## 已知限制

# 首页采用「静水合」形态：水合引导脚本剥除（RSC payload 引号多层转义下的水合不一致排查遗留，见 issue #34 记录）——静态中文渲染 + 真实链接导航保留，演示动效不在首页播放（docs 站与营销其余页水合正常）；首页 3 条 FAQ 手风琴标题按钮（"What is Orca?"、"What are Orca Bots?"、"Is Orca a Cursor alternative?"）经 hydration 逐对二分定位为客户端组件逻辑耦合（汉化即触发全屏错误浮层），payload 层保留英文、可见区译文保留——点击后内容仍中文（impeccable-mirror 检测器同口径）

- docs 站搜索索引 `/docs/search-index.json`（约 620KB 英文 JSON）保持英文——站内搜索只匹配英文关键词，README 先例（impeccable-mirror 同口径)
- docs 页内嵌 RSC payload（`self.__next_f.push` script）为渲染数据层，保持英文不译；正文本身在 SSR `<article>` 中，已汉化
- 插件封面图经 `/_next/image` 优化器引用外域 `raw.githubusercontent.com`（stablyai/orca-plugins 仓库），改写为直指源文件绝对 URL——在线可用；离线环境该图不加载
- `/docs/og`、`/_next/image` 等动态端点不入镜像，相关引用指回官方绝对 URL
- 营销页动效（滚动动画、演示组件）由客户端 JS 驱动，script 字节保持原样，动效零损伤

## 与官方站对照

- docs 文档站逐页对照可用 [docs-compare](../) 登记的 `orca-mirror` 条目（与 `orca` 条目同为上游对照）
- changelog 详情页为版本发布说明（24 篇），营销页含下载引导（指官方下载页，handy 先例）
