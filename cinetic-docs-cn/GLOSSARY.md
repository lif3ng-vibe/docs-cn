# Cinetic 术语表（GLOSSARY）

> 上游：Leonxlnx/cinetic @ 07e41b2（Release Cinetic Studio 3.1.0）。术语策略：意译；首次出现附英文原词；产品/工具名不译。并行子代理注入用；终检 grep 清单用。

## 核心术语

| 英文 | 中文 | 备注 |
|---|---|---|
| motion design | 动效设计 | 产品核心定位 |
| coding agent | 编码智能体 | 与 hub 其他站一致 |
| skill | 技能 | Claude/Codex 的 skill |
| brief | 创作简报 | "Try a brief" → 试试一份简报 |
| film | 影片 | 全站统一，不用「视频」 |
| launch film | 发布影片 | 产品发布宣传片 |
| explainer | 说明影片 | |
| title sequence | 片头字幕序列 | |
| feature film | 功能影片 | 简报示例里指产品功能演示 |
| shot | 镜头 | |
| scene | 场景 | |
| the cut / cut | 剪辑 / 剪辑点 | "Study the cut" → 看懂这段剪辑 |
| edit (n.) | 剪辑 | |
| rough cut | 粗剪 | |
| frame | 帧 | |
| frame-by-frame | 逐帧 | |
| render | 渲染 | |
| renderer | 渲染器 | |
| export | 导出 | |
| lettering | 字形绘制 | 首次出现附原词；指逐字绘制 |
| kinetic lettering | 动态字形 | |
| type | 文字 | "Type and effects" → 文字与特效 |
| graphic storytelling | 图形叙事 | |
| compositing | 合成 | |
| effects | 特效 | |
| transition | 转场 | |
| mask | 遮罩 | |
| study | 习作 | studies.html → 习作集；八秒习作 |
| direction / directing | 导演 / 执导 | launch direction → 发布执导 |
| field guide | 实战指南 | docs/studio.md 标题 |
| score | 配乐 | |
| narration | 旁白 | |
| sound design | 声音设计 | |
| waveform | 波形 | |
| timing | 时序 | |
| baseline | 基线 | 字体排印语境 |
| contact sheet | 缩略印样 | 摄影术语，逐帧缩略图 |
| turn | 转场 | v2 kit 语境（library-turns / motion/turns），翻译时按上下文复核 |
| world | 世界 | v2 语境（references/worlds.md，场景世界） |
| kit | 工具包 | Remotion kit → Remotion 工具包 |
| canvas | 画布 | |
| ink | 墨迹 | Cobalt/Coral/Lagoon 三色墨 |
| palette | 色板 | |
| playback | 回放 | |
| exposure | 曝光 | |
| credits | 署名信息 | 影片片尾 credits |
| captions | 字幕 | |
| release | 发布版本 | |
| pace review | 节奏复查 | effects.md#review-the-weak-seconds |
| listening room | 试听室 | tools.md#listen-against-one-picture |
| silent | 无声的 | "silent launch" → 无声发布影片 |

## 不译名单

Cinetic、Cinetic Studio、Studio、Cinetic 2、Remotion、FFmpeg、libx264、ffprobe、NumPy、scipy、skia-python、uharfbuzz、OpenCV、opencv-python-headless、Playwright、Chromium、Chrome、Python、Node、npm、npx、codex、Codex CLI、Claude Code、H.264、MP4、PNG、HTML、Canvas、git、GitHub、Sponsor、Threadway（虚构产品名）、Sylloom、Huekin、Cursor、Slack、Descript、Kiprill、Wefto、Cobalt、Coral、Lagoon（墨色名）、Bach、Borodin、Mendelssohn、Mozart、Smetana（作曲家）、`$cinetic-studio`（技能调用 token）

## 排版规范（全站统一）

- 中文全角标点（，。：；？！、（）""——）；引号用 ""，不用「」
- 中英文/数字之间一个半角空格；代码内半角
- 破折号——不带空格
- 粗体闭合规则：句读/括注移出粗体（`**……**。后文`、`**词**（gloss）后文`），严禁 `**……。**后文`
- 代码块、命令、CLI 子命令、环境变量、配置键、API 名、路径、报错原文一律不译；sh/bash 代码块内的 `#` 注释要译
- 一次性快照翻译；README 记源 URL + 快照日期

## 终检补充批次（T7 定稿）

| 事项 | 定稿 |
|---|---|
| mark（品牌标志义） | **标识**（多数派：29 文件 vs 13 文件，全站 139 处统一；`标志性`、`用心的标志`（迹象义）、`full-range 标志`（flag 位义）三处非品牌义保留原词） |
| mark（UI 语境 logo） | 标识（assets.md 口径）；wordmark→字标、lockup→组合字标 全站统一 |
| turn | v2 语境按内容分译：运动/素材库分册→转场，叙事（film-grammar）→转折 |
| join | 接场（全站统一） |
| 上游硬换行段落 | 按渲染等价并行为整段（表格/标题/列表结构不动） |
| 上游 `#x#x` 双锚点怪癖 | 全站归一为 `#x`（188+22 处），hosts 分册映射按 dist 实际 id 校正 |
| 质检终态 | verify-anchors 4318 锚点 0 断链；audit-links 1592 条 CLEAN；check-bold-cjk 47 文件 CLEAN；residue 70 处均为行内 code/UI 原文/引语约定保留；dist 字面 `**` 仅 1 处（Python `**style` kwargs 语法误报） |
