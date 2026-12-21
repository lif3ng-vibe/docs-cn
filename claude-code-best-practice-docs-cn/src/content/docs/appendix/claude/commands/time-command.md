---
title: ".claude/commands/time-command.md"
description: 上游仓库自用工具配置，原样收录（未翻译）。
---
> [!NOTE]
> 本页为上游自用工具配置（附录收录范围，用户选定：原样保留不作翻译）。原始文件：`.claude/commands/time-command.md`（快照 cee187ab）。

````markdown
---
description: Display the current time in Pakistan Standard Time (PKT, UTC+5)
---

# Time Command

Display the current date and time in Pakistan Standard Time (PKT, UTC+5).

## Instructions

1. Run the following bash command to get the current time in PKT:
   ```
   TZ='Asia/Karachi' date '+%Y-%m-%d %H:%M:%S %Z'
   ```

2. Display the result to the user in this format:
   ```
   Current Time in Pakistan (PKT): YYYY-MM-DD HH:MM:SS PKT
   ```

## Requirements

- Always use the `Asia/Karachi` timezone (UTC+5)
- Use 24-hour format
- Include the date alongside the time
- Keep the output concise
````
