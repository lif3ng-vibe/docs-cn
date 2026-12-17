# progress — claude-code-best-practice（issue #20）

- 上游：https://github.com/shanraisshan/claude-code-best-practice（快照 cee187ab7d46154f86f301749adfafbfdb5cc6c4，v2.1.348，2026-12-16）
- 站点形态：from-md（上游纯 md，无站点工程）→ 技术栈判定：**Astro Starlight**（hub CI 标准变体）
- Pages 路径：`/docs-cn/claude-code-best-practice/`
- 第 1 轮（RESUME=0）：营销页先行 + 设计稿 A/B/C（✅ paused:needs-input）
- 第 2 轮（RESUME=1，用户 /reply「风格太常规，再加 10 种；是否组织仓库内所有 markdown」）：设计稿 D–M 十方向 + 范围精确清点答复 → 回帖等选定（paused:needs-input）
- 下轮（用户 `/reply 选 A–M` 后 RESUME=1）：Starlight 建站 + 文档内容翻译（深度按用户答复）+ 主题层定制 + 阶段 B/C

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

（下轮批次在建站与内容翻译阶段追加）

## 下一步（本轮收官）

第 2 轮为设计追加轮：D–M 十方向 mockup + 截图已入库并回帖，STATUS=paused:needs-input，等用户 `/reply 选 A–M`（可带修改意见与范围答复）后新 run 续跑建站。续跑入口：读本文件 + `gh issue view 20 --comments`，git 已提交内容为权威。

设计候选 13 个（源文件 `design-drafts/src/design-{a..m}.html`，截图 `design-drafts/design-{a..m}.png`；A/B/C 见第 1 轮回帖，D–M 见第 2 轮回帖）：
- A 终端现场手册（暗）｜B 印刷参考手册（纸面衬线）｜C 工作台三栏（亮高密度）
- D 蓝图工程制图（暗）｜E 瑞士国际主义海报（亮）｜F 复古报纸（亮）｜G 新粗野主义（亮）｜H 玻璃拟态暗夜（暗）｜I 日式留白·朱印（亮）｜J 像素CRT终端（暗）｜K 复古操作系统桌面（亮灰）｜L 地铁线路图（亮）｜M 手绘速写本（亮）

环境备忘（下轮截图/演练用）：本 CI 环境 Playwright 1.57 **装不了 chromium**（ubuntu 26.04 不支持），截图一律加 `--channel=chrome` 用系统 Chrome。

待用户决定事项：① 设计方向 A–M；② 翻译深度候选 1/2/3（1=文档核心 48+README 全译、changelog/videos 入站保留英文；2=+videos 9 篇全译；3=71 篇读者内容全译拆多 run）；③ 附录 53 篇工具配置去留。未获答复按候选 1 + 附录收录执行。

## 锚点状态

- README.zh-CN.md：显式 `<a id>` 锚点（tips-*、orchestration-workflow、how-to-use、billion-dollar-questions）原样保留；标题派生锚点见 `.translation-state/anchor-maps/README.zh-CN.md.map.md`；Starlight 建站后以构建产物实际 id 为准复核
- 英文基线构建（dist-en）：未生成——Starlight 项目建站后生成

## GLOSSARY

- 已建：核心术语 + 不译名单 + 排版规范（见 GLOSSARY.md）
- 终检补充：待下轮文档翻译终检后回写
