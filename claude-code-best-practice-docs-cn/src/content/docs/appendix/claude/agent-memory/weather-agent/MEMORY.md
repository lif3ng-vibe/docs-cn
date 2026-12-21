---
title: ".claude/agent-memory/weather-agent/MEMORY.md"
description: 上游仓库自用工具配置，原样收录（未翻译）。
---
> [!NOTE]
> 本页为上游自用工具配置（附录收录范围，用户选定：原样保留不作翻译）。原始文件：`.claude/agent-memory/weather-agent/MEMORY.md`（快照 cee187ab）。

````markdown
# Weather Agent Memory

## API Configuration
- Provider: Open-Meteo (free, no API key required)
- Dubai coordinates: latitude 25.2048, longitude 55.2708
- Celsius URL: `https://api.open-meteo.com/v1/forecast?latitude=25.2048&longitude=55.2708&current=temperature_2m&temperature_unit=celsius`
- Fahrenheit URL: `https://api.open-meteo.com/v1/forecast?latitude=25.2048&longitude=55.2708&current=temperature_2m&temperature_unit=fahrenheit`
- Temperature field: `current.temperature_2m`

## Recent Readings

| Date | Temperature | Unit |
|------|-------------|------|
| 2026-03-06 | 22.3 | Celsius |
| 2026-03-06 | 22.5 | Celsius |
| 2026-03-07 | 25.7 | Celsius |
| 2026-03-11 | 26.2 | Celsius |
| 2026-03-11 | 26.2 | Celsius |
| 2026-04-16 | 23.8 | Celsius |
| 2026-04-16 | 23.8 | Celsius |
````
