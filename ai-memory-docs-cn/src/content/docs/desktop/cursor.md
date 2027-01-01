---
title: "Cursor 桌面端（研究笔记）"
description: "RFC #878 的 Cursor 桌面端调研：产品形态、钩子文件的优先级与运行面、默认加载 Claude Code 钩子的实机核验、MCP 配置，以及一次真实桌面会话的回放结果。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/cursor.md"
---


> 2026-10-08 加入 RFC #878 调研。对照 Cursor 官方文档与本机安装核实（AUR 的 `cursor-bin` 3.24.9，Electron 42；`cursor-agent` CLI 2026.10.01）。闭源。

## 产品形态

一款源自 VS Code 的编辑器，其智能体（「Agent Chat」/Composer）经捆绑扩展（`cursor-agent-exec`、`cursor-agent-host`）在应用内运行。同一个智能体也可在终端里以 `cursor agent`（来自桌面端的 `cursor` 启动器）与独立的 `cursor-agent` CLI 使用。配置与智能体数据住在 `~/.cursor/`（`projects/<workspace>/`、`plugins/`、`skills-cursor/`、`cli-config.json`）；Electron profile 是 `~/.config/Cursor/`。

ai-memory 已支持 Cursor：`install-mcp --client cursor`（`~/.cursor/mcp.json` 或 `.cursor/mcp.json`）与 `install-hooks --agent cursor`（`~/.cursor/hooks.json`，扁平的 `{"version": 1, "hooks": {...}}` schema）；见 [`docs/mcp-install.md`](/mcp-install/#cursor)。

## 生命周期钩子——哪些文件在哪里运行

据 <https://cursor.com/docs/hooks>（2026-10-08 抓取）：

- 来源（优先级从高到低）：企业级（Linux 上 `/etc/cursor/hooks.json`）、团队（dashboard，仅 Enterprise）、项目 `.cursor/hooks.json`、用户 `~/.cursor/hooks.json`。
- 桌面端智能体运行全部四层；CLI 运行项目与用户钩子；云端/后台智能体运行项目、团队与企业钩子（不运行用户钩子），并推迟 `sessionStart`/`sessionEnd`。
- 事件：`sessionStart`、`sessionEnd`、`beforeSubmitPrompt`、`preToolUse`、`postToolUse`、`postToolUseFailure`，shell、MCP 与文件的 before/after 对，`subagentStart`/`subagentStop`、`preCompact`、`stop`、`afterAgentResponse`、`afterAgentThought`，tab 钩子与 `workspaceOpen`。基础 payload：`conversation_id`、`generation_id`、`model`、`model_id`、`workspace_roots[]`、`user_email`、`transcript_path`、`hook_event_name`、`cursor_version`。
- 命令钩子 fail open（exit 2 才阻断；`failClosed: true` 可退出这一行为）。`sessionStart` 与 `sessionEnd` 是即发即忘（fire-and-forget）；`sessionEnd` 报告 `completed`、`aborted`、`error`、`window_close` 或 `user_close`。

**Claude Code 钩子默认也会运行**。据 <https://cursor.com/docs/reference/third-party-hooks>，Cursor 加载 `.claude/settings.local.json`、`.claude/settings.json` 与 `~/.claude/settings.json`（设置项：Agents → Third-Party Imports，默认开启），映射 `PreToolUse`、`PostToolUse`、`UserPromptSubmit`（→ `beforeSubmitPrompt`）、`Stop`、`SubagentStop`、`SessionStart`、`SessionEnd` 与 `PreCompact`，并运行来自每个来源的每个匹配钩子。该页没有说明哪些入口会加载它们。

**实机核验**：运行中的桌面应用在启动时、任何会话之前执行了操作者 `~/.claude/settings.json` 的 ai-memory `SessionStart` 钩子，payload 用的是 Cursor 的而非 Claude 的（`conversation_id` 与 `session_id` 均为 `"empty-state-draft"`、`composer_mode: "agent"`、`is_background_agent: false`、`cursor_version: "3.24.9"`、空的 `workspace_roots`、null 的 `transcript_path` 与 `user_email`）。该钩子以 `--agent claude-code` 运行、无 `cwd`；服务器把带 `cursor_version` 的 payload 改标为 `cursor`（`crates/ai-memory-hooks/src/payload.rs` 的 `agent_from_payload`），而 #721 的去重只在 Cursor 自己的 ai-memory 钩子也已安装时才丢掉这份拷贝。

## MCP

`~/.cursor/mcp.json`（用户）与 `.cursor/mcp.json`（项目）；HTTP/SSE 用 `url`，stdio 用 `command`/`args`（<https://cursor.com/docs/mcp>）。在空窗口里，应用只加载了它的内建服务器（`cursor-app-control`、`cursor-ide-browser`、`cursor-origin`、`cursor-subscriptions`），没有加载操作者 `~/.claude.json` 里的 `ai-memory` 与 `blender` 服务器：第三方导入把 Claude 钩子带了进来，但至少在那里，没有把 Claude MCP 服务器带进来。

## 一次真实的桌面会话（2026-10-08 核实）

在桌面应用的空窗口里跑了两段会话（「run ls then say OK」）。经操作者的 Claude Code 钩子，Cursor 交付了：

- 每段会话：先是 `sessionStart`，然后 `beforeSubmitPrompt`（发给 Claude 的 `UserPromptSubmit` 钩子），智能体运行时再有 `preToolUse`/`postToolUse` 与 `stop`；窗口保持打开期间没有 `sessionEnd`；
- 在 Cursor 自己字段之上的 Claude 兼容字段：`session_id`（等于 `conversation_id`）、`prompt` 与 `attachments`、`tool_name`（`"Shell"`）、`tool_input`（`{"command": "ls", "cwd": "", "timeout": 30000}`）、`tool_output`（一个 JSON 字符串，不是 Claude 的 `tool_response`）、`tool_use_id`、`duration`，以及 `stop` 上的 `status`、`loop_count` 与 token 计数；`hook_event_name` 保留 Cursor 的名字（`beforeSubmitPrompt`、`preToolUse`）；
- 空窗口里 `cwd` 为 `""`、`workspace_roots` 为 `[]`，`transcript_path` 只在 `stop` 上出现：`~/.cursor/projects/<workspace-slug>/agent-transcripts/<id>/<id>.jsonl`（这里是 `empty-window`），一份 `role: user|assistant` 消息的 JSONL，带 `tool_use` 块与 `turn_ended` 标记。被方案拒绝的一段会话（free plan 上的某个具名模型）只记录了 `turn_ended: error`，没有触发任何工具或 stop 钩子。

对着一台 scratch 服务器回放，两段会话都成为 `default/scratch`（无 cwd）里的 `cursor` 会话、提示词被捕获，但**工具事件以空正文与通用标题 `pre-tool-use`/`post-tool-use` 入库**，而本会话回放到同一台服务器的 Claude Code 工具事件拿到了捕获策略摘要（`tool non-file`）。给 Cursor 事件一个真实的 `cwd` 并没有改变它，且 `Shell` 被归类为非文件工具，所以两者都不是原因；剩下的差异是 `tool_output` 而非 `tool_response`、camelCase 的 `hook_event_name`、以及没有 `cwd` 查询参数。原因也不是它们：Cursor 不在工具捕获智能体清单里（`crates/ai-memory-hooks/src/payload.rs` 的 `closed_tool_agent`，外加捕获策略的名字/输入映射），所以它的工具事件落进了遗留路径。已在 2.6.3 修复（8bb89e28）；Cursor 工具事件现在拿到与 Claude Code 相同的同族标题与输出摘要。

## 开放问题（实测）

1. 原生 `.cursor/hooks.json` 的 payload（目前只观察到 Claude 格式的拷贝），以及打开一个工作区文件夹之后会话拿到的 `cwd`。这需要在探测工作区里发一条提示词。
2. ~~`empty-state-draft` 会话启动在服务器上做了什么。~~ 已于 2026-10-08 把暂存（spool）的事件回放到一台 scratch 服务器上测得：它在 `default/scratch` 项目里创建一个无 `cwd` 的 `cursor` 会话，之后每次启动（新的摄取键（ingest key）、同一个占位 id）都给该会话再加一条 `session-start` 观察（observation）。这只是添乱，不丢东西；要不要丢弃它是产品决策。
3. `cursor-agent` CLI 是否加载 Claude 格式的钩子（这里需要先 `cursor-agent login`）。
4. 工作区窗口是否导入 Claude MCP 服务器。
5. ~~为什么 Cursor 工具事件以空正文入库。~~ 已在 2.6.3 修复（上文）。
