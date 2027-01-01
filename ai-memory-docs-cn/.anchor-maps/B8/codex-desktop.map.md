# B8 锚点映射——codex-desktop.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/desktop/codex-desktop.md（126 行英文）为新增页：H1 `Codex desktop (the ChatGPT desktop app) (research notes)` 落进 frontmatter title「Codex 桌面端（ChatGPT 桌面应用，研究笔记）」，H1 不在正文重复。结构 = 引言 blockquote 1 段 + 6 个 ## 节（产品形态：3 段；MCP 客户端支持：1 个引语引导段 + 5 项列表；生命周期钩子：1 个引导段 + 5 项列表 + 1 个粗体核实话；转录存储：1 段；会话桥：1 段；开源状态：2 项列表；来源：3 项列表），全部逐段翻译，无跳段、无删行。官方文档直接引语按现网研究页口径译成中文并保留「」引号。
本页自锚链接 0 处。站内出链 0 处：上游以行内代码指名的 `verification-2026-10.md` 按原文保留为行内代码、不做链接；URL（developers.openai.com 系列）保留原样。
术语：转录存储（transcript store）、会话桥（session bridging）、信任评审（trust review）、云端编排（cloud-orchestrated）、托管（managed）、指引（guidance）、交接（handoff，本页未出现于正文仅口径备查）、rollout、宿主（host）、拉起（spawn）；Codex、ChatGPT、Codex CLI、IDE 扩展、Electron、OpenAI、AUR、pacman、`.dmg`、`.deb`/`.rpm`、CIMD/DCR、OAuth、SIWC、Apache-2.0、`openai/codex`、`codex-rs`、`ilysenko/codex-desktop-linux`、`distsystem`、dots 不译；`~/.codex/config.toml`、`[mcp_servers.*]`、`[mcp_servers.ai-memory]`、`~/.codex/hooks.json`、`[hooks]`、`codex mcp add`、`codex mcp list`、`codex app-server`、`CODEX_HOME`、`session_meta.originator`、`bearer_token_env_var`、`http_headers`、`env_http_headers`、`http_headers_helper`、`instructions`、`PLUGIN_ROOT`、`user_prompt_submit.rs`、`declarations.rs`、`effective_plugin_change.rs` 等路径/键名/命令保留；事件名 SessionStart/SessionEnd/UserPromptSubmit/PreToolUse/PostToolUse/PermissionRequest/PreCompact/PostCompact/SubagentStart/SubagentStop/Stop/Interrupt 保留。
粗体闭合红线核对：全页粗体句读均在闭合 ** 之外（唯一粗体「**2026-10-08 已核实（见 `verification-2026-10.md`）**：」句号后无文字紧跟、冒号移出粗体），无 `**……。**后文` 违规。

## Product shape (as of 2026-10) | 产品形态（截至 2026-10） | 产品形态截至-2026-10
## MCP client support — shared config with the CLI | MCP 客户端支持——与 CLI 共享配置 | mcp-客户端支持与-cli-共享配置
## Lifecycle hooks — full Claude-Code-style model, in core | 生命周期钩子——核心内置的完整 Claude-Code 式模型 | 生命周期钩子核心内置的完整-claude-code-式模型
## Transcript store | 转录存储 | 转录存储
## Session bridging | 会话桥 | 会话桥
## Open-source status | 开源状态 | 开源状态
## Sources | 来源 | 来源
