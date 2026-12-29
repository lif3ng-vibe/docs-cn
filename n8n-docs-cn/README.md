# n8n-docs-cn — n8n 官方文档全站中文镜像

n8n（工作流自动化 + AI 智能体平台）官方文档 [docs.n8n.io](https://docs.n8n.io/) 的非官方中文翻译镜像，Starlight（Astro）构建。

> **非官方声明**：本项目为社区翻译，与 n8n GmbH 无任何关联。n8n 及相关名称为其各自所有者的商标。以英文官方文档为准。

## 源与快照

- 源：docs.n8n.io 官方 `.md` 导出（页面 URL 加 `.md`；GitBook 托管，源仓库 [n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs) 仅含 markdown 无站点工程）
- 页面索引：[llms.txt](https://docs.n8n.io/llms.txt)（503 页核心文档，层级 1:1 镜像侧边栏）+ `integrations/sitemap-pages.xml`（968 页集成节点参考）
- 快照日期：2026-12-24
- License：源文档 Commons Clause + Apache 2.0（禁售卖、不禁衍生分发）；本项目为免费非官方翻译镜像

## 覆盖范围

- **核心文档 503 页**（Get started / Deploy / Build / Connect / Administer / Contribute 等）：llms.txt 全量
- **集成节点参考 967 页**（integrations/builtin 等）：sitemap 全量，侧边栏折叠分组
- **Changelog 10 页**：发布说明与迁移指南（release-notes 历史长卷的处理口径见 issue #32 讨论）

## 本地运行

```bash
npm install
npm run dev        # http://localhost:4321
```

## 构建

```bash
npm run build      # 产物 dist/（Pagefind 搜索索引 + sitemap 一并生成）
```

部署到子路径时注入 env（hub Pages 同款）：

```bash
DOCS_BASE=/docs-cn/n8n/ DOCS_SITE=https://lif3ng-vibe.github.io npm run build
```

Node ≥ 22.12（读 node_modules 内 Astro engines 实测要求）。

## 工程说明

- 脚手架：Starlight 0.42（`defaultLocale: 'root'` + `zh-CN`），`astro.config.mjs` 经 `DOCS_SITE`/`DOCS_BASE` env 注入 hub 部署参数
- `scripts/import-n8n.mjs`：快照导入管线（llms.txt 层级 → 侧边栏树、GitBook 语法 → Markdown/Starlight asides、内链根绝对化、GitBook CDN 图片本地化、目录 landing 重定向、标题显式锚点保留）
- 正文内链/图片前缀由 `src/plugins/base-links.mjs`（顶层 markdown rehype）构建期处理，CI 不做 sed
- 标题行尾 `<a id="…"></a>` 锚点碎片为 GitBook 原生显式锚点，翻译时保留——英文旧锚点不失效
- 搜索：Pagefind 离线索引（GitBook 托管搜索无法镜像）

## 更新流程（快照重取）

```bash
# 1. 重抓快照（llms.txt 503 页 + 集成页 968 页，文件名 = 路径 / 换 __）
# 2. node scripts/import-n8n.mjs <rawDir> <llms.txt> <integrationsPaths.txt>
# 3. git diff 复核译文覆盖：重导入会覆盖已译页面（上游更新后需 diff 回补译文）
```
