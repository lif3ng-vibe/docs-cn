---
title: 编排工作流（天气示例）
description: 通过一个天气数据获取与 SVG 渲染系统，演示 Command → Agent（携带技能）→ Skill 的编排工作流。
---

本文描述 **Command → Agent（携带技能）→ Skill** 编排工作流，并通过一个天气数据获取与 SVG 渲染系统加以演示。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

## 系统概览

天气系统在同一个编排工作流中展示了两种不同的技能模式：
- **Agent Skills**（预加载式）：`weather-fetcher` 在启动时作为领域知识注入 `weather-agent`
- **Skills**（独立式）：`weather-svg-creator` 由命令通过 Skill 工具直接调用

这体现了 **Command → Agent → Skill** 架构模式，其中：
- 命令负责编排工作流并处理用户交互
- Agent 使用其预加载的技能获取数据
- 技能独立生成可视化输出

## 组件总览

| 组件 | 职责 | 示例 |
|-----------|------|---------|
| **Command（命令）** | 入口，负责用户交互 | [`/weather-orchestrator`](/appendix/claude/commands/weather-orchestrator) |
| **Agent（智能体）** | 使用预加载技能（agent skill）获取数据 | [`weather-agent`](/appendix/claude/agents/weather-agent)，携带 [`weather-fetcher`](/appendix/claude/skills/weather-fetcher/SKILL) |
| **Skill（技能）** | 独立生成输出（skill） | [`weather-svg-creator`](/appendix/claude/skills/weather-svg-creator/SKILL) |

## 流程图

```
╔══════════════════════════════════════════════════════════════════╗
║              ORCHESTRATION WORKFLOW                              ║
║           Command  →  Agent  →  Skill                            ║
╚══════════════════════════════════════════════════════════════════╝

                         ┌───────────────────┐
                         │  User Interaction │
                         └─────────┬─────────┘
                                   │
                                   ▼
         ┌─────────────────────────────────────────────────────┐
         │  /weather-orchestrator — Command (Entry Point)      │
         └─────────────────────────┬───────────────────────────┘
                                   │
                              Step 1
                                   │
                                   ▼
                      ┌────────────────────────┐
                      │  AskUser — C° or F°?   │
                      └────────────┬───────────┘
                                   │
                         Step 2 — Agent tool
                                   │
                                   ▼
         ┌─────────────────────────────────────────────────────┐
         │  weather-agent — Agent ● skill: weather-fetcher     │
         └─────────────────────────┬───────────────────────────┘
                                   │
                          Returns: temp + unit
                                   │
                         Step 3 — Skill tool
                                   │
                                   ▼
         ┌─────────────────────────────────────────────────────┐
         │  weather-svg-creator — Skill ● SVG card + output    │
         └─────────────────────────┬───────────────────────────┘
                                   │
                          ┌────────┴────────┐
                          │                 │
                          ▼                 ▼
                   ┌────────────┐    ┌────────────┐
                   │weather.svg │    │ output.md  │
                   └────────────┘    └────────────┘
```

## 组件详情

### 1. Command（命令）

#### `/weather-orchestrator`（Command）
- **位置**：`.claude/commands/weather-orchestrator.md`
- **用途**：入口——编排工作流并处理用户交互
- **动作**：
  1. 询问用户温度单位偏好（摄氏/华氏）
  2. 通过 Agent 工具调用 weather-agent
  3. 通过 Skill 工具调用 weather-svg-creator
- **模型**：haiku

### 2. 预加载技能的 Agent（Agent Skill）

#### `weather-agent`（Agent）
- **位置**：`.claude/agents/weather-agent.md`
- **用途**：使用其预加载的技能获取天气数据
- **技能**：`weather-fetcher`（预加载为领域知识）
- **可用工具**：Read、Skill
- **模型**：sonnet
- **颜色**：green
- **记忆**：project

该 Agent 在启动时把 `weather-fetcher` 预加载进自身上下文，并按照该技能的指示获取温度，再把数值返回给命令。

### 3. Skill（技能）

#### `weather-svg-creator`（Skill）
- **位置**：`.claude/skills/weather-svg-creator/SKILL.md`
- **用途**：创建可视化 SVG 天气卡片并写入输出文件
- **调用方式**：由命令通过 Skill 工具调用（不预加载进任何 Agent）
- **输出**：
  - `orchestration-workflow/weather.svg`——SVG 天气卡片
  - `orchestration-workflow/output.md`——天气摘要

### 4. 预加载技能（Preloaded Skill）

#### `weather-fetcher`（Skill）
- **位置**：`.claude/skills/weather-fetcher/SKILL.md`
- **用途**：获取实时温度数据的操作指示
- **数据源**：Open-Meteo API（阿联酋迪拜）
- **输出**：温度数值与单位（摄氏或华氏）
- **注意**：这是一个 agent skill——预加载进 `weather-agent`，而非直接调用

## 执行流程

1. **用户调用**：用户运行 `/weather-orchestrator` 命令
2. **用户询问**：命令询问用户偏好的温度单位（摄氏/华氏）
3. **Agent 调用**：命令通过 Agent 工具调用 `weather-agent`
4. **技能执行**（在 Agent 上下文中）：
   - Agent 遵循 `weather-fetcher` 技能的指示，从 Open-Meteo 获取温度
   - Agent 将温度数值与单位返回给命令
5. **SVG 生成**：命令通过 Skill 工具调用 `weather-svg-creator`
   - 技能在 `orchestration-workflow/weather.svg` 创建 SVG 天气卡片
   - 技能把摘要写入 `orchestration-workflow/output.md`
6. **结果展示**：向用户展示摘要，内容包括：
   - 所请求的温度单位
   - 获取到的温度
   - SVG 卡片位置
   - 输出文件位置

## 执行示例

```
Input: /weather-orchestrator
├─ Step 1: Asks: Celsius or Fahrenheit?
│  └─ User: Celsius
├─ Step 2: Agent tool → weather-agent
│  ├─ Preloaded Skill:
│  │  └─ weather-fetcher (domain knowledge)
│  ├─ Fetches from Open-Meteo → 26°C
│  └─ Returns: temperature=26, unit=Celsius
├─ Step 3: Skill tool → /weather-svg-creator
│  ├─ Creates: orchestration-workflow/weather.svg
│  └─ Writes: orchestration-workflow/output.md
└─ Output:
   ├─ Unit: Celsius
   ├─ Temperature: 26°C
   ├─ SVG: orchestration-workflow/weather.svg
   └─ Summary: orchestration-workflow/output.md
```

## 关键设计原则

1. **两种技能模式**：同时演示了 agent skill（预加载式）与 skill（直接调用式）
2. **命令即编排者**：命令负责用户交互并协调整个工作流
3. **Agent 负责数据获取**：Agent 使用其预加载的技能获取数据，然后返回
4. **Skill 负责输出**：SVG 生成器独立运行，从命令上下文接收数据
5. **职责清晰分离**：获取（agent）→ 渲染（skill）——每个组件只承担单一职责

## 架构模式

### Agent Skill（预加载式）

```yaml
# In agent definition (.claude/agents/weather-agent.md)
---
name: weather-agent
skills:
  - weather-fetcher    # Preloaded into agent context at startup
---
```

- **技能预加载**：完整的技能内容在启动时注入 Agent 的上下文
- **Agent 运用技能知识**：Agent 遵循预加载技能中的指示
- **无动态调用**：技能只是参考资料，不会被单独调用

### Skill（直接调用式）

```yaml
# In skill definition (.claude/skills/weather-svg-creator/SKILL.md)
---
name: weather-svg-creator
description: Creates an SVG weather card...
---
```

- **通过 Skill 工具调用**：命令执行 `Skill(skill: "weather-svg-creator")`
- **独立执行**：运行在命令的上下文中，而非某个 Agent 内部
- **从上下文接收数据**：使用对话中已有的温度数据
