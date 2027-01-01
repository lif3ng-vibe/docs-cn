---
title: "Codex 桌面端（ChatGPT 桌面应用，研究笔记）"
description: "对 Codex 桌面端（即 ChatGPT 桌面应用）的核实：与 CLI 共享 `~/.codex` 的 MCP 配置、核心内置的 Claude-Code 式生命周期钩子（含 app-server 实测）、rollout 转录存储、没有 CLI↔桌面会话桥，以及开源状态与来源。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/codex-desktop.md"
---


> RFC #878 的调研。对照官方文档、开源 CLI 仓库（克隆到 `~/Projects/_desktop-research/codex-research`）、Linux 重打包项目（克隆到 `~/Projects/_desktop-research/codex-desktop-linux-research`）与本地安装核实。

## 产品形态（截至 2026-10）

OpenAI 已把 Codex 并进 **ChatGPT 桌面应用**：「下载适用于 macOS、Windows 或 Linux 的 ChatGPT……选择 ChatGPT 或 Codex」（<https://developers.openai.com/codex/app>）。官方支持 macOS、Windows 与 Linux（文档见 <https://developers.openai.com/codex/linux/linux-app>）。该应用是 Electron；本地机器跑的是社区 Linux 重打包 `codex-desktop-linux`（AUR `codex-desktop-linux` / 最初为 `ilysenko/codex-desktop-linux`，此处以 `distsystem` fork 维护），它把上游 macOS 的 `Codex.dmg` 转成 Linux 的 .deb/.rpm/pacman 包。应用本身闭源；包装器开源。

本地工件：`/usr/share/applications/codex-desktop.desktop`（`Exec=... /usr/bin/codex-desktop`）、Electron profile 在 `~/.config/Codex`（release）与 `~/.config/Codex (Dev)`（dev 构建），`~/.config/codex-desktop` 只装着 `electron-flags.conf`。

桌面应用驱动与 CLI 相同的 Codex 核心。开源仓库里有 `codex-rs/app-server`、`app-server-protocol`、`app-server-daemon`、`app-server-transport` crates（`~/Projects/_desktop-research/codex-research/codex-rs/`），<https://developers.openai.com/codex/app-server> 的文档描述 App Server 协议；<https://developers.openai.com/siwc/token-sharing-open-source/codex-app-server> 记录了如何对着 ChatGPT plan 运行你自己的 app-server。

## MCP 客户端支持——与 CLI 共享配置

「ChatGPT 桌面应用、Codex CLI 与 IDE 扩展都支持 MCP 服务器，并为同一个 Codex 宿主共享 MCP 配置」（<https://developers.openai.com/codex/extend/mcp>）：

- 配置文件：`~/.codex/config.toml` 的 `[mcp_servers.<name>]` 表；项目作用域 `.codex/config.toml`（仅受信项目）。本地核实：`~/.codex/config.toml` 已含 `[mcp_servers.ai-memory] url = "http://192.168.0.90:49374/mcp"`（远程 streamable HTTP，桌面应用无需 Node/npx 即可用）。
- 桌面应用 GUI：Settings → MCP servers → Add server（STDIO 或 Streamable HTTP）；composer 里的 `/mcp` 列出服务器。
- CLI：`codex mcp add <name> -- <command>` / `codex mcp list`。
- 传输：stdio（command/args/env/cwd/env_vars）与 streamable HTTP（`url`、`bearer_token_env_var`、`http_headers`、`env_http_headers`、`http_headers_helper`），OAuth 含 CIMD/DCR 与 ChatGPT 会话认证。ai-memory 的环回 HTTP + 可选 bearer token 直接对应上这套机制。
- 服务器的 `instructions` 字段被读作服务器级指引（前 512 字符要保持自含）。这对 ai-memory 的工具路由指引在 Codex 里如何浮现很重要。

## 生命周期钩子——核心内置的完整 Claude-Code 式模型

Codex 有一个原生的生命周期钩子框架（<https://developers.openai.com/codex/hooks>），已在源码里确认（`codex-rs/hooks/`、事件 `user_prompt_submit.rs`、`declarations.rs`）：

- 事件：`SessionStart`、`SessionEnd`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PermissionRequest`、`PreCompact`、`PostCompact`、`SubagentStart`、`SubagentStop`、`Stop`、`Interrupt`。
- 配置：`~/.codex/hooks.json`（或 `config.toml` 里的内联 `[hooks]`）、仓库 `<repo>/.codex/hooks.json`、插件捆绑的钩子。本地核实：ai-memory 已经写入 `~/.codex/hooks.json`，带 SessionStart/UserPromptSubmit/PreToolUse/PostToolUse 命令钩子，调用 `ai-memory hook --event ... --agent codex --server-url ...`。
- 钩子 stdin 含 `session_id`、`transcript_path`、`cwd`、`hook_event_name` 与 `model`，ai-memory 捕获需要的一切都在其中。
- 信任评审：非托管钩子必须受信一次（TUI 里的 `/hooks`）；信任按钩子的哈希记录。
- 处理器可以是 `command` 或 `mcp_tool`（一个生命周期事件可以调用已连接 MCP 服务器上的工具，这是未来可能的捕获路径）。

**2026-10-08 已核实（见 `verification-2026-10.md`）**：桌面应用以 `CODEX_HOME=~/.codex` 从 `PATH` 上的 `codex` 拉起 `codex app-server`，且 app-server 在钩子受信后运行与 TUI 相同的钩子。未受信或被改动的钩子被静默跳过，信任按钩子内容（事件、matcher、处理器）记录，所以改动一个已安装的钩子命令需要重新受信。`SessionEnd` 在线程被归档或 app-server 干净关闭时触发，而不是在客户端取消订阅时。钩子 payload 不说会话由哪个客户端启动；rollout 的 `session_meta.originator` 说。带着 ai-memory 钩子在桌面应用里跑一条提示词的实测还没做过。

## 转录存储

`~/.codex/sessions/YYYY/MM/DD/rollout-*-<session-uuid>.jsonl`（本地核实），另加 `~/.codex/history.jsonl`（按 `session_id` 键控的提示词历史）。CLI 与（预期中的）桌面会话共享这个存储，因为桌面应用就是同一个 Codex 宿主。

## 会话桥

没有文档记载与 Claude 的 `/desktop` 等价的 CLI↔桌面桥。CLI 与桌面是在同一宿主配置之上的两个独立对话列表；ChatGPT web/移动端/云端面在云端，不读本地配置（「ChatGPT web 不读本地 Codex 配置文件」，<https://developers.openai.com/codex/extend/mcp>，web 一节）。`dots`（持久智能体）由云端编排；dots 的企业钩子是远程 MCP 钩子，不是本地命令钩子。

## 开源状态

- `openai/codex`（Apache-2.0）：CLI + `codex-rs` 核心、hooks crate、codex-mcp 与 app-server crates 都开源。
- ChatGPT/Codex 桌面应用：闭源（Electron）；Linux 构建只能经社区 DMG 转换项目（`ilysenko/codex-desktop-linux`，此处由 `distsystem` 打包）。

## 来源

- <https://developers.openai.com/codex/app>、<https://developers.openai.com/codex/extend/mcp>、<https://developers.openai.com/codex/hooks>、<https://developers.openai.com/codex/linux/linux-app>、<https://developers.openai.com/codex/app-server>
- 克隆：`~/Projects/_desktop-research/codex-research`（openai/codex @ 5a31401，2026-10-07）、`~/Projects/_desktop-research/codex-desktop-linux-research`
- 本地：`~/.codex/{config.toml,hooks.json,sessions/,history.jsonl}`、`~/.config/Codex/`、`~/.config/'Codex (Dev)'/`、`/usr/share/applications/codex-desktop.desktop`（pacman `codex-desktop-linux 26.707.31428`）
