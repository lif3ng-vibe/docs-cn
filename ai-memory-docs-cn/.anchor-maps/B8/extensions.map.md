# B8 锚点映射——extensions.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/desktop/extensions.md（61 行英文）为新增页：H1 `Extension and plugin surfaces (research, 2026-10-08)` 落进 frontmatter title「扩展与插件面（调研，2026-10-08）」，H1 不在正文重复。结构 = 引言 blockquote 1 段 + 2 个 ## 节（Claude：1 个引导段 + 1 张 4 列 × 6 行能力表（加载/忽略取值译出，代码与 URL 保留）+ 1 段安装方式 + 1 个引导段 + 3 项后果列表；其他应用：1 张 6 列 × 5 行表（表头 6 列全译，取值/路径/来源列说明文字翻译、命令与 URL 保留）+ 1 个收尾段），全部逐段翻译，无跳段、无删行。
本页自锚链接 0 处。站内出链 1 处：[`design-marketplace-plugins.md`](../design-marketplace-plugins.md) → `/design-marketplace-plugins/`（design 系尚未落地页，页级链接）。URL（claude.com、developers.openai.com、learn.chatgpt.com、cursor.com、antigravity.google、zed.dev）保留原样。
术语：插件市场（marketplace）、扩展单元（extension unit）、连接器（connector）、同步插件（synced plugin）、顶层可执行文件（top-level executables）、发布目录（published directory）、信任（trust）；Claude、Claude Code、Chat、Cowork、Codex、Cursor、Antigravity、Zed、ChatGPT、claude.ai、VS Code、WASM、ACP、Cursor Plugin、Agent Plugin、Cursor Marketplace、Customize > Plugins、GitHub/GitLab/Bitbucket 不译；`${user_config.*}`、`bin/`、`.mcpb`、`http`/`sse`、`plugin.json`、`hooks/hooks.json`、`.cursor-plugin/`、`cursor://`、`mcp_config.json`、`agy plugin install`、`~/.gemini/config/plugins/`、`.agents/plugins/`、`.agents/plugins/marketplace.json`、`trust_materialized_plugin_hooks`、`codex-rs/app-server/src/effective_plugin_change.rs`、`/plugin`、`claude plugin install` 等保留；#721/#1166 等编号保留。
粗体闭合红线核对：全页粗体句读均在闭合 ** 之外（「**忽略** |」「**Customize > Plugins** 添加」「**Cowork 获得一条捕获路径**：」等），无 `**……。**后文` 违规。

## Claude (one plugin format, three surfaces) | Claude（一套插件格式，三个面） | claude一套插件格式三个面
## Other apps | 其他应用 | 其他应用
