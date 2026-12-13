---
title: "受支持的智能体"
description: "探索 Orca 中预先配置的全部编码 CLI 智能体，包括 Claude Code、Codex、Antigravity、Gemini、Grok、DeepSeek Harness、Qoder 和 ZCode。"
source: "https://www.onorca.dev/docs/agents/supported"
---

Orca 可以配合**任意 CLI 智能体**使用——智能体下拉框本质上只是在终端里启动一个进程。以下智能体已预先配置在内置智能体选择器中，一键即可启动/完成设置；支持更深度集成（钩子、状态、用量追踪、结构化聊天、账号切换）的会在表中注明。

> **权限安全**：以下默认值会在新启动时传入各智能体的跳过权限标志。worktree 是一次隔离的检出，不是安全沙箱：智能体仍能访问其进程可用的文件和网络资源。除非你有意信任该智能体和任务，否则请在 **Settings → Agents → Agent Permissions** 中选择 **Manual**。

## 权限默认值

对新启动的会话，Orca 会为每个受支持的 CLI 预填跳过权限确认的标志——Claude 用 `--dangerously-skip-permissions`，Codex 用 `--dangerously-bypass-approvals-and-sandbox`，Gemini / Cursor / Crush / Kimi / Muse / Rovo Dev / Hermes / GitHub Copilot / Command Code 用 `--yolo`，ZCode 用 `--mode yolo`，其他暴露了等效标志的智能体同样处理。这些标志允许智能体不经逐条确认 shell 命令就采取行动；使用前请先审视信任边界。

想把所有未自定义的终端智能体启动在 **Yolo**（放开权限）与 **Manual**（手动确认）之间统一切换时，使用 **Settings → Agents → Agent Permissions**（设置 → 智能体 → 智能体权限）。新的 Claude 和 Codex 终端及结构化聊天会话的默认模式也在这里设置；已有的聊天保留自己的模式。如果你已经覆写了某个智能体的启动参数或环境变量，Orca 不会碰它，全局切换也就不会抹掉你的自定义命令。

想只为某一个智能体恢复权限确认，在 Settings 中编辑该智能体的默认参数或环境变量即可。Orca 会把非空的自定义值视为显式覆写，并让该智能体退出此后的权限模式迁移。

如果某个智能体的 CLI 没有安装在 `PATH` 上，在 **Settings → Agents** 中展开它的行，并在 **Command** 中输入可执行文件的完整路径。只要该路径存在于运行工作区的主机上，Orca 就会把该智能体列为已安装。

| 智能体 | 说明 | 文档 |
| --- | --- | --- |
| Claude Code | 深度集成：用量、热切换、钩子、每账号独立目录、结构化聊天 | [Anthropic](https://docs.anthropic.com/claude/docs/claude-code) |
| Claude Agent Teams | 默认禁用——在 Settings → Agents 下启用后，可通过 `orca claude-teams` 启动，并为每位队友分配原生窗格 | [Anthropic](https://code.claude.com/docs/en/agent-teams) |
| Codex | 深度集成：用量、热切换、结构化聊天 | [OpenAI](https://github.com/openai/codex) |
| Muse Code | 深度集成：钩子、状态、用量、会话历史；macOS/Linux，启动时信任工作区 | [Meta](https://dev.meta.ai/docs/muse-code) |
| Grok | 自动配置、结构化聊天、用量 | [xAI](https://x.ai/cli) |
| GitHub Copilot CLI | 自动配置、结构化聊天、用量 | [GitHub](https://docs.github.com/en/copilot/how-tos/set-up/install-copilot-cli) |
| OpenCode | 自动配置、状态、账号档案、结构化聊天（支持 OpenCode 2） | [OpenCode](https://opencode.ai/docs/cli/) |
| Pi | 自动配置、钩子、状态、结构化聊天；后台辅助项以行的形式显示 | [Pi](https://pi.dev) |
| OMP | 自动配置、钩子、状态、结构化聊天；后台辅助项以行的形式显示 | [OMP](https://omp.sh) |
| Prime Agent | 自动配置、钩子、状态、会话历史 | [Prime Intellect](https://github.com/PrimeIntellect-ai/prime-agent) |
| Antigravity | [配置](/agents/antigravity)、钩子、状态、用量、结构化聊天、[账号切换](/agents/antigravity-accounts)、本地[受监督的工作者](/cli/orchestration)；IDE 与 2.0 对话可以在新的 CLI 对话中继续 | [Google](https://antigravity.google/docs/getting-started?tab=cli) |
| Gemini | 自动配置、钩子、状态、用量、结构化聊天 | [Google](https://github.com/google-gemini/gemini-cli) |
| Ante | 自动配置、状态 | [Ante](https://github.com/AntigmaLabs/ante-preview) |
| Aider | 自动配置 | [Aider](https://aider.chat/docs/) |
| Goose | 自动配置、结构化聊天 | [Block](https://goose-docs.ai/docs/quickstart/) |
| Amp | 自动配置 | [Amp](https://ampcode.com/manual#install) |
| Kilocode | 自动配置、结构化聊天 | [Kilo](https://kilo.ai/docs/cli) |
| Kiro | 自动配置、状态、会话历史、结构化聊天 | [Kiro](https://kiro.dev/docs/cli/) |
| Charm Crush | 自动配置、状态 | [Charm](https://github.com/charmbracelet/crush) |
| Auggie | 自动配置、结构化聊天 | [Augment](https://docs.augmentcode.com/cli/overview) |
| Autohand | 自动配置 | [Autohand](https://github.com/autohandai/code-cli) |
| Cline | 自动配置 | [Cline](https://docs.cline.bot/cline-cli/overview) |
| CodeBuddy | 自动配置、钩子、状态、会话历史；`npm install -g @tencent-ai/codebuddy-code` | [CodeBuddy](https://www.codebuddy.ai/cli) |
| Codebuff | 自动配置 | [Codebuff](https://www.codebuff.com/docs/help/quick-start) |
| Freebuff | 自动配置、状态 | [Freebuff](https://freebuff.com/cli) |
| Command Code | 自动配置、状态 | [Command Code](https://commandcode.ai/docs/quickstart) |
| DeepSeek Harness | 通过官方 `@deepseek-ai/dsh`（`dsh --profile acp`）提供原生 Chat UI 与 Bots；可选的终端模式经由 `@deepseek-harness-tui/dsh-tui`，带钩子、状态、提问与恢复 | [DeepSeek Harness](https://deepseek-harness.github.io/deepseek-harness/) |
| Reasonix | 通过已安装的 `reasonix` 可执行文件自动配置（npm 包 `reasonix`，需 Node 22+）；DeepSeek 原生智能体 | [Reasonix](https://github.com/esengine/DeepSeek-Reasonix) |
| ZCode | 深度集成：钩子、状态、会话恢复、用量、受监督的工作者；需要一个附带 TUI 的 `zcode` CLI（见下方说明） | [Z.ai](https://zcode.z.ai/en/docs) |
| Continue | 自动配置 | [Continue](https://docs.continue.dev/cli/quickstart) |
| Cursor CLI | 深度集成、结构化聊天、用量 | [Cursor](https://cursor.com/cli) |
| Devin | 自动配置、账号档案 | [Devin](https://devin.ai/cli) |
| Droid (Factory) | 自动配置、钩子、状态、结构化聊天 | [Factory](https://docs.factory.ai/cli/getting-started/quickstart) |
| Kimi | 自动配置、结构化聊天、用量 | [Moonshot](https://www.kimi.com/code/docs/en/kimi-code-cli/getting-started.html) |
| Mistral Vibe | 自动配置 | [Mistral](https://github.com/mistralai/mistral-vibe) |
| MiniMax | 自动配置、用量追踪、限流追踪 | [MiniMax](https://agent.minimax.io/download) |
| Qoder CLI | 自动配置、钩子、状态、工作区信任、会话恢复、受监督的工作者；包含 Qoder CLI CN | [Qoder](https://docs.qoder.com/cli/overview) |
| Qwen Code | 通过已安装的 `qwen` 可执行文件自动配置；结构化聊天、bots、受监督的工作者 | [Qwen](https://github.com/QwenLM/qwen-code) |
| Rovo Dev | 自动配置，通过 `acli` 检测 | [Atlassian](https://support.atlassian.com/rovo/docs/install-and-run-rovo-dev-cli-on-your-device/) |
| Hermes | 自动配置、结构化聊天 | [Nous](https://hermes-agent.nousresearch.com/docs/) |
| OpenClaw | 自动配置 | [OpenClaw](https://github.com/openclaw/openclaw) |
| Trae | 通过 `traecli`（TRAE CN CLI）自动配置 | [Trae](https://www.trae.ai/) |

## ZCode：选择附带 TUI 的 CLI

Orca 通过 `zcode` 终端 CLI 驱动 ZCode，因此 `PATH` 上的 `zcode` 必须是一个包含 ZCode TUI 的构建版本。

ZCode **桌面应用**打包了智能体运行时，却没有附带 TUI。把 `zcode` 指向 `/Applications/ZCode.app/Contents/Resources/glm/zcode.cjs` 能启动，但随后无法打开会话，并报错：

```
Cannot find package '@zcode/tui' imported from .../zcode.cjs
```

这种状态下 Orca 的钩子仍会正确安装，所以症状看起来像集成坏了，实际上是这个 CLI 无法渲染会话。请使用带有 TUI 的 `zcode`——从 [`zai-org/ZCode`](https://github.com/zai-org/ZCode)（`apps/zcode-cli`）构建 CLI，或安装一个把运行时和 TUI 打包在一起的发行版。

用 `zcode --version` 检查你现有的版本，并在报告 harness 问题之前，先确认 `zcode` 能在 Orca 之外打开一个会话。
