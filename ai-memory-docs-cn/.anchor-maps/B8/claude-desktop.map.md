# B8 锚点映射——claude-desktop.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/desktop/claude-desktop.md（169 行英文）为新增页：H1 `Claude Desktop (research notes)` 落进 frontmatter title「Claude Desktop（研究笔记）」（产品名不译），H1 不在正文重复。结构 = 引言 blockquote 1 段 + 6 个 ## 节（产品形态：3 段；MCP 客户端支持：1 个引导段 + 2 项编号列表（Chat 项内嵌 5 条路径/来源列表）+ 2 段；生命周期钩子/捕获面：4 项列表；会话桥：1 个引导段 + 5 项编号列表（其中 2 项内嵌字段列表）+ 1 个 ### 节（3 项列表）；开源状态：2 项列表；来源：6 项列表），全部逐段翻译，无跳段、无删行。官方文档直接引语按现网研究页口径译成中文并保留「」引号。
本页自锚链接 0 处。站内出链 0 处：上游以行内代码指名的同批页（`verification-2026-10.md`、`capture-and-dedup.md`）与 `docs/mcp-install.md` 均按原文保留为行内代码、不做链接；URL（code.claude.com、modelcontextprotocol.io、support.claude.com）保留原样。
术语：转录（transcript）、捕获面（capture surface）、会话桥（session bridging）、连接器（connector）、桌面扩展（desktop extensions）、模型自主（model-discretion）、活跃描述符（live descriptor）、瞬态（transient）、标记文件（marker file）、scratch workspace、联结键（join key）；Claude Desktop、Claude Code、Chat/Cowork/Code 标签页、Dispatch、Electron、Omarchy/Arch、VS Code、WSL、SSH、MSIX/AppContainer、npm、`anthropics/claude-code`、Docs MCP、`.mcpb` 不译；`claude_desktop_config.json`、`mcpServers`、`~/.claude/settings.json`、`hooks.SessionStart`、`~/.claude/projects/`、`~/.claude/sessions/`、`~/.config/Claude/`、`claude-code-sessions/`、`local-agent-mode-sessions/`、`remoteMcpServersConfig`、`envScopeId`、`scratchOfferFolder`、`entrypoint`、`hostSessionId`、`cliSessionId`、`peerProtocol`/`peerFeatures`、`messagingSocketPath`、cc-socks、`/desktop`、`/resume`、`claude --desktop`、`claude-cli://`、`claude --handle-uri %u`、`type: "sdk"` 等命令/路径/键名保留。
粗体闭合红线核对：全页粗体句读均在闭合 ** 之外（「**Chat/Cowork 标签页没有推送钩子**。」「**会话保持其 ID**（」「**闭源**（」等），无 `**……。**后文` 违规。

## Product shape (as of 2026-10) | 产品形态（截至 2026-10） | 产品形态截至-2026-10
## MCP client support | MCP 客户端支持 | mcp-客户端支持
## Lifecycle hooks / capture surface | 生命周期钩子 / 捕获面 | 生命周期钩子--捕获面
## Session bridging (CLI ↔ Desktop) — verified mechanism | 会话桥（CLI ↔ Desktop）——已核实的机制 | 会话桥cli--desktop已核实的机制
### What ai-memory's `(agent, session_id)` key sees | ai-memory 的 `(agent, session_id)` 键看到什么 | ai-memory-的-agent-session_id-键看到什么
## Open-source status | 开源状态 | 开源状态
## Sources | 来源 | 来源
