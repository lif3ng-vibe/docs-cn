# B8 锚点映射——grok-desktop.md（B8 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按页实测）。
上游 docs/desktop/grok-desktop.md（73 行英文，段落硬换行）为新增页：H1 `Grok desktop surfaces (research notes)` 落进 frontmatter title「Grok 桌面端（研究笔记）」，H1 不在正文重复。结构 = 页首引语块 1 段 + 5 个 ## 节（无 ###，其中 3 节带序号前缀），含 1 组项目符号清单、多处粗体引导句，全部逐段完整翻译，无跳段、无删行；上游引语块第 2 行的缩进笔误（`  and (2)`）按正常行文归位。
链接处理：`docs/mcp-install.md`（2 处）→ `/mcp-install/`（页级）；<https://aur.archlinux.org/packages/grok-bot-bin>、`https://downloads.cursor.com/...` 为外链保持原样；RFC #878 上游即纯文本，保持原样。
粗体引导句按 CJK 粗体闭合红线改写：`**Distributed by Cursor**:` → `**由 Cursor 分发**：`、`**MCP support: yes, embedded.**` → `**MCP 支持：有，内嵌**。`（句号移出粗体；其余粗体均以汉字/Latin/代码收尾，逐条核对无「闭合 ** 前全角标点后紧跟文字」的非法形态）。
术语：生命周期钩子面（lifecycle-hook surface）、转录存储（transcript store）、沙箱化的 boxes、本地执行守护进程（local-exec daemon）、捕获排除；Grok Bot、Grok、xAI、Grok Build CLI、Cursor、Omarchy、AUR、pacman、Electron、asar、leveldb、sentry、`~/.grokbot/` 路径、`mcpBoxServers` 等键、`LicenseRef-Proprietary`、`provides=sand` 均不译。

## 1. Grok webapp launcher (local `Grok.desktop`) | 1. Grok webapp 启动器（本地 `Grok.desktop`） | 1-grok-webapp-启动器本地-grokdesktop
## 2. Grok Bot — Cursor's desktop agent (native, closed) | 2. Grok Bot——Cursor 的桌面智能体（原生、闭源） | 2-grok-botcursor-的桌面智能体原生闭源
## 3. xAI official desktop app | 3. xAI 官方桌面应用 | 3-xai-官方桌面应用
## Open-source status | 开源状态 | 开源状态
## Sources | 来源 | 来源
