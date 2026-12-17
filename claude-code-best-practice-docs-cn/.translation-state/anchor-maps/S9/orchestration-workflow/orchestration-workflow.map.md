# 锚点映射 — orchestration-workflow/orchestration-workflow.md

格式：原英文标题 | 中文标题 | 新锚点（github-slugger，小写、空格转 -、CJK 保留、全角标点去除）

Orchestration Workflow | 编排工作流（天气示例） | （正文一级标题已删，由 frontmatter title 渲染）
System Overview | 系统概览 | 系统概览
Component Summary | 组件总览 | 组件总览
Flow Diagram | 流程图 | 流程图
Component Details | 组件详情 | 组件详情
1. Command | 1. Command（命令） | 1-command命令
`/weather-orchestrator` (Command) | `/weather-orchestrator`（Command） | weather-orchestratorcommand
2. Agent with Preloaded Skill (Agent Skill) | 2. 预加载技能的 Agent（Agent Skill） | 2-预加载技能的-agentagent-skill
`weather-agent` (Agent) | `weather-agent`（Agent） | weather-agentagent
3. Skill | 3. Skill（技能） | 3-skill技能
`weather-svg-creator` (Skill) | `weather-svg-creator`（Skill） | weather-svg-creatorskill
4. Preloaded Skill | 4. 预加载技能（Preloaded Skill） | 4-预加载技能preloaded-skill
`weather-fetcher` (Skill) | `weather-fetcher`（Skill） | weather-fetcherskill
Execution Flow | 执行流程 | 执行流程
Example Execution | 执行示例 | 执行示例
Key Design Principles | 关键设计原则 | 关键设计原则
Architecture Patterns | 架构模式 | 架构模式
Agent Skill (Preloaded) | Agent Skill（预加载式） | agent-skill预加载式
Skill (Direct Invocation) | Skill（直接调用式） | skill直接调用式

> 链接改写：`<a href="../">` → `/`（返回链接，文案译为「← 返回 Claude Code 最佳实践」）；`../.claude/commands/weather-orchestrator.md` → `/appendix/claude/commands/weather-orchestrator`；`../.claude/agents/weather-agent.md` → `/appendix/claude/agents/weather-agent`；`../.claude/skills/*/SKILL.md` → `/appendix/claude/skills/*/SKILL`（目标文件已核实存在）；`../!/claude-jumping.svg` → `/!/claude-jumping.svg`。
> 本页无页内 `#锚点` 链接，无需同步改写。两个 ASCII 流程图与 yaml 代码块（含注释）整体保留原文未译。
