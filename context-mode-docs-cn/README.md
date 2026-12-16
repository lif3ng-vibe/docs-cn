# context-mode-docs-cn — Context Mode 官网中文镜像（非官方翻译）

contextmode.ai 的静态镜像汉化：Context Mode 是编码智能体与模型平台之间的网关（托管服务 Gateway）+ 本机免费插件（Engine）。源站为服务端渲染的手写静态站（无框架、无构建），镜像走「抓站 → HTML 就地翻译 → 静态交付」管线（herdr 先例口径）。

- 源站：<https://contextmode.ai/> · 快照日期 2026-12-16
- 上游插件仓库（Engine 源码，非网站源码）：<https://github.com/mksglu/context-mode>
- 页数：136 页 HTML（sitemap 122 + evidence/benchmarks 附属页 14）+ 每页 .md 副本（机器面向，保留英文）
- 部署路径：`/docs-cn/context-mode/`（站内链接与资源引用已带此前缀，绝对路径形态）

## 非官方翻译声明

本镜像为非官方社区翻译，与 MKSF LTD 无关；以源站英文内容为准。商标与产品名（Context Mode、Claude Code、Codex 等）归各自所有者。站点正文与 UI 文案汉化；机器面向内容（`*.md` 副本、`llms.txt`、`feed.xml`、`sitemap.xml`、JSON 数据）保留英文原文。

## 目录结构

```
context-mode-docs-cn/
├── site/               # 静态镜像（部署即拷贝此目录）
│   ├── index.html      # 首页
│   ├── docs/…          # 文档（每页 <path>/index.html，无后缀 URL 友好）
│   ├── blog/…          # 博客
│   ├── solutions/… use-cases/… guides/… benchmarks/… evidence/…
│   ├── styles/ *.js    # 原站资源（未改动）
│   └── *.md llms*.txt  # 每页 Markdown 副本与 agent 索引（保留英文）
├── tools/              # 抓站/校验/伺服脚本（node ≥18）
│   ├── download.mjs            # 幂等抓站（sitemap 枚举 + 资源收集）
│   ├── rewrite.mjs             # 内链/资源前缀改写（/docs-cn/context-mode）+ 零泄漏校验
│   ├── apply-chrome.cjs        # 模板层（nav/footer/dialog）批量回填
│   ├── build-nav-zh.mjs        # nav 中文版生成（逐项替换强校验）
│   ├── residue-check-html.cjs  # 英文残留扫描（白名单制）
│   └── serve.cjs               # 本地子路径伺服（模拟生产）
├── tools/chrome/       # 模板块 EN 底稿 + ZH 译文
├── GLOSSARY.md         # 术语定稿表（翻译注入材料 + 终检清单）
└── .translation-state/ # CI 进度状态（progress.md / STATUS）
```

## 本地预览

```bash
node tools/serve.cjs            # http://127.0.0.1:4178/docs-cn/context-mode/
node tools/residue-check-html.cjs   # 英文残留扫描（CLEAN 为过）
```

无构建步骤：`site/` 即产物（CI 纯拷贝零构建）。

## 翻译口径

- 全站汉化：正文、UI 文案、meta（title/description/og/twitter）、aria-label/alt
- 不译：代码块、命令、环境变量、URL、邮箱、价格数字、报错原文、产品名（GLOSSARY「不译名单」）
- 术语与排版规范见 [GLOSSARY.md](GLOSSARY.md)
