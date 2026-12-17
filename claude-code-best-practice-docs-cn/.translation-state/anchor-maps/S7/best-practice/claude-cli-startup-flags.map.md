# 锚点映射 — best-practice/claude-cli-startup-flags.md

格式：原英文标题 | 中文标题 | 新锚点（github-slugger 实测，node_modules 版本；小写、空格转 `-`、CJK 保留）

CLI Startup Flags Best Practice | CLI 启动参数 | cli-启动参数
Table of Contents | 目录 | 目录
Session Management | 会话管理 | 会话管理
Model & Configuration | 模型与配置 | 模型与配置
Permissions & Security | 权限与安全 | 权限与安全
Output & Format | 输出与格式 | 输出与格式
System Prompt | 系统提示词 | 系统提示词
Agent & Subagent | 智能体与子代理 | 智能体与子代理
MCP & Plugins | MCP 与插件 | mcp-与插件
Directory & Workspace | 目录与工作区 | 目录与工作区
Budget & Limits | 预算与限制 | 预算与限制
Integration | 集成 | 集成
Initialization & Maintenance | 初始化与维护 | 初始化与维护
Debug & Diagnostics | 调试与诊断 | 调试与诊断
Settings Override | 设置覆盖 | 设置覆盖
Version & Help | 版本与帮助 | 版本与帮助
Subcommands | 子命令 | 子命令
Environment Variables | 环境变量 | 环境变量
Sources | 参考来源 | 参考来源

## 处理说明

- h1「CLI Startup Flags Best Practice」已按规范删除，Starlight 由 frontmatter title「CLI 启动参数」渲染；h1 slug 仅登记备查。
- 正文「目录」（Table of Contents）内 16 条页内锚点已全部按上表中文 slug 同步改写（`#session-management` → `#会话管理`、`#model--configuration` → `#模型与配置` 等）。
- 跨页锚点出链（目标页 `best-practice/claude-settings.md` 当前仍为 S5 占位页，锚点暂保留英文原样，待该页翻译落地后按其锚点映射回修）：
  - `/best-practice/claude-settings#environment-variables` ← 上游 `claude-settings.md` 标题 `Environment Variables`（预计译名「环境变量」→ `#环境变量`）
  - `/best-practice/claude-settings#environment-variables-via-env` ← 上游 `claude-settings.md` 标题 ``Environment Variables (via `env`)``（预计译名含「环境变量」+「via `env`」，slug 待定）
  - 上述 2 条锚点在本文共出现 8 处（环境变量表格 6 处 + 末段 2 处）。
- shields.io「最后更新」徽章：URL 原样，alt 译为「最后更新」（全站惯例）。
- Starlight 建站后：github-slugger 与 Starlight 内置 slugger 对 CJK/全角标点的处理可能有差异，以构建产物实际 id 为准回修本表。
