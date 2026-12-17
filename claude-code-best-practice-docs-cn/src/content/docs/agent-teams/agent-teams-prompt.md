---
title: 智能体团队提示词
description: 用一段提示词驱动智能体团队，按 Command → Agent → Skill 架构从零构建迪拜时间编排工作流。
---

创建一个智能体团队，构建一套时间编排工作流，把迪拜当前时间展示为一张可视化的 SVG 卡片。该工作流遵循 Command → Agent → Skill 架构模式：

- 命令负责编排流程并处理用户交互
- 智能体借助预加载技能获取迪拜的实时当前时间
- 技能根据获取的数据生成可视化的 SVG 时间卡片

**重要**：所有文件都必须创建在 `agent-teams/.claude/` 之内——而不是仓库根目录的 `.claude/` 目录。这样能保证智能体团队的产物自成一体，并可通过 `cd agent-teams && claude` 直接运行。
不要引用或复制现有的天气工作流——一切从零开始构建。

给这些队友分配如下任务：

1. **Command Architect（命令架构师）**——在 `agent-teams/.claude/commands/time-orchestrator.md` 中设计并实现 `/time-orchestrator` 命令。该命令应当：
   - 通过 Agent 工具（而非 bash）调用 time-agent，获取阿联酋迪拜的当前时间（Asia/Dubai 时区，UTC+4）
   - 通过 Skill 工具调用 time-svg-creator 技能，根据获取的时间数据渲染 SVG 卡片
   - 在 frontmatter 中使用 model: haiku
   - 写入关键要求：顺序执行的流程、正确的工具用法（智能体用 Agent 工具、技能用 Skill 工具），以及输出摘要
   通过共享任务列表与其他队友协调，就组件之间传递的数据契约（{time, timezone, formatted}）达成一致。

2. **Agent Engineer（智能体工程师）**——在 `agent-teams/.claude/agents/time-agent.md` 中设计并实现 `time-agent`，并在 `agent-teams/.claude/skills/time-fetcher/SKILL.md` 中实现其预加载的 `time-fetcher` 技能。该智能体应当：
   - 使用 Bash 执行 `TZ='Asia/Dubai' date '+%Y-%m-%d %H:%M:%S %Z'` 获取迪拜当前时间（Asia/Dubai，UTC+4）
   - 将时间值、时区名称和格式化字符串返回给命令
   - frontmatter 设置：tools（Bash）、model: haiku、color: blue、maxTurns: 3
   - 通过 `skills:` 字段预加载 time-fetcher 技能
   time-fetcher 技能（`agent-teams/.claude/skills/time-fetcher/SKILL.md`）应包含获取迪拜时间的 bash 命令、预期的输出格式，并设置 user-invocable: false，因为它属于仅限智能体使用的领域知识。
   把商定的数据契约发布到共享任务列表，让 Command Architect 与 Skill Designer 就接口对齐。

3. **Skill Designer（技能设计师）**——在 `agent-teams/.claude/skills/time-svg-creator/SKILL.md` 中设计并实现 `time-svg-creator` 技能，并附带支撑文件 `reference.md`（SVG 模板 + 输出模板）与 `examples.md`（示例输入/输出对）。该技能应当：
   - 从调用方上下文接收时间值、时区和格式化字符串
   - 为迪拜创建一张自包含的 SVG 时间卡片，显示当前时间
   - 将 SVG 写入 `agent-teams/output/dubai-time.svg`
   - 将 markdown 摘要写入 `agent-teams/output/output.md`
   - 使用所提供的精确时间——绝不重新获取
   - 模板保存在 reference.md（带占位符的 SVG 标记、markdown 输出模板），示例对保存在 examples.md
   同时创建 `agent-teams/output/` 目录用于存放输出文件。

三个队友都应在共享任务列表中创建任务来协调数据契约：智能体返回 {time, timezone, formatted}，命令通过上下文把它传递下去，技能则消费它。
三个任务并行启动即可，因为各组件相互独立——它们只需就数据接口达成一致，无需等待彼此的实现。
