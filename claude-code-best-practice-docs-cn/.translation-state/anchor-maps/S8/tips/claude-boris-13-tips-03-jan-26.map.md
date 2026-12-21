# 锚点映射 — tips/claude-boris-13-tips-03-jan-26

格式：原英文标题 | 中文标题 | 新锚点（github-slugger，小写、空格转 -、CJK 保留、全角标点去除；slug 已用仓库内 node_modules/github-slugger 实测）

How I Use Claude Code — 13 Tips from Boris Cherny | Boris 的 13 条使用心得（2026-01-03） | （正文一级标题已删，由 frontmatter title 渲染）
Context | 背景 | 背景
1/ Run 5 Claudes in Parallel | 1/ 并行运行 5 个 Claude | 1-并行运行-5-个-claude
2/ Use claude.ai/code for Even More Parallelism | 2/ 用 claude.ai/code 实现更多并行 | 2-用-claudeaicode-实现更多并行
3/ Use Opus with Thinking for Everything | 3/ 一律使用 Opus 加深度思考 | 3-一律使用-opus-加深度思考
4/ Share a Single CLAUDE.md with Your Team | 4/ 与团队共用一份 CLAUDE.md | 4-与团队共用一份-claudemd
5/ Tag @claude on PRs to Update CLAUDE.md | 5/ 在 PR 上 @claude 更新 CLAUDE.md | 5-在-pr-上-claude-更新-claudemd
6/ Start Most Sessions in Plan Mode | 6/ 大多数会话从计划模式开始 | 6-大多数会话从计划模式开始
7/ Use Slash Commands for Inner Loop Workflows | 7/ 用斜杠命令固化内循环工作流 | 7-用斜杠命令固化内循环工作流
8/ Use Subagents to Automate Common Workflows | 8/ 用子代理自动化常见工作流 | 8-用子代理自动化常见工作流
9/ Use a PostToolUse Hook to Auto-Format Code | 9/ 用 PostToolUse 钩子自动格式化代码 | 9-用-posttooluse-钩子自动格式化代码
10/ Pre-allow Permissions Instead of --dangerously-skip-permissions | 10/ 预先放行权限，别用 --dangerously-skip-permissions | 10-预先放行权限别用---dangerously-skip-permissions
11/ Let Claude Use All Your Tools via MCP | 11/ 让 Claude 通过 MCP 用上你的全部工具 | 11-让-claude-通过-mcp-用上你的全部工具
12/ Verify Long-Running Tasks with Background Agents | 12/ 用后台智能体验证长时任务 | 12-用后台智能体验证长时任务
13/ Give Claude a Way to Verify Its Work | 13/ 给 Claude 一个验证自身工作的途径 | 13-给-claude-一个验证自身工作的途径
Sources | 参考资料 | 参考资料

> 本页正文无页内 `#锚点` 跳转链接，无需改写入链。正文无 `[x](y.md)` 型站内相对链接：`../` 表格返回链接改为 `/`；`../!/claude-jumping.svg` 改为 `/!/claude-jumping.svg`；14 张 `assets/boris-26-1-3/*.png` 站内没有，按规范改指 GitHub blob（tips/assets/boris-26-1-3/N.png @ cee187ab）；x.com / code.claude.com / github.com 外链原样保留。
