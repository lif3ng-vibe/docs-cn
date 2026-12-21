# 锚点映射 — best-practice/claude-settings.md

格式：原英文标题 | 中文标题 | 新锚点（github-slugger 实测，node_modules 版本；小写、空格转 `-`、CJK 保留、全角标点与反引号去除）

Settings Best Practice（h1） | 设置（Settings） | （正文一级标题已删，Starlight 由 frontmatter title 渲染）
Table of Contents | 目录 | 目录
Settings Hierarchy | 设置层级 | 设置层级
Core Configuration | 核心配置 | 核心配置
General Settings | 通用设置 | 通用设置
Plans & Memory Directories | 计划与记忆目录 | 计划与记忆目录
Worktree Settings | Worktree 设置 | worktree-设置
Attribution Settings | 署名设置 | 署名设置
Authentication Helpers | 身份验证辅助工具 | 身份验证辅助工具
Company Announcements | 公司公告 | 公司公告
Permissions | 权限 | 权限
Permission Structure | 权限结构 | 权限结构
Permission Keys | 权限键 | 权限键
Permission Modes | 权限模式 | 权限模式
Tool Permission Syntax | 工具权限语法 | 工具权限语法
Hooks | 钩子（Hooks） | 钩子hooks
MCP Servers | MCP 服务器 | mcp-服务器
MCP Settings | MCP 设置 | mcp-设置
MCP Server Matching (Managed Settings) | MCP 服务器匹配（托管设置） | mcp-服务器匹配托管设置
Per-Server Tool Loading (`alwaysLoad`, v2.1.121) | 按服务器加载工具（`alwaysLoad`，v2.1.121） | 按服务器加载工具alwaysloadv21121
Sandbox | 沙箱 | 沙箱
Sandbox Settings | 沙箱设置 | 沙箱设置
Plugins | 插件 | 插件
Plugin Settings | 插件设置 | 插件设置
Model Configuration | 模型配置 | 模型配置
Model Aliases | 模型别名 | 模型别名
Model Overrides | 模型覆盖 | 模型覆盖
Effort Level | 努力程度（Effort Level） | 努力程度effort-level
Model Environment Variables | 模型环境变量 | 模型环境变量
Display & UX | 显示与 UX | 显示与-ux
Display Settings | 显示设置 | 显示设置
Global Config Settings (`~/.claude.json`) | 全局配置设置（`~/.claude.json`） | 全局配置设置claudejson
Workspace & Teams | 工作区与团队 | 工作区与团队
Status Line Configuration | 状态栏配置 | 状态栏配置
File Suggestion Configuration | 文件建议配置 | 文件建议配置
AWS & Cloud Credentials | AWS 与云端凭据 | aws-与云端凭据
AWS Settings | AWS 设置 | aws-设置
OpenTelemetry | OpenTelemetry | opentelemetry
Environment Variables (via `env`) | 环境变量（通过 `env`） | 环境变量通过-env
Common Environment Variables | 常用环境变量 | 常用环境变量
Useful Commands | 实用命令 | 实用命令
Quick Reference: Complete Example | 快速参考：完整示例 | 快速参考完整示例
Sources | 资料来源 | 资料来源

## 处理说明

- h1「Settings Best Practice」已按规范删除；frontmatter `title: 设置（Settings）`，description 为一句话中文摘要。
- 「目录」内 12 条页内锚点已全部按上表中文 slug 改写（`#settings-hierarchy` → `#设置层级`、`#hooks` → `#钩子hooks`、`#display--ux` → `#显示与-ux`、`#aws--cloud-credentials` → `#aws-与云端凭据`、`#environment-variables-via-env` → `#环境变量通过-env` 等）。
- 正文仅一条其他页内锚点：沙箱表 `[Read/Edit permission rules](#tool-permission-syntax)` → `(#工具权限语法)`，已改写。
- 徽章行：`../.claude/settings.json`（非 .md，站点无对应附录页）→ `https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/.claude/settings.json`；`../!/claude-jumping.svg` → `/!/claude-jumping.svg`；表格 HTML「← Back to Claude Code Best Practice」→「← 返回 Claude Code 最佳实践」(`href="/"`)。shields.io 外链原样保留。
- 正文内 `code.claude.com`、`platform.claude.com`、RFC 等外部文档链接原样保留，链接文本译出。
- 跨页出链：环境变量表中 7 处 `[CLI Startup Flags](./claude-cli-startup-flags.md#environment-variables)` → `[CLI 启动参数](/best-practice/claude-cli-startup-flags#环境变量)`（目标页 h2「环境变量」锚点，见其 map）。
- 跨页入链回修提示（终检用）：`best-practice/claude-cli-startup-flags.md` 中两处指向本页的锚点应按下表修正——
  - `/best-practice/claude-settings#environment-variables` → `/best-practice/claude-settings#环境变量通过-env`（上游该锚点本就无精确同名标题，语义指向「环境变量（通过 `env`）」大节）
  - `/best-practice/claude-settings#environment-variables-via-env` → `/best-practice/claude-settings#环境变量通过-env`
- 结构核对：源/译 h2 = 15/15，h3 = 27/27，表格行 = 773/773（沙箱表 41/41、环境变量表 372/372），代码围栏 = 48/48，无省略、无截断。
