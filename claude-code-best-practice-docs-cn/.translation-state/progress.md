# progress — claude-code-best-practice（issue #20）

- 上游：https://github.com/shanraisshan/claude-code-best-practice（快照 cee187ab7d46154f86f301749adfafbfdb5cc6c4，v2.1.348，2026-12-16）
- 站点形态：from-md（上游纯 md，无站点工程）→ 技术栈判定：**Astro Starlight**（hub CI 标准变体）
- Pages 路径：`/docs-cn/claude-code-best-practice/`
- 第 1 轮（RESUME=0）：营销页先行 + 设计稿 A/B/C（✅ paused:needs-input）
- 第 2 轮（RESUME=1，用户 /reply「风格太常规，再加 10 种；是否组织仓库内所有 markdown」）：设计稿 D–M 十方向 + 范围精确清点答复 → 回帖等选定（paused:needs-input）
- 第 3 轮（RESUME=1，用户 `/reply 选 M, 增加字体选择，避免手写字体可读性差。按推荐范围开始吧`）：
  - **定案**：设计方向 **M 手绘速写本**；字体=默认标准可读（Noto Sans SC），头部加「字体：标准/手写」按钮切换 Long Cang 点缀（localStorage 持久化）；范围=**候选 1 + 附录收录**（文档核心 48 + CLAUDE.md 全译、changelog/videos/presentation 21 篇英文收录加未译条、附录 53 篇工具配置围栏原样收录）
  - 建站：Astro Starlight 标准变体（astro ^7.1.6 / starlight ^0.41.7，npm + package-lock），src/pages/index.astro 自定义首页（StarlightPage），SiteTitle 覆盖挂字体切换，docs 集合无 index.md
  - slug 映射：上游 `day0/README.md`→`tutorial/day0/index.md`、`changelog/**/changelog.md`→`index.md`、`.claude/X`→`appendix/claude/X`、`rpi/.claude/X`→`appendix/rpi/X`、`agent-teams/.claude/X`→`appendix/agent-teams/X`、`!/video-presentation-transcript/1-video-workflow.md`→`presentation/1-video-workflow.md`、`engine/README.md`→`engine/index.md`
  - 内链口径：源码根绝对（`](/…`、`/!/…`），CI 构建段 sed 补 `/docs-cn/claude-code-best-practice/` 前缀（mattpocock 先例同款）
  - 批次计划：S5 骨架 → S6 机械收录 74（21 英文 + 53 附录）→ S7 best-practice 8 → S8 tutorial 5 + tips 9 → S9 implementation 6 + 工作流 8 + CLAUDE.md → S10 reports 12 → S11 终检+锚点 → S12 阶段 B/C 收官

## 探边结论（2026-12-17，第 2 轮精确复点）

上游 124 个 `.md`，总量约 4.1MB，精确分类（快照 cee187a 逐目录核对）：

| 分类 | 目录 | 页数 | 备注 |
|---|---|---|---|
| 读者内容·文档核心 | best-practice(8) / tutorial(5) / reports(12) / tips(9) / implementation(6) / orchestration-workflow(2) / development-workflows(2) / agent-teams(2) / video-studio(2) | 48 | 全译对象 |
| 读者内容·营销 | README.md、CLAUDE.md | 2 | README 已译（S1） |
| 读者内容·大体量 | changelog/（12 篇 2.48MB，单篇最大 1.2MB）、videos/（8 篇 713KB）、!/ 逐字稿（1 篇） | 21 | 翻译深度待用户定（候选 1/2/3） |
| 仓库自用工具配置 | .claude/、.codex/（36）+ 上游内嵌示例仓库 rpi、agent-teams 的 .claude/ 定义（17） | 53 | 默认「附录」原样收录不译，可去掉 |

- 图片引用形态：badge SVG（`!/tags/`）+ shields.io 外链 + 少量截图 png/gif；`!/` 目录名含 `!`，git/raw 均可用
- 范围口径（已回帖）：读者内容 71 篇**全部组织入站**（导航/目录可见）；未译部分页首加「未译」说明条

## 批次表

| 批次 | 内容 | 页数 | 状态 | commit |
|---|---|---|---|---|
| S0 | 骨架：资产子集（49 文件 2.7MB）+ GLOSSARY + progress | - | ✅ | （见 git log） |
| S1 | 营销页：README.md → README.zh-CN.md + 锚点映射 | 1 | ✅ | （见 git log） |
| S2 | impeccable 设计稿 ×3 + Playwright 截图（design-a/b/c.png + src/*.html） | - | ✅ | （见 git log） |
| S3 | 设计回帖 + needs-input + STATUS=paused:needs-input | - | ✅ | （见 git log） |
| S4 | 用户 /reply 追加 10 方向：设计稿 D–M + Playwright 截图 + 范围清点（124 篇口径）+ 回帖 | - | ✅ | （见 git log） |
| S5 | 第 3 轮开工：定案 M+字体切换+候选1；Starlight 骨架（astro.config 全量 sidebar 123 slug）+ 自定义首页 + SiteTitle 字体按钮 + theme M CSS + readme.md 落站 + 70 占位页 + public/!/ 资产全量 | 74 页构建绿 | ✅ | （见 git log） |
| S6 | 机械收录 74 篇：changelog 12 + videos 8 + presentation 1（英文原文+未译条）、附录 53（围栏原样收录）+ 相对链按源深度归一化 | 74 | ✅ | （见 git log） |
| S7 | best-practice 8 篇全译（settings 172KB 分 7 轮、commands 41KB;settings 6 处 CJK 粗体闭合主线程回修） | 8 | ✅ | 0a8e312a + 本次 |
| S8 | tutorial 5 + tips 9 全译(3 处 CJK 粗体闭合/linux 代码块注释主线程回修) | 14 | ✅ | （见 git log） |
| S9 | implementation 6 + 工作流 8 + CLAUDE.md 全译(1 处粗体闭合回修) | 15 | ✅ | （见 git log） |
| S10 | reports 12 全译;修复 S6 误删的 changelog 收录(collect.js 改写 index.md 重跑);readme 4 处 S1 粗体闭合回修 | 12 | ✅ | （见 git log） |
| S11 | 终检：锚点审计 0 失配（修复 readme 2 处被 HTML 块吞掉的标题 + 12 处 HTML 相对 href 改写）、全站粗体 0、残留仅 URL slug 误报、术语分歧 0 | - | ✅ | （见 git log） |
| S12 | 阶段 B 带 base 演练绿（三模式 sed+DOCS_BASE，产物全前缀零残留）+ 阶段 C 五处同步完成 + merge master | - | ✅ | （见 git log） |

## 收官（第 3 轮完成）

全链交付：S5 骨架 → S6 机械收录 74 → S7–S10 翻译 49 篇（best-practice 8 / tutorial 5 + tips 9 / implementation 6 + 工作流 8 + CLAUDE.md / reports 12）→ S11 终检（锚点 0 失配、粗体 0、残留仅 URL slug 误报、术语分歧 0）→ S12 阶段 B 演练绿 + 阶段 C 五处同步。STATUS=done，workflow 自动合并 master 并部署到 /docs-cn/claude-code-best-practice/。

迭代入口：用户可在 issue #20 `/reply 修改：…` 提迭代意见，新 run 续跑推同一分支；上游更新走常规 sync 流程（upstreamSha cee187ab 已登记 sites.json）。

环境备忘（截图/演练用）：本 CI 环境 Playwright 1.57 **装不了 chromium**（ubuntu 26.04 不支持），截图一律加 `--channel=chrome` 用系统 Chrome。

设计定案记录：13 候选（A–M）中用户选 **M 手绘速写本** + 字体选择改进（默认标准可读，手写仅点缀可切换）。mockup 源文件 `design-drafts/src/design-m.html`，截图 `design-drafts/design-m.png`。

## 锚点状态（终检定稿）

- dist 审计（/tmp/ccbp-tools/dist-audit.cjs，data-code 属性排除 + decodeURIComponent 比对）：anchor-issues=0、bold-issues=0、129 html
- readme 两处标题（💡 技巧与窍门（84）/ 🎬 视频与播客）前缺空行被 HTML 块吞掉 → 补空行修复；12 处 HTML `href="reports/x.md"` 相对链接改根绝对
- 子代理锚点映射（S7–S10 各篇）与构建产物 id 核对一致（github-slugger 口径相同）
- GLOSSARY 终检补充：无术语分歧（子代理/智能体/钩子/工作流全站统一）

## GLOSSARY

- 已建：核心术语 + 不译名单 + 排版规范（见 GLOSSARY.md）
- 终检补充：待 S11 文档翻译终检后回写
