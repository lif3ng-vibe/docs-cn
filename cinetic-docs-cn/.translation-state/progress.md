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
| M1 探边+营销页 | GLOSSARY.md + marketing/README.zh.md + 锚点映射 | 1 | ✅ d6934c382 |
| M2 设计稿 | impeccable 3 方向 mockup + Playwright 截图（design-a/b/c）+ 设计回帖 | 3 稿 | ✅ 本 commit |

## 设计确认后（下一 run，RESUME=1）

1. 按选定方向建 Astro Starlight 站（~49 内容页 + 首页；CHANGELOG 按 /reply 口径）
2. md 全量翻译入站（子代理 ≤2 并发，每文件一回复 + 锚点映射）
3. 主题层按选定设计定制（CSS 变量/字体/首页布局与 config，不 fork 框架）
4. 阶段 B 带 base 构建演练（DOCS_BASE=/docs-cn/cinetic/）→ 阶段 C 五处同步 → done

## 设计稿（M2 交付，等用户选向）

- 方向 A「暗场放映厅」：近黑片场底 + 钨丝灯琥珀 + 胶片齿孔顶栏 + 场记板代码块；Archivo/Noto Sans SC + JetBrains Mono。design-a.png / src/design-a.html
- 方向 B「印样台」：暖纸洗印所 + Serif 印刷嗓音 + 红蜡笔标记 + 接触印样帧条 + 蓝铅笔导航标记；Spectral/Noto Serif SC + IBM Plex Mono。design-b.png / src/design-b.html
- 方向 C「墨色样张」：冷白瑞士样张 + 巨型标题 + Cinetic 自己的墨色系（Cobalt/Coral/Lagoon 色卡条）+ 发丝线表格；Inter Tight/Noto Sans SC 900 + Fragment Mono。design-c.png / src/design-c.html
- 截图工具链备忘：本 CI 环境用 `npx playwright screenshot --browser chromium --channel=chrome --full-page --wait-for-timeout=3500`（系统 Chrome，Playwright 装不了 chromium）
- 三方向均按 impeccable Read mode：世界只占框架（标头/侧栏/代码块/表格/提示条），正文栏保持安静（~15px、70ch 实测宽、真实对比度）

## 下一步（paused:needs-input，等 /reply 选向）

用户 `/reply 选 A/B/C`（可带修改意见与 CHANGELOG 口径）后新 run 续跑：按选定方向建 Astro Starlight 站 → md 全量翻译入站 → 主题层定制 → 阶段 B 带 base 构建 → 阶段 C 五处同步 → done。
若用户未提 CHANGELOG 口径，默认：docs/skills/examples 共 49 页进站，CHANGELOG.md 链接上游原版，kit 内部 3 个数据文件（BEATS/CREDITS/films README）不进站。
