# 锚点映射 — implementation/claude-skills-implementation.md

格式：原英文标题 | 中文标题 | 新锚点（github-slugger，小写、空格转 -、CJK 保留、全角标点去除）

Skills Implementation | 技能实现示例 | 技能实现示例（正文一级标题已删，由 frontmatter title 渲染）
Weather SVG Creator (Skill) | 天气 SVG 卡片生成器（技能） | 天气-svg-卡片生成器技能
Weather Fetcher (Agent Skill) | 天气数据获取器（智能体技能） | 天气数据获取器智能体技能
Two Skill Patterns | 两种技能模式 | 两种技能模式
How to Use | 使用方法 | 使用方法（标题为徽章图 ![使用方法](/!/tags/how-to-use.svg)，slug 取 alt 文本）
How to Implement | 实现方法 | 实现方法（标题为徽章图 ![实现方法](/!/tags/how-to-implement.svg)，slug 取 alt 文本）

页内锚点改写：
- `<a href="#weather-svg-creator">` → `<a href="#天气-svg-卡片生成器技能">`（原锚点本就不等于原标题 slug weather-svg-creator-skill，已按新标题 slug 修正）

链接改写：
- `../` → `/`（表格「← 返回 Claude Code 最佳实践」）
- `../.claude/skills/weather-svg-creator/SKILL.md` → `/appendix/claude/skills/weather-svg-creator/SKILL`
- `../.claude/skills/weather-fetcher/SKILL.md` → `/appendix/claude/skills/weather-fetcher/SKILL`
- `../!/claude-jumping.svg`、`../!/tags/*.svg` → `/!/…`（站点已有资源）

保留说明：文末 `# My Skill` / `Instructions for what the skill does.` 与结尾孤立的 ``` 围栏系上游原文即如此（示例 SKILL.md 内容 + 缺失起始围栏），按原样保留未译。
