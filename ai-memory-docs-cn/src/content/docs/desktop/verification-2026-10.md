---
title: "2026-10 验证报告"
description: "RFC #878 桌面调研的实机验证记录：Codex desktop 引擎与信任模型、Antigravity CLI 钩子时序、Claude Desktop 的 Code 标签页与 Cowork 状态、Cursor 的默认 Claude 钩子加载，逐项于 2026-10-08 观察。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/verification-2026-10.md"
---


> 本目录 RFC #878 调研笔记的后续。下面每一条发现都在 2026-10-08 当天于调研机（Omarchy/Arch，Linux）上观察到，或从当天的现行官方文档读得。实验在 scratch 目录里、用 scratch `CODEX_HOME` 与工作区级钩子文件进行；操作者的全局智能体配置从未被改动。本目录的笔记与这些发现相矛盾之处已据此更正。

版本：Claude Desktop 2.9939.4（捆绑 Claude Code 2.1.280）、Codex desktop 26.707.31428（社区 Linux 构建）驱动 Codex CLI 0.156.0、Antigravity CLI（`agy`）1.3.0、Antigravity IDE 2.5.5、Cursor 3.24.9。

## Codex 桌面端

**这个应用如何运行 Codex**。运行中应用的进程树显示 `codex -c features.code_mode_host=true app-server --remote-control --analytics-default-enabled`，由 Electron 派生。二进制是 `PATH` 上找到的 `codex`（这里是 Codex CLI 0.156.0），且启动器导出 `CODEX_HOME=$HOME/.codex`（除非它已被设置）（`/opt/codex-desktop/start.sh`）。因此桌面应用与 CLI 共享同一份配置、钩子文件、信任状态与会话存储。

**钩子在 `app-server` 下触发**。一个带六事件记录器 `hooks.json` 的 scratch `CODEX_HOME`，经 stdio 用 app-server 协议（`initialize`、`hooks/list`、`thread/start`、`turn/start`）驱动：

| 运行 | 结果 |
| --- | --- |
| 钩子不受信任 | `hooks/list` 报告 `trustStatus: untrusted`；没有任何钩子运行，没有 `hook/started` 通知，也没有任何东西告诉用户 |
| 钩子受信任（`[hooks.state."<path>:<event>:0:0"] trusted_hash = "<currentHash>"`） | `SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`Stop` 运行，各自带 `hook/started` 与 `hook/completed` 通知 |

payload 键与 CLI 一致：`session_id`、`transcript_path`、`cwd`、`hook_event_name`、`model`、`permission_mode`，外加 `SessionStart` 上的 `source`（`startup`）、`UserPromptSubmit` 上的 `prompt` 与 `turn_id`、工具事件上的 `tool_name`、`tool_input`、`tool_use_id`（调用之后还有 `tool_response`）、`Stop` 上的 `last_assistant_message`。payload 里没有任何东西标识桌面应用；客户端名只到达 rollout 的 `session_meta.originator`（客户端作为 `clientInfo.name` 发送的任何东西）。

**`SessionEnd` 的时机**。`thread/unsubscribe` 不触发它。`thread/archive` 立即触发它；干净的 app-server 关停会为一个仍然打开的 thread 触发它。因此在桌面应用里，一段保持打开的会话只在它被归档或应用退出时才拿到 `SessionEnd`。

**信任按内容而不按文件作键**。Codex 对一条钩子的事件、matcher 与 handler 做哈希（`codex-rs/hooks/src/engine/discovery.rs` 的 `hook_hash`）；路径只是给状态条目命名。把操作者恢复出的 `~/.codex/hooks.json` 内容装进一个 scratch home，并把报告的 `currentHash` 值与操作者存储的 `trusted_hash` 值相比较，显示全部七条 ai-memory 钩子都是受信任的。对钩子命令的任何改动（新的二进制路径、数据目录或服务器 URL）都会让它变成 `modified`，Codex 随后无声跳过它、不告诉用户，直到它重新受信任。

**本机上的用量**。桌面应用没有在 `~/.codex/sessions` 下创建任何 rollout（originator 是 `codex-tui`、`codex_cli_rs`、`codex_exec`），所以这里还没有跑过任何桌面会话。

## Antigravity

**CLI 钩子，用 `agy` 1.3.0 核实**（工作区 `.agents/hooks.json` 记录器、`agy -p` 与文档记载的 stream-json 输入 `{"event":"user","message":{"content":"…"}}`，同一进程跑两个回合）：

- 工作区钩子文件被遵守，没有信任提示。
- 每个用户回合的事件：`PreInvocation` →（`PreToolUse` → `PostToolUse`）* → `PostInvocation`，每次模型调用重复，然后 `Stop`（`terminationReason: NO_TOOL_CALL`、`fullyIdle: true`）。没有提示词事件，也没有会话开始或结束事件，正如文档所说。
- **`invocationNum` 在同一会话内的每个用户回合都从 0 重启**，且 `executionNum` 在两个回合上都是 0。因此 `invocationNum == 0` 标记的是一个用户回合，不是一次新会话。ai-memory 把该事件映射到 SessionStart（`crates/ai-memory-cli/src/commands/hook.rs` 的 `should_process_hook_event`），所以它每个回合都发送 session-start 并取回交接。简报与画像摘要（profile digest）有各自的一次每会话标记。已在 #1306 解决：只有会话（按 `conversationId`）的第一个回合映射到 SessionStart。
- **不带 `decision` 的 `PreToolUse` 回复会拒绝该工具**。一台打印 `{}` 的记录器让转录记下 `tool call denied by pre-tool hook`，且 `PostToolUse` 从未触发。ai-memory 的 shell 与原生钩子都打印 `{"decision": "allow"}`，不受影响。
- `PostToolUse` 携带 `toolCall {name, args}`、`stepIdx` 与 `error`，不带工具的输出（ai-memory 从 `.system_generated/steps/<stepIdx>/output.txt` 读它，#966）。
- `transcriptPath` 指向 `~/.gemini/antigravity-cli/brain/<conversationId>/.system_generated/logs/transcript_full.jsonl`；`transcript.jsonl` 在它旁边。文档只提到 `transcript.jsonl`。两者都以一条 `USER_INPUT` 步骤开头，其 `content` 把提示词装在 `<USER_REQUEST>` 标签里，print 模式下也是如此。
- print 模式不写 `~/.gemini/antigravity-cli/history.jsonl` 行；转录里确实有提示词，托管导出如今把它用作 print 模式回退（#1605）。
- 会话状态逐会话保存在 `~/.gemini/antigravity-cli/conversations/<id>.db`，旁边是 `brain/<id>/`、`annotations/<id>.pbtxt` 与 `presence/<id>.lock`。

**IDE：未核实**。`~/.gemini/antigravity-ide/brain` 与 `conversations` 为空：IDE 智能体从未在本机上跑过，且 IDE 没有无头聊天命令。文档说 IDE 读 `~/.gemini/config/hooks.json` 与 `.agents/hooks.json`；在一个带记录器 `.agents/hooks.json` 的工作区里发一条交互提示词即可确认它，且不触碰全局配置。

## Claude Desktop

**Linux 状态（官方文档）**。仅有面向 Debian 系发行版的 beta（Ubuntu 22.04+、Debian 12+）；其他发行版被指向 CLI。Linux 上的 Cowork 在应用托管的一个 QEMU/KVM 虚拟机里跑任务。Linux beta 不含：computer use、听写、Fedora/RHEL。`/desktop` 与 `claude --desktop` 只为 macOS 与 x64 Windows 记载。（<https://code.claude.com/docs/en/desktop-linux>、<https://code.claude.com/docs/en/desktop>）

**Code 标签页会话运行用户的钩子**。`~/.claude/projects` 下每份 Claude Code 转录都按 `entrypoint` 分类了。带 `entrypoint: claude-desktop` 的三份（Claude Code 2.1.280，2026-10-02 到 10-04）带有来自 `~/.claude/settings.json` ai-memory 钩子的 `SessionStart:startup` 与 `PreToolUse:Bash` 的 `hook_success` 附件，以及一条加入 `ai-memory` 服务器的 `mcp_instructions_delta`。

**scratch 工作区是 Code 标签页会话，不是 Cowork**。那三份会话跑在 `~/.config/Claude/scratch-workspaces/<account>/<org>/scratch-<date>-<hex>/`。它们的桌面记录在 `~/.config/Claude/claude-code-sessions/` 之下，带 `envScopeId: builtin_local` 与 `scratchOfferFolder: true`：一个没带项目文件夹就启动的 Code 会话。Cowork 把自己的存储放在 `~/.config/Claude/local-agent-mode-sessions/`。

**Cowork 从未在这里跑过**。`~/.config/Claude/logs/cowork_vm_node.log` 报告 VM 镜像缺失（`rootfs.img`、`vmlinuz`、`initrd`），所以没有关于 Cowork 内钩子或 MCP 的本地证据。

**Chat 标签页**。Linux 上存在 `~/.config/Claude/claude_desktop_config.json` 且不含 `mcpServers`；`~/.config/Claude/logs/mcp.log` 为空。Anthropic 的文档说定义在那里的服务器会同时到达 Chat 表面与本地 Code 标签页会话，且名字冲突时 Code 标签页优先用那份定义。Anthropic 的支持文章如今把 `.mcpb` 桌面扩展呈现为安装本地 MCP 服务器的主要方式（它提到用 Linux keychain 存这些服务器的密钥），这解决了 [`claude-desktop.md`](/desktop/claude-desktop/) 里悬而未决的 `.mcpb` 问题。

`install-mcp --client claude-desktop` 在 Linux 上拒绝猜测路径，需要 `--config-file ~/.config/Claude/claude_desktop_config.json`。

## Cursor（同日补充；细节见 `cursor.md`）

- 运行中的桌面应用在启动时、任何会话之前执行了操作者 `~/.claude/settings.json` 的 ai-memory `SessionStart` 钩子，payload 用的是 Cursor 的：`conversation_id` = `session_id` = `"empty-state-draft"`、`cursor_version`、`composer_mode`、`is_background_agent`、空的 `workspace_roots`、null 的 `transcript_path`。Cursor 的文档说 Claude Code 钩子默认加载；这为桌面应用证实了它。服务器把这样的 payload 改标为 `cursor`。
- 对着一台 scratch 服务器回放，该事件在 `default/scratch` 里创建一个无 `cwd` 的 `cursor` 会话；之后每次启动都给同一个占位会话再加一条 `session-start` 观察。
- 空窗口只加载了 Cursor 的内建 MCP 服务器，没有加载 Claude 配置里的 `ai-memory`。
- 空窗口里两段真实会话经 Claude 钩子到达，Cursor 字段之外还有 `session_id`、`prompt`、`tool_name`、`tool_input` 与 `tool_output`；转录落在 `~/.cursor/projects/<slug>/agent-transcripts/<id>/<id>.jsonl`，其路径只在 `stop` 上出现。回放到一台 scratch 服务器后，提示词被入库，但工具事件拿到空正文——与 Claude Code 不同——因为 Cursor 不在工具捕获智能体清单里；已在 2.6.3 修复（[`cursor.md`](/desktop/cursor/)）。
- `cursor-agent` 未登录。

## 仍未核实

| 问题 | 什么能定案 |
| --- | --- |
| Codex desktop 应用是否在 `thread/start` 时传了什么会禁用钩子的东西？ | 在桌面应用里装好受信任的 ai-memory 钩子后发一条提示词，然后查钩子暂存（spool）或服务器上有没有 rollout originator 为桌面端的 `codex` 会话 |
| Antigravity IDE 是否运行 `.agents/hooks.json` / `~/.gemini/config/hooks.json`，payload 与 CLI 相同？ | 在一个带记录器 `.agents/hooks.json` 的 scratch 工作区里发一条 IDE 提示词 |
| 宿主钩子与 MCP 服务器在 Linux（以及 macOS/Windows）上能否到达 Cowork 的虚拟机？ | VM 镜像下载完成后跑一个 Cowork 任务，然后到它的转录里找钩子输出 |
| Cursor：原生 `.cursor/hooks.json` 的 payload，以及打开文件夹内的 `cwd` | 在探测工作区（带记录器 `.cursor/hooks.json` 与 `.claude/settings.json` 文件）里发一条提示词 |
| 逐回合的 Antigravity session-start 可以接受吗，还是应该按会话门控？ | 测得重复 session-start 发送的服务器侧效果之后，做一次产品决策 |
