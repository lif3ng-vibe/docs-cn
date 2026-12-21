# 锚点映射 — reports/learning-journey-weather-reporter-redesign.md → src/content/docs/reports/learning-journey-weather-reporter-redesign.md

格式：原英文标题 | 中文标题 | 新锚点（github-slugger，小写、空格转 -、CJK 保留；slug 已用仓库内 node_modules/github-slugger 实测）

Learning Journey — Weather Reporter Redesign Plan | 学习历程：天气播报员重设计 | （正文一级标题已删，由 frontmatter title 渲染）
Overview | 概览 | 概览
1. Current → New Section Map | 1. 现状 → 新版分区映射 | 1-现状--新版分区映射
2. New LEVELS Map (no change to keys or colors) | 2. 新版 LEVELS 映射（键与颜色不变） | 2-新版-levels-映射键与颜色不变
3. Slide-by-Slide Content Outline | 3. 逐页内容大纲 | 3-逐页内容大纲
Slides 1-6 (unchanged) | 幻灯片 1-6（不变） | 幻灯片-1-6不变
Section 1: Agents (slides 7-12) — "The Person" | 分区 1：智能体（幻灯片 7-12）——"人" | 分区-1智能体幻灯片-7-12人
Section 2: Skills (slides 13-18) — "What the Reporter Knows" | 分区 2：技能（幻灯片 13-18）——"播报员知道什么" | 分区-2技能幻灯片-13-18播报员知道什么
Section 3: Context (slides 19-23) — "The Reporter's Brain" | 分区 3：上下文（幻灯片 19-23）——"播报员的大脑" | 分区-3上下文幻灯片-19-23播报员的大脑
Section 4: CLAUDE.md (slides 24-29) — "The Pocket Rulebook" | 分区 4：CLAUDE.md（幻灯片 24-29）——"口袋规则手册" | 分区-4claudemd幻灯片-24-29口袋规则手册
Section 5: Commands + Workflow (slides 30-36) — "The Trigger" | 分区 5：命令 + 工作流（幻灯片 30-36）——"触发器" | 分区-5命令--工作流幻灯片-30-36触发器
4. Asset Reuse Inventory | 4. 资产复用清单 | 4-资产复用清单
5. Bookkeeping Impact | 5. 配套记录影响 | 5-配套记录影响
New section-divider positions and `data-level` assignments | 新的分区分隔页位置与 `data-level` 指派 | 新的分区分隔页位置与-data-level-指派
TOC `goToSlide` targets on slide 6 | 第 6 张幻灯片的目录 `goToSlide` 目标 | 第-6-张幻灯片的目录-gotoslide-目标
Journey ticks (no change) | 旅程刻度（不变） | 旅程刻度不变
LEVELS map (no change) | LEVELS 映射（不变） | levels-映射不变
6. Implementation Approach | 6. 实现思路 | 6-实现思路
7. Ambiguities — None Load-Bearing | 7. 歧义——均不影响落地 | 7-歧义均不影响落地

## 链接改写

- 正文顶部 `← Back to [README](../README.md)` → `← 返回 [README](/readme)`（站点根 readme 页）
- 正文无页内 `#锚点` 链接；文中 `../../!/…` 资产路径均为表格代码路径（非图片语法），原样保留
