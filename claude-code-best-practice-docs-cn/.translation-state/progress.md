# progress — claude-code-best-practice（issue #20）

- 上游：https://github.com/shanraisshan/claude-code-best-practice（快照 cee187ab7d46154f86f301749adfafbfdb5cc6c4，v2.1.348，2026-12-16）
- 站点形态：from-md（上游纯 md，无站点工程）→ 技术栈判定：**Astro Starlight**（hub CI 标准变体）
- Pages 路径：`/docs-cn/claude-code-best-practice/`
- 本轮（RESUME=0）：阶段 A 营销页先行 → impeccable 设计稿 ×3 → 回帖等设计确认（paused:needs-input）
- 下轮（设计确认后 RESUME=1）：Starlight 建站 + 文档内容全量翻译 + 阶段 B/C

## 探边结论（2026-12-17）

上游 124 个 `.md`，总量约 4.1MB，分类：

| 分类 | 目录 | 页数 | 体量 | 备注 |
|---|---|---|---|---|
| 营销内容 | README.md（+ CLAUDE.md 仓库说明） | 1 | 75KB | badge 图密集型落地页；本轮已译 |
| 文档核心 | best-practice/ | 8 | 260KB | claude-settings.md 单篇 172KB |
| 文档核心 | tutorial/ | 5 | 13KB | 安装教程，图片少量 |
| 文档核心 | reports/ | 12 | 139KB | 研究报告 |
| 文档核心 | tips/ | 9 | 80KB | 技巧清单 |
| 文档核心 | implementation/ | 6 | 21KB | 实现示例 |
| 文档核心 | orchestration-workflow/、development-workflows/、agent-teams/、video-studio/ | 7 | 30KB | 含 SVG/GIF 架构图 |
| 大体量存疑 | videos/ | 8 | 713KB | 播客/视频**逐字稿** |
| 大体量存疑 | changelog/ | 12 | 2.48MB | 机器生成的变更日志（单篇最大 1.2MB） |
| 工具配置 | .claude/、.codex/ | 36 | 210KB | 仓库自用 agent/skill/command 定义，非站点内容 |
| 非 md | presentation/、!/ | 3+ | 26MB | HTML 幻灯片 + 徽章/图片资产 |

- 图片引用形态：badge SVG（`!/tags/`）+ shields.io 外链 + 少量截图 png/gif；`!/` 目录名含 `!`，git/raw 均可用
- 范围：issue 表单「全站」= 124 篇均在预算内（≤150 页），但体量集中（changelog+videos 占 78%），已在 issue 提候选方案请用户确认

## 批次表

| 批次 | 内容 | 页数 | 状态 | commit |
|---|---|---|---|---|
| S0 | 骨架：资产子集（49 文件 2.7MB）+ GLOSSARY + progress | - | ✅ | （见 git log） |
| S1 | 营销页：README.md → README.zh-CN.md + 锚点映射 | 1 | ✅ | （见 git log） |
| S2 | impeccable 设计稿 ×3 + Playwright 截图（design-a/b/c.png + src/*.html） | - | ✅ | （见 git log） |
| S3 | 设计回帖 + needs-input + STATUS=paused:needs-input | - | ✅ | （见 git log） |

（下轮批次在建站与内容翻译阶段追加）

## 下一步（本轮收官）

本轮为 from-md 首轮：营销页翻译 + 设计稿已交付，STATUS=paused:needs-input，等用户 `/reply 选 A/B/C`（可带修改意见与范围答复）后新 run 续跑建站。续跑入口：读本文件 + `gh issue view 20 --comments`，git 已提交内容为权威。

设计稿三方向（源文件 `design-drafts/src/design-{a,b,c}.html`，截图 `design-drafts/design-{a,b,c}.png`）：
- A 终端现场手册（暗色）：文件树侧栏 + `$` 提示符小节标题 + 珊瑚色导轨；导航=侧栏树
- B 印刷参考手册（纸面衬线）：顶部 tab + 双细线书版框 + 页边注 + 点线目录；导航=顶部 tab + 行内目录
- C 工作台三栏（亮色高密度）：象牙侧栏 + 右侧「本页目录」+ 紧凑斑马表格 + pill 标签；导航=侧栏树 + 页内目录

待用户决定事项：① 设计方向 A/B/C；② 大体量内容范围（changelog 2.48MB 机器生成变更日志、videos 713KB 播客逐字稿是否纳入翻译）

## 锚点状态

- README.zh-CN.md：显式 `<a id>` 锚点（tips-*、orchestration-workflow、how-to-use、billion-dollar-questions）原样保留；标题派生锚点见 `.translation-state/anchor-maps/README.zh-CN.md.map.md`；Starlight 建站后以构建产物实际 id 为准复核
- 英文基线构建（dist-en）：未生成——Starlight 项目下轮脚手架后建

## GLOSSARY

- 已建：核心术语 + 不译名单 + 排版规范（见 GLOSSARY.md）
- 终检补充：待下轮文档翻译终检后回写
