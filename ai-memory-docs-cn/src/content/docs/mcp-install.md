---
title: "MCP 安装指南：更多客户端"
description: "本页记录如何把 ai-memory 注册为 README 快速开始之外的智能体 CLI 的 MCP 服务器。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/mcp-install.md"
---


要做自定义工具集成，先读[程序化记忆指南](/programmatic-memory/)：它展示不经原生钩子适配器的直接 MCP 写入、查询与交接。

Warp、Kilo Code、Goose 与 OpenHuman 没有 `install-mcp` 客户端；它们的手写配方在[安装指南](/install/)里。

> 下面所有片段默认 `http://127.0.0.1:49374`（本地服务器）。远程服务器（家庭实验室、局域网机器）替换相应 URL，并在启用 bearer 认证时给 `headers` 块加 `Authorization: Bearer <token>` 头。MCP 线上协议期望 URL 带 `/mcp` 路径后缀。

> **token 保存在数据目录里**：当本次安装的 bearer 来自 `[auth].bearer_token_file`（每次全新 `ai-memory init` 与 `ai-memory auth enable` 都如此）时，`install-mcp` 绝不把它写进客户端配置。Claude Code 拿到会话感知的 `ai-memory mcp-bridge` stdio 条目；Muse Code 总是拿到一个（`mcp-bridge --agent muse`，它自己读 token 文件）；Codex（`bearer_token_env_var`）、Prime Agent（`bearerTokenEnvVar`）与 Factory Droid（`headers` 里的 `Bearer ${AI_MEMORY_AUTH_TOKEN}`）点名 `AI_MEMORY_AUTH_TOKEN`，由你在启动它们的地方导出。其余每个客户端都拿到一个本地 stdio 条目（各按其自身格式），跑 `ai-memory mcp-bridge --no-session-id --server-url <url>`：桥在启动时读 token 文件、不转发会话 id，所以客户端像任何静态客户端一样传 `workspace` 和 `project`。调用没有点名作用域时，桥补上客户端启动它时所在目录的项目，解析方式与 CLI 相同（见 [auto-scope 文档](/auto-scope/)）。stdio 条目按绝对路径点名 `ai-memory` 二进制，所以客户端不需要它在 `PATH` 上；Docker 包装器保留裸 `ai-memory`。安装带了数据目录（`--data-dir`、`AI_MEMORY_DATA_DIR` 或配置里的 `data_dir`）时，每个桥条目都用 `--data-dir` 点名它，与该安装的钩子一致，桥因此读的是该安装的配置与 token，而不是默认数据目录的。ZCode 只收 HTTP 条目、会被拒。Hermes Agent 无论 token 来源如何都拿桥条目，其配置因此从不持有 token。显式传 `--auth-token`（或 `AI_MEMORY_AUTH_TOKEN`）则保留下文带头的 HTTP 片段。以显式密钥跑桥的条目有两个例外：对 `--session-aware` 的 Claude Code 与对 Muse 执行 `install-mcp --apply --auth-token <key>`，会把密钥存进 `<data_dir>/auth-token`（即 `install-hooks --apply --auth-token` 写的那个文件），并写一个带 `--data-dir`、不带密钥的条目。没有配置 bearer 时桥读该文件，优先于它在环回安装上发现的根 token，所以钩子已持有密钥的客户端在这里完全不需要 `--auth-token`，而且用 `install-hooks` 轮换密钥也会轮换桥的密钥。配置已能解析出 bearer、存的是另一个密钥、钩子以 OIDC 登录、或只打印片段时，密钥照旧留在条目里。

> **服务器重启中的桥会等它**：stdio 客户端不会重启已退出的 MCP 服务器，所以 `mcp-bridge` 在放弃前最多等 3 秒一个端口拒绝连接的服务器（升级或重启机器后正在重启的服务）。没有任何应答时，它以 `could not reach the ai-memory server at <url>` 退出，并提示检查服务器在跑、条目指向它。其他连接失败（如主机名解析不了）立即报告。

> **收件箱推送是显式的**：会话感知的 Claude Code 桥可以加 `--channel inbox`，宣告 Claude 实验性的 `claude/channel` 能力，在其变更时推送只含计数的待收邮件通知。只有以 `claude --dangerously-load-development-channels server:<entry name>` 启动时 Claude 才加载它，因为 ai-memory 桥不在 Claude 的 channel 允许清单上。见 [agent-messaging 文档](/agent-messaging/)。

> **传输默认无状态**：自 v0.1.2 起 HTTP 传输独立应答每个请求（纯 JSON、无需 `Mcp-Session-Id`），所以任何把远程 URL 指向 `/mcp` 的客户端——包括 OpenCode `type: "remote"` 与裸 `curl`——都无需 `mcp-remote` stdio 垫片即可工作（issue #3）。`mcp-remote` 桥仍专门为 **Claude Desktop** 所需，因为其配置只支持 stdio 服务器——与会话状态无关。你的客户端若*要求* MCP 会话连续性或服务器发起的 SSE 流，用 `ai-memory serve --transport http --http-stateful` 启动服务器以恢复遗留的 initialize 时代会话模式。说 MCP 2026-07-28 的客户端用 `server/discover` 与逐请求版本元数据，两者都在无会话下提供；发旧 `initialize` 握手的客户端继续工作。

> **重复应用保留你加的东西**：`install-mcp --apply`，以及每次升级后重复它的 `ai-memory run` 自动接线，只重建 ai-memory 在自己服务器条目上设置的键：传输、URL 或桥命令、其 `Authorization` 头与它写入的默认值。你放在该条目上的每个其他键都保留、连同注释，例如 Codex 的 `startup_timeout_sec`、`tool_timeout_sec`、`enabled_tools` 与 `[oauth]`、Grok 的超时、或 Cline 的 `autoApprove`。其他头保留在 `Authorization` 旁边。你若把条目关了（`enabled = false`，或 Cline 的 `"disabled": true`），它保持关闭，安装器会警告在你重新打开之前客户端不会加载 ai-memory。对 Gemini CLI、Qwen Code 与 Antigravity CLI，安装器只在缺失时才把 `timeout` 设为 5000 ms。你的超时也能在 HTTP 与 stdio 桥之间切换时保留。

本页记录如何把 ai-memory 注册为 README 快速开始之外的智能体 CLI 的 MCP 服务器。对 OpenCode，通用的 `install-mcp --client opencode` 命令探测 `opencode --version` 并写入匹配的 V1 直接 `mcp` 或 V2 嵌套 `mcp.servers` 条目。语义主版本 1 与 2 的严格输出被接受；畸形、超时与未来主版本的探测失败而不是猜测。V1/V2 过渡期间，钩子与 MCP 安装器复用经所有权校验的端点与 bearer（来自任一已知 schema）；冲突的生成条目失败以待显式裁决，自定义条目保留。`opencode2`、`opencode-v2` 与 `open-code2` 拼写仍是强制 V2 的兼容别名。Docker 容器无法检视宿主可执行文件；在那里用 `setup-agent --agent opencode --opencode-dialect v1|v2` 打印所选的插件与 MCP 工件。

[README 支持矩阵](/#支持矩阵)里带钩子能力的客户端有自动捕获集成（受支持本地配置用宿主原生命令，OpenClaw、OpenCode、OMP、Pi 用生成的 TypeScript 插件/扩展文件）。
Claude Code 可用其受支持的 Windows exec 形式；其他智能体按各自钩子 schema 用原生单命令字符串。PowerShell/Git Bash 脚本包是兼容性回退、不强制 capture-policy v1。Grok 与 Zero 捕获生命周期事件，但都忽略 SessionStart stdout，所以 ai-memory 不为它们自动注入交接。SessionStart 交接注入只对消费启动钩子 stdout（或其等价上下文注入结果）的客户端工作。Grok 的首回合规则（`$GROK_HOME/rules/ai-memory-handoff.md`，随 Grok 钩子与全局 Grok 技能一起安装）让模型经 `use_tool` 以限定目录键 `ai-memory__memory_handoff_list` 调 `memory_handoff_list`，好让首个 `PostToolUse` 接棒；Zero 恢复时必须先调 `memory_handoff_list` 再调 `memory_handoff_accept`。

捕获排除与 MCP 注册分开。原生钩子命令与生成的 OpenCode/OMP/Pi/OpenClaw 集成强制 `[capture] ignore_paths`；遗留 shell/PowerShell 与纯远程/Docker 脚本包不强制。Linux/macOS Docker 包装器的常规 `install-hooks` 命令用其经校验和验证的原生宿主客户端、在覆盖范围内；此限制只适用于手工容器/脚本提取与显式兼容性覆盖。重装/刷新既有钩子或插件以获得它；见[捕获排除](/marker-file/#捕获排除capture-exclusions)。

Claude Desktop 的常规 Chat 面、VS Code Copilot 与 Zed 在这里**仅 MCP**：它们经 ai-memory 的 MCP 工具（`memory_query`、`memory_recent`、`memory_handoff_accept` 等）向其 LLM 暴露长期记忆，但不自动把会话事件捕获进 ai-memory 的 `/hook` 端点。取舍是：

| | 得到什么 | 得不到什么 |
|---|---|---|
| **仅 MCP** | LLM 可检索 wiki、接受交接、跑 memory_consolidate、跑 `memory_auto_improve` 学习评审 | 无自动会话结束摘要；会话边界无自动交接 |
| **MCP + 钩子** | 上述全部*加*自动捕获的有界净化提示词/工具生命周期观察；**仅当客户端消费启动钩子输出或等价上下文注入结果时**，交接在 SessionStart 无需人工提示即浮现 | 钩子观察不是完整原生转录。Grok 在首个 `PostToolUse` 交付交接；其首回合规则调 `memory_handoff_list`，让该工具存在。Zero 丢弃 SessionStart stdout；让它先调 `memory_handoff_list` 再调 `memory_handoff_accept`。 |

仅 MCP 使用时，退出前让 LLM 手工调 `memory_handoff_begin` 仍可覆盖会话边界缺口。

读项目指令的 MCP 客户端要主动使用工具，还请安装[日常使用](/usage/#安装路由片段与智能体技能)里的托管路由包。轻量指令块留在智能体规则文件里，受支持的智能体技能承载详细 ai-memory 工具路由指引。

## 自定义生命周期桥

内建集成应该用 `ai-memory install-hooks` 而非直接调 `/hook`。有自己生命周期词汇表的第三方桥，尽量把核心 `event` 查询参数保持在 ai-memory 的规范事件之一：

### Hermes Agent

ai-memory 内建第一方 Hermes 集成：生命周期钩子与一个 MCP 条目。两个命令都预览对 Hermes 家目录 `config.yaml`（`$HERMES_HOME`，Windows 上为 `%LOCALAPPDATA%\hermes`，其余平台 `~/.hermes`）的改动。任一安装器加 `--apply` 即备份该文件并补齐缺失条目。用 `--config-file` 定位特定 profile。

```bash
ai-memory install-hooks --agent hermes --server-url "http://homelab:49374"
ai-memory install-mcp --client hermes
ai-memory install-skills --scope global --agent hermes
```

钩子块以 exec 形式跑原生 `ai-memory hook` 命令，因为 Hermes 用 `shlex.split` 拆分每个 `command`、无 shell 运行。它接线工具事件与会话生命周期：`on_session_start`、`pre_llm_call`（提示词，加上作为 `{"context": ...}` 在下一个主会话回合交付的待处理交接，包括原生恢复之后）、`on_session_end`（一个回合边界，因为 Hermes 每回合后都触发它）与 `on_session_finalize`（会话结束）。Hermes 用自己的接受提示（`hooks_auto_accept`）把关用户钩子。装完后在 Hermes 里批准这些钩子。[安装指南](/install/)有事件表、网关会话如何落到其项目、多路复用网关 bot 的逐 profile 标记，以及关闭空闲网关会话的两种方式（`finalize-session` 或全服务器空闲清扫）。

`install-mcp --client hermes`（别名 `hermes-agent`）为 `mcp_servers:` map 打印一个条目：经 stdio 跑 `ai-memory mcp-bridge --no-session-id` 并带上该安装的 `--data-dir`。该文件不含 token：桥发送安装自己的那份，这一点很重要，因为 Hermes 给 MCP 服务器传递的是滤掉了 `AI_MEMORY_AUTH_TOKEN` 的环境。Hermes 是静态客户端（static client），模型在项目作用域调用上传 `workspace` 和 `project`。该服务器名已有不同条目时，`--apply` 不动它、要求你手工合并。Hermes 不读 MCP 服务器指令，所以路由规则只经 Hermes 家目录 `skills/` 里的技能与下一个主会话回合的交接抵达模型。

Hermes 在没有 `ai-memory` 二进制的容器里跑时，改用第一方 [memory-provider 插件](https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-hermes/README.md)而非这些钩子。它只需要对服务器的 HTTP 访问，且在其首个 PyPI 发布前从本仓库安装。两条路径只跑一条，因为一起跑会把每个提示词捕获两次。

社区维护的 [`ai-memory-hermes-plugin`](https://github.com/MrLuciano/ai-memory-hermes-plugin) memory provider 是提示词、会话结束、召回与交接的替代品。把它当第三方桥：在真实 ai-memory 服务器上启用前，核验其文档的 Hermes 与 ai-memory 版本矩阵、安装/更新/卸载行为、平台覆盖与秘密处理。bearer token 与端点设置应留在环境或本地配置引用里，而不是生成的插件源文件里。只跑一条生命周期路径：插件装在 `$HERMES_HOME/plugins/ai-memory` 时，`install-hooks --agent hermes` 只打印 `pre_tool_call` 与 `post_tool_call`，提示词就不会被捕获两次、交接也不会被认领两次。检查只看该目录本身（以命令自己的 `HERMES_HOME` 所见）；插件被禁用或装在别的 profile 下时见[安装指南](/install/)。

钩子路由器确实把 `agent=hermes` 认作具体会话类别，并接受 Hermes 的 shell-hook `tool_name` / `tool_input` 信封做工具族元数据与捕获排除强制。自定义桥应把 `pre_llm_call`、`post_tool_call`、`on_session_end` 与 `on_session_finalize` 映射到 ai-memory 规范的 `user-prompt`、`post-tool-use`、`stop` 与 `session-end` 事件，把提示词文本作为 `prompt` 发送，而不是 Hermes 携带对话历史的整个 `extra` 对象。这个协议识别不安装、也不信任第三方插件。

下面的生命周期指引同样适用于 Hermes 或任何其他外部桥：可能时把已知事件映射到 ai-memory 的规范钩子事件，用扩展元数据承载来源专属事件，而不是为单个客户端扩 ai-memory 的存储事件枚举。

```bash
curl -X POST \
  'http://127.0.0.1:49374/hook?event=user-prompt&agent=other' \
  -H 'content-type: application/json' \
  -d '{"session_id":"sess-123","cwd":"/repo","prompt":"Fix auth"}'
```

源事件无规范等价物时，选择启用扩展元数据，而不是要求 ai-memory 扩其存储事件枚举：

```bash
curl -X POST \
  'http://127.0.0.1:49374/hook?event=lead.contact&agent=other&extension=fstech' \
  -H 'content-type: application/json' \
  -d '{"session_id":"sess-123","title":"Lead contacted","message":"Lead Maria requested a proposal"}'
```

带 `extension=<namespace>` 时，未知事件仍存为规范的 `other` 观察类别，但 ai-memory 同时保留校验过的源事件。可显式传 `source_event=<name>`；否则未知的 `event` 值成为源事件。两个 token 都必须是 ASCII 字母、数字、`.`、`_`、`-`、`:`；命名空间限 64 字节、源事件名限 128 字节。不带 `extension` 的未知事件刻意塌缩为 `other`、不带源元数据。

> **一次性提示**：下面每个片段也都可以从 CLI 走（加 `--tool-profile core` 注册紧凑的 12 工具 `/mcp?profile=core` 面）：
> ```bash
> ai-memory install-mcp --client gemini-cli   # 或 claude-code / codex / opencode / cursor / claude-desktop / openclaw / omp / pi / antigravity-cli / grok / kimi-code / kiro-cli / command-code / ibm-bob / qwen-code / qoder / mcode / workbuddy / swival / devin / zero / zcode / copilot-cli / droid / vscode-copilot / zed / muse / dsh / cline / freebuff / prime-agent / hermes
> ```

---

## Cline CLI

```bash
ai-memory install-mcp --client cline --apply
ai-memory install-hooks --agent cline --apply
```

MCP 写入器目标 `${CLINE_MCP_SETTINGS_PATH:-~/.cline/data/settings/cline_mcp_settings.json}`，写 Cline 的顶层 `type`、`url` 与可选 `headers` 字段，`type: "streamableHttp"`；缺该类型会让 Cline 尝试遗留 SSE。钩子写入器在 `~/.cline/hooks` 下创建 Cline CLI 受支持的事件文件。当前 checkout 想用 `.cline/hooks` 就加 `--scope project`。已存在的用户自有事件文件与符号链接目标会被拒，携带 bearer token 的生成文件仅属主可读写。

Cline 分离运行任务启动钩子，所以经 MCP 接受待处理交接（先 `memory_handoff_list` 再 `memory_handoff_accept`）。装完重启 Cline。Cline 的 yolo 模式禁用钩子。VS Code 扩展有单独的钩子目录，本 CLI 集成不改它。

## FreeBuff

```bash
ai-memory install-mcp --client freebuff --apply
```

FreeBuff 从当前目录向家目录方向逐级查找 `.agents/mcp.json` 里的 `mcpServers`。安装器写家目录文件，并注册一个本地 `ai-memory mcp-bridge --no-session-id` stdio 进程：它转发到所配服务器、读文件承载的 token，而不把 token 复制进 FreeBuff 的配置。显式 `--auth-token` 存进 stdio 条目的 `AI_MEMORY_AUTH_TOKEN` 环境 map，类似纯 HTTP 客户端里的 bearer 头。FreeBuff 无生命周期钩子或托管工作流（managed workstream）集成；它本来就读 `AGENTS.md`。

---

## Claude Code

**状态：**✅ 支持原生 HTTP MCP。✅ 支持可选的会话感知 stdio 桥（并发会话）。

默认注册保持静态 HTTP 条目：

```bash
ai-memory install-mcp --client claude-code --apply
```

静态 HTTP 配置无法附上当前生命周期钩子会话 id，所以 `[auto_scope] mode = "per_session"` 无法经该条目隔离两个并发 Claude Code 会话。改选 ai-memory 的本地 stdio 桥：

```bash
ai-memory install-mcp --client claude-code --session-aware --apply
```

生成的条目跑 `ai-memory mcp-bridge`（按绝对路径点名二进制），连接同一配置的本地或远程 `/mcp` 端点、保留 bearer 认证、并给每个上游请求加 `X-Memory-Actor-Session-Id: <CLAUDE_CODE_SESSION_ID>`。它支持 ai-memory 默认的无状态 HTTP 模式与选择启用的有状态模式。Claude 没给会话 id 时命令失败关闭，而不是静默回退共享单槽位。

桥配这个服务器设置：

```toml
[auto_scope]
mode = "per_session"
```

Claude Code 给 stdio MCP 子进程设 `CLAUDE_CODE_SESSION_ID`，但子进程在 `/clear` 之后保留启动时的 id。另外，不带显式 id 的 `--continue` 或 `--resume` 可能暴露启动 id 而非恢复 id。会话键连续性要紧时 `/clear` 后重启 Claude Code；隐式恢复偏好 `--resume <session-id>`。这些是上游生命周期限制；桥不猜、也不在 Claude Code 背后切换身份。

`--session-aware` 仅限 Claude Code。其他客户端保持其有文档的原生 HTTP 或生成的桥路径。

**市场插件（marketplace plugin）**：ai-memory 的 Claude Code 插件（`claude plugin install ai-memory@ai-memory`，见[安装指南](/install/)）替你注册同一个会话感知桥，服务器名为 `plugin:ai-memory:ai-memory`，其工具因此显示为 `mcp__plugin_ai-memory_ai-memory__<tool>`。插件把自己的 `server_url` 选项传给 `mcp-bridge --server-url`；留空（默认）时桥用你 ai-memory 配置里的服务器。插件启用期间，`ai-memory setup` 不再向 `~/.claude.json` 另写一个 `ai-memory` 条目，`ai-memory doctor` 会标记已经存在的那个。Codex 插件同样注册 `ai-memory mcp-bridge --no-session-id`。

---

## Cursor

**状态：**✅ 支持 MCP。✅ 经 `ai-memory install-hooks --agent cursor --apply` 支持生命周期钩子。

**配置文件：**
- 逐项目：工作区根的 `.cursor/mcp.json`。
- 全局：`~/.cursor/mcp.json`。

```json
{
  "mcpServers": {
    "ai-memory": {
      "url": "http://127.0.0.1:49374/mcp"
    }
  }
}
```

**注意：**
- Cursor 对 HTTP/SSE 传输用 `url` 键。stdio 改用 `command` + `args`。
- Cursor 钩子住在 `~/.cursor/hooks.json` 或 `.cursor/hooks.json`。
  ai-memory 把 `sessionStart`、`sessionEnd`、`beforeSubmitPrompt`、
  `preToolUse`、`postToolUse`、`postToolUseFailure`、`preCompact`、
  `stop` 映射到共享捕获路径。Cursor 在工具失败、超时或被拒时触发
  `postToolUseFailure` 而非 `postToolUse`。失败或超时的调用以
  `outcome: error` 存储、带 Cursor 的 `error_message`，会话页面会计入它、交接也会点名它；
  被拒的调用保留其消息但保持 `outcome: unknown`。Cursor 的
  `stop` 在 `status` 里报告回合如何结束：`aborted` 回合存为中断的回合结束（`interrupt`），
  `error` 回合存为失败的回合结束（`stop failure`），与 Claude Code 的 `StopFailure` 一致；
  `completed` 仍是正常回合结束。
- 默认数据目录路径需要引号时，`install-hooks --agent cursor` 让每个钩子命令省去
  `--data-dir`，由钩子自己找到那个目录。这覆盖 macOS 默认
  （`~/Library/Application Support/ai-memory`）与带空格的 Windows 用户文件夹。
  无空格的默认（如通常的 Linux 路径）与任何自定义数据目录仍然照传，
  所以用不同 `XDG_DATA_HOME` 启动的 Cursor 写到同一位置。`ai-memory upgrade` 会重写
  旧安装写的条目；再跑一次
  `ai-memory install-hooks --agent cursor --apply` 也一样（#1949）。
- Cursor 保存时监视 `hooks.json`。MCP 配置变更需重启 Cursor 或在 **Settings → MCP** 里把服务器关掉再开。
- 来源：<https://cursor.com/docs/mcp>、<https://cursor.com/docs/hooks.md>

---

## GitHub Copilot CLI

**状态**M12929CP 与生命周期钩子受支持，`SessionStart` 钩子注入待处理交接（见下），且 `ai-memory run copilot` 把 Copilot CLI 作为托管工作流（managed workstream）智能体外壳（harness）启动（见[托管工作流](/managed-workstreams/)）。

**配置文件**M13099CP 用 `$COPILOT_HOME/mcp-config.json`，生命周期钩子用 `$COPILOT_HOME/hooks/ai-memory.json`（`COPILOT_HOME` 默认 `~/.copilot`）。别与 `--client vscode-copilot`（别名 `copilot`）——下文的 VS Code agent 模式客户端——混淆。

```bash
ai-memory install-mcp --client copilot-cli --apply \
    --server-url "http://homelab:49374/mcp" --auth-token "$TOKEN"
ai-memory install-hooks --agent copilot-cli --apply \
    --server-url "http://homelab:49374" --auth-token "$TOKEN"
```

MCP 安装器把有文档的远程条目合并进根 `mcpServers` map，保留其他服务器（包括你自己的 `github` 条目）：

```json
{
  "mcpServers": {
    "ai-memory": {
      "type": "http",
      "url": "http://homelab:49374/mcp",
      "headers": { "Authorization": "Bearer <token>" },
      "tools": ["*"]
    }
  }
}
```

等价的交互式注册是 `copilot mcp add --transport http ai-memory http://homelab:49374/mcp`（bearer 认证开启时加 `--header "Authorization: Bearer <token>"`）。Copilot 也读项目级 `.mcp.json` 与 `.github/mcp.json`；想写这类文件就用 `--config-file` 传该路径，注意 `.github/mcp.json` 是要提交进仓库的，所以不应携带 bearer token。不带 `--server-url` 跑 `install-hooks --agent copilot-cli` 时，URL 与 token 从该条目读回。

钩子安装器接线十个生命周期事件（含 `PostToolUseFailure`，省略 `StopFailure` 与 `Interrupt`），用 PascalCase 名字，这让 Copilot 发送其 VS Code/Claude 兼容 payload；原生安装把事件本地暂存（spool）并强制捕获排除。`SessionStart` 钩子交付上一会话的交接：Copilot 从 `SessionStart` stdout 读顶层 `additionalContext`（不是 Claude Code 的 `hookSpecificOutput` 信封），钩子精确打印该内容，无待处理时打印 `{}`。

- 来源：<https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers>、
  <https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-config-dir-reference>、
  <https://docs.github.com/en/copilot/reference/hooks-reference>

---

## Factory Droid

**状态**M14749CP 与生命周期钩子受支持（#1240）；`SessionStart` 钩子注入待处理交接，Droid 的 `SessionEnd` 关闭会话。无托管工作流。

**配置文件**M14838CP 用 `~/.factory/mcp.json`，生命周期钩子用 `~/.factory/hooks.json`。

```bash
ai-memory install-mcp --client droid --apply \
    --server-url "http://homelab:49374/mcp" --auth-token "$TOKEN"
ai-memory install-hooks --agent droid --apply \
    --server-url "http://homelab:49374" --auth-token "$TOKEN"
```

MCP 安装器把一个 HTTP 条目合并进根 `mcpServers` map，保留其他服务器。Droid 只在 `headers` 里展开 `${NAME}`，所以 URL 保持字面、bearer 是变量引用而非 token 本体：

```json
{
  "mcpServers": {
    "ai-memory": {
      "type": "http",
      "url": "http://homelab:49374/mcp",
      "headers": { "Authorization": "Bearer ${AI_MEMORY_AUTH_TOKEN}" }
    }
  }
}
```

在你启动 droid 的地方导出 `AI_MEMORY_AUTH_TOKEN`；变量未设时 Droid 连接失败。不带 bearer 时条目没有 `headers`。不带 `--server-url` 跑 `install-hooks --agent droid` 时从该条目读回 URL（不读 token，那里只是引用）。钩子安装器、其原生命令与 `settings.json` 拒绝行为见[安装指南](/install/)。

- 来源：<https://docs.factory.com/cli/configuration/mcp>、
  <https://docs.factory.com/harness/hooks>

---

## VS Code GitHub Copilot

**状态：**✅ 支持 MCP（workspace 默认）。❌ 无生命周期钩子（Copilot 的 agent 模式尚未暴露 `PreToolUse` / `PostToolUse` / `SessionStart`，所以 ai-memory 的自动捕获在 VS Code 里不活跃——在聊天里调 `memory_query`、`memory_write_page` 等）。

**配置文件：**
- 工作区（推荐）：仓库根的 `.vscode/mcp.json`。匹配 ai-memory 的逐 cwd auto-scope。
- 用户 profile：在 VS Code 里跑 **MCP: Open User Configuration**，用它打开的 `mcp.json` 文件。确切路径随平台与 profile 而异；想让 ai-memory 直接写那个文件就传 `--config-file`。

**schema（对照 VS Code 的 MCP 参考核验过**顶1623016214层键是 `servers`（不是 `mcpServers`）。HTTP 端点用 `type: "http"` 与 `url` 字段；bearer token 放内联 `headers` 对象。

```json
{
  "servers": {
    "ai-memory": {
      "type": "http",
      "url": "http://127.0.0.1:49374/mcp"
    }
  }
}
```

**带 bearer token**（传 `--auth-token` 时渲染）：

```json
{
  "servers": {
    "ai-memory": {
      "type": "http",
      "url": "http://127.0.0.1:49374/mcp",
      "headers": {
        "Authorization": "Bearer <token>"
      }
    }
  }
}
```

**安装命令：**

```bash
# 打印片段：
ai-memory install-mcp --client vscode-copilot

# 或直接写当前工作区的 .vscode/mcp.json：
ai-memory install-mcp --client vscode-copilot --apply

# 或直接写 VS Code 打开的用户 profile mcp.json：
ai-memory install-mcp --client vscode-copilot \
  --config-file /path/to/vscode-profile/mcp.json --apply
```

别名：`copilot`、`github-copilot`。

**注意：**
- 顶层键必须是 `servers`。Claude Code / Cursor / Gemini CLI 用的 `mcpServers` 形式被 VS Code 静默忽略。
- 编辑后在扩展侧栏打开 MCP 视图并启动服务器（或用 **MCP: Show installed servers**）。窗口聚焦在别的标签页时 VS Code 不自动重载 `.vscode/mcp.json`。
- Copilot Enterprise 的 MCP 行为与 Copilot 个人版/商业版相同——组织可能限制 Copilot 可调用的 MCP 服务器；服务器显示被封锁时查 **Settings → Copilot → MCP servers**。
- VS Code Copilot 加上智能体钩子面之前不可能有生命周期钩子。在那之前，其他智能体享受的自动交接流（SessionStart 自动取「你上次做到哪了」块）在这里不运行——想要就让智能体手工调 `memory_handoff_accept`。
- 来源：
  <https://code.visualstudio.com/docs/copilot/customization/mcp-servers>、
  <https://code.visualstudio.com/docs/agents/reference/mcp-configuration>

---

## Zed

**状态**经17679 Zed 原生远程 context-server 配置支持 MCP。无生命周期钩子或托管工作流适配器。

**配置文件**Z17740ed 把 MCP 服务器存在用户 `settings.json`：

- macOS：`~/.config/zed/settings.json`
- Linux：`$XDG_CONFIG_HOME/zed/settings.json`，默认
  `~/.config/zed/settings.json`
- Windows：`%APPDATA%\Zed\settings.json`

服务器 map 是顶层 `context_servers` 键。远程服务器用 `url`、可在 `headers` 里带 bearer 认证：

```json
{
  "context_servers": {
    "ai-memory": {
      "url": "http://127.0.0.1:49374/mcp",
      "headers": {
        "Authorization": "Bearer <token>"
      }
    }
  }
}
```

打印或应用配置：

```bash
ai-memory install-mcp --client zed
ai-memory install-mcp --client zed --apply \
  --server-url "http://homelab:49374/mcp" \
  --auth-token "$TOKEN"
```

`--apply` 保留 JSONC 注释、尾逗号、无关 Zed 设置与其他 context server。Zed 能调 ai-memory 的 MCP 工具，但不暴露兼容的会话或工具生命周期钩子。自动捕获、自动交接注入与 `ai-memory run` 连续性因此不可用；需要手工连续性时，让智能体离开前调 `memory_handoff_begin`、恢复时调 `memory_handoff_accept`。

来源：<https://zed.dev/docs/ai/mcp>、
<https://zed.dev/docs/configuring-zed>。

---

## Muse Code

**状态**M18672CP 与生命周期钩子受支持。MCP 条目是会话感知的 stdio 桥，`SessionStart` 钩子注入待处理交接，Muse 的 `SessionEnd` 关闭会话。无托管工作流。

**配置文件：**`${XDG_CONFIG_HOME:-~/.config}/muse/settings.json`，`install-hooks --agent muse` 把钩子写进同一文件。

```bash
ai-memory install-mcp --client muse --apply
ai-memory install-hooks --agent muse --apply
```

Muse 给其 stdio MCP 服务器设 `MUSE_SESSION_ID`，而 streamable-HTTP 条目不带会话 id，所以该条目跑桥，由桥把该 id 作为行为者会话转发：

```json
{
  "schema_version": 1,
  "mcpServers": {
    "ai-memory": {
      "type": "stdio",
      "command": "/home/you/.local/bin/ai-memory",
      "args": ["mcp-bridge", "--agent", "muse",
               "--server-url", "http://127.0.0.1:49374/mcp",
               "--data-dir", "/home/you/.local/share/ai-memory"],
      "mode": "optional"
    }
  }
}
```

Muse 以清空的环境启动 stdio 服务器，所以条目点名安装的数据目录，桥在启动时从那里读服务器的 token。用 `--auth-token` 显式传入的 token 写进条目的 `env` 作 `AI_MEMORY_AUTH_TOKEN`；此后请把该文件当私密对待。以 `--agent muse` 启动时桥只读 `MUSE_SESSION_ID`（Claude Code 则只读 `CLAUDE_CODE_SESSION_ID`），所以从别的智能体外壳（harness）终端继承来的 id 永不转发，且没有自己的 id 时拒绝启动。

手工编辑文件前，Muse schema 有三个细节值得知道：

- **`"schema_version": 1` 是强制的**：缺它的 settings 文件让每个 `muse` 命令在启动时以 `malformed settings file` 失败。`--apply` 在缺失时补上该键、且从不改写既有值，所以未来的 schema 不会被静默降级。
- **`mcpServers` 或 `mcp_servers`，不可兼得**：Muse 从 `mcpServers`（`"type": "stdio"`）或遗留的 `mcp_servers`（`"transport": "stdio"`）读服务器，两个 map 同在时忽略所有 MCP 服务器。`--apply` 在文件已有 `mcp_servers` 时用它，否则用 `mcpServers`，并拒绝已同时持有两者的文件；`ai-memory doctor` 会报告该状态。
- **`mode` 默认 `required`**：启动失败的 required 服务器会中止整个 Muse 运行。ai-memory 写 `"mode": "optional"`，于是记忆服务器不可达只损失召回、会话继续。

不带 `--server-url` 跑 `install-hooks --agent muse` 时从该条目读回 URL。钩子安装器与其事件见[安装指南](/install/)。

**技能**无20332需额外步骤。Muse Code 从 `$XDG_CONFIG_HOME/muse/skills` 与 `~/.agents/skills` 加载用户技能，而 `ai-memory install-skills` 已经写跨客户端的 `~/.agents/skills` 根，所以 ai-memory 路由技能对 Muse 可见。用 `muse skills list` 确认。

来源：<https://dev.meta.ai/docs/muse-code/configuration>、
<https://dev.meta.ai/docs/muse-code/extending>。

---

## DeepSeek Harness（DSH）

**状态**M20664CP 受支持（仅打印）+ 经官方 Claude Code 钩子桥的生命周期钩子。无托管工作流。

DSH 没有固定的 JSON/TOML MCP 配置：MCP 客户端是 profile 的 `cordis.patch.yml` 里的一个 Cordis 插件条目（`@deepseek-ai/dsh-mcp-client`）。因此 `install-mcp` 打印一段可直接合并的补丁片段并拒绝 `--apply`：

```bash
ai-memory install-mcp --client dsh
```

把打印出的 `- insert:` 条目合并进 `$DSH_HOME/profiles/<profile>/cordis.patch.yml`（`web` profile 会热重载其补丁），然后重载或重启该 profile。片段注册默认的无状态 HTTP 端点，且在 `--auth-token`（或已配置的服务器 token）在场时带 `Authorization: Bearer <token>`。

生命周期捕获经 DSH 官方的 Claude Code 钩子桥（`@deepseek-ai/dsh-hooks-claude-code`）运行，它消费 Claude Code 的 `hooks.json`。ai-memory 附带一个 DSH 钩子包与第一方安装器：

```bash
ai-memory install-hooks --agent dsh --apply \
    --server-url "$AI_MEMORY_SERVER" --auth-token "$TOKEN"
```

`--apply` 把 `hooks/dsh` 脚本暂存（spool）在数据目录下，并在旁边写一个生成的 Claude Code `hooks.json`（默认原生 `ai-memory hook` 命令，所以捕获强制捕获排除并保留本地暂存）。然后它打印桥补丁片段——一个挂在 DSH profile 补丁下的 `- insert:` 条目——需要你手工合并进 `$DSH_HOME/profiles/<profile>/cordis.patch.yml`，因为该文件是手工维护的 YAML 补丁层（`install-mcp --client dsh` 拒绝写它也是同一原因）：

```yaml
- insert:
    - id: ai-memory-hooks
      name: '@deepseek-ai/dsh-hooks-claude-code'
      config:
        configPath: '<data-dir>/hooks/dsh/hooks.json'
```

先把桥包与其必需的 `@deepseek-ai/dsh-hook-protocol` peer 一起装进 profile（DSH profile 禁用自动 peer 安装，且 npm 的 `latest` 标签可能落后于在跑的 DSH 预发布版，所以把两个包都钉到你所装的 DSH 版本或 `@next`），例如：

```bash
dsh plugin --profile <profile> add \
  @deepseek-ai/dsh-hooks-claude-code@<dsh-version> \
  @deepseek-ai/dsh-hook-protocol@<dsh-version>
```

（若你也把 `@deepseek-ai/dsh-mcp-client` 手动装进某个 profile，同样钉到同一 DSH 版本或 `@next`。）然后重载或重启该 profile。不带 `--apply` 时，`install-hooks --agent dsh` 打印同一份 `hooks.json` 与补丁片段供手工合并。

二进制只在容器里跑时，用 `setup-agent --agent dsh`，`--to` 指向挂载的钩子目录、`--host-prefix` 指向其在宿主上的路径。把打印的 JSON 存为 `<host-prefix>/dsh/hooks.json`，并合并打印的 Cordis 补丁。这些命令默认用暂存脚本。本地 `install-hooks` 默认仍用原生二进制。

两条桥约束塑造 DSH 捕获：

- 桥只投递七个 Claude Code 事件（`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`Stop`、`SubagentStart`、`SubagentStop`）。`PreCompact` 与 `SessionEnd` 不投递，所以结束的会话保持开放，直到 `ai-memory finalize-session --agent dsh` 关闭它（与 Command Code、Kiro CLI、Antigravity 相同的关闭路径）。
- `SessionStart` 分离运行，其 stdout 无法可靠交付取回的交接；因此 DSH 钩子包从不停领交接。用 `memory_handoff_list` 再 `memory_handoff_accept` 恢复待处理交接，或让模型这么做。DSH 会话存为 `agent=dsh`，绝不存为 `claude-code`。

DSH 可以在部署的默认策略（而非会话的权限模式）下，在其进程沙箱里跑钩子命令。默认 `workspace-write` 策略下，工作区之外的写入（如 `<data-dir>/hook-spool`）被拒（DSH 0.3.0-rc.2 Windows 上实测）。原生钩子写不了自己的暂存时，它在钩子时间预算内把每个事件直接发给服务器一次，而不是丢弃（#2952）。直接尝试也投递不了的事件（服务器宕机或饱和）会丢失，因为没有暂存可重试，钩子向 stderr 打印 `ai-memory hook warning: failed to spool lifecycle event; capture for this event was skipped`，同时仍以 0 退出。

Linux 与 macOS 上有持久捕获可用：把 ai-memory 数据目录（以物理绝对路径）加进部署沙箱策略的 [`additionalWritableRoots`](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/packages/sandbox/sandbox-policy/README.md)。Windows 上 DSH 对子进程（钩子命令在内）忽略该设置，那里只能直接投递。Windows 沙箱[限制写入与删除、不限制网络访问](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/packages/sandbox/sandbox-windows-acl/README.md)，所以直接尝试可达服务器。别为此把整个部署切到 `danger-full-access`：那也会关掉审批。

### 检查 DSH 是否真的在跑钩子

MCP 正常却没有 DSH 会话被捕获时，按顺序检查两件事：

1. 两个包都在 profile 里，且版本与你在跑的 DSH 一致。桥加载时导入 `@deepseek-ai/dsh-hook-protocol`，而 DSH 包不含它。缺它桥永不启动、钩子不跑。
2. DSH 的会话日志里有 `hook/invoked` 与 `hook/result` 条目。result 带退出码与钩子 stderr 的开头，ai-memory 的上述警告就出现在那里。DSH 默认用 Zstandard 压缩该日志。

在工作区外写标记文件的钩子不是有效测试：沙箱拒绝该写入，所以即使钩子跑了文件也不存在。改用一个以码 2 退出的 `UserPromptSubmit` 命令，然后重启 DSH——它在启动时读一次钩子配置。钩子跑了 DSH 就会拦下提示词。之后移除该命令并再次重启。

---

## Prime Agent

**状态**M24158CP 受支持。不宣称生命周期钩子或托管工作流。

[Prime Agent](https://github.com/PrimeIntellect-ai/prime-agent) 从其智能体目录 `settings.json` 的 `mcpServers` map 读用户 MCP 服务器：`$PRIME_AGENT_CODING_AGENT_DIR/settings.json`，默认 `~/.prime/agent/settings.json`。项目的 `.prime/agent/settings.json` 覆盖它；用 `--config-file` 传该路径。

```json
{
  "mcpServers": {
    "ai-memory": {
      "type": "http",
      "url": "http://127.0.0.1:49374/mcp",
      "bearerTokenEnvVar": "AI_MEMORY_AUTH_TOKEN"
    }
  }
}
```

```bash
ai-memory install-mcp --client prime-agent --apply \
  --server-url "http://homelab:49374/mcp" \
  --auth-token "$TOKEN"
export AI_MEMORY_AUTH_TOKEN="$TOKEN"   # 在你启动 prime-agent 的那个 shell 里
```

Prime Agent 0.10 如何对待条目，决定了生成条目的形状：

- **token 是引用、不是写入**：Prime Agent 只在 `bearerTokenEnvVar` 里的变量已设或存在 OAuth 授权时，才把用户 HTTP 服务器视为已连接，并在模型提示词里点名它（`Enabled generic MCP servers: ai-memory`）。字面 `headers.Authorization` 仍能抵达服务器，但不会列出它，所以 `install-mcp` 写 `"bearerTokenEnvVar": "AI_MEMORY_AUTH_TOKEN"`，token 不进 `settings.json`。变量未设时 Prime Agent 把服务器显示为未连接，调用失败。
- **没有 token** 时条目只有 `type` + `url`。经 `mcp.call_tool("ai-memory", ...)` 的调用仍然可用，但服务器不出现在提示词里、`/mcp` 也不显示为已连接。用 `AI_MEMORY_AUTH_TOKEN` 跑服务器并传 `--auth-token` 即可让它被列出。
- **用 camelCase 键**：Prime Agent 0.10.0 自己的 `prime-agent mcp add --bearer-token-env-var` 写 `bearer_token_env_var`，其 settings 加载器忽略该键。用 `install-mcp` 或手工编辑文件。

Prime Agent 不把 MCP 工具暴露为原生工具。模型从其持久 Python REPL 调它们：`await mcp.list_tools("ai-memory")`，然后 `await mcp.call_tool("ai-memory", "memory_query", {...})`。请求不带会话 id 或工作目录，所以 Prime Agent 是静态客户端（static client）：项目作用域调用上传 `workspace` 和 `project`（`ai-memory install-instructions --target AGENTS.md` 的路由片段如此说明，且 Prime Agent 加载 `AGENTS.md`）。

Prime Agent 0.10 是一次 Rust 重写：其 0.9 版本基于 Pi 构建的 TypeScript 扩展已消失，且它没有生命周期钩子面。因此不宣称自动捕获与交接注入，`install-hooks --agent pi` 也不适用。让智能体离开前调 `memory_handoff_begin`、恢复时调 `memory_handoff_accept`。

已对照 Prime Agent 0.10.0 验证。来源：
<https://github.com/PrimeIntellect-ai/prime-agent>（`crates/pa-core/src/mcp/mod.rs`、
`crates/pa-cli/src/mcp_command.rs`、`prime-agent-runtime/src/rlm/mcp.py`、
`skills/mcp/SKILL.md`）。

---

## Claude Desktop

**状态：**✅ 支持 MCP（经 HTTP 的 stdio 垫片）。❌ Chat 标签页无生命周期钩子。Code 标签页跑的就是 Claude Code 本身，其本地会话由 [Claude Code](#claude-code) 的钩子捕获。

**配置文件：**
- macOS：`~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows：未打包安装是 `%APPDATA%\Claude\claude_desktop_config.json`，或检测到 MSIX 打包安装时
  `%LOCALAPPDATA%\Packages\Claude_<id>\LocalCache\Roaming\Claude\claude_desktop_config.json`。`install-mcp` 自动检查 `Claude_*` 包目录并偏好已含配置的那个。多个候选仍有歧义时，它停下来要求显式 `--config-file` 而不是猜。
- Linux：`~/.config/Claude/claude_desktop_config.json`。Anthropic 以 beta 形式向 Debian 系发行版
  （Ubuntu 22.04+、Debian 12+）分发 Claude Desktop。`install-mcp --client claude-desktop` 写
  在那里（设了 `$XDG_CONFIG_HOME` 时为 `$XDG_CONFIG_HOME/Claude/`）。

**重要**C26962laude Desktop 的 JSON 配置只支持 stdio MCP 服务器。要对接 ai-memory 的 HTTP 端点，经社区的 [`mcp-remote`](https://www.npmjs.com/package/mcp-remote) stdio 垫片桥接。要求同机装有 Node.js。

```json
{
  "mcpServers": {
    "ai-memory": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "http://127.0.0.1:49374/mcp"]
    }
  }
}
```

**注意：**
- 改配置后**完全退出并重启** Claude Desktop。「检查更新……」不够。
- Claude Desktop 还有账号级远程自定义连接器与 `.mcpb` 桌面扩展——Anthropic 现在把它们呈现为安装本地 MCP 服务器的主要方式。ai-memory CLI 管理本地 JSON 配置路径，因为它配合 localhost/局域网服务器、且不需要发布 HTTPS 连接器。
- `claude_desktop_config.json` 里的服务器也会抵达 Code 标签页的本地会话，与 `~/.claude.json` 和 `.mcp.json` 并列；两者定义同名服务器时，Code 标签页用
  `claude_desktop_config.json` 条目。
- Claude Desktop 的常规 Chat 面暴露 MCP 工具但不跑生命周期钩子，所以 ai-memory 无法自动捕获其提示词/工具，也无法注入会话边界交接。
- Code 标签页读与 CLI 相同的 `~/.claude/settings.json`，所以
  `install-hooks --agent claude-code` 已捕获其本地会话
  （存为 `claude-code`）。不带项目文件夹启动的 Code 会话在
  `~/.config/Claude/scratch-workspaces/` 下的一个临时目录里运行，所以每个都落进自己的
  自动命名项目。
- Cowork 是一个独立界面，ai-memory 不宣称捕获它。Linux 上，Anthropic 在 QEMU/KVM 虚拟机里跑 Cowork 任务；
  宿主钩子能否抵达尚未验证。
- 重启后 MCP 指示器不出现就查日志：
  `~/Library/Logs/Claude/mcp*.log`（macOS）、`~/.config/Claude/logs/`
  （Linux）。Windows 查未打包安装的 `%APPDATA%\Claude\logs\` 或检测到的
  `%LOCALAPPDATA%\Packages\Claude_<id>\` 包下对应的 `LocalCache\Roaming\Claude\logs\` 目录。
- **Windows MSIX 打包**打28257包的 Claude Desktop 是 AppContainer。Windows 把其 `%APPDATA%` 写入重定向进隔离的 `AppData\Local\Packages\Claude_<id>\LocalCache\Roaming\` 树，本 CLI 这类未打包进程必须直接寻址那里。`install-mcp --client claude-desktop --apply` 检测到并自动写打包位置。旧版 ai-memory 上，把 `--config-file` 直接指向 `LocalCache` 路径。
- 来源：<https://code.claude.com/docs/en/desktop-linux>、
  <https://code.claude.com/docs/en/desktop#shared-configuration>、
  <https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop>、
  <https://support.claude.com/en/articles/11175166-how-to-connect-remote-mcp-integrations-to-claude>、
  <https://support.claude.com/en/articles/13837440-use-plugins-in-claude>、
  <https://learn.microsoft.com/en-us/windows/msix/msix-containerization-overview>

---

## Gemini CLI

**状态：**✅ 支持 MCP。✅ 经 `ai-memory install-hooks --agent gemini-cli --apply` 支持生命周期钩子。✅ 经 `ai-memory run gemini`（别名 `gemini-cli`；见[托管工作流](/managed-workstreams/)）支持托管工作流。

**配置文件：**
- 用户：`~/.gemini/settings.json`（或 `$GEMINI_CLI_HOME/.gemini/settings.json`）
- 项目：`.gemini/settings.json`

Gemini CLI 对 streamable-HTTP MCP 端点用 `httpUrl`（不是 `url`）。`timeout` 单位毫秒。

```json
{
  "mcpServers": {
    "ai-memory": {
      "httpUrl": "http://127.0.0.1:49374/mcp",
      "timeout": 5000
    }
  }
}
```

**钩子：**

```bash
ai-memory install-hooks --agent gemini-cli --apply
```

Gemini CLI 的生命周期事件名与 Claude Code 不同，所以用 `install-hooks --agent gemini-cli` 而非复制别的智能体的设置。ai-memory 把 Gemini 的 `SessionStart`、`SessionEnd`、`BeforeAgent`、`AfterAgent`、`BeforeTool`、`AfterTool`、`PreCompress` 事件映射到共享钩子捕获路径；`SessionStart` 也取待处理交接。`BeforeAgent` 存储每条用户提示词，`AfterAgent` 标记每回合结束。Gemini 交给两者的提示词都附上了每个 `@` 引用文件的内容；ai-memory 只保留你的原话，且从不存储 `AfterAgent` 携带的模型回复。Docker 包装器的脚本钩子剪不掉文件内容，所以跳过带文件内容的提示词。重跑 `install-hooks --agent gemini-cli --apply` 可把这两个事件加进既有安装。

**注意：**
- Gemini 也支持 stdio（`command`/`args`）与 SSE（`url`）。
  只有 `httpUrl` 覆盖 streamable HTTP。别在一个条目里混用。
- 改 `~/.gemini/settings.json` 后重启 CLI 会话，MCP 服务器与钩子才都重载。
- 来源：<https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md>

---

## Qwen Code

**状态**M30339CP 与生命周期钩子受支持。✅ 经 `ai-memory run qwen`（别名 `qwen-code`、`qwencode`；见[托管工作流](/managed-workstreams/)）支持托管工作流，含转录补跑（transcript backfill）。

**配置文件：**`~/.qwen/settings.json`（用户；设了 `QWEN_HOME` 时为 `$QWEN_HOME/settings.json`）。Qwen 也接受项目级 `.qwen/settings.json`；需要时用 `--config-file` 传该路径。MCP 服务器住在根 `mcpServers` map 下；钩子住在同一文件的根 `hooks` 对象下。

```bash
ai-memory install-mcp --client qwen-code --apply \
    --server-url "https://memory.example/mcp" --auth-token "$TOKEN"
ai-memory install-hooks --agent qwen-code --apply \
    --server-url "https://memory.example" --auth-token "$TOKEN"
```

两个命令都接受别名 `qwen` 与 `qwencode`。Qwen Code 对 streamable-HTTP MCP 端点用 `httpUrl`（不是 `url`），`timeout` 单位毫秒。裸 `url` 键是遗留 SSE 传输；别在一个条目里混用。Qwen 在 `settings.json` 的每个字符串里展开 `$NAME` 与 `${NAME}`。既有服务器、设置与第三方钩子保留，重跑任一命令是无操作。token 文件安装（每次全新 `init`）写 stdio `ai-memory mcp-bridge --no-session-id` 条目而非内嵌 bearer，所以 Qwen 是静态客户端（static client）：项目作用域调用仍需 `workspace` 和 `project`。

钩子安装器注册十一个事件：`SessionStart`、`UserPromptSubmit`、
`PreToolUse`、`PostToolUse`、`PostToolUseFailure`、`PreCompact`、`Stop`、
`StopFailure`、`SessionEnd`、`SubagentStart` 与 `SubagentStop`。API 错误或循环检测终结回合时
`StopFailure` 取代 `Stop` 触发并跑 stop 事件；回合结束存为 `stop failure: <error>`。
定义用空
`matcher`，Qwen 视为匹配全部。每条命令从 stdin 收 Qwen 的
Claude 形 JSON（`session_id`、`cwd`、`tool_name`、`tool_input`、
`tool_use_id`），并对 Qwen 的 Gemini 风格工具强制捕获排除。`UserPromptSubmit` 上，ai-memory 只捕获 Qwen 可选的
`submitted_prompt`——它标识真实的用户提交；不回退到续跑与重试路径用的通用 `prompt` 字段。
待处理交接在
`SessionStart` 以 `hookSpecificOutput.additionalContext` 打印。仅捕获的 `SessionStart` 与 `UserPromptSubmit` 事件保持
静默，因此 `{}` 绝不注入模型上下文。payload 没有
`cwd` 时，钩子用 `QWEN_PROJECT_DIR`。

Qwen 触发真 `SessionEnd`，所以结束的会话无需
`finalize-session` 即关闭。没有 `ai-memory run qwen` 适配器：Qwen 未
文档化稳定的转录存储 schema 与路径。Qwen 读 `AGENTS.md`
与 `QWEN.md`，所以常规 ai-memory 路由片段与智能体技能（Agent Skills）需要
不了 Qwen 专属指令文件。改
`~/.qwen/settings.json` 后重启 CLI 会话，MCP 服务器与钩子才都重载。

来源：[Qwen Code MCP](https://qwenlm.github.io/qwen-code-docs/en/users/features/mcp/)、
[Qwen Code hooks](https://qwenlm.github.io/qwen-code-docs/en/users/features/hooks/)
与 [Qwen Code settings](https://qwenlm.github.io/qwen-code-docs/en/users/configuration/settings/)。

---

## Qoder

**状态**M32518CP 与生命周期钩子受支持。不宣称托管工作流与转录补跑。

**配置文件：**`~/.qoder/settings.json`（用户），或用 `--config-file` 提供的项目
`.qoder/settings.json`。MCP 服务器住在
`mcpServers` 下；钩子住在同一文档的 `hooks` 下。

```bash
ai-memory install-mcp --client qoder --apply \
    --server-url "https://memory.example/mcp" --auth-token "$TOKEN"
ai-memory install-hooks --agent qoder --apply \
    --server-url "https://memory.example" --auth-token "$TOKEN"
```

Qoder 的 MCP 配置接受 stdio `command`、`args` 与 `env`。ai-memory
总是写无会话的 `mcp-bridge` 条目，于是它能用所配的
远程服务器而无需第二个服务器进程争抢数据目录锁。
桥没有生命周期身份；每次项目作用域 MCP 调用都显式传 `workspace` 和 `project`。应用式 token 安装尽量用 ai-memory 的
仅属主 token 文件；打印式配置把 token 放进
条目的 `AI_MEMORY_AUTH_TOKEN` 环境。

钩子安装器注册八个携带有用记忆状态的有文档事件：`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、
`PostToolUseFailure`、`PreCompact`、`Stop` 与 `SessionEnd`。Qoder 发送
`session_id`、`cwd`、`tool_name`、`tool_input`、
`tool_use_id` 等 Claude 形字段，所以捕获排除由同一个闭源解析器强制。
SessionStart 经
`hookSpecificOutput.additionalContext` 交付待处理交接；payload 缺
`cwd` 时回退
`QODER_PROJECT_DIR`。Qoder 要求钩子变更后重启。

Qoder 读 `AGENTS.md` 与共享 `~/.agents/skills`，所以常规路由
片段与已装智能体技能不需要 Qoder 专属副本。没有
`ai-memory run qoder` 适配器或原生转录补跑，因为没有文档化稳定的
原生转录存储契约。

来源：[Qoder hooks](https://docs.qoder.com/cli/hooks) 与
[Qoder MCP](https://docs.qoder.com/cli/mcp-reference)。

---

## MiniMax Code

**状态**M33813CP 与生命周期钩子受支持。不宣称托管工作流与转录补跑。

**数据目录：**`$MINIMAX_DATA_DIR`，否则 `~/.minimax`**配33858置文件（MCP）：**`<data dir>/mcp.json`，服务器在根 `mcpServers` map 下**钩33908子**本34024地插件 `<data dir>/plugins/ai-memory/`
（`.claude-plugin/plugin.json` 与 `hooks/hooks.json`）。**技能**共34053享的
`~/.agents/skills`。

```bash
ai-memory install-mcp --client mcode --apply \
    --server-url "https://memory.example/mcp" --auth-token "$TOKEN"
ai-memory install-hooks --agent mcode --apply \
    --server-url "https://memory.example" --auth-token "$TOKEN"
```

两个命令都接受别名 `minimax-code`。mcode 从 `mcp.json` 读 `stdio`、
`http`、`streamable-http` 与 `sse` 服务器，缺失时从 `command` 或 `url` 推断类型。显式给了 token 时，ai-memory 写 Claude Code 的
`type: "http"` 条目，带 `url` 与 `Authorization: Bearer …` 头。安装的 token 在
`[auth].bearer_token_file` 里时，`install-mcp` 改写无会话的 `mcp-bridge`
stdio 条目。无论哪种，mcode 都不转发会话 id，所以项目作用域调用显式传
`workspace` 和 `project`。

mcode 从 `<data dir>/plugins/<name>/` 加载 Claude Code 格式插件，
无需注册步骤即可启用本地插件。插件钩子在
TUI、`mcode exec` 与 `mcode acp` 里加载。只跑同步 `type: "command"` 处理器；
`timeout` 必须是 1 到 10 的整数秒（默认 5），
范围外的处理器被丢弃。ai-memory 设 10。钩子进程
拿到清空的环境（`PATH`、`HOME`、locale 与临时变量，加
`CLAUDE_PROJECT_DIR`/`MINIMAX_PROJECT_DIR` 与插件根），所以
安装的命令从数据目录下的 token 文件读 bearer。

payload 是 Claude Code 的：`hook_event_name`、`session_id`（`mvs_…`）、
`transcript_path`、`cwd`，以及逐事件的 `prompt`、`tool_name`、`tool_input`、
`tool_use_id` 与 `tool_response`。子智能体在父级的
`session_id` 下上报。mcode 自有工具保持小写名（`bash`、`read`、`write`、
`edit`、`grep`、`glob`、`task_output`、`run_code`），除非其输入契合
Claude Code 的 schema——那样它们以 `Bash`、`Read`、`Write`、
`Edit` 与 `Agent` 到达；捕获排除两者都处理。启用 Programmatic Tool
Calling（TUI 与 `mcode exec` 的默认）时，`run_code` 程序自己的
`tools.bash(…)` 与 `tools.read(…)` 调用各触发一次 `PreToolUse` 与
`PostToolUse`（以 `Bash` 与 `Read`、带绝对 `file_path`），而
`run_code` 本身只触发 `PreToolUse`。`SessionStart` stdout 在
`<plugin-hook-context>` 块内加进会话，待处理交接就在那里交付。

**`SessionEnd` 只在会话被归档时、或运行中进程空闲 30 分钟后触发**。一次性 `mcode exec` 运行与 ACP `session/close`
都不触发它，所以结束的会话要自己关闭：

```bash
ai-memory finalize-session --agent mcode
```

`ai-memory setup` 在其数据目录存在时检测到 mcode；`backup-agents`
与 `restore-agents` 保留 `<data dir>/mcp.json`、`<data dir>/plugins/` 与
共享资产（尊重 `MINIMAX_DATA_DIR`）；`ai-memory uninstall` 移除
MCP 条目并在 `<data dir>/plugins/ai-memory` 完全归 ai-memory 所有时删除它
（保留共享的第三方钩子或自定义 manifest 键）。
payload 省略 `cwd` 时，原生钩子只用 `MINIMAX_PROJECT_DIR`。
没有 `ai-memory run mcode` 适配器，也没有原生转录补跑。

来源：`@minimax-ai/code` 0.8.3 包（[npm](https://www.npmjs.com/package/@minimax-ai/code)）：其 README 与 bundle 里的钩子、插件、MCP 加载器，各对照一次真实 `mcode exec` 与 `mcode acp` 运行核验。

## Junie CLI

**状态**完36343全支持——MCP、生命周期钩子、智能体技能（Agent Skills）、
token 用量提取、智能体备份/恢复，以及托管工作流
（`ai-memory run junie`）。

**配置文件（MCP）：**`$JUNIE_HOME/mcp/mcp.json`（默认
`~/.junie/mcp/mcp.json`），服务器在根 `mcpServers` map 下。
**配置文件（钩子）：**`$JUNIE_HOME/config.json`（默认
`~/.junie/config.json`），在 `hooks` 下。**技能：**`$JUNIE_HOME/skills`
（全局）或 `.junie/skills`（项目）。**指令：**`~/.junie/AGENTS.md`
（全局）或 `AGENTS.md` / `.junie/AGENTS.md`（项目）。

```bash
ai-memory install-mcp --client junie --apply \
    --server-url "https://memory.example/mcp" --auth-token "$TOKEN"
ai-memory install-hooks --agent junie --apply \
    --server-url "https://memory.example" --auth-token "$TOKEN"
ai-memory install-skills --scope global --agent junie
```

每个命令（`install-mcp`、
`install-hooks`、`install-skills`、`setup`、`setup-agent` 与 `run`）都接受别名 `junie-cli`。

HTTP 服务器要求 `url` 与可选 `headers`、省略 `"type"`。设了 `--stdio-bridge` 或安装把 bearer token 保存在
`[auth].bearer_token_file` 里时，`install-mcp` 写普通 stdio `mcp-bridge`
条目（`command` + `args`、无 `"type"`）。

钩子安装器注册七个不带
`matcher` 的原生 `ai-memory hook` 命令：`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、
`Stop`（支持 `--capture-assistant`）、`StopFailure` 与 `SessionEnd`。
为安全起见，Junie 默认忽略项目本地 `.junie/config.json` 钩子，用户级 `$JUNIE_HOME/config.json` 在打开的会话间自动重载。Junie 在后台跑 `SessionStart` 并忽略
其 stdout，所以待处理交接、项目简报与 `reload context` 摘要在
交互 TUI 会话里经 `UserPromptSubmit`（`hookSpecificOutput.additionalContext`）注入；headless（`--task` 或位置参数任务）或 ACP 运行里，经 MCP 调
`memory_handoff_accept`。

来源：[Junie CLI hooks](https://junie.jetbrains.com/docs/junie-cli-hooks.html)、
[Junie CLI MCP configuration](https://junie.jetbrains.com/docs/junie-cli-mcp-configuration.html)
与 [Junie Agent skills](https://junie.jetbrains.com/docs/agent-skills.html)。

---

## WorkBuddy

**状态**M38072CP 与生命周期钩子受支持。不宣称托管工作流与转录补跑。

**配置文件（MCP）：**`~/.workbuddy/mcp.json`，服务器在根
`mcpServers` map 下。**配置文件（钩子）：**`~/.workbuddy/settings.json`，在
`hooks` 下。**技能：**`~/.workbuddy/skills`（全局）或 `.workbuddy/skills`
（项目）。

```bash
ai-memory install-mcp --client workbuddy --apply \
    --server-url "https://memory.example/mcp" --auth-token "$TOKEN"
ai-memory install-hooks --agent workbuddy --apply \
    --server-url "https://memory.example" --auth-token "$TOKEN"
ai-memory install-skills --scope global --agent workbuddy
```

MCP 条目用 Claude Code 的形状：`type: "http"`、`url`，显式给了 token 时加
`Authorization: Bearer …` 头。安装的 token 在 `[auth].bearer_token_file` 里时，`install-mcp` 改写
无会话的 `mcp-bridge` stdio 条目，token 因此永不进
`mcp.json`；桥不转发会话 id，项目作用域调用显式传 `workspace`
和 `project`。

**用之前先信任新服务器**。WorkBuddy 不会自行激活新写入的 MCP 条目：打开其 **custom connector** 设置
（自定义连接器）并批准新加的 `ai-memory` 服务器。无论哪种方式，条目都在
`mcp.json` 里，但批准之前其工具不可用。

钩子安装器为六个 Claude Code 形事件写 CodeBuddy 的原生命令（无脚本包）：`SessionStart`、`UserPromptSubmit`、
`PreToolUse`、`PostToolUse`、`PreCompact` 与 `Stop`。捕获排除由
处理 Claude Code 的同一个闭源解析器强制，且
`SessionStart` 经
`hookSpecificOutput.additionalContext` 交付待处理交接。

**WorkBuddy 不触发 `SessionEnd` 事件**。`Stop` 标记回合结束而非
会话结束，所以空闲会话保持开放，直到你关闭它：

```bash
ai-memory finalize-session --agent workbuddy
```

`ai-memory setup` 在 `~/.workbuddy` 存在时检测到 WorkBuddy，
`ai-memory uninstall` 移除钩子条目。没有 `ai-memory run
workbuddy` 适配器，也没有原生转录补跑。

---

## Antigravity CLI（`agy`）

**状态：**✅ 支持 MCP。✅ 经 `ai-memory install-hooks --agent antigravity-cli --apply` 支持生命周期钩子。

**配置文件（MCP）：**`~/.gemini/config/mcp_config.json`

Antigravity CLI 是 Gemini CLI 的后继者，Go 构建、支持并行子智能体。它用单独的 `mcp_config.json`（而非 Gemini CLI 的合并 `settings.json`），且对 streamable-HTTP 端点用 `serverUrl`（不是 `httpUrl`）。

```bash
# 把 MCP 条目合并进 Antigravity 配置：
ai-memory install-mcp --client antigravity-cli --apply
```

渲染的片段写进 `mcp_config.json` 的 `mcpServers` 下：

```json
{
  "mcpServers": {
    "ai-memory": {
      "serverUrl": "http://127.0.0.1:49374/mcp",
      "timeout": 5000
    }
  }
}
```

**配置文件（钩子）：**`~/.gemini/config/hooks.json`

Antigravity CLI 用命名组钩子格式。每个顶层键是钩子组名；里面事件数组映射到处理器。工具事件（`PreToolUse`、`PostToolUse`）用带 matcher 的嵌套形状；生命周期事件（`SessionStart`、`PreInvocation`、`Stop`）用平铺形状。

```bash
# 经 CLI 一次性：
ai-memory install-hooks --agent antigravity-cli --apply
```

渲染的钩子配置形如：

```json
{
  "ai-memory": {
    "SessionStart": [
      {
        "type": "command",
        "command": "AI_MEMORY_HOOK_URL=http://127.0.0.1:49374 /path/to/session-start.sh"
      }
    ],
    "PreInvocation": [
      {
        "type": "command",
        "command": "AI_MEMORY_HOOK_URL=http://127.0.0.1:49374 /path/to/pre-invocation.sh"
      }
    ],
    "PreToolUse": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "AI_MEMORY_HOOK_URL=http://127.0.0.1:49374 /path/to/pre-tool-use.sh"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "AI_MEMORY_HOOK_URL=http://127.0.0.1:49374 /path/to/post-tool-use.sh"
          }
        ]
      }
    ],
    "Stop": [
      {
        "type": "command",
        "command": "AI_MEMORY_HOOK_URL=http://127.0.0.1:49374 /path/to/stop.sh"
      }
    ]
  }
}
```

**注意：**
- Antigravity CLI 对 HTTP MCP 端点用 `serverUrl`、不是 `url` 或
  `httpUrl`。`--apply` 标志写正确的键。
- MCP 与钩子用不同文件：MCP 属于
  `~/.gemini/config/mcp_config.json`，钩子属于
  `~/.gemini/config/hooks.json`。
- 钩子脚本暂存在 `~/.local/share/ai-memory/hooks/antigravity-cli/` 下。
- 原生 Windows Docker 包装器安装把钩子条目渲染为
  `powershell.exe ... -EncodedCommand <payload>`，让 Antigravity 的外层命令运行器无法展开内层 `$env:` 设置。子进程还强制文本输出并禁用进度，让 PowerShell 不把进度记录序列化为 `CLIXML` 钩子 stderr。升级后重跑 `install-hooks --agent antigravity-cli --apply` 刷新既有条目。
- `SessionStart` 经 Antigravity 的
  `injectSteps[].systemMessage` 输出交付待处理交接，该输出留在会话里供
  后续回合使用。`PreInvocation` 在每次模型调用前触发；
  `invocationNum = 0`（用户回合的开始）时，原生钩子从会话转录
  记录该回合的提示词；在没有
  `SessionStart` 的构建上，改由首回合的 `PreInvocation` 交付交接。
- Antigravity 没有会话结束钩子。在没有东西继续运行时结束回合的 `Stop`
  会写一个回合检查点（一个摘要页与一个刷新的交接，会话保持开放），项目中
  一旦该会话静默满 10 分钟，新会话就会收到它。跑
  `ai-memory finalize-session --agent antigravity-cli` 立即关闭会话并
  排队选择启用的 SessionEnd 整编。首次收尾后会话继续时，用
  `ai-memory finalize-session --agent antigravity-cli --reopen --session-id <uuid>`
  重新关闭，让会话结束路径在新观察上重跑（无新内容时重跑是
  无害的无操作）。转录读取的限制见
  [安装指南](/install/)。
- `memory_handoff_begin` 总是创建显式手工交接；它按 cwd 匹配覆盖全项目、默认属于创建它的操作者。只在要发布给项目里每个操作者时传 `shared=true`。转发自己钩子会话 id 的客户端（会话感知桥、OpenCode 2）会让该会话的 id、外壳与 cwd 记录在交接上——但仅当服务器已为同一操作者把该会话记录在交接的项目里。Antigravity 的静态 HTTP 连接不转发会话，所以其手工交接没有 `from_session_id` 与 `from_agent = other`。会话本身必须结束并产出带归因的自动交接时，用显式的 Antigravity 收尾器。
- 内建 `/web` 路由显示编译 wiki 页面、不是裸会话或观察行。验证钩子捕获：比较一条提示词前后 `ai-memory status` 的 `sessions` 与 `observations` 计数。
- 来源：<https://antigravity.google/docs/hooks>

---

## Zero（Gitlawb/zero）

Zero 把 MCP 服务器管理在 `~/.config/zero/config.json`（非默认 XDG 设置下 `$XDG_CONFIG_HOME/zero/config.json`）的 `mcp.servers` map 里，原生 HTTP 传输 + bearer 头：

```bash
ai-memory install-mcp --client zero --apply \
    --server-url "http://homelab:49374/mcp" --auth-token "$TOKEN"
```

合并出：

```json
{
  "mcp": {
    "servers": {
      "ai-memory": {
        "type": "http",
        "url": "http://homelab:49374/mcp",
        "headers": { "Authorization": "Bearer <token>" }
      }
    }
  }
}
```

生命周期捕获独立且无脚本：`ai-memory install-hooks --agent zero --apply` 把 exec 形式条目（原生 `ai-memory hook` 命令 + 参数、stdin 收 JSON payload——无 shell）合并进 `~/.config/zero/hooks.json`，覆盖 `sessionStart`/`sessionEnd`/`beforeTool`/`afterTool` 加 `specialistStart`/`specialistStop`（映射到 ai-memory 的子智能体事件）。Zero 丢弃 `sessionStart` 钩子 stdout，所以捕获与会话结束交接*创建*可用、交接*注入*不可用——恢复会话开始时让 Zero 调 `memory_handoff_accept`。

Zero 在其执行沙箱里跑钩子命令。默认策略
拒绝所有网络（环回也在内；Linux 上是独立网络命名空间，
macOS 上是 `(deny network*)`），以只读挂载 `/`、写入仅限
工作区与临时目录，并在钩子退出时杀掉钩子分离的子进程。钩子因此够不着 `server_url`：事件落进
`<data_dir>/hook-spool/` 并留在那里。Zero 只允许用户的全局
`~/.config/zero/config.json` 放宽这一点（项目配置只能收紧
它），而 ai-memory 不编辑该文件。要么加

```json
"sandbox": {
  "network": "allow",
  "additionalWriteRoots": ["<ai-memory data dir>"]
}
```

（网络访问是全有或全无，且作用于 Zero
跑的每条 shell 命令，不止钩子），要么设 `"sandbox": {"enabled": false}`。允许网络后，`sessionEnd` 在固定的 10 秒预算内从钩子进程本身投递暂存（spool），因为沙箱会杀掉
其他智能体用的分离排放器；没送出去的保持暂存。两者都不设时，从普通 shell 跑 `ai-memory hook-drain` 投递
暂存事件。遗留的空 `hook-spool/.drain.lock` 不阻塞
那次排放：该锁是 OS 文件锁，持有者退出即释放。

## ZCode（z.ai）

**状态**M44456CP 受支持。生命周期钩子用
`ai-memory install-hooks --agent zcode --apply` 单独安装（见
[支持矩阵](/support-matrix/)）。token 文件安装（每次全新
`init`）下 `install-mcp --client zcode` 被拒，因为 ZCode 只保留
字面头；手工加条目，头从 `<data_dir>/auth-tokens/default` 读取。

**配置文件**Z44681Code 把用户作用域配置放在
`~/.zcode/cli/config.json`，服务器在嵌套的 `mcp.servers` map 下
（与 Zero、OpenClaw 同形）。工作区作用域
（`.zcode/config.json`、`zcode.json`、`.agents/mcp.json`）也存在；用
`--config-file` 显式定位其一。

```bash
ai-memory install-mcp --client zcode --apply \
    --server-url "http://homelab:49374/mcp" --auth-token "$TOKEN"
```

合并出：

```json
{
  "mcp": {
    "servers": {
      "ai-memory": {
        "type": "http",
        "url": "http://homelab:49374/mcp",
        "headers": { "Authorization": "Bearer <token>" }
      }
    }
  }
}
```

条目 schema 严格：带 `type`/`url`/`headers`/`enabled`/`timeoutMs` 之外任何键的条目被静默丢弃，所以
生成的注册恰好只带这些键。默认无状态
`/mcp` 端点不需要风味标记；认证放 `headers` map。
每个作用域的服务器在会话开始时自动连接。

## Swival CLI

**状态**支45384持 MCP。不支持生命周期钩子与托管工作流：Swival 调一个共享的启动/退出回调、不暴露稳定的会话标识符，所以并发会话无法安全关联。

**配置文件**S45462wival 默认读项目作用域的 `.swival/mcp.json`（它自己文档的默认查找），所以 `install-mcp --client swival --apply` 在最近的 `.git` 或 `swival.toml` 祖先下合并进该路径，匹配 Swival 自己的项目根发现。只想指向别的 MCP JSON 文件时传 `--config-file`。

```bash
ai-memory install-mcp --client swival --apply \
  --server-url "http://homelab:49374/mcp" \
  --auth-token "$TOKEN"
```

合并进 `.swival/mcp.json`：

```json
{
  "mcpServers": {
    "ai-memory": {
      "type": "http",
      "url": "http://homelab:49374/mcp",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

`uninstall --only mcp --apply --yes` 从该文件移除匹配的 ai-memory 条目、保留所有无关 MCP 服务器。

## Grok Build CLI

**状态：**✅ 支持 MCP。✅ 经 `ai-memory install-hooks --agent grok --apply` 支持生命周期钩子。交接注入是首个 `PostToolUse`（工具结果之后的 `additionalContext`）。Grok 忽略 `SessionStart` stdout、丢弃放行的 `UserPromptSubmit`，所以那些事件不接受交接。`--apply` 还写
`$GROK_HOME/rules/ai-memory-handoff.md`（默认 `~/.grok/rules/ai-memory-handoff.md`），
让首回合经 `use_tool` 以限定目录键 `ai-memory__memory_handoff_list` 调
`memory_handoff_list`（Grok 只经该元工具暴露 MCP 工具）、且先于任何文件读取，并仅在
该列表为空或有作用域错误时才从
`./.ai-memory.toml` 校正作用域；随后 PostToolUse 认领该行。

**配置文件：**`install-mcp --client grok --apply` 把用户配置写在 `$GROK_HOME/config.toml`（默认 `~/.grok/config.toml`）。用项目或自定义配置文件时，用 `--config-file` 传其确切路径；CLI 不推断项目配置位置。为该通道显式提供 MCP URL 与 token，卸载时手工移除自定义配置条目。

```bash
ai-memory install-mcp --client grok --apply \
    --server-url "http://homelab:49374/mcp" --auth-token "$TOKEN"
```

合并出：

```toml
[mcp_servers.ai-memory]
url = "http://homelab:49374/mcp"
enabled = true

[mcp_servers.ai-memory.headers]
Authorization = "Bearer <token>"
```

**schema 注记（别与 Codex 混淆）：**
- Grok 用 `[mcp_servers.<name>.headers]`；Codex 用 `http_headers`。
- `enabled` 是 Grok 的 MCP 面板会拨动的逐服务器开关。Grok 的 MCP
  页面没有列出它。ai-memory 在新条目上写 `enabled = true`、
  重新应用时保留你的 `enabled = false`。
- 字符串字段支持 `${VAR}` 展开，所以可写
  `Authorization = "Bearer ${AI_MEMORY_AUTH_TOKEN}"` 而非内嵌 token。
- CLI 替代：`grok mcp add --transport http ai-memory <url>`（bearer 认证加 `--header`）。

生命周期捕获独立：`ai-memory install-hooks --agent grok
--apply` 写 `$GROK_HOME/hooks/ai-memory.json`（默认
`~/.grok/hooks/ai-memory.json`；Grok 发现每个
`$GROK_HOME/hooks/*.json`，第三方钩子文件不动）。事件
镜像 Claude Code 的词汇表（`SessionStart`、`UserPromptSubmit`、
`PreToolUse`、`PostToolUse`、`PreCompact`、`Stop`、`SessionEnd`、
`SubagentStart`、`SubagentStop`），配 Grok 专属脚本包 /
原生 `ai-memory hook --event … --agent grok` 命令。会话结束
交接*创建*可用。注入是首个 `PostToolUse`：JSON
`additionalContext` 带待处理交接与一个选择启用的 `[briefing]`。
子智能体在自己独立的 Grok 会话里运行，其事件带
`subagentType`：其工具调用从不停领交接，其结束关闭
并摘要该会话、不留交接。
托管 Grok 规则已安装时，`memory_handoff_list` 是首回合路径
（技能住在 `.grok/skills` / `$GROK_HOME/skills`（默认
`~/.grok/skills`）；规则住在 `$GROK_HOME/rules` 下）。
`memory_handoff_accept` 在规则缺席
且会话尚未调用任何工具时仍是恢复路径。

Grok 也能在启用那些兼容标志时从 Claude Code / Cursor 兼容源加载 MCP，但卸载隔离与钩子 URL 推断方面，第一方 `install-mcp --client grok` 才是受支持路径。

## Devin CLI

Devin 把用户级 MCP 服务器管理在 `~/.config/devin/mcp_config.json`
（Windows 上 `%APPDATA%\devin\mcp_config.json`）的 `mcpServers` 下：

```bash
ai-memory install-mcp --client devin --apply \
    --server-url "http://homelab:49374/mcp" --auth-token "$TOKEN"
```

合并出：

```json
{
  "mcpServers": {
    "ai-memory": {
      "url": "http://homelab:49374/mcp",
      "transport": "http",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

生命周期捕获独立：

```bash
ai-memory install-hooks --agent devin --apply \
    --server-url "http://homelab:49374" --auth-token "$TOKEN"
```

默认把钩子条目合并进 `~/.config/devin/config.json`（Windows 上 `%APPDATA%\devin\config.json`）的
`hooks` 键下。项目级钩子在 `.devin/hooks.v1.json`（其根对象是平铺的
事件 map）时，传 `--config-file .devin/hooks.v1.json`。

Devin 受支持的生命周期事件是 `SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PostCompaction`、`Stop`、`SessionEnd`。`PostCompaction` 是带 `summary` 字段的 Devin 压缩后事件；不是 Claude Code 的 `PreCompact`。Devin 目前不暴露子智能体 start/stop 钩子，所以没有 Devin 子智能体捕获面可装。

会话启动交接内建：生成的 Devin SessionStart 钩子在有待处理交接时返回 `hookSpecificOutput.additionalContext`。

真实 Devin 钩子 payload 可能缺 `session_id` 与 `cwd`；安装的钩子补齐两者：

- **cwd**：payload 的 `cwd` 在场时优先，然后是 `DEVIN_PROJECT_DIR` 环境变量（Devin 启动器提供时），然后是钩子进程工作目录。
- **会话 id**：payload 没有时，钩子在 `SessionStart` 铸造一个、存进单一逐宿主槽位（`<data-dir>/hook-state/devin-session-id`）、后续事件复用、`SessionEnd` 清除。想钉住外部管理的运行 id 就在钩子环境设 `AI_MEMORY_SESSION_ID`。原生、POSIX shell 与 PowerShell 钩子都使用该钉住值而不改动回退槽位，被钉住的 `SessionEnd` 保留槽位。因为槽位是逐宿主+智能体的，同机*并发*跑的两个未钉住 Devin 会话共享它——最新 `SessionStart` 胜出、早先会话的剩余事件归到它名下（与单槽位 `/handoff` 回退相同的优雅降级姿态）。自带 `session_id` 的 payload 永远优先于两者。

## Kimi Code

**状态：**✅ 支持 MCP。✅ 经 `ai-memory install-hooks --agent kimi-code --apply` 支持生命周期钩子。

**配置文件（MCP）：**`~/.kimi-code/mcp.json`（设了 `KIMI_CODE_HOME` 时 `$KIMI_CODE_HOME/mcp.json`）。

Kimi Code 把任何带 `url` 字段而无 `transport` 字段的 `mcpServers` 条目当 streamable-HTTP 服务器，所以条目不需要 transport 键：

```bash
ai-memory install-mcp --client kimi-code --apply \
    --server-url "http://homelab:49374/mcp" --auth-token "$TOKEN"
```

合并出：

```json
{
  "mcpServers": {
    "ai-memory": {
      "url": "http://homelab:49374/mcp?flavor=moonshot",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

`install-mcp` 自己追加 `?flavor=moonshot` 查询（幂等，重跑不重复）。Moonshot API 按受限方言（「moonshot 风味 json schema」）校验工具参数 schema，拒绝根级 `anyOf`/`oneOf`/`allOf` 组合子（包括 `memory_read_page` 上的 `anyOf`）并在 `tools/list` 以 400 让整个会话失败。ai-memory 服务器对带此风味的请求应答平铺 schema；其他客户端继续原样收到上游 schema。

> **别用 Kimi 自己的 `mcp add` 注册 ai-memory**。Kimi Code 有文档的命令——
>
> ```bash
> kimi mcp add --transport http ai-memory http://127.0.0.1:49374/mcp
> ```
>
> 写入的是裸 URL、没有 `?flavor=moonshot`。服务器于是应答上游 schema，Moonshot 拒绝 `memory_read_page` 的根级 `anyOf`，**每个模型回合都以 400 失败**——包括完全不用工具的回合，因为工具 schema 随每个请求发送。改用 `ai-memory install-mcp --client kimi-code --apply`，它替你写入带风味的 URL。
>
> 该失败格外难归因：`kimi mcp test ai-memory` **通过**，因为它只列出工具、从不发往上游。服务器看着健康，而每个真实回合都在死。
>
> 已经那样注册了？要么按上述重跑 `install-mcp`，要么设服务器侧地板、留着客户端条目不动：
>
> ```bash
> AI_MEMORY_STRIP_ROOT_COMBINATORS=true   # 或 `strip_root_combinators = true`
> ```
>
> 这让每个 `tools/list` 无论有无 `?flavor=` 标记都应答受限方言，所以任何跳过标记的严格客户端都被覆盖——不止 Kimi。请求的标记只能把方言进一步抬高、绝不能压低。#474 报告。

**配置文件（钩子）：**`~/.kimi-code/config.toml`（同一 `$KIMI_CODE_HOME` 基）。Kimi Code 把钩子存为同一份持有其提供方/模型设置的 TOML 文件里的 `[[hooks]]` 数组条目；`install-hooks` 合并 ai-memory 条目、保留其余一切：

```bash
ai-memory install-hooks --agent kimi-code --apply \
    --server-url "http://homelab:49374" --auth-token "$TOKEN"
```

安装的条目覆盖 12 个事件（`SessionStart`、`SessionEnd`、
`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`PostToolUseFailure`
（Kimi Code 只在成功调用上触发 `PostToolUse`）、`Stop`、
`StopFailure` 与 `Interrupt`（错误终结回合或用户中断时取代 `Stop` 触发，存为失败或中断的回合结束）、
`SubagentStart`、`SubagentStop` 与 `PreCompact`），配 Kimi Code 专属
脚本包 /
原生 `ai-memory hook --event … --agent kimi-code` 命令（本地安装默认原生；`~/.local/share/ai-memory/hooks/kimi-code/` 下暂存的脚本是兼容性回退）。捕获即发即忘；待处理交接经钩子 stdout 在 `UserPromptSubmit` 注入（Kimi Code 丢弃 `SessionStart` stdout 但把成功的 user-prompt 钩子输出前置于回合）。

**注意：**
- HTTP 服务器别加 `transport` 字段：仅 `url` 即 streamable HTTP；`transport: "sse"` 选遗留 SSE 传输。
- 别从安装的 URL 剥掉 `?flavor=moonshot` 查询：没有它 Moonshot API 拒绝 `memory_read_page` 的根 `anyOf`、每个会话都在 `tools/list` 失败。
- 钩子条目只接受 `event`、`matcher`、`command`、`timeout`（秒，1-600，默认 30）。任何多余字段让 Kimi Code 加载不了整个 `config.toml`，所以偏好 `install-hooks --apply` 而非手编。
- 多条规则匹配同一事件时 Kimi Code 对相同命令只跑一次。`PostToolUse` 与 `PostToolUseFailure` 复用一个处理器命令，但是互斥的事件触发器，所以成功与失败调用都各捕获一次。

## Command Code

**状态**支52745持 MCP、四个稳定 shell-hook 事件与选择启用的托管工作流。不安装实验性 Mods。

**配置文件**M52803CP 用 `~/.commandcode/mcp.json`、生命周期钩子用 `~/.commandcode/settings.json`。

```bash
ai-memory install-mcp --client command-code --apply \
    --server-url "http://homelab:49374/mcp" --auth-token "$TOKEN"
ai-memory install-hooks --agent command-code --apply \
    --server-url "http://homelab:49374" --auth-token "$TOKEN"
```

MCP 安装器写有文档的用户作用域远程形状：

```json
{
  "mcpServers": {
    "ai-memory": {
      "transport": "http",
      "enabled": true,
      "url": "http://homelab:49374/mcp",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

钩子安装器注册 `SessionStart`、`PreToolUse`、`PostToolUse`、`Stop`。它从每个定义省略外层 `matcher`，因为 Command Code 文档把省略解释为匹配每个工具、并说 matcher 会阻止非工具的 `SessionStart` 与 `Stop` 事件触发。原生安装在本地暂存事件、对有文档的工具信封强制捕获排除、并在 `SessionStart` 用 `hookSpecificOutput.additionalContext` 注入待处理交接。

`Stop` 只是回合边界。最后一轮之后跑 `ai-memory finalize-session --agent command-code`（多个会话共享该项目时加 `--session-id <uuid>`）。托管的 `ai-memory run command-code` 启动在能把原生会话绑定到该运行时，于正常退出自动收尾。其只读适配器在导入可见事件前校验观察到的 v3 头、UUID 文件名与规范检出，并以精确的原生 `--session <uuid>` 选择器恢复。未知转录版本失败关闭。ai-memory 不生成 Mod：该 API 实验性且非沙箱。

来源：<https://commandcode.ai/docs/mcp>、
<https://commandcode.ai/docs/hooks>、
<https://commandcode.ai/docs/mods>、
<https://commandcode.ai/docs/reference/cli>，以及
<https://commandcode.ai/docs/sessions> 的原生会话契约。

## IBM Bob

**状态**I54127BM Bob IDE 与 Bob Shell 的 MCP 与生命周期钩子受支持。不宣称托管工作流与转录补跑。

**配置文件**M54191CP 用 `~/.bob/settings/mcp.json`、生命周期钩子用
`~/.bob/settings/settings.json`。Bob 也接受项目级 `.bob/mcp.json`；需要时用 `--config-file` 传该路径。

```bash
ai-memory install-mcp --client ibm-bob --apply \
    --server-url "https://memory.example/mcp" --auth-token "$TOKEN"
ai-memory install-hooks --agent ibm-bob --apply \
    --server-url "https://memory.example" --auth-token "$TOKEN"
```

两个命令都接受别名 `bob`。MCP 条目用 Bob 原生的
`streamable-http` 传输加 `protocolNegotiation: "legacy"`。Bob 的
自动协商先发一个非标准的 `server/discover` 请求；
有文档的 legacy 设置跳过该探测、以 ai-memory 实现的标准
MCP 初始化开始。既有服务器与设置
保留，重跑任一命令是无操作。

钩子安装器注册 Bob IDE 与 Bob Shell 共享的五个事件：
`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse` 与 `Stop`。
定义省略 `matcher`——Bob 只对工具事件文档化了它。
原生命令从 stdin 收 Bob 的 JSON、对
Claude 形工具字段强制捕获排除，并把待处理交接打印为普通
`SessionStart` 上下文。仅捕获的 `SessionStart` 与 `UserPromptSubmit`
事件保持静默，因此 `{}` 绝不注入模型上下文。

Bob 不暴露真 `SessionEnd`；`Stop` 是回合边界。最后一轮之后，即时摘要与交接要紧时显式收尾：

```bash
ai-memory finalize-session --agent ibm-bob
```

没有 `ai-memory run ibm-bob` 适配器。Bob Shell 文档化了恢复
选择器但没有稳定的转录存储 schema 与路径，所以没有夹具与登录态
验收测试就宣称跨外壳（cross-harness）转录导入并不安全。Bob 读 `AGENTS.md`，所以常规 ai-memory 路由片段
与智能体技能不需要 Bob 专属指令文件。

来源：[Bob MCP configuration](https://bob.ibm.com/docs/ide/configuration/mcp/mcp-in-bob)、
[Bob IDE lifecycle hooks](https://bob.ibm.com/docs/ide/configuration/lifecycle-hooks)、
与 [Bob Shell lifecycle hooks](https://bob.ibm.com/docs/shell/configuration/lifecycle-hooks)。

## Kiro CLI

**状态**支55634持 MCP、v2 生命周期钩子与显式 v2 托管工作流。裸自动工作流选择仍不支持，等待一次登录态的当前格式 v2 验收运行。V3 钩子与托管会话需要它们自己的有文档、经夹具测试的 payload 与存储契约。

**配置文件：**`$KIRO_HOME/settings/mcp.json`、默认 `~/.kiro/settings/mcp.json`。刻意想要 Kiro 更低作用域的项目配置时用 `--config-file .kiro/settings/mcp.json`。

```bash
ai-memory install-mcp --client kiro-cli --apply \
    --server-url "https://memory.example/mcp" --auth-token "$TOKEN"
```

`kiro` 别名等价。命令保留无关设置与服务器，幂等合并此条目：

```json
{
  "mcpServers": {
    "ai-memory": {
      "url": "https://memory.example/mcp?flavor=bedrock",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

Kiro 经 Amazon Bedrock 发送 MCP 工具 schema，后者拒绝根级 `anyOf`、`oneOf`、`allOf`。安装器追加 `?flavor=bedrock`；服务器只为该请求剥掉那些根组合子、保留嵌套 schema 与处理器的运行时校验。Kimi Code 既有 `?flavor=moonshot` 行为独立保持受支持。

Kiro 只允许 HTTPS 的远程 MCP URL。明文 HTTP 只对 `localhost`、`127.0.0.1` 或其他环回地址接受；`install-mcp` 在写配置前拒绝非环回 HTTP URL。家庭实验室部署见[HTTPS 反向代理](/https-via-proxy/)。

ai-memory 经显式引擎目标支持两种有文档的 Kiro 钩子注册格式：

```bash
# v2：更新每个既有的全局智能体定义。
ai-memory install-hooks --agent kiro-cli --apply

# v2 项目本地智能体：显式定位活跃定义。
ai-memory install-hooks --agent kiro-cli --apply \
    --config-file .kiro/agents/<agent-name>.json

# v3：独立全局注册。
ai-memory install-hooks --agent kiro-cli-v3 --apply

# v3 项目本地注册。
ai-memory install-hooks --agent kiro-cli-v3 --apply \
    --config-file .kiro/hooks/ai-memory.json
```

独立格式经交互式 Kiro CLI 2.16.2 `--v3` 会话做过验收测试。

v2 安装器拒绝创建合成智能体文件、改任何一个之前先解析全部目标。项目本地 Kiro 智能体覆盖全局智能体，所以活跃定义在 `.kiro/agents/` 下时必须 `--config-file`。集成保持失败开放、经 `agentSpawn` stdout 注入待处理交接、并尊重 `$KIRO_HOME`。v3 安装器写 PascalCase 触发器的独立 `v1` 文件、保留第三方条目、共享同一失败开放净化器与捕获排除边界。`ai-memory run kiro`（别名 `kiro-cli`）管理默认 v2 引擎；加 `--v3`、`--mode`、或 `--agent-engine v3` 选不兼容的 v3 存储。一旦关联，之后裸的 Kiro 启动透明恢复那个引擎，且裸 `ai-memory run` 考虑两个引擎的检出本地会话而不交叉恢复。

来源：<https://kiro.dev/docs/mcp/configuration/>、
<https://kiro.dev/docs/reference/settings/>、
<https://kiro.dev/docs/hooks/>、
<https://kiro.dev/docs/hooks/types/>、
<https://kiro.dev/docs/cli/v3/hooks-migration/>。

## OpenClaw

**状态：**✅ 支持 MCP。✅ 经 `ai-memory install-hooks --agent openclaw --apply` 生成的原生 OpenClaw 插件支持生命周期钩子。

**配置文件：**`~/.openclaw/config.json`（OpenClaw 文档间接提到该路径；用 `openclaw config show` 核验）。

OpenClaw 显式区分传输。ai-memory 的 HTTP 端点用 `"transport": "streamable-http"`。

```json
{
  "mcp": {
    "servers": {
      "ai-memory": {
        "url": "http://127.0.0.1:49374/mcp",
        "transport": "streamable-http"
      }
    }
  }
}
```

**注意：**
- `install-hooks --agent openclaw --apply` 在 ai-memory 数据目录下写一个本地插件包，然后在 `openclaw` CLI 在 `PATH` 上时跑 `openclaw plugins install --link <dir> --force`。CLI 不可用时，它打印确切的安装命令。
- 插件注册 OpenClaw 的 `session_start`、`session_end`、`before_prompt_build`、`before_tool_call`、`after_tool_call`、`before_compaction`、`agent_end` 钩子。`before_prompt_build` 经 OpenClaw 的 `prependContext` 钩子结果注入待处理交接。
- 插件安装或更新需要 Gateway 重启——除非你的托管 OpenClaw Gateway 在插件源变更后自动重启。
- 来源：<https://docs.openclaw.ai/cli/mcp>、
  <https://docs.openclaw.ai/plugins/hooks>、
  <https://docs.openclaw.ai/plugins/manage-plugins>

---

## Oh My Pi / OMP

**状态：**✅ 经 `install-mcp --client omp`（或 `--client oh-my-pi`）支持 MCP。✅ 经 `ai-memory install-hooks --agent omp --apply`（或 `--agent oh-my-pi`）支持生命周期捕获。

**配置文件：**
- 用户：OMP 智能体目录里的 `mcp.json`：默认 `~/.omp/agent/mcp.json`，命名 profile 下为
  `~/.omp/profiles/<name>/agent/mcp.json`
  （`OMP_PROFILE`，或遗留的 `PI_PROFILE`），或
  该变量迁移默认 profile 时的
  `$PI_CODING_AGENT_DIR/mcp.json`。
- 项目：`.omp/mcp.json`

`PI_CONFIG_DIR` 相对你的家目录改变 `.omp` 根。默认 profile 的显式
`PI_CODING_AGENT_DIR` 保持自己的路径。

当前 Oh My Pi 包暴露 `omp` 二进制与原生 `.omp` 配置目录。此集成用 `omp`（或 `oh-my-pi`）；真正的 `pi` 被单独识别、用下面生成的桥扩展。

```json
{
  "mcpServers": {
    "ai-memory": {
      "type": "http",
      "url": "http://127.0.0.1:49374/mcp",
      "enabled": true
    }
  }
}
```

**生命周期扩展：**

```bash
ai-memory install-hooks --agent omp --apply
# 或：ai-memory install-hooks --agent oh-my-pi --apply
```

这写 `~/.omp/agent/extensions/ai-memory-omp.ts`，OMP 启动时把它发现为直接 TypeScript 扩展。安装或更改文件后重启 `omp`。`--profile <name>`（或 `OMP_PROFILE`）
定位 `~/.omp/profiles/<name>/agent/extensions/`。命名 profile 忽略
`PI_CODING_AGENT_DIR`。默认 profile 的
`PI_CODING_AGENT_DIR` 迁移 OMP 整个 `~/.omp/agent` 家，所以
扩展与 `mcp.json` 改移到 `$PI_CODING_AGENT_DIR`。

Pi 与 OMP 尊重*同一* `PI_CODING_AGENT_DIR`，且每个智能体加载其扩展目录里的每个直接 `*.ts`。把两者指向同一目录会让各自加载两个扩展、把每个事件捕获两次（各按一个智能体身份）。`install-hooks` 与
`ai-memory run` 自动接线检测到时都会警告；给两个智能体
分开的家，或把 OMP 放到一个命名 profile 上——那会把
`PI_CODING_AGENT_DIR` 留给 Pi。

**注意：**
- OMP 扩展是 TypeScript 模块、不是 shell 钩子；stdout 不用于上下文注入。
- 扩展用 OMP 生命周期事件做提示词/工具捕获、用 `before_agent_start` 注入待处理 ai-memory 交接。

## Pi

**状态：**✅ 经生成的桥扩展支持 MCP 与生命周期捕获。Pi 无原生 `mcp.json`；用 `install-hooks --agent pi --apply` 写 `~/.pi/agent/extensions/ai-memory-pi.ts`。设了 `PI_CODING_AGENT_DIR`（它迁移 Pi 整个 `~/.pi/agent` 家）时，扩展写到 `$PI_CODING_AGENT_DIR/extensions/ai-memory-pi.ts`。

```bash
ai-memory install-hooks --agent pi --apply
```

生成的扩展把生命周期事件 POST 到 `/hook`、在 `before_agent_start` 取待处理交接、初始化 ai-memory 的 HTTP `/mcp` 端点、列出工具、并把每个用 `pi.registerTool` 注册。`install-mcp --client pi` 刻意打印此桥指引而不是写一个被忽略的 `~/.pi/agent/mcp.json`。

OMP / Oh My Pi 保持独立：`.omp` 路径用 `--client omp` / `--agent omp`（或 `oh-my-pi`）。

---

## 严格上游的 schema 方言

有些模型 API 按 JSON Schema 的一个更窄方言校验 MCP 工具参数 schema，会让整个 `tools/list` 以 400 被拒。ai-memory 可以按请求应答一个放宽的方言：在 MCP URL 上加 `?flavor=` 查询，或对带不动查询的客户端经配置全服务器生效。运行时参数校验在所有方言下完全一致——变的只是宣告的 schema。

| 标记 | 配置键 | 改变什么 | 谁需要 |
| --- | --- | --- | --- |
| `?flavor=moonshot` | `strip_root_combinators` | 去掉根级 `anyOf`/`oneOf`/`allOf`，另把每个 `#/$defs/*` 引用内联、丢弃清空的 `$defs` 表 | Kimi Code（Moonshot）；由 `install-mcp` 追加。生成的 Pi 扩展的 MCP 桥总是请求它，因为 Pi 可能跑在 Moonshot 上 |
| `?flavor=bedrock` | `strip_root_combinators` | 去掉根级 `anyOf`/`oneOf`/`allOf` | Kiro CLI（Bedrock）；由 `install-mcp` 追加 |
| `?flavor=gemini`（别名 `vertex`） | `gemini_safe_schemas` | 上述之外，再把可空联合塌缩成单一 `type` + `nullable: true` | 把 schema 原样转发给 Gemini/Vertex 的客户端，如 Vertex 模型上的 OpenCode |

Moonshot 的校验器从不解析 `$ref`：任何引用——根级或嵌套——都以 "detected infinite recursion without termination condition" 让请求失败。内联组合子（如 `Option<T>` 参数上的可空联合）可以通过。Codex 把 MCP 输入 schema 原样转发进 Responses 的
`tools.function.parameters`，所以即使它不是 Kimi Code 也需要 Moonshot 标记。`?flavor=bedrock` 与 `?flavor=gemini` 保留
`$defs`/`$ref` 对，其上游能解析它们。

`install-mcp` 为上游固定的客户端自己追加前两个标记。其他客户端显式传方言：

```bash
ai-memory install-mcp --client command-code --flavor gemini --apply
```

这是操作者选择而非又一个逐客户端默认，因为 Command Code 或 OpenCode 这类客户端前端接多个模型：只有路由到 Vertex 时才需要 Gemini
方言，为所有人钉死在那里会把 schema 收窄到那些从未遇到问题的模型。`--flavor`
覆盖客户端内建默认而不是叠加第二个标记，且
`uninstall` 在每个客户端上匹配每个标记，所以这样钉住的条目
仍会被移除。

Gemini 方言存在的原因是 `schemars` 把每个可选工具参数渲染成可空联合：

```json
"max_proposals": {
  "description": "Override the maximum validated proposal count for this run.",
  "type": ["integer", "null"], "format": "uint", "minimum": 0
}
```

Google 的 `Schema`（Vertex/Gemini 的 `functionDeclaration.parameters`）只接受一个 `type`，且把 `any_of` 视为与其余同级键互斥，所以原样转发的转换器会产出旁边还挂着 `description` 的 `any_of`，Vertex 拒绝该请求：

```
Unable to submit request because `ai-memory_memory_auto_improve` functionDeclaration
`parameters.max_proposals` schema specified other fields alongside any_of.
When using any_of, it must be the only field set.
```

该方言把它塌缩为 `"type": "integer"` 加 `nullable: true`——与 Gemini CLI 在客户端侧做的同一套归一化，这也正是 Gemini CLI 和 Antigravity CLI 在 Vertex 上无需任何标记就能工作、不需要它的原因。直通客户端在 `tools/list` 以该错误失败时用它。

`install-mcp` 不为任何客户端追加 `?flavor=gemini`：OpenCode 与提供商无关，那里正确的杠杆是服务器端配置键。

```bash
# 全服务器生效，面向带不动查询标记的客户端
AI_MEMORY_GEMINI_SAFE_SCHEMAS=true ai-memory serve
# 或 config.toml 里的 `gemini_safe_schemas = true`

# 或按客户端，在其 MCP 配置里手写
#   "url": "http://homelab:49374/mcp?flavor=gemini"
```

直接检查 `tools/list` 可确认请求拿到的是哪个方言：

```bash
curl -s 'http://127.0.0.1:49374/mcp?flavor=gemini' \
    -H 'Accept: application/json, text/event-stream' \
    -H 'Content-Type: application/json' \
    -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' \
  | jq '.result.tools[] | select(.name=="memory_auto_improve")
        | .inputSchema.properties.max_proposals'
```

---

## 紧凑 12 工具 MCP profile（`core`）

把每个 MCP 工具 schema 预先加载进提示词（没有延迟工具搜索）的客户端，可以选择启用一个 12 工具的日常编码面，同时默认 `/mcp` 保持全部 27 个工具：

- **逐客户端、装时设置**：`ai-memory install-mcp --client <client> --tool-profile core --apply`（HTTP URL 上追加 `?profile=core`、组合在 `?flavor=` 之后，`mcp-bridge` 条目上传 `--profile core`；`ai-memory uninstall` 移除每种组合）。
- **直接 HTTP 查询标记**：`/mcp?profile=core`（或 `/mcp?flavor=gemini&profile=core`）。
- **stdio 桥**：`ai-memory mcp-bridge --profile core`（别名 `--tool-profile core`），向上游发送 `profile=core` 并在本地强制同一允许清单。
- **全服务器地板**：`ai-memory serve --mcp-tool-profile core`，同时约束 stdio 与 `/mcp`，`?profile=full` 无法把服务器放宽回 27 个工具。

`core` 启用 `memory_query`、`memory_read_page`、`memory_recent`、
`memory_write_page`、`memory_patch_page`、`memory_handoff_list`、
`memory_handoff_accept`、`memory_feedback`、`memory_message_list`、
`memory_message_pop`、`memory_message_send` 与 `memory_message_cancel`。
非 core 的 `tools/call` 请求
与未知或空白 `?profile=` 值失败关闭，报 JSON-RPC `-32602`
（`invalid_params`）。

---

## 注册 MCP 之后——验证它能用

无论用哪个客户端，第一道健全性检查相同：让模型列出它能调的 MCP 工具，或显式调 `memory_status`。

```
You: List the MCP tools you can call. Use one of them to check
     ai-memory's status.

Model (any client): I can call: memory_query, memory_recent,
     memory_status, memory_briefing, memory_explore,
     memory_handoff_accept, memory_handoff_begin, memory_handoff_cancel,
     memory_handoff_list,
     memory_consolidate, memory_auto_improve, memory_write_page,
     memory_read_page, memory_read_session_observations,
     memory_delete_page, memory_feedback,
     memory_lint, memory_forget_sweep, memory_install_self_routing.
     memory_status reports: 0 pages, 0 observations, 0 sessions.
```

模型看得到工具但不主动调用时，刷新托管路由包。`memory_install_self_routing` 工具只读：返回轻量带标记指令块、标记字符串、智能体文件名提示、托管技能 payload（`name`、`description`、`relative_path`、`content`）、以及 `.claude/skills`、
`.agents/skills`、`.grok/skills`、`$GROK_HOME/skills`（默认
`~/.grok/skills`）、GitHub Copilot CLI 的 `.github/skills` 与
`$COPILOT_HOME/skills`（默认 `~/.copilot/skills`）的权威项目/全局目标提示、加覆盖指引。智能体应使用自己的文件编辑工具写那些工件、同时保留无关用户内容。

模型看不到任何这些工具，说明 MCP 注册没被拾取。检查：

1. **服务器在跑吗？**`curl http://127.0.0.1:49374/mcp` 应返回 JSON-RPC 错误（不是 connection refused）。被拒就启动 ai-memory：`docker start ai-memory` 或 `ai-memory serve --transport http`。
2. **客户端重载配置了吗**C65796laude Desktop 与 OMP 需要重启。Cursor 监视钩子但通常需要 MCP 重载/开关。OpenClaw 插件变更需要 Gateway 重启——除非它自动重启了。
3. **端口对吗**a65904i-memory 默认 **49374**（十六进制 `0xC0DE`）。重映射过就更新每个客户端配置里的 URL。

模型看得到工具但全部报错，说明服务器多半跑在意料之外的数据目录。查 `docker logs ai-memory` 或 `ai-memory status --json` 看磁盘上的数据目录。

---

## 自动交接什么时候真的工作？

跨智能体交接（README 的招牌卖点）需要两边——*结束*会话的智能体与*开始*下一个的智能体——都配合 ai-memory：

| 侧 | 需要什么 | 覆盖 |
|---|---|---|
| **结束侧** | 智能体须经真会话结束钩子、手工收尾器、或 `memory_handoff_begin` 创建交接。 | Claude Code、Codex（原生 `SessionEnd`，Codex CLI 0.145.0+）、Devin CLI、Cursor、Gemini CLI、Grok Build CLI、Zero、Kimi Code、OpenClaw、OpenCode、OMP 内建自动。Antigravity CLI、两个 Kiro CLI 引擎与 Command Code 无可靠真会话结束事件；最后一轮之后跑带相应 `--agent` 的 `ai-memory finalize-session`（Codex 早于 0.145.0 时也是回退）。Swival 这类仅 MCP 客户端必须显式调 `memory_handoff_begin`。 |
| **启动侧** | 要么 (a) 会话启动/插件路径经 `/handoff` 注入交接，要么 (b) 模型先用 `memory_handoff_list` 检视、再用 `memory_handoff_accept` 认领（`handoff_id` 来自列表）。 | (a) 对 Claude Code / Codex / Devin CLI / Cursor / Gemini CLI / Antigravity CLI / Kimi Code / Grok Build CLI / 两个 Kiro CLI 引擎 / Command Code / OpenClaw / OpenCode / OMP 内建。Grok 的 (a) 是首个 `PostToolUse` 的 `additionalContext`，不是 SessionStart；`install-hooks --agent grok --apply` 还安装首回合 `memory_handoff_list` 用户规则，让该工具存在。Zero 丢弃 SessionStart stdout；Swival 仅 MCP。那些客户端用 (b)。(b) 对任何 MCP 客户端都行——只要轻推模型；见[托管路由包](/usage/#安装路由片段与智能体技能)。 |

OpenCode 用其官方 `session.deleted` 插件事件做真会话结束投递。OpenCode V2 插件在 V2 事件流上订阅同一事件名，并经 `context` 钩子注入交接，取代 v1 已移除的 `experimental.chat.system.transform`。其生成的插件还在正常插件拆除期间从 `dispose` 为仍活跃的会话发送去重的尽力关闭；突兀的进程退出仍可能丢掉那个回退，所以 `session.deleted` 仍是主要关闭路径。

Codex 与 Antigravity 的 `Stop` 事件不是会话结束，Codex 在用户中断回合时取代 `Stop` 触发的 `Interrupt` 也不是：钩子安装把它接到同一 stop 钩子，存为 `interrupt` 回合结束。Codex 的钩子安装
为 CLI 0.145.0 及以后注册原生 `SessionEnd`；Antigravity 仍需
显式收尾。`ai-memory finalize-session` 对较旧客户端或错过的原生结束默认 Codex，`--agent antigravity-cli` 选
Antigravity。该命令为当前 workspace/project 找最新匹配的开放会话，并经与真实钩子客户端相同的服务器路径投递合成 `session-end` 事件。
只想关闭该作用域内所选智能体的每个匹配开放会话时才用 `--all`。

典型的混合工作流长这样：

- **Claude Code → Cursor**C67789laude Code 的 `SessionEnd` 自动创建交接。装了 `install-hooks --agent cursor --apply` 时，Cursor 的 `sessionStart` 钩子取回并前置它。
- **Claude Desktop → Claude Code**C67928laude Desktop 不写交接（无钩子）。要在 Claude Code 里恢复，退出前得在 Claude Desktop 里手工调过 `memory_handoff_begin`。无论哪种方式，ai-memory 的 wiki 内容经 `memory_query` 都可用。
