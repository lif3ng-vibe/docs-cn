# 锚点映射 — reports/claude-skills-for-larger-mono-repos.md → src/content/docs/reports/claude-skills-for-larger-mono-repos.md

格式：原英文标题 | 中文标题 | 新锚点（github-slugger，小写、空格转 -、CJK 保留、全角标点去除；slug 已用仓库内 node_modules/github-slugger 实测）

Understanding Claude Skills Discovery in Large Monorepos | 大型 Monorepo 中的技能发现机制 | （正文一级标题已删，由 frontmatter title 渲染）
Important Difference from CLAUDE.md | 与 CLAUDE.md 的重要区别 | 与-claudemd-的重要区别
How Skills Are Discovered | 技能是如何被发现的 | 技能是如何被发现的
1. Standard Skill Locations | 1. 标准技能位置 | 1-标准技能位置
2. Automatic Discovery from Nested Directories | 2. 嵌套目录中的自动发现 | 2-嵌套目录中的自动发现
Example Monorepo Structure | 示例 Monorepo 结构 | 示例-monorepo-结构
Scenario 1: Just Started Claude at Root (No Files Edited Yet) | 场景 1：在根目录刚启动 Claude（尚未编辑任何文件） | 场景-1在根目录刚启动-claude尚未编辑任何文件
Scenario 2: After Editing Files in a Package | 场景 2：编辑某个包内的文件之后 | 场景-2编辑某个包内的文件之后
Key Behavior: Description vs Full Content | 关键行为：description 与完整内容 | 关键行为description-与完整内容
Priority Order (When Skills Share Names) | 优先级顺序（技能同名时） | 优先级顺序技能同名时
Why This Design Works for Monorepos | 为什么这种设计适合 Monorepo | 为什么这种设计适合-monorepo
Character Budget Considerations | 字符预算的考量 | 字符预算的考量
Best Practices | 最佳实践 | 最佳实践
Comparison: Skills vs CLAUDE.md Loading | 对比：技能 vs CLAUDE.md 加载 | 对比技能-vs-claudemd-加载
Sources | 参考来源 | 参考来源

页内 `#` 链接：正文无页内锚点链接（仅外链与 `../` 目录链接），无需改写。
链接处理：`<a href="../">` → `/`；`<img src="../!/claude-jumping.svg">` → `/!/claude-jumping.svg`（public/!/ 已存在）。
