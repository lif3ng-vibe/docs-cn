---
title: "Zed 桌面端（研究笔记）"
description: "RFC #878 的 Zed 调研：产品形态（三条智能体路径）、`context_servers` 的 MCP 客户端支持、无原生钩子时的捕获面与会话身份/去重结论。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/zed.md"
---


> RFC #878 的调研。Zed 是开源的（克隆到 `~/Projects/_desktop-research/zed-research`）；文档在 zed.dev。本地安装已核实（`~/.config/zed/settings.json`）。

## 产品形态

开源编辑器（Rust），带一个 Agent Panel，支持三条智能体路径（<https://zed.dev/docs/ai/mcp>）：

1. **Zed Agent**（原生、内建）
2. 经 **ACP**（Agent Client Protocol，<https://agentclientprotocol.com/>）的**外部智能体**（External Agents），如 Gemini CLI、Claude Code、codex-acp、opencode。本地核实：用户的 `~/.config/zed/settings.json` 配置了 `agent_servers`：`opencode`（`type: "registry"`）、`codex-acp`、`claude-acp`。
3. **Terminal Threads**：原生 CLI 跑在 Zed 的终端里、用它们自己的配置（所以 Zed 里的 `claude`/`codex` TUI 与该 CLI 的行为完全一致：ai-memory 钩子照常触发，按 cwd 作键）。

## MCP 客户端支持

- 配置：Zed `settings.json` 里的 **`context_servers`**（Linux `~/.config/zed/settings.json`，本地已核实；macOS `~/Library/Application Support/Zed/settings.json`，据 Zed 文档与 ai-memory 的 [`docs/mcp-install.md`](/mcp-install/#zed)）。条目：
  - 本地 stdio：`{"command", "args", "env"}`
  - 远程：`{"url", "headers"}`；没有配置 `Authorization` 头时，OAuth 流程会提示。
- GUI：Settings → AI → MCP Servers → Add Server（local/remote）。
- 扩展：MCP 服务器可以作为 Zed 扩展发布（<https://zed.dev/docs/extensions/mcp-extensions>）。
- 功能覆盖：**仅 Tools + Prompts**（「Discovery, Sampling, Elicitation 等」尚不支持）；处理 `notifications/tools/list_changed`（同一页 zed.dev/docs/ai/mcp）。
- Zed 里配置的 MCP 服务器会**经 ACP 转发给外部智能体**；外部智能体也可能读它们自己的原生 MCP 配置（配置边界记载于 <https://zed.dev/docs/ai/external-agents>）。
- 工具权限：`agent.tool_permissions.default`（`confirm`/`allow`/`deny`），逐工具规则以 `mcp:<server>:<tool>` 为键。

ai-memory 的现状：`install-mcp --client zed` 已存在（仓库 [`docs/mcp-install.md`](/mcp-install/)）；远程 HTTP 的 ai-memory 服务器正好套进 `url` 条目。

## 生命周期钩子/捕获面

- Zed 自己没有推送钩子（没有 Claude Code/Codex/Antigravity 钩子文件的对应物）。自动捕获必须来自跑在 Zed 里的智能体：
  - Terminal Threads 与 ACP 外部智能体（claude-acp / codex-acp / opencode）触发它们自己的钩子，ai-memory 经既有的逐智能体钩子集成捕获那些会话（智能体种类由 CLI 报告；会话按 cwd 作键落进项目，Zed 把 cwd 设为工作区目录）。
  - 原生 Zed Agent 没有钩子面；它的线程存在 Zed 自己的数据库里（出处：克隆里的 `crates/agent`、`crates/agent_ui`；poll/watch 导入器会跨 Zed 版本碎裂，所以它落进与 RFC #878 选项 (c) 相同的桶，只在出现需求时才做）。

## 会话身份/去重

Zed 不坐在会话路径上：会话 id 就是由底层智能体（Zed Agent / ACP 服务器 / 终端 CLI）铸出的那个。对 ACP 智能体，ai-memory 经其钩子看到智能体自己的会话 id；同一个仓库里，一个由 Zed 经 ACP 跑的 claude-acp 会话与一个终端 `claude` 会话是同一项目里的两个会话，而按 cwd 作键的项目作用域已经正确合并它们。没有发现任何 Zed 特有的去重工作要做。

## 开源状态

开源：github.com/zed-industries/zed（浅克隆，用于 crate 布局：`crates/agent`、`crates/agent_servers`、`crates/agent_settings`、`crates/language_extension` 等）。

## 来源

- <https://zed.dev/docs/ai/mcp>、<https://zed.dev/docs/ai/external-agents>、<https://zed.dev/docs/extensions/mcp-extensions>、<https://agentclientprotocol.com/>
- 本机：`~/.config/zed/settings.json`（`agent_servers` 带 opencode / codex-acp / claude-acp）、`/usr/share/applications/dev.zed.Zed.desktop`
- 克隆：`~/Projects/_desktop-research/zed-research`
