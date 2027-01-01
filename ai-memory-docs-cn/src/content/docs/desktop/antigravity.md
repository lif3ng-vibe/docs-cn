---
title: "Antigravity 桌面端（研究笔记）"
description: "为 RFC #878 做的 Antigravity 调研：产品形态、MCP 客户端支持、生命周期钩子与本地可读的转录存储，均对照官方文档与本机安装核实。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/desktop/antigravity.md"
---


> 为 RFC #878 做的调研。对照 antigravity.google 的官方文档与本机安装核实。该 IDE 是闭源的（Windsurf/VS Code fork）；其智能体栈与 Antigravity CLI（Gemini CLI 的后继者）共享 `~/.gemini`。

## 产品形态（截至 2026-10）

Google 同时交付 Antigravity 2.0（桌面智能体应用）、Antigravity IDE（独立的、源自 Windsurf 的编辑器）、Antigravity CLI（`agy`）与一个 SDK，全部在 <https://antigravity.google/docs/> 有文档。本机装着 IDE（`/usr/share/applications/antigravity-ide.desktop`、`antigravity-ide-url-handler.desktop`，Electron/VS Code profile 位于 `~/.config/Antigravity IDE/`，其中 `User/globalStorage/state.vscdb`、`workspaceStorage` 与 `languagepacks.json` 证实了 VS Code fork 的布局）。本机还有 `~/.gemini/`，带 `antigravity-cli/` 与 `antigravity-ide/` 子目录，外加 `config/`、`settings.json`、`oauth_creds.json`。

## MCP 客户端支持——有（Store 支撑，文件可配置）

官方文档：<https://antigravity.google/docs/mcp/>

- 全局配置：**`~/.gemini/config/mcp_config.json`**；工作区配置：项目根的 **`.agents/mcp_config.json`**（2.0、CLI 与 IDE 用同一份文件）。
- Schema：`mcpServers` 对象；stdio 条目用 `command`/`args`/`env`/`cwd`；远程条目用 **`serverUrl`**（不是 `url`/`httpUrl`）加 `headers`/`authProviderType`/`oauth`。每个服务器可选 `disabled`、`disabledTools`。
- 认证：Google ADC（`authProviderType: "google_credentials"`）、OAuth（DCR 自动，或手工 `clientId`/`clientSecret`，回调 `https://antigravity.google/oauth-callback`），token 存于 `~/.gemini/antigravity/mcp_oauth_tokens.json`。
- IDE GUI：智能体侧边栏 → … → **MCP Servers**（MCP Store +「View raw config」编辑的是同一份 `mcp_config.json`）。CLI：`/mcp` 浮层。
- 权限模型键：`mcp(server/tool)`、`mcp(server/*)`、`mcp(*)`。
- ai-memory 的现状：`install-mcp --client antigravity-cli` 写的就是这个文件（仓库 [`docs/mcp-install.md`](/mcp-install/)）。一台 HTTP 的 ai-memory 服务器可直接套进 `serverUrl` 条目形状。

## 生命周期钩子——有（与 Claude/Codex/Cursor 并列的亮点）

官方文档：<https://antigravity.google/docs/hooks/>

- 配置：工作区 **`.agents/hooks.json`** 或全局 **`~/.gemini/config/hooks.json`**（2.0、CLI 与 IDE 都读）；也支持插件捆绑的钩子。
- 事件：`SessionStart`（每个新会话一次，在第一次模型调用之前；记载于 `agy` 1.4.0 与 App 2.24.0 捆绑的钩子参考里，`agy` 1.3.0 没有）、`PreToolUse`、`PostToolUse`（matcher = 工具名正则：`run_command`、`view_file` / `read_file`、`write_to_file` / `write_file`、`replace_file_content` / `edit_file`、`grep_search`、`invoke_subagent` 等；`agy` 1.5.x 把 1.3.x 的文件工具改名为 `read_file`、`write_file` 与 `edit_file`，参数为 `Path`/`Content`/`Replacement`）、`PreInvocation`、`PostInvocation`（包住每次模型调用）、`Stop`（`terminationReason`、`fullyIdle`）。没有任何事件标记会话结束；旧构建的 hook payload 完全没有 prompt 字段，新构建则在 payload 上加了 `lastUserInput`，而 ai-memory 刻意只从 `transcriptPath`（以 `step_index` 为键的 `USER_INPUT` 步骤）读提示词，不读 `lastUserInput`。
- Payload（stdin JSON，camelCase）：`conversationId`、`workspacePaths`、**`transcriptPath`**、`artifactDirectoryPath`、`modelName`，外加 `toolCall`、`stepIdx`、`lastUserInput`（较新构建）等。handler 是带 `timeout`（默认 30s）的 shell 命令。
- payload 指名转录文件：`<app_data_dir>/brain/<conversationId>/.system_generated/logs/transcript.jsonl`，其中 `<app_data_dir>` = `~/.gemini/antigravity`（2.0）、`~/.gemini/antigravity-cli`（CLI）、**`~/.gemini/antigravity-ide`**（IDE）。

**对 ai-memory 的影响**：`install-hooks --agent antigravity-cli` 写 `~/.gemini/config/hooks.json`，IDE 也会加载它，所以全局捕获很可能已经延伸到 IDE 会话，且可凭其 `transcriptPath` 前缀（`antigravity-ide/brain/...`）把 IDE 区分出来。需要处理的差异：没有 `SessionEnd` 事件（一次完成的 `Stop` 是回合检查点（checkpoint）取而代之；而且与服务器 `capture_assistant = true` 一并用 `--capture-assistant` 安装时，`agy` 1.5+ 在会话转录里最后一条 `DONE` `PLANNER_RESPONSE.content` 会被净化后挂接（attach）到那次检查点 `Stop` 上，`thinking` 则从不读取；#2581）、提示词只从 `transcriptPath` 读（以 `step_index` 为键的 `USER_INPUT` 步骤，保住 `operator_authored` 的 `[profile]` 出处（provenance）与逐步骤去重，而不是读 `lastUserInput`）、旧构建没有 `SessionStart`（首回合的 `PreInvocation` 顶上），以及项目取自 `workspacePaths[0]` 而非 `cwd`——后者是智能体的命令目录，会跟着一次工具调用跑出仓库（#2888）。需要在 IDE 上做一次实机核验。已在 3.2 实现（[#1415](https://github.com/akitaonrails/ai-memory/issues/1415)、[#1416](https://github.com/akitaonrails/ai-memory/pull/1416)）；见 [`plan.md`](/desktop/plan/#phase-1antigravity-ide-捕获对齐最小新代码步骤)。

**已用 CLI 核实**（`agy` 1.3.0，2026-10-08；见 [`verification-2026-10.md`](/desktop/verification-2026-10/)）：工作区 `.agents/hooks.json` 无信任提示即可运行；同一次会话的每个用户回合上 `invocationNum`（与 `executionNum`）都从 0 重新计数，所以 `invocationNum == 0` 标记的是一个回合，不是一次新会话；不带 `decision` 的 `PreToolUse` 回复会拒绝该工具；`PostToolUse` 携带调用本身但不带其输出；`transcriptPath` 指名 `transcript_full.jsonl`，旁边是 `transcript.jsonl`。IDE 未核实：其智能体从未在本机上跑过。

## 转录存储（本地、可读）

`~/.gemini/antigravity-ide/brain/<conversationId>/` 每个会话一个目录：`transcript.jsonl` + 工件（artifacts）（per hooks 文档）。CLI 在 `brain/<conversationId>/.system_generated/logs/` 下同时写 `transcript.jsonl` 与 `transcript_full.jsonl`，各以一条载有提示词的 `USER_INPUT` 步骤开头，并把逐会话状态保存在 `conversations/<conversationId>.db`（2026-10-08 核实）。因此在 `brain/*/` 上做 watcher/轮询导入器是一条可行的兜底捕获路径。

原生读取器还会扫描 App 与 IDE 的 `conversations/` 目录里带已核实工作区元数据的 SQLite 数据库。它从所选数据库同级的 JSONL 日志导入可见的 `PLANNER_RESPONSE.content` 与已知的执行记录。它从不导入 `thinking`、系统消息或未知步骤类型。文件目标可以在正文之前从固定的渲染器头部恢复；其余缺席的参数保持不可用，且捕获排除（capture exclusion）可以抑制相关输出。纯 Protobuf 的 `.pb` 历史仍不支持。旧版「只导入提示词」的导入被重放时，用户事件 ID 保持不变。提示词存在时会话边界时间仍从提示词推导，即使新支持的模型记录早于第一条提示词，也保住保留的重放身份。没有有效时间戳的提示词同样保留其此前「仅提示词时间戳」的继承。步骤类型与渲染器头部是观察到的 JSONL 形状，不是带版本的厂商 API；无法识别的记录会被略去。

## 插件/扩展面

文档列出了 Skills、Rules、自定义 subagent、hooks、**Sidecars**、Marketplace 与 SDK；也有 VS Code/JetBrains/Zed/Xcode 的 IDE 扩展。（尚未深入调研；捕获结论用不上 marketplace/插件格式。）

## 开源状态

- Antigravity IDE：**闭源**（源自 Windsurf/VS Code 的二进制）。
- Antigravity CLI（`agy`）：按仓库文档为闭源二进制（ai-memory 的 [`docs/mcp-install.md`](/mcp-install/) 说它「built in Go」）；Gemini CLI（`google-gemini/gemini-cli`）是公开的祖先，另有一份「GCLI migration」文档。未克隆（除文档之外没有直接可参考的东西）。
- SDK：有文档的 Python SDK（<https://antigravity.google/docs/sdk/overview/>）。

## 来源

- <https://antigravity.google/docs/mcp/>、<https://antigravity.google/docs/hooks/>、<https://antigravity.google/docs/cli/overview/>
- 本机：`~/.config/Antigravity IDE/`（VS Code fork 布局，`User/globalStorage/state.vscdb`；尚未配置 MCP 键）、`~/.gemini/`（CLI 与 IDE 共享的配置根）、`/usr/share/applications/antigravity-ide*.desktop`
- ai-memory 仓库：[`docs/mcp-install.md`](/mcp-install/)（Antigravity CLI 一节）
