# B6 锚点映射——cross-project-profile.md（B6 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/cross-project-profile.md（592 行英文）为新增页：H1 `The cross-project profile` 落进 frontmatter title「跨项目画像」，H1 不在正文重复。中文成品 284 行，11 个 ## 节 + 4 个 ### 节，全部逐段翻译（15 个节标题逐一对应，无跳段）。
本页无自锚链接（原文无 `#锚点` 引用）。站内出链 0 处：`design-cross-project-profile.md`（design 系，未落地）与 `config-properties.md#llmtask`（带英文锚点，落地后锚点会变）均按既有约定改为上游 GitHub blob 绝对链接，与 llm-provider-fallback.md / llm-providers.md 的先例一致；后续 config-properties 落地时可改回 `/config-properties/#<中文锚点>`。
代码块保留英文原文（含 SessionStart 摘要示例的 ```text 块与 `memory_write_page` JSON 示例），仅译 CLI/TOML 示例的 `#` 注释与图外说明文字。

## How the agent uses it: rules first, memory as the fallback | 智能体如何使用它：规则优先，记忆兜底 | 智能体如何使用它规则优先记忆兜底
## Defaults | 默认值 | 默认值
## What you see at session start | 会话开始时你看到什么 | 会话开始时你看到什么
## Adding, reading and removing entries | 添加、读取与移除条目 | 添加读取与移除条目
## Turning the profile into hard rules for one repository | 把画像变成一个仓库的硬规则 | 把画像变成一个仓库的硬规则
## How entries are learned | 条目如何被学出来 | 条目如何被学出来
### With an LLM | 有 LLM 时 | 有-llm-时
### Correcting a wrong entry | 纠正一条错误的条目 | 纠正一条错误的条目
## Server settings | 服务器设置 | 服务器设置
### Common customizations | 常见定制 | 常见定制
### Enabling it on a multi-user server | 在多用户服务器上启用 | 在多用户服务器上启用
## Per-project opt-outs | 逐项目选择退出 | 逐项目选择退出
## Keeping orchestrator briefs out of the profile | 别让编排器简报混进画像 | 别让编排器简报混进画像
## Privacy and isolation | 隐私与隔离 | 隐私与隔离
## Troubleshooting | 故障排查 | 故障排查
