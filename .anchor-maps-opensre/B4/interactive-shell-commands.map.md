# interactive-shell-commands.mdx 锚点映射（B4）

原英文标题 | 中文标题 | 新锚点估算
How the REPL works | REPL 的工作方式 | #repl-的工作方式
Shell command syntax | Shell 命令语法 | #shell-命令语法
Reading files | 读取文件 | #读取文件
Editing files | 编辑文件 | #编辑文件
Python execution | Python 执行 | #python-执行
Quick reference | 快速参考 | #快速参考
Help and exit | 帮助与退出 | #帮助与退出
Session（快速参考节） | 会话 | #会话
Integrations, models, and tools（快速参考节） | 集成、模型与工具 | #集成模型与工具
Privacy and history（快速参考节） | 隐私与历史 | #隐私与历史
Tasks and background work | 任务与后台工作 | #任务与后台工作
Alerts and selections（快速参考节） | 告警与选择 | #告警与选择
CLI parity | CLI 对等命令 | #cli-对等命令
System（快速参考节） | 系统 | #系统
Commands with interactive menus (TTY) | 带交互菜单的命令（TTY） | #带交互菜单的命令tty
Commands | 命令详解 | #命令详解
Help | 帮助 | #帮助
Session（命令详解节） | 会话 | #会话-1
Integrations, models, and tools（命令详解节） | 集成、模型与工具 | #集成模型与工具-1
Privacy and history（命令详解节） | 隐私与历史 | #隐私与历史-1
Tasks and background | 任务与后台 | #任务与后台
Alerts and selections（命令详解节） | 告警与选择 | #告警与选择-1
Setup and ops (CLI parity) | 设置与运维（CLI 对等命令） | #设置与运维cli-对等命令
System（命令详解节） | 系统 | #系统-1
Trust mode, `/auto`, and confirmations | 信任模式、`/auto` 与确认流程 | #信任模式auto-与确认流程
Natural language actions | 自然语言操作 | #自然语言操作
Common workflows | 常见工作流 | #常见工作流
First-time setup | 首次设置 | #首次设置
Incident triage (local) | 事件分诊（本地） | #事件分诊本地
Pick up yesterday's thread | 接续昨天的对话 | #接续昨天的对话
Inspect account and model state | 检查账户与模型状态 | #检查账户与模型状态
Debug integration failures | 排查集成故障 | #排查集成故障
Troubleshooting | 故障排查 | #故障排查
Related docs | 相关文档 | #相关文档
Scheduled CI repair demo | 定时 CI 修复演示 | #定时-ci-修复演示

注：
- 标题共 35 个（含 6 组重名标题；同文件内重复标题按 github-slugger 规则第二次出现加 -1 后缀）。
- 本文件页内 ](#xxx) 锚点仅 1 处：`#natural-language-actions` → 已改写为 `#自然语言操作`（目标标题「自然语言操作」）。
- 跨页锚点一律未动。指向本文件的入站深链 3 处，B15/终检需按上表改写：
  - cicd/github-ci-fix.mdx:13 → /getting-started/interactive-shell-commands#trust-mode-auto-and-confirmations（新：#信任模式auto-与确认流程）
  - guides/headless-cli.mdx:166 → #reading-files（新：#读取文件）
  - guides/headless-cli.mdx:196 → #shell-command-syntax（新：#shell-命令语法）
- 本文件 frontmatter title「Shell 命令」；`/exit 与 /quit`、`/login —— 模型连接`、`任务类型`、`任务状态`、`兼容命令与迁移`、`如何选择合适的诊断命令` 为 Accordion title prop（非标题，不入锚点表）。
