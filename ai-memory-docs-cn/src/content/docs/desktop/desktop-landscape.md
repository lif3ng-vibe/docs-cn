---
title: "桌面端全景：应用 × 能力（调研矩阵）"
description: "RFC #878 的调研矩阵：八类桌面应用与 CLI 在 MCP 客户端、远程 HTTP MCP、生命周期钩子、本地转录存储、插件/扩展 API、开源状态与 CLI 会话桥上各自的能力，逐应用给出出处，并总结相对 RFC 假设的变化与有序捕获机会。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/desktop-landscape.md"
---


> RFC #878 的调研（2026-10-07）。每一行都在逐应用笔记（`<app>.md`）里给出出处。「本地已核实」= 在调研用机器上从文件确认；否则以官方文档 URL 为来源。

| 应用 | MCP 客户端 | 远程 HTTP MCP | 生命周期钩子 | 本地转录存储 | 插件/扩展 API | 开源状态 | 与 CLI 的会话桥 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Claude Desktop**（Chat+Cowork+Code 三个标签页；Linux beta） | Chat 标签页：经 `claude_desktop_config.json` 的 stdio + GUI 连接器。Code 标签页：完整的 Claude Code MCP（stdio/SSE/HTTP/WS、插件） | 是（连接器 + Code 标签页 http） | **Code 标签页有**——与 CLI 使用的同一套 `~/.claude/settings.json` 钩子（从转录核实）；Chat 标签页没有；Cowork 未核实（Linux 上跑在 VM 里） | Code 标签页：`~/.claude/projects/<cwd>/<uuid>.jsonl`（本地已核实）。Cowork：自己的存储在 `local-agent-mode-sessions/` 之下。Chat：仅云端 | 插件（插件市场分发，可捆绑 MCP+钩子；桌面应用有插件浏览器）；`.mcpb` 桌面扩展——Anthropic 当前安装本地 MCP 服务器的路线（2026-10-08 复查） | 应用闭源；claude-code CLI 的分发非开源 | **有**——`/desktop`、`claude --desktop --resume <id>`（仅 macOS/x64 Windows）、Desktop 内的 `/resume`；活跃注册表 `~/.claude/sessions/<pid>.json`（`entrypoint`、`hostSessionId`、cc-socks 消息套接字）；桌面侧记录 `local_* ↔ cliSessionId` |
| **Codex 桌面端**（= ChatGPT 桌面应用，macOS/Windows/Linux） | 有——`~/.codex/config.toml` 的 `[mcp_servers.*]`（stdio + streamable HTTP + OAuth/CIMD/DCR）、设置 GUI，与 CLI/IDE 共享 | 是（一等支持） | **有（核心能力）**——`~/.codex/hooks.json`、12 个事件、信任评审；`codex app-server`（桌面应用的引擎）会触发已受信的钩子，已核实；还有一个应用内提示待确认 | `~/.codex/sessions/**/rollout-*.jsonl` + `history.jsonl`（本地已核实） | 插件（捆绑 MCP 服务器 + 钩子，`PLUGIN_ROOT`）；App Server 协议开放 | Codex 核心开源（`openai/codex`）；桌面应用闭源（Linux 依赖社区 DMG 重打包） | 无文档记载 |
| **Antigravity IDE**（Google；2.0 应用 + CLI `agy` 共享 `~/.gemini`） | 有——`~/.gemini/config/mcp_config.json` + `.agents/mcp_config.json`；`serverUrl` schema；ADC/OAuth；MCP Store GUI | 是（`serverUrl` + headers） | **有**——`.agents/hooks.json` / `~/.gemini/config/hooks.json`（PreToolUse/PostToolUse/PreInvocation/PostInvocation/Stop；payload 含 `conversationId`、`transcriptPath`、`workspacePaths`） | `~/.gemini/antigravity-ide/brain/<conversationId>/**`，含 `transcript.jsonl`（据文档） | 技能/Rules/子智能体/sidecar/插件市场 + SDK | IDE 闭源（VS Code/Windsurf fork）；CLI 闭源；Gemini CLI 是其开源前身 | 无文档记载（IDE 与 CLI 共享配置根，但 `brain/` 根不同） |
| **ChatGPT 桌面端（托管聊天一侧）** | 托管聊天：仅远程 MCP **插件**（不读本地配置） | 是（远程插件） | 无（Chat 模式） | 无本地存储（云端） | 插件（远程 MCP + UI + 事件；OAuth/SIWC） | 闭源 | 不适用 |
| **Grok webapp 启动器**（本地包装器） | 不适用（浏览器） | 未核实 | 不适用 | 不适用 | 不适用 | 不适用 | 不适用 |
| **Grok Bot**（Cursor 旗下；原生 Electron 智能体） | 有——app.asar 里的 MCP 机制（`~/.grokbot/settings.json` 的 `mcpBoxServers`）；格式/文档**未核实** | 未知 | 无 | 无文档记载的本地转录（云端 + leveldb UI 状态） | 有插件痕迹（`plugin-logo-cache`）——无文档 | 闭源（downloads.cursor.com） | 不适用 |
| **Cursor**（桌面版 3.24.9 + `cursor-agent` CLI） | 有——`~/.cursor/mcp.json` / `.cursor/mcp.json`（url 或 command） | 是 | **有**——`~/.cursor/hooks.json`、`.cursor/hooks.json`、企业/团队级；默认还会运行 `~/.claude/settings.json` 里的 Claude Code 钩子（在桌面应用里实测核实） | payload 里有 `transcript_path`；布局未核实 | 插件、技能、MCP | 闭源 | 不适用（CLI 与应用是同一个智能体的两个独立面） |
| **Zed** | 有——settings.json 的 `context_servers`（stdio + url/OAuth）；MCP 扩展；会把服务器转发给 ACP 智能体 | 是 | 无原生钩子；ACP/终端智能体自带各自的钩子 | 原生智能体会话线程存在 Zed 自己的 DB 里（脆弱）；终端/ACP 智能体用自己的存储 | 扩展 API（WASM 扩展；MCP 扩展 manifest） | **开源**（`zed-industries/zed`） | 不适用（智能体就地运行；无需桥接） |

## 相对 RFC #878 假设的要点变化（改变了什么）

1. **两个生态的捕获图景改善了：**
   - **Claude Desktop 的 Code 标签页就是 Claude Code 本身**：`~/.claude/settings.json` 里的钩子已经在捕获它（`agent=claude-code`；无文件夹会话得到一个 scratch workspace 的 cwd）。RFC #878 曾把 Claude Desktop 整体归为「无钩子/事件面」；这对 Chat 标签页成立，Cowork 则未核实。
   - **Antigravity（含 IDE）有一等生命周期钩子**，每个 payload 都带 `transcriptPath`，是 RFC 没有评估的一个完整自动捕获目标（RFC 当时把 Cursor 列为唯一带钩子的桌面目标）。
2. **Codex 如今就是 ChatGPT 桌面应用**，共享 `~/.codex` 配置：一次 `install-mcp`/`install-hooks` 写入同时服务 CLI + 桌面 + IDE 扩展（桌面应用的钩子触发还需要一次实测核实）。
3. **官方 Linux 桌面版已经存在**：Claude Desktop（beta）与 ChatGPT/Codex 应用都有，所以 ai-memory 的 `docs/mcp-install.md` 里 claude-desktop「Linux：无官方分发」的注记已过时。
4. **Grok Bot 是 Cursor 的产品**（不是 xAI 的），内嵌 MCP 支持但没有公开文档，所以对它的支持只能机会式进行，无法规划。
5. 远程/streamable-HTTP MCP 已成为 Codex/Antigravity/Zed/Claude(Code) 的常态，所以环回的 ai-memory HTTP 服务器在任何被调研的应用上都**不需要 npx 垫片**，只有旧式 Claude-Desktop-Chat 的 stdio 配置例外。

## 有序的捕获机会（无需新产品代码的自动捕获）

1. Claude Desktop Code 标签页：今天就经既有钩子工作（已核实）。
2. Codex 桌面端：其引擎在钩子受信后即触发既有 `~/.codex` 钩子（已核实）；还有一个应用内提示待确认。
3. Antigravity IDE：经既有 `~/.gemini/config/hooks.json`（需要智能体映射/`workspacePaths` 处理 + 核实）。
4. Zed：经 ACP/终端智能体自己的钩子（无需开发）。
5. Chat 标签页 / 托管 ChatGPT / Grok Bot：只能靠模型自主决定（MCP 工具）；托管 ChatGPT 还需要发布一个插件才有可能到达用户自建的服务器。
