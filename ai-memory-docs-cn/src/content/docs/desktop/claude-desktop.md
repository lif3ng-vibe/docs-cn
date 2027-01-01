---
title: "Claude Desktop（研究笔记）"
description: "对 Claude Desktop 的逐项核实：三标签页产品形态（Linux beta 为官方 beta）、两套彼此独立的 MCP 面、生命周期钩子与捕获面（Code 标签页今天已可捕获）、CLI↔桌面会话桥的实证机制，以及开源状态与来源。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/claude-desktop.md"
---


> RFC #878 的调研。对照官方文档与调研机器上的本地 Linux 安装（Omarchy/Arch，`~/.config/Claude`）核实。闭源。下述事实均以 URL 或本机上找到的本地路径作为引注。

## 产品形态（截至 2026-10）

一个 Electron 应用、三个标签页：**Chat**（claude.ai 消费者聊天）**C423owork**（长时间运行的智能体工作 / Dispatch）**C451ode**（Claude Code 会话）。官方支持 macOS 与 Windows**L484inux 是官方 beta**（仅 Ubuntu 22.04+ 与 Debian 12+ 的 apt/.deb；其他发行版被指向 CLI；见 <https://code.claude.com/docs/en/desktop>、<https://code.claude.com/docs/en/desktop-linux>）。Linux 上，Cowork 在应用自托管的一台 QEMU/KVM 虚拟机里运行任务。本地机器跑的是 Linux 版（`/usr/share/applications/com.anthropic.Claude.desktop`，Electron profile 在 `~/.config/Claude/`）。

**Code 标签页运行与 CLI 相同的 Claude Code 引擎**：「Desktop 用图形界面运行同一底层引擎……它们经 CLAUDE.md 文件共享配置与项目记忆」，以及「桌面应用读与 CLI 相同的 settings 文件」（<https://code.claude.com/docs/en/desktop>）。

桌面应用随附并自动管理自己的一份 Claude Code CLI 副本：`~/.config/Claude/claude-code/2.1.280/claude`（+ `.payload`、`.verified` 标记文件），本地已找到。

## MCP 客户端支持

两个彼此独立的 MCP 面：

1. **Chat 标签页（消费者应用）**：经经典配置文件 `claude_desktop_config.json` 的 `mcpServers` 键配本地 stdio MCP 服务器，另加应用内配置的远程 HTTPS 连接器（「Connectors」）。配置路径：
   - macOS：`~/Library/Application Support/Claude/claude_desktop_config.json`
   - Windows：`%APPDATA%\Claude\claude_desktop_config.json`（或 MSIX AppContainer 路径；ai-memory 的 `install-mcp --client claude-desktop` 已能同时检测两者）
   - Linux：`~/.config/Claude/claude_desktop_config.json`（**本地已核实**；文件存在且带一个 `preferences` 对象，所以 Linux beta 复用同一个文件）。`docs/mcp-install.md` 有记录，`install-mcp --client claude-desktop` 在 Linux 上写它。
   - 来源：<https://modelcontextprotocol.io/quickstart/user>（mac/win 路径）、本地文件检查、ai-memory `docs/mcp-install.md`。
   - 本地 MCP 日志：`~/Library/Logs/Claude/mcp*.log`（macOS）、`%APPDATA%\Claude\logs`（Windows），同一来源。
2. **Code 标签页（Claude Code 宿主）**：与 CLI 使用的相同 MCP 配置：`~/.claude.json`（本地/用户作用域）、`.mcp.json`（项目作用域）、settings 文件，以及**插件**（插件可捆绑 MCP 服务器 + 钩子；桌面应用有插件浏览器）。提示词「+」菜单里的连接器是「带图形化设置流程的 MCP 服务器」（<https://code.claude.com/docs/en/desktop#connect-external-tools>）。传输：stdio、SSE、HTTP（streamable）、WebSocket，以及只留给宿主应用（如桌面应用）使用的 SDK 专用进程内 `type: "sdk"`（<https://code.claude.com/docs/en/mcp>）。

逐会话的远程 MCP 服务器也出现在桌面会话状态里：`~/.config/Claude/claude-code-sessions/<account>/<org>/local_*.json` 含一个 `remoteMcpServersConfig` 列表（本地已核实；两个远程服务器，含 Anthropic 自己的 Docs MCP）。

**桌面扩展（`.mcpb`）是当前主推**：Anthropic 的支持文章把它们呈现为在 Claude Desktop（含 Linux）安装本地 MCP 服务器的主要方式（<https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop>，2026-10-08 复查，见 `verification-2026-10.md`）。插件是 Code 标签页的扩展面。

## 生命周期钩子 / 捕获面

- **Chat/Cowork 标签页没有推送钩子**。消费者聊天对话的捕获仍是模型自主（model-discretion）（memory 工具调用），与 RFC #878 的结论一致。
- **Code 标签页就是完整的 Claude Code**，它读用户的 `~/.claude/settings.json`，而 ai-memory 的钩子已经装在那里（本地核实：`hooks.SessionStart` → `ai-memory ... hook --event session-start --agent claude-code ...`）。因此 **ai-memory 今天就已经在捕获桌面 Code 会话**，键为 `agent=claude-code`、`session_id=<CLI UUID>`、`cwd=<session workspace>`。
- 不带项目文件夹启动的 Code 标签页会话，在逐会话的 scratch workspace 里运行：`~/.config/Claude/scratch-workspaces/<account>/<org>/scratch-<date>-<hex>/`（本地核实），它们在 `~/.claude/projects/` 里显示为普通的逐目录项目（核实：多个 `-home-...-Claude-scratch-workspaces-...` 项目目录）。它们的桌面记录在 `claude-code-sessions/` 之下，带 `envScopeId: builtin_local` 与 `scratchOfferFolder: true`；本文早先的版本把它们归给 Cowork，而 Cowork 的存储在 `~/.config/Claude/local-agent-mode-sessions/` 之下。Cowork 从未在这台机器上运行过（其 VM 镜像从未下载），所以它的捕获未核实。
- 消费者聊天转录是**云端存储**；Chat 标签页没有稳定的本地转录存储。Code 标签页转录就是标准的 `~/.claude/projects/<munged-cwd>/<session-uuid>.jsonl` 文件。

## 会话桥（CLI ↔ Desktop）——已核实的机制

用户报告「桌面应用接住 CLI 会话，聊天在两边继续」是真的，且在这台机器上可观察。机制，来自本地工件：

1. **每个运行中的 `claude` 进程都在 `~/.claude/sessions/<pid>.json` 注册一个活跃描述符**（本地核实）。字段包括：
   - `sessionId`：Claude Code 会话 UUID
   - 桌面拉起时为 `entrypoint: "claude-desktop"`
   - `hostSessionId: "local_<uuid>"`：桌面应用自己的会话 id
   - `cwd`、`version`、`peerProtocol`、`peerFeatures`（`notify_idle`、`reply_across_default_dirs`、`artifact_yield`）
   - `messagingSocketPath: /run/user/<uid>/cc-socks/<pid>.sock`：桌面与 CLI 对端之间跨面消息传递用的 Unix 套接字。
2. **桌面侧会话记录**位于 `~/.config/Claude/claude-code-sessions/<account>/<org>/local_<uuid>.json`（本地核实），携带联结键：
   - `sessionId: "local_<uuid>"`（桌面 id）
   - `cliSessionId: "<CLI session UUID>"`：**与 `~/.claude/projects/.../<uuid>.jsonl` 转录相同的 UUID**
   - 另有 `cwd`、`originCwd`、`model`、`permissionMode`、`title`、`remoteMcpServersConfig` 与时间戳。
3. **显式移动**：CLI 内的 `/desktop` 「保存你的会话并在桌面应用里打开它，然后退出 CLI」；从 shell 里，`claude --desktop [--continue | --resume <session-id>]` 在 Desktop 中打开一个既有 CLI 会话，且**会话保持其 ID**（<https://code.claude.com/docs/en/desktop#coming-from-the-cli>）。两者都只为 macOS 与 x64 Windows 写了文档；在任何平台上，本地 Desktop 会话内的 `/resume` 都会从这台计算机接续一个 CLI 会话，同样继续同一个会话。
4. **Deep link**：`claude-cli://` URL scheme 由 `~/.local/share/applications/claude-code-url-handler.desktop` 处理 → `claude --handle-uri %u`（本地核实）。其他应用就是这样把一个会话交给 Claude Code 的。
5. 桌面的「跨会话工作」面只看到桌面应用自己运行的会话（本地/SSH/WSL），**不包括**终端 CLI 或 VS Code 扩展会话；跨会话消息传递还能额外到达终端 Claude Code 会话（同一文档）。

### ai-memory 的 `(agent, session_id)` 键看到什么

- 一个桌面 Code 会话与其来源 CLI 会话（经 `--resume`/`/desktop`）是**同一个会话 id**，所以捕获自然去重。
- 不带文件夹启动的桌面 Code 会话是一个*新* CLI 会话（新 UUID），其 cwd 是一个全新的 scratch workspace；ai-memory 把它看作 claude-code 会话，落在由 scratch 路径派生的自动命名项目里。Cowork 会话是另一个独立、未核实的情形（见上文）。桌面↔CLI 映射（`local_* ↔ cliSessionId`）在磁盘上可得，如果我们哪天想联结或重贴桌面起源会话的标签（见 `capture-and-dedup.md`）。
- `~/.claude/sessions/<pid>.json` 里的 `entrypoint: "claude-desktop"` 标记是事后区分桌面拉起会话的可靠方式，但仅在进程存活期间；它是瞬态的（按 pid 键控），不是归档数据。

## 开源状态

- Claude Desktop 应用：**闭源**（Electron）。
- Claude Code CLI：经 npm/`~/.local/bin/claude` 分发；GitHub 仓库 `anthropics/claude-code` 托管文档/issues，不是完整开源。桌面应用随附的副本（`~/.config/Claude/claude-code/2.1.280/claude`）是同一分发。

## 来源

- <https://code.claude.com/docs/en/desktop>（桌面应用参考、CLI 对比、`/desktop`、settings 共享）
- <https://code.claude.com/docs/en/mcp>（Claude Code MCP 参考）
- <https://modelcontextprotocol.io/quickstart/user>（claude_desktop_config 路径、mcp 日志）
- <https://code.claude.com/docs/en/desktop-linux>（Linux beta）
- 本地：`~/.config/Claude/`（配置、会话、scratch workspace、随附 CLI）、`~/.claude/sessions/`、`~/.claude/projects/`、`~/.local/share/applications/claude-code-url-handler.desktop`
- ai-memory 仓库：`docs/mcp-install.md`（claude-desktop 一节）、RFC #878。
