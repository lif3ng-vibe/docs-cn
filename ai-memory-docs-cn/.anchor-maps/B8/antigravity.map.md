# B8 锚点映射——antigravity.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测）。
上游 docs/desktop/antigravity.md（150 行英文，段落硬换行）为新增页：H1 `Antigravity IDE (research notes)` 落进 frontmatter title「Antigravity 桌面端（研究笔记）」，H1 不在正文重复。结构 = 页首引语块 1 段 + 7 个 ## 节（无 ###），含 2 组项目符号清单、1 组编号清单外的粗体引导段 2 处，全部逐段完整翻译，无跳段、无删行。
链接处理：`plan.md#phase-1--antigravity-ide-capture-parity-smallest-new-code-step` → `/desktop/plan/#phase-1antigravity-ide-捕获对齐最小新代码步骤`（锚为 plan 页 Phase 1 节中文标题 slug，上游英文锚已用 slugger 复核）；`verification-2026-10.md`（行文提及）→ `/desktop/verification-2026-10/`（本同步新增页）；`docs/mcp-install.md`（3 处）→ `/mcp-install/`；#1415/#1416 维持上游 GitHub issue/PR 绝对链接；antigravity.google 等其余 URL 均为外链保持原样。
粗体引导句按 CJK 粗体闭合红线改写：`**Consequence for ai-memory:** …` → `**对 ai-memory 的影响**：…`、`**Verified with the CLI (…):** …` → `**已用 CLI 核实**（…）：…`（冒号与括注移出粗体）；正文 `**`~/.gemini/antigravity-ide`（IDE）**` 的括注也移出粗体为 `**`~/.gemini/antigravity-ide`**（IDE）`；其余 `**`transcriptPath`**`、`**Sidecars**`、`**闭源**` 等 Latin/代码/汉字收尾粗体保持原样。
术语：生命周期钩子（lifecycle hook）、回合检查点（checkpoint）、转录（transcript）、净化（sanitized）、挂接（attach）、捕获排除（capture exclusion）、出处（provenance）、工件（artifacts）、观察到的 JSONL 形状；Antigravity 2.0/IDE/CLI（`agy`）、Gemini CLI、Windsurf、VS Code、MCP Store、`SessionStart`/`PreToolUse`/`PostToolUse`/`PreInvocation`/`PostInvocation`/`Stop` 事件名、`mcp_config.json`/`hooks.json`/`oauth_creds.json` 等路径与键、`PLANNER_RESPONSE.content`、`USER_INPUT`、camelCase schema、issue 号均不译。

## Product shape (as of 2026-10) | 产品形态（截至 2026-10） | 产品形态截至-2026-10
## MCP client support — yes, store-backed and file-configurable | MCP 客户端支持——有（Store 支撑，文件可配置） | mcp-客户端支持有store-支撑文件可配置
## Lifecycle hooks — YES (the standout alongside Claude/Codex/Cursor) | 生命周期钩子——有（与 Claude/Codex/Cursor 并列的亮点） | 生命周期钩子有与-claudecodexcursor-并列的亮点
## Transcript store (local, readable) | 转录存储（本地、可读） | 转录存储本地可读
## Plugin/extension surface | 插件/扩展面 | 插件扩展面
## Open-source status | 开源状态 | 开源状态
## Sources | 来源 | 来源
