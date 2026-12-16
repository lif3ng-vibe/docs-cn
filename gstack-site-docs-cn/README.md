# gstack-site-docs-cn — gstack 中文文档 · 设计版（并行站）

与 `../gstack-docs-cn/`（默认版）**并行部署对照**的设计版中文站，部署路径
`/docs-cn/gstack-site/`（默认版为 `/docs-cn/gstack/`）。**内容完全一致，呈现不同。**

- 任务来源：docs-cn issue #17（design 模式），用户在三个设计方向中选定 **方向 A「工程操作手册」**
- 设计 comp：`.translation-state/design-drafts/design-a.html`（单文件 mockup，含首页 hero + 文档页两视图）
- 设计语言：冷调工程纸白 `#F1F4F4` + 墨黑 `#191C1B` + 信号橙 `#C24A0C`；Archivo + Noto Sans CJK SC + JetBrains Mono；§ 编号节首 opener、墨条表头规格表、全边框注意框、右页边注栏

## 与源站（gstack-docs-cn）的关系

| | 源站 `gstack-docs-cn/` | 本站 `gstack-site-docs-cn/` |
|---|---|---|
| 角色 | 翻译基线（默认 Starlight 呈现） | 设计变体（方向 A 主题层） |
| 内容 `src/content/docs/*.md`（49 页） | 权威源 | **字节级复制，零改动**（页面路径与源站一致） |
| `src/plugins/`（authored-links + mermaid） | 权威源 | 原样复用 |
| 主题层 `src/styles/custom.css` | 默认 + CJK 字体 + mermaid 样式 | 方向 A 全量主题（token 映射到 Starlight CSS 变量） |
| 首页 | 默认 doc 版式 | `src/overrides/PageTitle.astro` 覆写出手册 hero（文案/数字取自 index.md 实测记分牌） |

源站目录**全程只读**；两站并行期间由用户决定保留哪版，本仓库不擅自改动任一方。

## 开发

```bash
npm ci
npm run dev        # 根路径本地预览
DOCS_SITE=https://lif3ng-vibe.github.io DOCS_BASE=/docs-cn/gstack-site/ \
  npm run build    # hub Pages 带 base 构建（CI 同款 env）
```

- 框架：Astro 7 + Starlight 0.42（标准变体，不 fork；主题只动 CSS 变量/字体/首页覆写/config）
- 站内 `/slug/` 绝对链接由 `src/plugins/base-links.mjs` 在构建期加 base（CI 免 sed）
- mermaid 图客户端渲染，自托管 `public/vendor/mermaid.min.js`（含中文版图源切换、放大层）
- 版本记录：对齐源站译文快照（见源站 progress.md 与 git log，上游 garrytan/gstack）
