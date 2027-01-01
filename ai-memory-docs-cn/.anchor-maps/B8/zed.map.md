# B8 锚点映射——zed.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测）。
上游 docs/desktop/zed.md（83 行英文，段落硬换行）为新增页：H1 `Zed (research notes)` 落进 frontmatter title「Zed 桌面端（研究笔记）」，H1 不在正文重复。结构 = 页首引语块 1 段 + 6 个 ## 节（无 ###），含 1 组编号清单（三条智能体路径）、2 组项目符号清单（含内嵌子项），全部逐段完整翻译，无跳段、无删行。
链接处理：`docs/mcp-install.md#zed` → `/mcp-install/#zed`、`docs/mcp-install.md`（页级）→ `/mcp-install/`（既有页，`## Zed` 节锚为 `zed`）；zed.dev、agentclientprotocol.com 为外链保持原样。
粗体引导句：本页粗体均为短语内嵌（`**Zed Agent**`、`**ACP**`、`**`context_servers`**`、`**仅 Tools + Prompts**`、`**经 ACP 转发给外部智能体**`），无「句号收粗体」形态，无需红线改写。
术语：外部智能体（External Agents）、会话身份（session identity）、去重（dedup）、捕获面（capture surface）、回合检查点语境不涉及；Zed、Zed Agent、Terminal Threads、ACP（Agent Client Protocol）、Gemini CLI、Claude Code、codex-acp、claude-acp、opencode、Rust、`context_servers`/`agent_servers`/`agent.tool_permissions.default` 等键、`mcp:<server>:<tool>`、`notifications/tools/list_changed`、`crates/agent` 等 crate 路径均不译。

## Product shape | 产品形态 | 产品形态
## MCP client support | MCP 客户端支持 | mcp-客户端支持
## Lifecycle hooks / capture surface | 生命周期钩子/捕获面 | 生命周期钩子捕获面
## Session identity / dedup | 会话身份/去重 | 会话身份去重
## Open-source status | 开源状态 | 开源状态
## Sources | 来源 | 来源
