# troubleshooting.mdx 锚点映射

Troubleshooting Guide | 故障排查指南 | 故障排查指南
Quick Diagnostic Tool | 快速诊断工具 | 快速诊断工具
Common Issues | 常见问题 | 常见问题
Viewer UI Not Loading | 查看器 UI 无法加载 | 查看器-ui-无法加载
Observer Paused After a Provider Timeout | 提供商超时后 Observer 暂停 | 提供商超时后-observer-暂停
Theme Toggle Not Persisting | 主题切换设置无法保存 | 主题切换设置无法保存
SSE Connection Issues | SSE 连接问题 | sse-连接问题
Search by meaning is unavailable | Search by meaning 不可用 | search-by-meaning-不可用
Turning off tool-hook capture (PreToolUse / PostToolUse) | 关闭工具 Hook 捕获（PreToolUse / PostToolUse） | 关闭工具-hook-捕获pretooluse--posttooluse
Smart Install Caching Issues (v5.0.3+) | 智能安装缓存问题（v5.0.3+） | 智能安装缓存问题v503
Worker Service Issues | worker 服务问题 | worker-服务问题
Worker Service Not Starting | worker 服务无法启动 | worker-服务无法启动
Port Allocation Failed | 端口分配失败 | 端口分配失败
Worker Keeps Crashing | worker 反复崩溃 | worker-反复崩溃
Worker Not Processing Observations | worker 不再处理观察记录 | worker-不再处理观察记录
Manual Recovery for Stuck Observations | 观察记录卡住时的手动恢复 | 观察记录卡住时的手动恢复
Option 1: Use CLI Recovery Tool (Recommended) | 方式 1：使用 CLI 恢复工具（推荐） | 方式-1使用-cli-恢复工具推荐
Option 2: Use HTTP API Directly | 方式 2：直接使用 HTTP API | 方式-2直接使用-http-api
What Recovery Can and Cannot Do | 恢复能做与不能做的事 | 恢复能做与不能做的事
Recovery Strategy | 恢复策略 | 恢复策略
Troubleshooting Recovery Issues | 恢复问题排查 | 恢复问题排查
About the `pending_messages` Table | 关于 `pending_messages` 表 | 关于-pending_messages-表
Disk usage from old npx copies | 旧 npx 副本占用的磁盘空间 | 旧-npx-副本占用的磁盘空间
Auto-update fails on an older Node.js | 在较旧的 Node.js 上自动更新失败 | 在较旧的-nodejs-上自动更新失败
Hook Issues | Hook 问题 | hook-问题
Older Codex plugin hooks remain installed | 旧安装中的 Codex 插件 hook 仍然残留 | 旧安装中的-codex-插件-hook-仍然残留
claude-mem: command not found in hooks | hooks 中找不到 claude-mem 命令 | hooks-中找不到-claude-mem-命令
Windows Smart App Control blocks the launcher | Windows Smart App Control 拦截启动器 | windows-smart-app-control-拦截启动器
Hooks Not Firing | Hook 不触发 | hook-不触发
Context Not Appearing | 上下文未出现 | 上下文未出现
Hooks Timeout | Hook 超时 | hook-超时
Windows: `"bun" is not recognized` Hook Errors | Windows：`"bun" is not recognized` Hook 报错 | windowsbun-is-not-recognized-hook-报错
Windows: a new session hangs at "Running SessionStart hook…" (antivirus sandbox) | Windows：新会话卡在 "Running SessionStart hook…"（杀毒软件沙箱） | windows新会话卡在-running-sessionstart-hook杀毒软件沙箱
Dependencies Not Installing | 依赖安装失败 | 依赖安装失败
Database Issues | 数据库问题 | 数据库问题
Database Locked | 数据库被锁定 | 数据库被锁定
Database Corruption | 数据库损坏 | 数据库损坏
FTS5 Search Not Working | FTS5 检索无法使用 | fts5-检索无法使用
Database Too Large | 数据库过大 | 数据库过大
MCP Search Issues | MCP 检索问题 | mcp-检索问题
Search Tools Not Available | 检索工具不可用 | 检索工具不可用
Search Returns No Results | 检索无结果 | 检索无结果
Token Limit Errors | token 限额错误 | token-限额错误
Performance Issues | 性能问题 | 性能问题
Slow Context Injection | 上下文注入缓慢 | 上下文注入缓慢
Slow Search Queries | 检索查询缓慢 | 检索查询缓慢
High Memory Usage | 内存占用过高 | 内存占用过高
Installation Issues | 安装问题 | 安装问题
Plugin Not Found | 找不到插件 | 找不到插件
Build Failures | 构建失败 | 构建失败
Missing Dependencies | 缺少依赖 | 缺少依赖
Debugging | 调试 | 调试
Enable Verbose Logging | 开启详细日志 | 开启详细日志
Check Correlation IDs | 检查关联 ID | 检查关联-id
Inspect Worker State | 检查 worker 状态 | 检查-worker-状态
Database Inspection | 数据库检查 | 数据库检查
Common Error Messages | 常见报错信息 | 常见报错信息
"Worker service not responding" | "Worker service not responding" | worker-service-not-responding
"Database is locked" | "Database is locked" | database-is-locked
"FTS5: syntax error" | "FTS5: syntax error" | fts5-syntax-error
"SQLITE_CANTOPEN" | "SQLITE_CANTOPEN" | sqlite_cantopen
"Module not found" | "Module not found" | module-not-found
Getting Help | 寻求帮助 | 寻求帮助
Next Steps | 后续步骤 | 后续步骤

## 跨页锚点

- Choose how the hooks run the launcher | 选择 hook 运行启动器的方式 | /configuration#choose-how-the-hooks-run-the-launcher（configuration 中文页尚未同步该节，暂保留英文锚点，待该页同步后改为对应中文锚点）

（另有不带 #锚点的跨页链接，路径原样保留：usage/manual-recovery、/hooks-architecture、configuration、development、architecture/overview，以及 GitHub issue 外链）
