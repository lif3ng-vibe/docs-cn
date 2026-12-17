---
title: ".claude/skills/time-skill/SKILL.md"
description: 上游仓库自用工具配置，原样收录（未翻译）。
---
> [!NOTE]
> 本页为上游自用工具配置（附录收录范围，用户选定：原样保留不作翻译）。原始文件：`.claude/skills/time-skill/SKILL.md`（快照 cee187ab）。

````markdown
---
name: time-skill
description: Display the current time in Pakistan Standard Time (PKT, UTC+5). Use when the user asks for the current time, Pakistan time, or PKT.
user-invocable: true
---

# Time Skill

This skill displays the current date and time in Pakistan Standard Time (PKT).

## Task

Display the current date and time in Pakistan Standard Time (UTC+5).

## Instructions

1. **Get Current Time**: Run the following bash command:
   ```
   TZ='Asia/Karachi' date '+%Y-%m-%d %H:%M:%S %Z'
   ```

2. **Display Result**: Show the time in this format:
   ```
   Current Time in Pakistan (PKT): YYYY-MM-DD HH:MM:SS PKT
   ```

## Requirements

- Always use the `Asia/Karachi` timezone (UTC+5)
- Use 24-hour format
- Include the date alongside the time
- Keep the output concise — no extra commentary
````
