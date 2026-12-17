# 术语表（GLOSSARY）

> 翻译唯一依据。所有批次、终检统一按此表执行；发现表外高频术语先补表再翻。
> 排版总则：中文全角标点（，。：；？！、（）""——）；中英文/数字之间一个半角空格；代码内半角；引号统一 ""；破折号——不带空格。

## 不译名单

| 类别 | 例 |
|---|---|
| 产品/框架名 | Nimbus、Astro、Cloudflare、React、Tailwind、Pagefind、Shiki、Sätteri、Zod、Vite、Rolldown |
| 协议/格式 | Markdown、MDX、HTML、JSON、JSON-LD、YAML、llms.txt、sitemap、URL、URI、SEO、API、MIME |
| 文件/键名 | frontmatter、slug、head、`astro.config.ts`、`src/content.config.ts`、`components.ts`、`wrangler.jsonc` |
| 命令与包名 | `nimbus-docs`、`nimbus-docs add <slug>`、`npx @cloudflare/create-nimbus-docs@latest`、pnpm、npm、npx、git |
| 代码概念 | schema、type、import、export、hook 名（`usePhase` 等）、props 名、CSS 变量、正则 |
| 其他 | monorepo、Windows、macOS、Linux |

## 术语对照表

| 英文 | 中文 |
|---|---|
| agent | 智能体 |
| agentic web | 智能体网络（首次出现附原文） |
| agentic | 智能体化的（视语境灵活） |
| coding agent | 编码智能体 |
| scaffolder | 脚手架（工具） |
| scaffold（动词） | 脚手架生成 |
| registry | 注册表（首次出现附原文） |
| recipe | 配方 |
| feature（registry:feature） | 特性 |
| component | 组件 |
| utility（registry:lib） | 工具函数 |
| headless | 无头（headless，首次出现附原文） |
| plumbing | 底层管线 |
| content collection | 内容集合 |
| docs collection | docs 集合 |
| partial | 局部片段（partial） |
| sidebar | 侧边栏 |
| table of contents / TOC | 目录（TOC） |
| breadcrumbs | 面包屑 |
| pagination | 分页 |
| badge | 徽章 |
| variant | 变体 |
| layout | 布局 |
| theme | 主题 |
| design token / token | 设计令牌 |
| dark mode | 深色模式 |
| light mode | 浅色模式 |
| lint / linter | lint（引擎/规则名不译，动词可译「检查」） |
| rule | 规则 |
| draft | 草稿 |
| provenance | 内容溯源（provenance，首次出现附原文） |
| audience | 受众 |
| snippet | 片段 |
| reusable snippets | 可复用片段 |
| route / routing | 路由 |
| redirect | 重定向 |
| endpoint | 端点 |
| metadata | 元数据 |
| static | 静态 |
| build | 构建 |
| dev server | 开发服务器 |
| deploy | 部署 |
| internal link | 内部链接 |
| broken link | 死链 |
| anchor | 锚点 |
| machine-readable | 机器可读 |
| first-class | 一等公民 |
| island（Astro） | 孤岛（island，首次出现附原文） |
| reduced motion | 减弱动态效果 |
| source of truth | 单一事实来源 |
| version（文档版本） | 版本 |
| version picker | 版本切换器 |
| quickstart | 快速上手 |
| get started | 快速开始 |
| you own | 归你所有 / 由你掌控 |
| repo | 仓库 |

## 终检补充批次（各批次自译词统一后的定稿）

| 英文 | 中文 | 说明 |
|---|---|---|
| starter | 起步模板 | B1/B3 译法分歧已统一；另「起步文件」= starter files |
| starter files | 起步文件 | |
| admonition | 提示块 | 首次出现附原文；标题不带英文括注 |
| visual chrome | 视觉外壳 | 统一「视觉外壳」，不用「界面外壳」 |
| cookbook | 食谱（cookbook） | recipes 语境 |
| primitive | 原语 | 「内容溯源是内建原语」等 |
| rail | 栏位 / 侧边栏栏位 | 指 sidebar 栏位时 |
| landing page | 落地页 | 目录 index 页作分组入口时 |
| canonical URL | canonical URL | 不译 |
| surface | 界面（surface） | 指可被文档覆盖的 API/配置面 |
| catch-all 路由 | catch-all 路由 | 保留英文 |
| Ghost | 幽灵 | 按钮 variant |
| Destructive | 危险操作 | 按钮 variant |
| scroll-spy | 滚动侦测（scroll-spy） | 首次出现附原文 |
| FOUC | 无闪烁（FOUC） | 首次出现附原文 |
| coordinate | 坐标（coordinate） | API 引用页面寻址（`api@v1:GET /x`）；首次出现附原文 |
| prepared page | 预备页面（prepared page） | 内容溯源语境 |
| slice | 切片（slice） | 局部构建语境（publish/changed-slices 同源） |
| templates tag | 模板标签（templates tag） | `templates-v<version>` 标签 |
| Markdown version | Markdown 版本 | 页面的 .md 形态，供智能体读取 |
| upgrade entry | 升级条目（upgrade entry） | 升级迁移步骤单元 |

## Aside/Aside 类提示标签

| type | 标签中文 |
|---|---|
| note | 注 |
| tip | 提示 |
| caution | 注意 |
| danger | 危险 |

## UI 文案对照（配置中文化用）

| 英文 | 中文 |
|---|---|
| Search documentation… | 搜索文档… |
| Search | 搜索 |
| Type to search… | 输入以搜索… |
| Searching… | 搜索中… |
| No results found. | 未找到结果。 |
| Search is temporarily unavailable. | 搜索功能暂时不可用。 |
| Search is available after a production build. | 搜索将在生产构建后可用。 |
| Filter… | 筛选… |
| Filter navigation | 筛选导航 |
| Copy page | 复制页面 |
| Copied | 已复制 |
| Couldn't copy | 复制失败 |
| Copy code to clipboard | 复制代码到剪贴板 |
| Copied! | 已复制！ |
| Previous | 上一页 |
| Next | 下一页 |
| Edit this page | 编辑此页 |
| On this page | 本页目录 |
| Jump to section | 跳转到章节 |
| Table of contents | 页面目录 |
| Site navigation | 站点导航 |
| Open navigation | 打开导航 |
| Sections | 站点栏目 |
| Toggle dark mode | 切换深色模式 |
| Dismiss banner | 关闭横幅 |
| Skip to content | 跳到主内容 |
| Show N more path segments | 展开其余 N 级路径 |
| Pagination | 分页导航 |
| 404 — Page not found | 404 — 页面不存在 |
