---
title: "Grok 桌面端（研究笔记）"
description: "RFC #878 的 Grok 桌面调研：本机上的「Grok desktop」是两样东西——grok.com 的浏览器 webapp 启动器与 Cursor 的原生桌面智能体 Grok Bot，xAI 官方桌面应用的状态一并记录。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/grok-desktop.md"
---


> RFC #878 的调研。本机上的「Grok desktop」是两个不同的东西，均已本地核实：(1) grok.com 的浏览器 webapp 启动器，以及 (2) **Grok Bot**，Cursor 出品的一个真正的原生桌面智能体。xAI 自己官方桌面应用的状态也一并记录。

## 1. Grok webapp 启动器（本地 `Grok.desktop`）

`~/.local/share/applications/Grok.desktop` → `Exec=omarchy-launch-webapp https://grok.com/`。这是一个 Omarchy 浏览器包装器，不是原生应用，所以除了 grok.com 自己的 web 功能之外没有可集成的东西。grok.com 的远程 MCP 支持**未核实**：没有抓取 xAI 文档，不要想当然。

## 2. Grok Bot——Cursor 的桌面智能体（原生、闭源）

`/usr/share/applications/grok-bot.desktop` → `/usr/bin/grok-bot`，pacman 包 `grok-bot-bin 0.66.0-1`（AUR；本地安装）。已核实的事实：

- **由 Cursor 分发**：AUR PKGBUILD 拉取 `https://downloads.cursor.com/grokbot/stable/<commit>/linux/x64/grok-bot_<ver>_amd64.deb`；包的 URL/keywords 都指向 cursor.com；license 为 `LicenseRef-Proprietary`；安装到 `/opt/Grok Bot`（Electron）。此前/可能代号为「sand」（`provides=sand`、`sand-*` 配置文件）。AUR：<https://aur.archlinux.org/packages/grok-bot-bin>。
- **配置主目录**：`~/.grokbot/`（asar 字符串 `.grokbot`、`.grokbot-data-root-v1`；本地核实到 `~/.grokbot/settings.json`），Electron profile 在 `~/.config/Grok Bot/`（Local Storage leveldb、sentry、`dune-reliability` telemetry、`Partitions`、`attachment-image-cache`、`plugin-logo-cache`）。
- **MCP 支持：有，内嵌**。`strings /opt/Grok Bot/resources/app.asar` 显示完整的 MCP 机制（`mcpServers`、`mcpConfigJson`、`McpServer`、`McpExec`、`McpAccount`、`mcp-app`、`McpCustomInstructions`、`mcpDisabledToolsByServerId` 等），且 `~/.grokbot/settings.json` 有 `mcpBoxServers: []`、`mcpCustomInstructions`、`mcpCustomInstructionsByServerId`、`mcpDisabledToolsByServerId` 键（为空，因为用户还没有配置过任何东西）。「Box servers」暗示 MCP 服务器跑在 Grok Bot 沙箱化的「boxes」里**未1397找到公开官方文档**（cursor.com 产品页未抓取；Grok Bot 似乎受邀请/灰度门控）。配置格式，以及支持 stdio、远程还是两者都支持**未1804核实**。若要继续推进，下一步是经应用 UI 加一条 MCP 条目，再 diff `~/.grokbot/settings.json`。
- **本地执行守护进程**：`~/.grokbot/local-exec-daemon.log`、`local-exec-supervisor.json`、`local-exec-daemon-credential.json`、`gateway-descriptor.json`。该智能体经一个受监督的守护进程在本地执行任务。只有当我们需要与它共存时这才要紧；它不是集成面。
- **没有生命周期钩子面**——既无文档也无迹象；没有转录存储的文档。会话数据似乎在云端（leveldb 只装 UI 状态）。捕获选项收缩为「模型自行决定、经 MCP 工具」，与 RFC #878 的闭源应用桶相同。

## 3. xAI 官方桌面应用

未核实。本机没有安装；没有抓取官方文档。Grok Build CLI（xAI 的编码 CLI）是*另一个*产品，ai-memory 已支持它（`install-mcp --client grok`、`install-hooks --agent grok`，仓库 [`docs/mcp-install.md`](/mcp-install/)）。任何计划里都要把两者分开。

## 开源状态

Grok Bot：**闭源**（Cursor）。没有仓库可克隆。检查过的唯一外部工件：AUR PKGBUILD + 本地二进制/asar 字符串。

## 来源

- <https://aur.archlinux.org/packages/grok-bot-bin>（PKGBUILD、cursor.com 下载 URL、评论）
- 本机：`/opt/Grok Bot/resources/app.asar`（strings）、`~/.grokbot/`、`~/.config/Grok Bot/`、`/usr/share/applications/grok-bot.desktop`
- ai-memory 仓库：[`docs/mcp-install.md`](/mcp-install/)（Grok Build CLI 一节，另一个产品）
