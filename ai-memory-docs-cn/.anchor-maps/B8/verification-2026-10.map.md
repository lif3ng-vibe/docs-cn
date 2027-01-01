# B8 锚点映射——verification-2026-10.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测）。
上游 docs/desktop/verification-2026-10.md（177 行英文，段落硬换行）为新增页：H1 `Live verification pass (2026-10-08)` 落进 frontmatter title「2026-10 验证报告」，H1 不在正文重复。结构 = 页首引语块 1 段 + 版本行 1 段 + 5 个 ## 节（无 ###），含 2 张表（Run|Result 与 Question|What would settle it，表头译、代码/取值保留）、1 组项目符号清单、9 处粗体引导段，全部逐段完整翻译，无跳段、无删行。
链接处理：`cursor.md`（标题行文提及处保留行内代码不链接；正文 `fixed in 2.6.3 (cursor.md)` 处）→ `/desktop/cursor/`、`claude-desktop.md` → `/desktop/claude-desktop/`（均为本同步新增页）；code.claude.com 两处为外链保持原样；#1306/#966/#1605 上游即纯文本保持原样。
粗体引导句按 CJK 粗体闭合红线改写（句号一律移出粗体）：`**How the app runs Codex.**` → `**这个应用如何运行 Codex**。`、`**Hooks fire under `app-server`.**` → `**钩子在 `app-server` 下触发**。`、`**`SessionEnd` timing.**` → `**`SessionEnd` 的时机**。`、`**Trust is keyed by content, not by file.**` → `**信任按内容而不按文件作键**。`、`**Usage on this machine.**` → `**本机上的用量**。`、`**IDE: not verified.**` → `**IDE：未核实**。`、`**Linux status (official docs).**` → `**Linux 状态（官方文档）**。` 等；`**CLI hooks, verified with `agy` 1.3.0**（` 闭合 ** 前为数字、后为全角括注，属合法形态，保持原样。
术语：暂存（spool）、观察（observation）、回合检查点语境（Antigravity 的 turn checkpoint）、转录（transcript）、画像摘要（profile digest）；Codex desktop、Codex CLI、app-server、rollout、originator、`thread/*` 方法、`hooks/list`/`hook/started`/`hook/completed`、`trustStatus`/`trusted_hash`/`currentHash`/`modified`、`session_meta.originator`/`clientInfo.name`、`USER_INPUT`/`<USER_REQUEST>`、`entrypoint: claude-desktop`、`hook_success`/`mcp_instructions_delta`、`envScopeId: builtin_local`/`scratchOfferFolder: true`、`~/.config/Claude/...` 路径、`.mcpb`、Cowork、QEMU/KVM、computer use、keychain 均不译。

## Codex desktop | Codex 桌面端 | codex-桌面端
## Antigravity | Antigravity | antigravity
## Claude Desktop | Claude Desktop | claude-desktop
## Cursor (added the same day; details in `cursor.md`) | Cursor（同日补充；细节见 `cursor.md`） | cursor同日补充细节见-cursormd
## Still unverified | 仍未核实 | 仍未核实
