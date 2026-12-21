---
title: 子代理实现示例
description: 以天气智能体（weather agent）为例，演示本仓库命令 → 智能体 → 技能架构模式的落地实现。
---

![最后更新](https://img.shields.io/badge/Last_Updated-Mar_02%2C_2026_07%3A59_PM_PKT-white?style=flat&labelColor=555)

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

<a href="#weather-agent天气智能体"><img src="/!/tags/implemented-hd.svg" alt="已实现"></a>

本仓库实现了一个天气智能体（weather agent），作为 **命令 → 智能体 → 技能**（Command → Agent → Skill）架构模式的示例，同时演示了两种不同的技能模式。

---

## Weather Agent（天气智能体）

**文件**：[`.claude/agents/weather-agent.md`](/appendix/claude/agents/weather-agent)

```yaml
---
name: weather-agent
description: Use this agent PROACTIVELY when you need to fetch weather data for
  Dubai, UAE. This agent fetches real-time temperature from Open-Meteo
  using its preloaded weather-fetcher skill.
allowedTools:
  - "Read"
  - "Skill"
model: sonnet
color: green
maxTurns: 5
permissionMode: acceptEdits
memory: project
skills:
  - weather-fetcher
---

# Weather Agent

You are a specialized weather agent that fetches weather data for Dubai,
UAE.

## Your Task

Execute the weather workflow by following the instructions from your preloaded
skill:

1. **Fetch**: Follow the `weather-fetcher` skill instructions to fetch the
   current temperature
2. **Report**: Return the temperature value and unit to the caller
3. **Memory**: Update your agent memory with the reading details for
   historical tracking

...
```

该智能体预载了一个技能（`weather-fetcher`），其中提供了从 Open-Meteo 获取数据的操作说明。它会将温度数值与单位返回给调用它的命令。

---

## ![如何使用](/!/tags/how-to-use.svg)

```bash
$ claude
> what is the weather in dubai?
```

---

## ![如何实现](/!/tags/how-to-implement.svg)

你可以用 `/agents` 命令创建一个智能体：

```bash
$ claude
> /agents
```

也可以让 Claude 帮你创建——它会在 `.claude/agents/<name>.md` 中生成带 YAML frontmatter 和正文的 markdown 文件。

---

<a href="https://github.com/shanraisshan/claude-code-best-practice#orchestration-workflow"><img src="/!/tags/orchestration-workflow-hd.svg" alt="编排工作流"></a>

在 命令 → 智能体 → 技能 编排模式中，天气智能体扮演 **智能体** 角色：它接收来自 `/weather-orchestrator` 命令的工作流，并用预载技能（`weather-fetcher`）获取温度；该命令随后调用独立的 `weather-svg-creator` 技能来生成可视化输出。

<p align="center">
  <img src="/orchestration-workflow/orchestration-workflow.svg" alt="Command Skill Agent 架构流程" width="100%">
</p>

| 组件 | 角色 | 本仓库 |
|-----------|------|-----------|
| **命令** | 入口点，负责与用户交互 | [`/weather-orchestrator`](/appendix/claude/commands/weather-orchestrator) |
| **智能体** | 用预载技能（agent skill）获取数据 | [`weather-agent`](/appendix/claude/agents/weather-agent)，配合 [`weather-fetcher`](/appendix/claude/skills/weather-fetcher/SKILL) |
| **技能** | 独立生成输出（skill） | [`weather-svg-creator`](/appendix/claude/skills/weather-svg-creator/SKILL) |
