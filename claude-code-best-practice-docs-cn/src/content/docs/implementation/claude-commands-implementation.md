---
title: 命令实现示例
description: 以天气编排器命令（weather orchestrator）为例，演示命令如何作为命令 → 智能体 → 技能模式的入口编排多步骤工作流。
---

![最后更新](https://img.shields.io/badge/Last_Updated-Mar_02%2C_2026-white?style=flat&labelColor=555)

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

<a href="#weather-orchestrator天气编排器"><img src="/!/tags/implemented-hd.svg" alt="已实现"></a>

本仓库实现了天气编排器命令（weather orchestrator），作为 **命令 → 智能体 → 技能**（Command → Agent → Skill）架构模式的入口点，演示命令如何编排多步骤工作流。

---

## Weather Orchestrator（天气编排器）

**文件**：[`.claude/commands/weather-orchestrator.md`](/appendix/claude/commands/weather-orchestrator)

```yaml
---
description: Fetch weather data for Dubai and create an SVG weather card
model: haiku
---

# Weather Orchestrator Command

Fetch the current temperature for Dubai, UAE and create a visual SVG weather card.

## Workflow

### Step 1: Ask User Preference
Use the AskUserQuestion tool to ask the user whether they want the temperature
in Celsius or Fahrenheit.

### Step 2: Fetch Weather Data
Use the Agent tool to invoke the weather agent:
- subagent_type: weather-agent
- prompt: Fetch the current temperature for Dubai, UAE in [unit]...

### Step 3: Create SVG Weather Card
Use the Skill tool to invoke the weather-svg-creator skill:
- skill: weather-svg-creator

...
```

该命令编排整个工作流：先询问用户偏好的温度单位，再通过 Agent 工具调用 `weather-agent`，最后通过 Skill 工具调用 `weather-svg-creator` 技能。

---

## ![如何使用](/!/tags/how-to-use.svg)

```bash
$ claude
> /weather-orchestrator
```

---

## ![如何实现](/!/tags/how-to-implement.svg)

让 Claude 帮你创建即可——它会在 `.claude/commands/<name>.md` 中生成带 YAML frontmatter 和正文的 markdown 文件。

---

<a href="https://github.com/shanraisshan/claude-code-best-practice#orchestration-workflow"><img src="/!/tags/orchestration-workflow-hd.svg" alt="编排工作流"></a>

在 命令 → 智能体 → 技能 编排模式中，天气编排器扮演 **命令** 角色：它是整个流程的入口——负责用户交互（选择温度单位），把数据获取委派给 `weather-agent`，并调用 `weather-svg-creator` 技能生成可视化输出。

<p align="center">
  <img src="/orchestration-workflow/orchestration-workflow.svg" alt="Command Skill Agent 架构流程" width="100%">
</p>

| 组件 | 角色 | 本仓库 |
|-----------|------|-----------|
| **命令** | 入口点，负责与用户交互 | [`/weather-orchestrator`](/appendix/claude/commands/weather-orchestrator) |
| **智能体** | 用预载技能（agent skill）获取数据 | [`weather-agent`](/appendix/claude/agents/weather-agent)，配合 [`weather-fetcher`](/appendix/claude/skills/weather-fetcher/SKILL) |
| **技能** | 独立生成输出（skill） | [`weather-svg-creator`](/appendix/claude/skills/weather-svg-creator/SKILL) |
