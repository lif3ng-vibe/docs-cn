---
title: "ChatGPT 桌面端（研究笔记）"
description: "2026 年末被叫作「ChatGPT desktop」的其实是两种东西，本页两者都覆盖：同时承载托管 ChatGPT 与 Codex 的官方桌面应用（其 MCP/钩子机制详见 Codex 桌面端页），以及只有远程 MCP 插件可用的 ChatGPT web/聊天面。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/chatgpt-desktop.md"
---


> RFC #878 的调研。2026 年末被叫作「ChatGPT desktop」的其实是两种不同的东西；两者都覆盖。本地机器没有官方 ChatGPT 桌面应用。它的 `ChatGPT.desktop` 是一个 Omarchy webapp 启动器（`Exec=omarchy-launch-webapp https://chatgpt.com/`），是浏览器包装器而不是应用，所以这份调研依赖官方文档。

## 1. ChatGPT 桌面应用（Codex 宿主）——官方

截至 2026-10，OpenAI 发布了一个桌面应用，同时承载 ChatGPT（chat/Work）与 Codex（编码智能体）：「下载适用于 macOS、Windows 或 Linux 的 ChatGPT……选择 ChatGPT 或 Codex。在 ChatGPT 里，用 composer 上方的切换器选择 Chat 或 Work」（<https://developers.openai.com/codex/app>）。这个应用的全部 MCP/钩子机制见 [`codex-desktop.md`](/desktop/codex-desktop/)。概要：

- **MCP：有**（stdio + streamable HTTP），配置在 `~/.codex/config.toml` 的 `[mcp_servers.*]` 或 Settings → MCP servers；配置与 Codex CLI 及 IDE 扩展共享。
- **生命周期钩子：有**（Codex 钩子框架，`~/.codex/hooks.json`），在 Codex 一侧。钩子是否会对 Chat 模式对话触发**没有文档记载**：Chat/Work 对话是云端线程（cloud thread）形态，而钩子文档讲的是 Codex 会话/回合。把 Chat 模式的自动捕获当作不可用，把 Codex 模式的捕获当作可用（实测核实）。
- **转录**：Codex 模式会话落在 Codex 宿主的 `~/.codex/sessions/` rollout JSONL 里。Chat 模式对话是云端存储；没有文档记载的本地转录存储。

## 2. ChatGPT web/聊天面——连接器（仅远程 MCP）

- 「ChatGPT web 可以使用由插件提供的远程 MCP 支撑的工具。本地 Codex 客户端也可以直接连接 MCP 服务器……ChatGPT web 不读本地 Codex 配置文件」（<https://developers.openai.com/codex/extend/mcp>）。
- 扩展面是插件：发布到 ChatGPT 插件目录（<https://developers.openai.com/plugins>）的 MCP 服务器（+ 可选 UI、事件、技能）。认证是 OAuth/Sign-in-with-ChatGPT；托管 Chat 里没有 stdio/本地服务器。
- ChatGPT Work 的插件/连接按 workspace 管理（<https://developers.openai.com/codex/enterprise/apps-and-connectors>）。
- **对 ai-memory 的含义：** 一个 ai-memory *插件*（指向用户自建服务器的托管远程 MCP）是进入托管 ChatGPT 聊天的唯一被认可路径，这与 RFC #878 的「仅远程连接器」结论一致。托管 Chat 无法到达本地环回的 ai-memory 服务器；需要一条隧道（如 OpenAI 的「Secure MCP Tunnel」文档在 <https://developers.openai.com/api/docs/guides/secure-mcp-tunnels>）或一次托管部署。此处不再深入研究。

## Linux 状态

官方应用现已支持 Linux（<https://developers.openai.com/codex/linux/linux-app>）；历史上 Linux 用户只有 web/包装器（正如这台机器上）。AUR 的 `codex-desktop` 家族（distsystem fork）早于/平行于官方 Linux 支持；见 [`codex-desktop.md`](/desktop/codex-desktop/)。

## 捕获 / 去重注记

- Chat 模式：无钩子、无本地转录 → 只能靠模型自主（model-discretion）的 memory 工具调用（RFC #878 里的方案 (a)），除非构建一个托管插件。
- 桌面应用里的 Codex 模式：与 Codex CLI 相同的存储/会话身份（`session_id` 来自 `~/.codex/sessions/` 之下的钩子/rollout），所以 ai-memory 的 `(agent=codex, session_id)` 键控原样适用。
- 没有文档记载的 CLI↔桌面会话交接（handoff）（不像 Claude 的 `/desktop`）。

## 来源

- <https://developers.openai.com/codex/app>、<https://developers.openai.com/codex/extend/mcp>、<https://developers.openai.com/codex/linux/linux-app>、<https://developers.openai.com/plugins>、<https://developers.openai.com/api/docs/guides/secure-mcp-tunnels>
- 本地：`~/.local/share/applications/ChatGPT.desktop`（Omarchy webapp 启动器，这说明这里没装官方应用）
