# B8 锚点映射——chatgpt-desktop.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/desktop/chatgpt-desktop.md（75 行英文）为新增页：H1 `ChatGPT desktop (research notes)` 落进 frontmatter title「ChatGPT 桌面端（研究笔记）」（产品名不译），H1 不在正文重复。结构 = 引言 blockquote 1 段 + 5 个 ## 节（官方桌面应用：1 个引导段（含对 codex-desktop.md 的站内链接）+ 3 项粗体列表；web/聊天面：4 项列表；Linux 状态：1 段；捕获/去重注记：3 项列表；来源：2 项列表），全部逐段翻译，无跳段、无删行。官方文档直接引语按现网研究页口径译成中文并保留「」引号。
本页自锚链接 0 处。站内出链 2 处：[`codex-desktop.md`](codex-desktop.md) ×2 → `/desktop/codex-desktop/`（desktop 子页 slug）。URL（developers.openai.com 系列）保留原样；`ChatGPT.desktop` 等路径保留行内代码。
术语：云端线程（cloud thread）、托管聊天（hosted chat）、连接器（connector）、会话交接（handoff）、模型自主（model-discretion）、托管部署（hosted deployment）、隧道（tunnel）、插件目录（plugin directory）；ChatGPT、Codex、Codex CLI、Omarchy、OpenAI、AUR、distsystem fork、OAuth/Sign-in-with-ChatGPT、Secure MCP Tunnel、Work/Chat 模式、composer 不译；`~/.codex/config.toml`、`[mcp_servers.*]`、`~/.codex/hooks.json`、`~/.codex/sessions/`、`~/.local/share/applications/ChatGPT.desktop`、`Exec=omarchy-launch-webapp https://chatgpt.com/`、`(agent=codex, session_id)` 等保留。
粗体闭合红线核对：全页粗体句读均在闭合 ** 之外（「**MCP：有**（」「**转录**：」「**对 ai-memory 的含义：** 」等），无 `**……。**后文` 违规。

## 1. The ChatGPT desktop app (Codex host) — official | 1. ChatGPT 桌面应用（Codex 宿主）——官方 | 1-chatgpt-桌面应用codex-宿主官方
## 2. ChatGPT web/chat surfaces — connectors (remote MCP only) | 2. ChatGPT web/聊天面——连接器（仅远程 MCP） | 2-chatgpt-web聊天面连接器仅远程-mcp
## Linux status | Linux 状态 | linux-状态
## Capture / dedup notes | 捕获 / 去重注记 | 捕获--去重注记
## Sources | 来源 | 来源
