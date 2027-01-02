# cinetic 汉化进度（issue #51）——from-md 自建模式

- 上游：Leonxlnx/cinetic @ 07e41b2（Release Cinetic Studio 3.1.0，MIT）
- 模式：from-md（上游仅仓库 Markdown，无线上站）→ 营销页先行翻译 + impeccable 设计稿回帖等用户选向
- 技术栈判定：上游**无站点工程**（无 astro.config/.vitepress/docusaurus/mkdocs）→ 默认 **Astro Starlight**（设计确认后建站）
- 本 run：RESUME=0 全新开工

## 探边清点（上游 51 个 md，14748 行）

| 分区 | 页数 | 内容 | 收录口径 |
|---|---|---|---|
| 营销 | 1 | README.md（142 行，hero gif/mp4 + 安装 + 简报示例） | ✅ 首页落地页素材（已译） |
| docs/ | 6 | setup / studio / studio-previews / evaluation / brand / release | 进站 |
| skills/cinetic-studio | 8 | SKILL + 7 references（tools 760 行最大） | 进站 |
| skills/cinetic（v2） | 31 | SKILL + references（film-grammar 857 / INDEX 805 / library-* / motion/*） | 进站 |
| examples/ | 3 | jump / launch / loop README | 进站 |
| kit 内部 | 3 | BEATS.md / CREDITS.md / films README（kit 数据文件非文档） | 不进站 |
| CHANGELOG.md | 1 | 625 行 / 104KB | 口径待用户定（设计回帖附带问题） |

图片形态：README hero 为 raw.githubusercontent 远程 gif/mp4；examples 内为相对 webp/svg（建站时入 public/）；brand 图在 docs/brand。

## 批次表

| 批 | 内容 | 页数 | 状态 |
|---|---|---|---|
| M1 探边+营销页 | GLOSSARY.md + marketing/README.zh.md + 锚点映射 | 1 | ✅ 本 commit |
| M2 设计稿 | impeccable 3 方向 mockup + Playwright 截图 + 设计回帖 | - | ⬜ |

## 设计确认后（下一 run，RESUME=1）

1. 按选定方向建 Astro Starlight 站（~49 内容页 + 首页；CHANGELOG 按 /reply 口径）
2. md 全量翻译入站（子代理 ≤2 并发，每文件一回复 + 锚点映射）
3. 主题层按选定设计定制（CSS 变量/字体/首页布局与 config，不 fork 框架）
4. 阶段 B 带 base 构建演练（DOCS_BASE=/docs-cn/cinetic/）→ 阶段 C 五处同步 → done

## 下一步

M2：读 impeccable SKILL（Read mode）→ 3 方向单文件 HTML mockup（首页 hero + 文档页，用上游真实内容）→ `--channel=chrome` 截图 → checkpoint push → 设计回帖 → needs-input → STATUS=paused:needs-input。
