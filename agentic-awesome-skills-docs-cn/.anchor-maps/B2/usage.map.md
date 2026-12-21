# B2 锚点映射：docs/users/usage.md

Usage Guide: Compose and Use an AAS Skill Stack | 使用指南：编排并使用 AAS 技能栈 | 使用指南编排并使用-aas-技能栈
Primary workflow: agent-first composition | 主工作流：智能体优先的编排 | 主工作流智能体优先的编排
Alternative workflow: direct skill installation | 备选工作流：直接安装技能 | 备选工作流直接安装技能
What direct distribution provides | 直接分发提供了什么 | 直接分发提供了什么
Direct-install Step 1: Understanding Bundles | 直接安装第 1 步：认识技能包 | 直接安装第-1-步认识技能包
What Bundles Are | 技能包是什么 | 技能包是什么
What Bundles Are NOT | 技能包不是什么 | 技能包不是什么
Example: The "AAS Web App Builder" Plugin | 示例："AAS Web App Builder" 插件 | 示例aas-web-app-builder-插件
Direct-install Step 2: Invoke a Skill | 直接安装第 2 步：调用技能 | 直接安装第-2-步调用技能
The Simple Answer | 简单答案 | 简单答案
Different Tools, Different Syntax | 不同工具，不同语法 | 不同工具不同语法
Claude Code (CLI) | Claude Code（CLI） | claude-codecli
Cursor (IDE) | Cursor（IDE） | cursoride
Gemini CLI | Gemini CLI | gemini-cli
Codex CLI | Codex CLI | codex-cli
Antigravity IDE | Antigravity IDE | antigravity-ide
Direct-install Step 3: Write a Focused Prompt | 直接安装第 3 步：写一条聚焦的提示词 | 直接安装第-3-步写一条聚焦的提示词
Example 1: Starting a New Project | 示例 1：开始一个新项目 | 示例-1开始一个新项目
Example 2: Reviewing Code | 示例 2：审查代码 | 示例-2审查代码
Example 3: Security Audit | 示例 3：安全审计 | 示例-3安全审计
Example 4: Combining Multiple Skills | 示例 4：组合多个技能 | 示例-4组合多个技能
Direct-install Step 4: Your First Skill | 直接安装第 4 步：你的第一个技能 | 直接安装第-4-步你的第一个技能
Scenario: You want to plan a new feature | 场景：你想规划一个新功能 | 场景你想规划一个新功能
Direct-install Step 5: Pick Skills Manually | 直接安装第 5 步：手动挑选技能 | 直接安装第-5-步手动挑选技能
Start with "The Essentials" (5 skills, everyone needs these) | 从 "Essentials" 开始（5 个技能，人人都需要） | 从-essentials-开始5-个技能人人都需要
Then Add Role-Specific Skills (5-10 more) | 然后添加特定角色的技能（再加 5-10 个） | 然后添加特定角色的技能再加-5-10-个
Finally, Add On-Demand Skills (as needed) | 最后，按需添加技能 | 最后按需添加技能
Complete Example: Building a Feature End-to-End | 完整示例：端到端构建一个功能 | 完整示例端到端构建一个功能
Task: "Add a blog to my Next.js website" | 任务："给我的 Next.js 网站添加博客" | 任务给我的-nextjs-网站添加博客
Step 1: Plan (use @brainstorming) | 第 1 步：规划（用 @brainstorming） | 第-1-步规划用-brainstorming
Step 2: Implement (use @nextjs-best-practices) | 第 2 步：实现（用 @nextjs-best-practices） | 第-2-步实现用-nextjs-best-practices
Step 3: Style (use @tailwind-patterns) | 第 3 步：样式（用 @tailwind-patterns） | 第-3-步样式用-tailwind-patterns
Step 4: SEO (use @seo-audit) | 第 4 步：SEO（用 @seo-audit） | 第-4-步seo用-seo-audit
Step 5: Test & Deploy | 第 5 步：测试与部署 | 第-5-步测试与部署
Common Questions | 常见问题 | 常见问题
"Which tool should I use? Claude Code, Cursor, Gemini?" | "该用哪个工具？Claude Code、Cursor 还是 Gemini？" | 该用哪个工具claude-codecursor-还是-gemini
"Can I see all available skills?" | "能看到所有可用技能吗？" | 能看到所有可用技能吗
"Do I need to restart my IDE after installing?" | "安装后需要重启 IDE 吗？" | 安装后需要重启-ide-吗
"Can I load all skills into the model at once?" | "能把所有技能一次性加载进模型吗？" | 能把所有技能一次性加载进模型吗
"Can I create my own skills?" | "能创建自己的技能吗？" | 能创建自己的技能吗
"What if a skill doesn't work as expected?" | "技能没按预期工作怎么办？" | 技能没按预期工作怎么办
Quick Reference Card | 速查表 | 速查表
Next Steps | 下一步 | 下一步
Pro Tips for Maximum Effectiveness | 效果最大化的进阶技巧 | 效果最大化的进阶技巧
Tip 1: Start Every Feature with @brainstorming | 技巧 1：每个功能都从 @brainstorming 开始 | 技巧-1每个功能都从-brainstorming-开始
Tip 2: Chain Skills in Order | 技巧 2：按顺序串联技能 | 技巧-2按顺序串联技能
Tip 3: Be Specific in Prompts | 技巧 3：提示词要具体 | 技巧-3提示词要具体
Tip 4: Reference File Paths | 技巧 4：给出文件路径 | 技巧-4给出文件路径
Tip 5: Combine Skills for Complex Tasks | 技巧 5：复杂任务组合多个技能 | 技巧-5复杂任务组合多个技能
Still Confused? | 还有疑问？ | 还有疑问

## 跨页待回修

- getting-started.md#install-and-update-without-npm
- getting-started.md#use-the-installer-from-a-github-checkout
- bundles.md#-the-aas-web-app-builder-plugin
- getting-started.md#prepare-the-github-release-checkout
