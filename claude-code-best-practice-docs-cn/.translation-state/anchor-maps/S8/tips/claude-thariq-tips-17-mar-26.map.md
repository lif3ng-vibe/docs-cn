# 锚点映射 — tips/claude-thariq-tips-17-mar-26

格式：原英文标题 | 中文标题 | 新锚点（github-slugger，小写、空格转 -、CJK 保留、全角标点去除；slug 已用仓库内 node_modules/github-slugger 实测）

Lessons from Building Claude Code: How We Use Skills — Thariq | Thariq：我们如何使用技能（2026-03-17） | （正文一级标题已删，由 frontmatter title 渲染）
Context | 背景 | 背景
What are Skills? | 技能是什么？ | 技能是什么
Types of Skills | 技能的类型 | 技能的类型
1/ Library & API Reference | 1/ 库与 API 参考 | 1-库与-api-参考
2/ Product Verification | 2/ 产品验证 | 2-产品验证
3/ Data Fetching & Analysis | 3/ 数据获取与分析 | 3-数据获取与分析
4/ Business Process & Team Automation | 4/ 业务流程与团队自动化 | 4-业务流程与团队自动化
5/ Code Scaffolding & Templates | 5/ 代码脚手架与模板 | 5-代码脚手架与模板
6/ Code Quality & Review | 6/ 代码质量与评审 | 6-代码质量与评审
7/ CI/CD & Deployment | 7/ CI/CD 与部署 | 7-cicd-与部署
8/ Runbooks | 8/ 运维手册（Runbooks） | 8-运维手册runbooks
9/ Infrastructure Operations | 9/ 基础设施运维 | 9-基础设施运维
Tips for Making Skills | 编写技能的技巧 | 编写技能的技巧
Tip 1: Don't State the Obvious | 技巧 1：不要说显而易见的事 | 技巧-1不要说显而易见的事
Tip 2: Build a Gotchas Section | 技巧 2：建立 Gotchas（坑点）章节 | 技巧-2建立-gotchas坑点章节
Tip 3: Use the File System & Progressive Disclosure | 技巧 3：用好文件系统与渐进式披露 | 技巧-3用好文件系统与渐进式披露
Tip 4: Avoid Railroading Claude | 技巧 4：避免过度束缚 Claude | 技巧-4避免过度束缚-claude
Tip 5: Think through the Setup | 技巧 5：把初始设置想清楚 | 技巧-5把初始设置想清楚
Tip 6: The Description Field Is For the Model | 技巧 6：description 字段是写给模型的 | 技巧-6description-字段是写给模型的
Tip 7: Memory & Storing Data | 技巧 7：记忆与数据存储 | 技巧-7记忆与数据存储
Tip 8: Store Scripts & Generate Code | 技巧 8：存放脚本与生成代码 | 技巧-8存放脚本与生成代码
Tip 9: On Demand Hooks | 技巧 9：按需启用的钩子 | 技巧-9按需启用的钩子
Distributing Skills | 分发技能 | 分发技能
Managing a Marketplace | 管理插件市场 | 管理插件市场
Composing Skills | 组合技能 | 组合技能
Measuring Skills | 度量技能 | 度量技能
Conclusion | 结语 | 结语
Sources | 参考资料 | 参考资料

> 本页正文无页内 `#锚点` 跳转链接，无需改写入链。正文无 `[x](y.md)` 型站内相对链接：`../` 表格返回链接改为 `/`；`../!/claude-jumping.svg` 改为 `/!/claude-jumping.svg`；27 张 `assets/thariq-26-3-17/*.png` 站内没有，按规范改指 GitHub blob（tips/assets/thariq-26-3-17/N.png @ cee187ab）；x.com / code.claude.com 外链原样保留。
