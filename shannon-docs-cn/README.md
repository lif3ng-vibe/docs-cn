# shannon-docs-cn — Keygraph Shannon 官网中文镜像

[keygraph.io](https://keygraph.io/) 线上全站构建产物的**非官方中文镜像**——营销站 + Starlight 文档子站（/docs）逐页汉化，交互与动效零损伤。

> **非官方声明**：学习用途的汉化镜像，Shannon 与 Keygraph 的名称、设计与内容版权归 [Keygraph](https://keygraph.io) 所有。Shannon 本体是 AGPL-3.0 开源项目：[KeygraphHQ/shannon](https://github.com/KeygraphHQ/shannon)。官方站请访问 keygraph.io。

## 快照口径

- 抓取自线上站构建产物，**2026-12-31 快照**
- 营销站（手写静态站 + vanilla JS scenes 动效）+ docs 子站（Astro Starlight，/docs 前缀）双截合一镜像
- 页面构成：营销页 31 + docs 35 = **66 页 HTML**；另含 pagefind 搜索索引（81 文件）与 docs llms.txt 三件套
- 站点工程未开源（KeygraphHQ org 无 website 仓库，上游公开仓库为 CLI 源码）→ 渲染产物镜像管线（orca-mirror-cn/herdr 先例）

## 结构与工具链

```
site/                 # 镜像本体（部署即此目录，无构建步骤）
tools/crawl.mjs       # 抓取器（双 sitemap 种子 + HTML/CSS/JS 资源发现 + pagefind hash 解析补抓）
tools/extract-nodes.mjs # parse5 可译单元提取（block/text/attr 三类，--global 跨页去重）
tools/apply-pairs.mjs # 对子回放器（script/style/pre/code vault 隔离，长串优先，ZERO-HIT 报告）
tools/gen-chrome.mjs  # 全站框架 chrome 对子生成（导航/页脚/docs 侧边栏 104 串）
tools/rewrite-base.mjs # 部署前改写：根相对链接 → /docs-cn/shannon/ 前缀；/demo → 官方 cal.com；
                      #   sitemap/robots → 镜像 URL
tools/serve.mjs       # 本地带前缀预览（node tools/serve.mjs 4173）
tools/residue-check.mjs # 英文残留检查（剥 script/style/pre/code 后逐行扫描）
tools/sync-check.mjs  # 逐页部署校验（链接可解析 / CJK / title（汉化版）标记 / 粗体残留）
pairs/                # 翻译对子存档（chrome*.json 全站框架 + w<N>-*.json 各页批次）
```

## 已知限制

- docs 站内搜索索引（pagefind，81 文件 1.5MB）保持英文——站内搜索只匹配英文关键词（orca-mirror 先例）
- docs 的 [llms.txt](https://keygraph.io/docs/llms.txt) / llms-full.txt / llms-small.txt（AI 代理索引）保持英文
- Mermaid 图表数据层（页面内嵌 script/JSON）保持英文，图内标签不译（数据层红线）
- 营销页动效（scenes 滚动/画布动画）由客户端 JS 驱动，动效文字已随 JS 字面量翻译，动画机制零改动
- `/demo`（302 → cal.com 技术演示预约）与外域资源（typekit 字体、cal.com、GitHub、Discord）不镜像，指官方
- cookie 同意横幅文案在 `public/cookie-consent.js` 字面量里，已随镜像翻译

## 与官方站对照

- 官方站：[keygraph.io](https://keygraph.io/)（营销站）· [keygraph.io/docs](https://keygraph.io/docs/)（文档站）
- 开源仓库：[KeygraphHQ/shannon](https://github.com/KeygraphHQ/shannon)（AGPL-3.0）
- 上游仓库 `docs/` 目录的 11 篇 Markdown 与 docs 子站同源（子站结构重组过），本镜像翻译时以其为术语参考
