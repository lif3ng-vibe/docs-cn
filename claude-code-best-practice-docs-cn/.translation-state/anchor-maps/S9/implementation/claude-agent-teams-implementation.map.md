# 锚点映射 — implementation/claude-agent-teams-implementation.md

格式：原英文标题 | 中文标题 | 新锚点（github-slugger，小写、空格转 -、CJK 保留、全角标点去除）

Agent Teams Implementation | 智能体团队实现示例 | 智能体团队实现示例（正文一级标题已删，由 frontmatter title 渲染）
How to Use | 使用方法 | 使用方法（标题为徽章图 ![使用方法](/!/tags/how-to-use.svg)，slug 取 alt 文本）
How to Implement | 实现方法 | 实现方法（标题为徽章图 ![实现方法](/!/tags/how-to-implement.svg)，slug 取 alt 文本）
1. Install [iTerm2](https://iterm2.com/) and tmux | 1. 安装 [iTerm2](https://iterm2.com/) 与 tmux | 1-安装-iterm2-与-tmux
2. Start iTerm2 → tmux → Claude | 2. 启动 iTerm2 → tmux → Claude | 2-启动-iterm2--tmux--claude（→ 非字母数字，GitHub slugger 删除后两处空格各成一个 -）
3. Prompt with team structure | 3. 输入团队结构提示词 | 3-输入团队结构提示词
Team Coordination Flow | 团队协作流程 | 团队协作流程

页内锚点改写：
- 无需改写：`<a href="#time-orchestration">` 指向的 `<a id="time-orchestration"></a>` 显式 HTML 锚点原样保留，链接不动

链接改写：
- `../` → `/`（表格「← 返回 Claude Code 最佳实践」）
- `../!/claude-jumping.svg`、`../!/tags/*.svg` → `/!/…`（站点已有资源）
- `assets/impl-agent-teams.png`（站点无此图）→ `https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/implementation/assets/impl-agent-teams.png`（GitHub blob 外链，alt 译为中文）
- `../agent-teams/agent-teams-prompt.md`：站点 appendix/agent-teams/ 下无此文件，且上游 cee187ab 中该文件位于仓库根 `agent-teams/`（非 implementation/ 下）→ `https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/agent-teams/agent-teams-prompt.md`
- `https://iterm2.com/` 外链原样保留
- 团队协作流程图为 fenced 代码块，按规范不译
- shields.io「Last Updated」徽章 URL 原样保留，alt 译为「最后更新」
