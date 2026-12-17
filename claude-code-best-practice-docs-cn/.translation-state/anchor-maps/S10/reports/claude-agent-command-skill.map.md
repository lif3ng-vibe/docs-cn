# 锚点映射 — reports/claude-agent-command-skill.md → src/content/docs/reports/claude-agent-command-skill.md

格式：原英文标题 | 中文标题 | 新锚点（github-slugger，小写、空格转 -、CJK 保留、全角标点去除；已用仓库内 node_modules/github-slugger 实测）

Agents vs Commands vs Skills — When to Use What | 智能体 vs 命令 vs 技能：如何选型 | （正文一级标题已删，由 frontmatter title 渲染）
At a Glance | 速览 | 速览
When to Use Each | 何时使用哪一种 | 何时使用哪一种
Use an Agent when: | 以下情况使用智能体： | 以下情况使用智能体
Use a Command when: | 以下情况使用命令： | 以下情况使用命令
Use a Skill when: | 以下情况使用技能： | 以下情况使用技能
The Command → Agent → Skill Architecture | 命令 → 智能体 → 技能架构 | 命令--智能体--技能架构
Frontmatter Comparison | frontmatter 对比 | frontmatter-对比
Agent Frontmatter | 智能体 frontmatter | 智能体-frontmatter
Command Frontmatter | 命令 frontmatter | 命令-frontmatter
Skill Frontmatter | 技能 frontmatter | 技能-frontmatter
Key Distinctions | 关键区别 | 关键区别
Auto-invocation | 自动调用 | 自动调用
Visibility in `/` menu | 在 `/` 菜单中的可见性 | 在--菜单中的可见性
Context isolation | 上下文隔离 | 上下文隔离
Worked Example: "What is the current time?" | 实战示例：“现在几点了？” | 实战示例现在几点了
Resolution order | 优先顺序 | 优先顺序
What if `disable-model-invocation: true` were set on the skill? | 如果技能设置了 `disable-model-invocation: true` 会怎样？ | 如果技能设置了-disable-model-invocation-true-会怎样
What if both skill and agent had auto-invocation disabled? | 如果技能和智能体都禁用了自动调用会怎样？ | 如果技能和智能体都禁用了自动调用会怎样
Sources | 参考来源 | 参考来源
