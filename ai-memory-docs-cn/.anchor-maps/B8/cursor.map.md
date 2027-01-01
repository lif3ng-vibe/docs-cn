# B8 锚点映射——cursor.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测）。
上游 docs/desktop/cursor.md（128 行英文，段落硬换行）为新增页：H1 `Cursor desktop (research notes)` 落进 frontmatter title「Cursor 桌面端（研究笔记）」，H1 不在正文重复。结构 = 页首引语块 1 段 + 5 个 ## 节（无 ###），含 3 组项目符号清单、1 组编号清单（含 2 处 ~~删除线~~）、2 处粗体引导段，全部逐段完整翻译，无跳段、无删行。
链接处理：`docs/mcp-install.md#cursor` → `/mcp-install/#cursor`（既有页 Cursor 节，标题原样为 `## Cursor`，锚不变）；<https://cursor.com/docs/hooks>、<https://cursor.com/docs/mcp>、<https://cursor.com/docs/reference/third-party-hooks> 为外链保持原样。
粗体引导句按 CJK 粗体闭合红线改写：`**Claude Code hooks run too, by default.** …` → `**Claude Code 钩子默认也会运行**。…`、`**Verified live:** …` → `**实机核验**：…`（句号/冒号移出粗体）。
术语：即发即忘（fire-and-forget）、暂存（spool）、摄取键（ingest key）、观察（observation）、去重（de-duplication）、捕获策略摘要、转录（transcript）；Cursor/Composer/Agent Chat、AUR、Electron、`sessionStart`/`beforeSubmitPrompt`/`preToolUse`/`postToolUse`/`stop`/`sessionEnd`/`preCompact`/`workspaceOpen` 等事件名、`~/.cursor/` 路径、payload 键、`empty-state-draft`、issue 号（#721）、commit `8bb89e28` 均不译。

## Product shape | 产品形态 | 产品形态
## Lifecycle hooks — which files run where | 生命周期钩子——哪些文件在哪里运行 | 生命周期钩子哪些文件在哪里运行
## MCP | MCP | mcp
## A real desktop conversation (verified 2026-10-08) | 一次真实的桌面会话（2026-10-08 核实） | 一次真实的桌面会话2026-10-08-核实
## Open questions (live tests) | 开放问题（实测） | 开放问题实测
