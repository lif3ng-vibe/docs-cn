---
title: 追踪编码代理会话
description: 记录 Claude Code、Codex 与 OpenCode 的会话，并在 Lens 中查看它们的对话与工具调用。
---

import AgentPrompt from '@site/src/components/Conversion/AgentPrompt';

# 追踪编码代理会话

在 Lens 中记录 [Claude Code](#claude-code)、[Codex](#codex) 或 [OpenCode](#opencode) 的会话。在 **Traces** 中打开某个会话，即可查看它的提示词、回复、模型调用与工具调用。

你需要一套运行中的 Lens 安装。如果从零开始，请先参照 [Lens 部署指南](./deployment/local.md)。

在 **Internal** 视图中，可直接跳到 [Claude Code](#claude-code)、[Codex](#codex) 或 [OpenCode](#opencode) 的配置说明，并按你的部署形态选择地址与密钥。

| Agent 的接入方式 | 插件使用的地址 | 插件使用的密钥 |
| --- | --- | --- |
| **经由 LiteLLM 网关**：Agent 的模型调用已经经过一台[已接入 Lens](./deployment/litellm.md) 的网关 | 你的网关地址，例如 `http://localhost:4000` | Agent 进行模型调用时本来就在用的 LiteLLM 密钥 |
| **独立版 Lens**：Agent 不使用 LiteLLM | 你的 Lens 地址，例如 `http://localhost:4318` | 一把专用的 Lens 追踪密钥（tracing key） |

在 **Developer** 视图中，打开 **Agents > Connect agent**，选择你的编程 Agent（coding agent），并复制它的配置说明。把说明粘贴给该 Agent，让它配置追踪并执行一个任务。走独立版路径时，**Copy instructions with new key** 会帮你创建追踪密钥。若要手动安装插件，请参照对应 Agent 的章节。

走网关时，网关会在每条追踪记录上标记密钥所属的用户与团队，再转发给 Lens。追踪密钥只用于上传遥测数据，不能调用模型，也不能读取追踪记录，请妥善保管。请把示例地址替换为你自己的地址，并保留 URL 中的 `/lens-ingest` 前缀。

## Claude Code

请使用 [LiteLLM Lens plugin for Claude Code](https://github.com/BerriAI/litellm-lens-plugins/tree/main/claude-code)。每个 Claude Code 会话对应一条追踪记录，且不需要任何遥测环境变量。该插件要求安装 Claude Code、`PATH` 中有 Python 3.10 或更高版本，操作系统为 macOS 或 Linux。{/* keep-python-version: Claude Code plugin prerequisite */}

把下面的提示词粘贴给 Claude Code，让它安装并配置插件，或者直接执行后面的命令。

<AgentPrompt id="lens-claude-code" />

安装插件时传入你的地址以及存放密钥的环境变量。当 Claude Code 已经经由你的 LiteLLM 网关时，即网关地址和 `ANTHROPIC_AUTH_TOKEN`：

```bash
claude plugin marketplace add BerriAI/litellm-lens-plugins
claude plugin install litellm-lens@berriai-lens \
  --config lens_url="$ANTHROPIC_BASE_URL" --config lens_key="$ANTHROPIC_AUTH_TOKEN"
```

使用独立版 Lens 时，传入你的 Lens 地址和一把 Lens 追踪密钥：

```bash
export LITELLM_TRACING_KEY="<paste your Lens tracing key>"

claude plugin marketplace add BerriAI/litellm-lens-plugins
claude plugin install litellm-lens@berriai-lens \
  --config lens_url="http://localhost:4318" --config lens_key="$LITELLM_TRACING_KEY"
```

省略这两个 `--config` 选项，Claude Code 会在下次启动时询问地址与密钥。Claude Code 会把密钥保存在它的安全存储中。重复安装不会改动已保存的地址或密钥，因此要修改时请先运行 `claude plugin uninstall litellm-lens@berriai-lens`。

先执行一个任务，然后重启所有已打开的 Claude Code 会话，让它们加载插件：

```bash
claude -p "Reply with exactly: Lens plugin check."
```

打开 LiteLLM 中的 **Lens > Traces** 或独立版 Lens 中的 **Traces**，并按 **claude-code** 过滤。一个会话对应一条追踪记录：每个提示词是一轮对话及其回复，每次工具调用是一个带参数与输出的步骤（包括失败的工具），每次模型调用则是独立的一步，带有其模型、Token 数和回复。子代理（subagent）的步骤嵌套在启动它的那一轮之下。当 Claude Code 的模型调用经由 LiteLLM 网关时，每次模型调用还会显示成本。

插件在每轮结束后于后台发送数据且不打印任何内容，因此追踪记录会在一轮完成时更新。模型调用步骤显示的是自上次调用以来新增的消息，而非完整请求。思考过程、图片和文档不会发送。如果没有追踪记录到达，请查看 `~/.claude/plugins/data/litellm-lens-berriai-lens` 中的 `last_error.txt`。

插件会存储你输入的内容、回复，以及 Claude Code 所运行工具的参数与输出。这些内容可能包含源代码或机密信息，因此请只在你有意保留这些数据的 Lens 部署上使用。

已在 Linux 上使用 Claude Code **2.1.330** 验证。

### 回退方案：Claude Code 原生遥测 {#claude-code-telemetry}

仅在插件无法运行的环境（例如 Windows 或没有 Python）下，才使用 Claude Code 自带的 [OpenTelemetry 导出](https://code.claude.com/docs/en/monitoring-usage)。当 `CLAUDE_CODE_ENABLE_TELEMETRY` 与 `CLAUDE_CODE_ENHANCED_TELEMETRY_BETA` 同时设置时，插件不会发送任何数据，因此会话不会被记录两次；要改用插件，请移除这两个设置。

走网关导出时，请使用支持转发 OTLP 日志的版本，例如 [LiteLLM v1.112.0-rc.2](https://github.com/BerriAI/litellm/releases/tag/v1.112.0-rc.2)。也可以用一把 Lens 追踪密钥把日志直接发送给 Lens。{/* keep-version-note: This is a published gateway build with OTLP log forwarding. */}

```bash
export LENS_OTLP_ADDRESS="http://localhost:4000"   # your gateway address, or your Lens address
export LENS_OTLP_KEY="<your LiteLLM key, or your Lens tracing key>"

export CLAUDE_CODE_ENABLE_TELEMETRY=1
export CLAUDE_CODE_ENHANCED_TELEMETRY_BETA=1
export CLAUDE_CODE_PROPAGATE_TRACEPARENT=1
export OTEL_TRACES_EXPORTER=otlp
export OTEL_LOGS_EXPORTER=otlp
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
export OTEL_EXPORTER_OTLP_ENDPOINT="$LENS_OTLP_ADDRESS"
export OTEL_EXPORTER_OTLP_HEADERS="Authorization=Bearer $LENS_OTLP_KEY"
export OTEL_LOG_USER_PROMPTS=1
export OTEL_LOG_ASSISTANT_RESPONSES=1
export OTEL_LOG_TOOL_DETAILS=1
export OTEL_LOG_TOOL_CONTENT=1
export OTEL_LOG_RAW_API_BODIES=1
export CLAUDE_CODE_OTEL_CONTENT_MAX_LENGTH=16777216
```

端点只填地址、不带路径；Claude Code 会自行添加 `/v1/traces` 和 `/v1/logs`。使用遥测时，每一轮对话都是独立的 `claude_code.interaction` 追踪记录，并在 Lens 中按会话分组。[Lens Claude Code 指南](https://github.com/BerriAI/lens/blob/main/docs/claude-code.md#fallback-claude-code-telemetry)说明了每个变量的作用、缺少它时 Lens 会显示什么，以及如何把这些设置保留在 `~/.claude/settings.json` 中。

## Codex

本地 Codex 桌面端与 CLI 会话请使用 [LiteLLM Lens plugin for Codex](https://github.com/BerriAI/litellm-lens-plugins/tree/main/codex)。这是推荐的 Codex 接入方式：每个会话对应一条追踪记录，每次模型调用是一个带 Token 数的步骤；当 Codex 的模型调用经由你的 LiteLLM 网关时，还会带上成本。自动配置支持 **macOS 与 Linux**，并要求 Python 3.11 或更高版本，以及一个支持插件的 Codex 版本。请在运行 Codex 的那台电脑上执行配置。{/* keep-python-version: Codex integration prerequisite */}

把下面的提示词粘贴给你的编程 Agent，让它安装并配置该集成，或者按后面的手动步骤操作。

<AgentPrompt id="lens-codex" />

在终端中安装插件。桌面端与 CLI 使用同一个插件：

```bash
codex plugin marketplace add BerriAI/litellm-lens-plugins
codex plugin add litellm-lens@berriai-lens
```

新建一个 **Codex 会话**并发送：

```text
Use lens-setup to connect my Codex chats to LiteLLM Lens.
```

在 macOS 上，Codex 会打开一个私有的 Terminal 配置窗口。在 Linux 上，Codex 会打印一条 `bash .../scripts/run.sh setup` 命令，请在自己的终端中执行。然后填写以下值：

| 配置项 | 本地 Lens 取值 |
| --- | --- |
| Lens 接入 URL | `http://localhost:4318`，或从 Lens 复制的地址；末尾带 `/v1/traces` 也可以接受 |
| Lens 追踪密钥 | 专用追踪密钥，在隐藏输入处填入 |
| Agent 名称 | `codex-cli`，即 **Connect agent** 说明中使用的名称 |

确认开始记录，然后**再新建一个会话**，让钩子加载生效。要在 CLI 验证，可在你的项目目录运行：

```bash
codex exec "Reply with exactly: Lens Codex telemetry check."
```

打开独立版 Lens 的 **Traces** 或 LiteLLM 的 **Lens > Traces**，按 **codex-cli** 过滤，并以 **Thread** 视图打开该会话的追踪记录。不要把追踪密钥粘贴进 Codex 提示词，也不要把它当作模型密钥使用。遥测由插件负责；同一条记录不要启用第二个导出器。

CLI 采集已在 Codex **0.171.0** 与插件 **0.5.2** 上验证。如果你是从 `BerriAI/litellm-lens-codex-integration` 安装的插件，请先运行 `codex plugin marketplace remove berriai-lens`，再执行上面两条命令并重新配置一次。每个会话对应一条追踪记录，在一轮对话完成或中断后更新。重新打开会话会续写它的追踪记录。只有配置之后的活动才会被记录。

插件会读取新记录轮次的可见转录条目，包括说明性输出、重复消息、工具结果、模型切换和子代理。缺少完成钩子（completion hook）时，已完成的转录轮次仍可恢复。其覆盖范围与限制详见[覆盖范围与隐私说明](https://github.com/BerriAI/litellm-lens-plugins/tree/main/codex#what-youll-see)。要暂停记录，对 Codex 说：`Use lens-setup to pause recording.`

当 Codex 的模型调用已经经由一台接入 Lens 的 LiteLLM 网关时，请改填网关地址以及 Codex 所用的 LiteLLM 密钥，取代 Lens 端点与追踪密钥。网关会在追踪记录上标记密钥所属的用户与团队，再转发给 Lens。在插件无法运行的环境，Codex 自带的 OpenTelemetry 导出仍可作为回退方案；参见 [Lens Codex 指南](https://github.com/BerriAI/lens/blob/main/docs/codex-cli.md)。

## OpenCode

在 **Agents > Connect agent** 中选择 **OpenCode** 并复制其配置说明。OpenCode 2.3.2 及更高版本使用 Lens 插件；OpenCode 1.x 使用内置遥测。各版本对应的命令见 [OpenCode 配置指南](https://github.com/BerriAI/lens/blob/main/docs/opencode.md)。执行一个任务，然后在 **Traces** 中打开它的会话。

## 覆盖范围与故障排查

Lens 展示的是插件发送的内容，无法从旧追踪记录中找回缺失的部分，且只有配置之后的活动才会被记录。Claude Code 插件不会发送思考过程、图片和文档。Codex 会用明确的省略标记替代媒体内容，并标出不支持的转录条目。本地菜单、权限对话框和部分会话事件不在其中，因此追踪记录并非终端的精确录像。

如果没有 Claude Code 追踪记录到达，请检查 `python3` 是否在 `PATH` 中，查看 `~/.claude/plugins/data/litellm-lens-berriai-lens` 中的 `last_error.txt`，并确认 shell 或 `~/.claude/settings.json` 中没有同时设置 `CLAUDE_CODE_ENABLE_TELEMETRY` 与 `CLAUDE_CODE_ENHANCED_TELEMETRY_BETA`——只要两者都在，插件就不会启用。该文件中出现 `401` 或 `403` 说明密钥与地址不匹配：网关地址应配 LiteLLM 密钥，Lens 地址应配 Lens 追踪密钥。如果 Lens 里只有名为 `chat <model>` 的行，说明网关记录了模型调用，但没有插件追踪记录到达。

追踪记录较大时，用 **Load more steps** 加载后续活动。某一步加载失败时，先重试再加载下一页。子代理分支各自保留自己的消息和工具结果，因此并发的代理不会被混当成同一个发言者。
