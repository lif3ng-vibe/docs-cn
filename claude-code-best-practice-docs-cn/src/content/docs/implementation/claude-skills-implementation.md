---
title: 技能实现示例
description: 以天气示例演示命令 → 智能体 → 技能架构下的两种技能调用模式——Skill 工具直接调用的技能与经 skills 字段预加载的智能体技能。
---

![最后更新](https://img.shields.io/badge/Last_Updated-Mar_02%2C_2026-white?style=flat&labelColor=555)

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

<a href="#天气-svg-卡片生成器技能"><img src="/!/tags/implemented-hd.svg" alt="已实现"></a>

本仓库沿 **命令 → 智能体 → 技能**（Command → Agent → Skill）架构模式实现了两个技能，演示两种不同的技能调用模式：**智能体技能**（agent skills，预加载）与**技能**（skills，直接调用）。

---

## 天气 SVG 卡片生成器（技能）

**文件**：[`.claude/skills/weather-svg-creator/SKILL.md`](/appendix/claude/skills/weather-svg-creator/SKILL)

```yaml
---
name: weather-svg-creator
description: Creates an SVG weather card showing the current temperature for
  Dubai. Writes the SVG to orchestration-workflow/weather.svg and updates
  orchestration-workflow/output.md.
---

# Weather SVG Creator Skill

This skill creates a visual SVG weather card and writes the output files.

## Task
Create an SVG weather card displaying the temperature for Dubai, UAE,
and write it along with a summary to output files.

## Instructions
You will receive the temperature value and unit (Celsius or Fahrenheit)
from the calling context.

### 1. Create SVG Weather Card
Generate a clean SVG weather card...

### 2. Write SVG File
Write the SVG content to `orchestration-workflow/weather.svg`.

### 3. Write Output Summary
Write to `orchestration-workflow/output.md`...

...
```

这是一个**技能**（skill）——由命令通过 Skill 工具直接调用。它从对话上下文中获取温度数据，然后生成 SVG 天气卡片和输出摘要。

---

## 天气数据获取器（智能体技能）

**文件**：[`.claude/skills/weather-fetcher/SKILL.md`](/appendix/claude/skills/weather-fetcher/SKILL)

```yaml
---
name: weather-fetcher
description: Instructions for fetching current weather temperature data
  for Dubai, UAE from Open-Meteo API
user-invocable: false
---

# Weather Fetcher Skill

This skill provides instructions for fetching current weather data.

## Task
Fetch the current temperature for Dubai, UAE in the requested unit
(Celsius or Fahrenheit).

## Instructions
1. Fetch Weather Data: Use the WebFetch tool to get current weather data
   - Celsius URL: https://api.open-meteo.com/v1/forecast?latitude=25.2048&longitude=55.2708&current=temperature_2m&temperature_unit=celsius
   - Fahrenheit URL: https://api.open-meteo.com/v1/forecast?latitude=25.2048&longitude=55.2708&current=temperature_2m&temperature_unit=fahrenheit
2. Extract Temperature: From the JSON response, extract `current.temperature_2m`
3. Return Result: Return the temperature value and unit clearly.

...
```

这是一个**智能体技能**（agent skill）——通过 frontmatter 的 `skills:` 字段在启动时预加载进 `weather-agent`。它不会被直接调用，而是作为领域知识注入智能体的上下文。注意其中的 `user-invocable: false`，该字段会让它从 `/` 命令菜单中隐藏。

---

## 两种技能模式

| 模式 | 调用方式 | 示例 | 关键区别 |
|---------|-----------|---------|----------------|
| **技能** | `Skill(skill: "name")` | `weather-svg-creator` | 通过 Skill 工具直接调用 |
| **智能体技能** | 经 `skills:` 字段预加载 | `weather-fetcher` | 启动时注入智能体上下文 |

---

## ![使用方法](/!/tags/how-to-use.svg)

**技能**（skill）——通过斜杠命令直接调用：
```bash
$ claude
> /weather-svg-creator
```

---

## ![实现方法](/!/tags/how-to-implement.svg)

直接让 Claude 帮你创建一个——它会在 `.claude/skills/my-skill/SKILL.md` 中生成带 YAML frontmatter 和正文的 markdown 文件：

# My Skill

Instructions for what the skill does.
```
