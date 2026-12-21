---
title: 命令（Commands）
description: Claude Code 命令参考：20 个 frontmatter 字段的完整说明与 101 个官方内置斜杠命令一览。
---

![最后更新](https://img.shields.io/badge/Last_Updated-Dec%2016%2C%202026%2011%3A04%20AM%20PKT-white?style=flat&labelColor=555) ![版本](https://img.shields.io/badge/Claude_Code-v2.1.348-blue?style=flat&labelColor=555)<br>
[![已实现](https://img.shields.io/badge/Implemented-2ea44f?style=flat)](/implementation/claude-commands-implementation)

Claude Code 命令——frontmatter 字段与官方内置斜杠命令。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## Frontmatter 字段（20 个）

| 字段 | 类型 | 必填 | 说明 |
|-------|------|----------|-------------|
| `name` | string | 否 | 显示在 `/` 菜单中的命令名称。省略时默认取目录名 |
| `description` | string | 推荐 | 命令的用途说明。会显示在自动补全中，并供 Claude 用于自动发现命令。若省略，则取 Markdown 正文的第一行非空内容。请把最核心的使用场景放在最前面：在命令列表中，`description` 与 `when_to_use` 合并后的文本会在 1,536 个字符处截断 |
| `when_to_use` | string | 否 | Claude 何时应调用该技能的补充上下文——触发短语或示例请求。会附加在命令列表中的 `description` 之后，并计入 1,536 字符上限 |
| `argument-hint` | string | 否 | 自动补全时显示的提示，用于说明期望的参数（如 `[issue-number]`、`[filename] [format]`） |
| `arguments` | string/list | 否 | 命名位置参数，用于在命令内容中做 `$name` 替换。接受空格分隔的字符串或 YAML 列表——名称按顺序对应各参数位置 |
| `disable-model-invocation` | boolean | 否 | 设为 `true` 可阻止 Claude 自动调用该命令，也会阻止把它预加载进子代理，以及阻止在会话级定时任务以该技能为提示词触发时运行它。默认值：`false` |
| `user-invocable` | boolean | 否 | 设为 `false` 可从 `/` 菜单中隐藏——命令只作为背景知识存在。此时你输入 `/name`，Claude Code 也不会运行它。默认值：`true` |
| `paths` | string/list | 否 | 限制该技能何时激活的 glob 模式。接受逗号分隔的字符串或 YAML 列表。设置后，只有当 Claude 处理匹配这些模式的文件时，才会自动加载该技能。模式相对于 Claude 当前工作目录解析，该目录之外的文件不会匹配 |
| `allowed-tools` | string/list | 否 | 调用该技能的那个回合内，Claude 无需请求许可即可使用的工具。授权在你发送下一条消息时失效。接受空格或逗号分隔的字符串，或 YAML 列表 |
| `disallowed-tools` | string/list | 否 | 该命令生效期间从 Claude 可用工具池中移除的工具。适用于绝不应调用某些工具的自主型技能。接受空格或逗号分隔的字符串，或 YAML 列表。限制在你发送下一条消息时解除。只要还有其他工具存在，就不能移除 `EndConversation` |
| `model` | string | 否 | 该技能运行时使用的模型。仅在你以 `/name` 手动调用时生效——若由 Claude 自动运行该技能，会话仍保持当前模型。配合 `context: fork` 时，则作为该次调用派生子代理所用的模型。会话模型会在你发送下一条消息时恢复。接受与 `/model` 相同的取值，或用 `inherit` 保持当前生效模型。若取值被所在组织的 `availableModels` 允许列表排除，或在自动模式下不受支持，则会被忽略，会话保持当前模型 |
| `effort` | string | 否 | 该技能所在回合的努力程度（effort level）。仅对当前回合的剩余部分生效。不会覆盖 `CLAUDE_CODE_EFFORT_LEVEL` 环境变量。配合 `context: fork` 时，设置该次调用派生子代理的努力程度。可选值：`low`、`medium`、`high`、`xhigh`、`max`；可用级别取决于模型 |
| `context` | string | 否 | 设为 `fork` 可在派生的子代理上下文中运行 |
| `agent` | string | 否 | 设置 `context: fork` 时所用的子代理类型 |
| `background` | boolean | 否 | 仅在 `context: fork` 时生效。设为 `false` 可在调用该技能的回合内等待派生子代理的结果，而不是放到后台运行。默认值：`true` |
| `shell` | string | 否 | `` !`command` `` 代码块使用的 shell——接受 `bash`（默认）或 `powershell`。在没有 Git Bash 的 Windows 上默认启用 PowerShell 工具；在有 Git Bash 的 Windows 上，claude.ai 与 Console 账户默认启用；在 Bedrock、Agent Platform、Foundry 上，以及 macOS、Linux 和 WSL 上，需要设置 `CLAUDE_CODE_USE_POWERSHELL_TOOL=1` |
| `metadata` | object | 否 | 自由格式的 YAML 映射，存放你自己的键值数据，供你自己的工具链从 `SKILL.md` 读取。Claude Code 不会对其内容做任何处理，且会丢弃不是映射的值。不要把 `paths` 等保留字段名用作键 |
| `license` | string | 否 | 该技能遵循的许可证，依据 [Agent Skills](https://agentskills.io) 规范。Claude Code 接受该字段但不做处理 |
| `compatibility` | string | 否 | 该技能的环境要求，依据 [Agent Skills](https://agentskills.io) 规范，例如适用的产品或系统前置条件。最多接受 500 个字符。Claude Code 接受该字段但不做处理 |
| `hooks` | object | 否 | 技能被调用时 Claude Code 注册的钩子（hooks），会在会话的剩余时间里持续运行 |

---

## ![官方](/!/tags/official.svg) **（101 个）**

| # | 命令 | 标签 | 说明 |
|---|---------|-----|-------------|
| 1 | `/access` | ![Auth](https://img.shields.io/badge/Auth-2980B9?style=flat) | 打开一个只读列表，显示你的账户所参与的验证计划，例如 Cyber Verification Program。需要 Claude 订阅以及 Claude Code v2.1.334 及以上版本 |
| 2 | `/design consent`, `/design revoke` | ![Auth](https://img.shields.io/badge/Auth-2980B9?style=flat) | 管理 Claude 访问 claude.ai/design 上独立 Claude Design（已关闭）的授权同意。当 Claude 的回复要求你运行 `/design consent` 时，请在 Claude Code 提示符处亲自输入它 |
| 3 | `/design-login` | ![Auth](https://img.shields.io/badge/Auth-2980B9?style=flat) | 用你的 claude.ai 账户为 `/design-sync` 授权访问设计系统。凡 `/design-sync` 或 `/design consent` 提示你登录时，就用 `/design-login` 登录。此登录针对 claude.ai/design 上的独立 Claude Design 站点，该站点已关闭。当你同步到一个已迁移的设计系统时，Claude 仍可能要求登录 |
| 4 | `/login` | ![Auth](https://img.shields.io/badge/Auth-2980B9?style=flat) | 登录你的 Anthropic 账户 |
| 5 | `/logout` | ![Auth](https://img.shields.io/badge/Auth-2980B9?style=flat) | 退出登录你的 Anthropic 账户 |
| 6 | `/setup-bedrock` | ![Auth](https://img.shields.io/badge/Auth-2980B9?style=flat) | 通过交互式向导配置 Amazon Bedrock 的认证、区域与模型锁定（model pins）。在设置 `CLAUDE_CODE_USE_BEDROCK=1` 之前，该命令会从命令菜单中隐藏；需完整输入。首次使用 Bedrock 的用户也可以从登录界面进入该向导 |
| 7 | `/setup-vertex` | ![Auth](https://img.shields.io/badge/Auth-2980B9?style=flat) | 通过交互式向导配置 Google Cloud Agent Platform 的认证、项目、区域与模型锁定。在设置 `CLAUDE_CODE_USE_VERTEX=1` 之前，该命令会从命令菜单中隐藏；需完整输入。首次使用的用户也可以从登录界面进入该向导 |
| 8 | `/upgrade` | ![Auth](https://img.shields.io/badge/Auth-2980B9?style=flat) | 在浏览器中打开升级页面，切换到更高级别的套餐。当没有浏览器能打开该页面时（例如通过 SSH 连接），命令会在登录提示上方打印页面 URL。打印 URL 需要 Claude Code v2.1.323 及以上版本 |
| 9 | `/auto-mode-setup` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 根据你的项目和近期会话起草 `autoMode.environment` 条目，然后审阅草稿并保存到用户设置。Pro、Max、Ultra 或 Team 套餐需要 Claude Code v2.1.228 及以上版本（原生 Windows 上需 v2.1.233 及以上）；Enterprise 套餐或使用 Claude Console API 密钥时需要 v2.1.283 及以上版本。如果找不到该命令，请参阅 "`/auto-mode-setup` 返回 'Unknown command'" 故障排查页 |
| 10 | `/buddy` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 在 UTC 时间 12 月 15 日至 1 月 3 日期间，孵化或挑选一只栖身于消息框旁的虚拟宠物。需要 Pro、Max 或 Ultra 套餐。在终端中使用需要 Claude Code v2.1.347 及以上版本，并开启全屏模式 |
| 11 | `/color [color\|default]` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 设置当前会话的提示栏颜色。可用颜色：`red`、`blue`、`green`、`yellow`、`purple`、`orange`、`pink`、`cyan`。用 `default` 恢复默认。不带参数运行则随机选色。连接 Remote Control 时，颜色会同步到 claude.ai/code。在非交互模式（`-p`）下同样可用 |
| 12 | `/config [key=value ...]` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 打开设置界面调整偏好。传入 `key=value` 键值对可直接设置某一项，例如 `/config verbose=true`、`/config theme=dark` 或 `/config model=sonnet`。这种形式在非交互模式（`-p`）下同样有效，也可通过 Remote Control 从 Claude 移动端应用使用。它无法开启需要在面板中确认的设置项，例如 `autoContinueAtUsageLimit`。运行 `/config --help` 可列出它接受的键。别名：`/settings` |
| 13 | `/focus` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 切换专注视图，该视图只显示你最近一条提示词、带编辑 diffstats 的一行式工具调用摘要，以及最终回复。在终端中，`/focus` 需要全屏渲染，且跨会话持续生效；可在设置中配置 `viewMode` 覆盖它。从 Remote Control 客户端使用时，`/focus` 只对当前会话生效，并需要 Claude Code v2.1.281 及以上版本 |
| 14 | `/import [codex\|gemini\|cursor] [--dry-run] [--yes]` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 把机器上其他编码智能体的配置（目前支持 OpenAI Codex、Google Gemini CLI 或 Cursor）导入 Claude Code，包括指令文件、MCP 服务器、命令、子代理和技能。在非交互模式（`-p`）下，会列出发现的内容，并给出确认导入所需的命令。`--dry-run` 只预览不写入；`--yes` 跳过交互式选择器。从 Cursor 导入需要 v2.1.265 及以上版本。在 Bedrock、Agent Platform（Vertex）、Foundry、AWS 上的 Claude Platform、Claude apps gateway 上，或在关闭 feature flag 拉取时不可用 |
| 15 | `/keybindings` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 打开你的键盘快捷键配置文件 |
| 16 | `/output-style [style]` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 列出输出样式或切换到某个样式，例如 `/output-style concise`。需要 Claude Code v2.1.269 及以上版本 |
| 17 | `/permissions` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 管理工具权限的允许（allow）、询问（ask）与拒绝（deny）规则。打开一个交互式对话框，可按作用域查看规则、增删规则、管理工作目录，并查看最近的自动模式拦截记录。也可以在对话框的 Auto mode 标签页中查看和编辑自动模式分类器规则。在桌面应用中，请改为编辑你的设置文件。别名：`/allowed-tools` |
| 18 | `/powerup` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 通过带动画演示的快速交互课程发现 Claude Code 的各项功能 |
| 19 | `/privacy-settings` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 查看和更新你的隐私设置，或获取 claude.ai 上对应页面的链接。仅面向 Pro、Max 和 Ultra 套餐订阅者开放 |
| 20 | `/radio` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 在浏览器中打开 Claude FM lo-fi 电台。没有可用浏览器时会打印直播流 URL |
| 21 | `/sandbox` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 切换沙盒模式。仅在受支持的平台可用 |
| 22 | `/scroll-speed` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 以交互方式调整鼠标滚轮滚动速度。仅在全屏渲染下可用。JetBrains 终端中不可用 |
| 23 | `/statusline` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 配置 Claude Code 的状态栏。描述你想要的效果，或不带参数运行，让 Claude Code 依据你的 shell 提示符自动配置 |
| 24 | `/stickers` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 查询 Claude Code 贴纸是否有货 |
| 25 | `/terminal-setup` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 为 VS Code、Cursor、Devin Desktop、Alacritty 或 Zed 安装 Shift+Enter 换行键位。在 Apple Terminal 中请改为关闭提示音（audible bell）。在 iTerm2 中请开启剪贴板访问，以便 `/copy` 正常工作 |
| 26 | `/theme` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 更改配色主题。包括浅色与深色变体、色盲友好（daltonized）主题、使用终端调色板的 ANSI 主题、跟随终端明暗模式的 `auto`（匹配终端）选项，以及从 `~/.claude/themes/` 或插件加载的自定义主题。选择 "New custom theme…"（新建自定义主题）可创建你自己的主题 |
| 27 | `/tui [classic\|fullscreen]` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 设置终端 UI 渲染器，并保留对话原样重新启动到该渲染器。`fullscreen` 启用无闪烁的 alt-screen 渲染器。`classic`（需要 v2.1.327 及以上版本）选择非全屏渲染器；`default` 仍然有效。不带参数时，打印当前生效的渲染器 |
| 28 | `/voice [hold\|tap\|off]` | ![Config](https://img.shields.io/badge/Config-F39C12?style=flat) | 切换语音听写，或在特定模式下启用它。需要 Claude.ai 账户 |
| 29 | `/autocompact [auto\|<tokens>]` | ![Context](https://img.shields.io/badge/Context-8E44AD?style=flat) | 设置自动压缩（auto-compact）窗口：即上下文窗口占用到多少才触发 Claude Code 自动压缩。传入大小（如 `500k`），或传 `auto` 恢复针对你的模型调校的默认值。Claude Code 会把该值保存到用户设置，并应用到当前会话。不带参数时，打开显示当前窗口的对话框。需要 Claude Code v2.1.221 及以上版本 |
| 30 | `/context [all]` | ![Context](https://img.shields.io/badge/Context-8E44AD?style=flat) | 以彩色网格直观展示当前上下文占用情况。会针对占用上下文较多的工具、记忆膨胀给出优化建议，并提供容量警告。当对话超出上下文窗口时，输出会包含一条警告，显示你超出上限多少，以及哪条命令可以释放空间。在全屏模式下，`/context` 会收起逐项明细以保证网格可见；传入 `all` 可展开明细 |
| 31 | `/cost` | ![Context](https://img.shields.io/badge/Context-8E44AD?style=flat) | `/usage` 的别名 |
| 32 | `/insights` | ![Context](https://img.shields.io/badge/Context-8E44AD?style=flat) | 生成一份 HTML 报告，分析这台机器上的 Claude Code 会话，包括你在哪些项目工作、如何使用 Claude Code、哪里容易出问题，以及值得尝试的功能。云会话中不可用 |
| 33 | `/rate-limit-options` | ![Context](https://img.shields.io/badge/Context-8E44AD?style=flat) | 当 claude.ai 用量限制拦截请求时，展示继续工作的几种方式：等待并在限制重置后自动继续、添加用量额度（usage credits），或升级套餐。在你自己的终端碰到限额时，Claude Code 也会自行打开该菜单。需要 claude.ai 订阅。"等待后自动继续"选项需要 Claude Code v2.1.234 及以上版本 |
| 34 | `/stats` | ![Context](https://img.shields.io/badge/Context-8E44AD?style=flat) | `/usage` 的别名，打开时停留在 Stats 标签页 |
| 35 | `/status` | ![Context](https://img.shields.io/badge/Context-8E44AD?style=flat) | 在 Status 标签页打开设置界面，显示版本、模型、账户与连接状态。后台会话中，`Session kind` 一行会显示 `background job · attached` 或 `background job · unattended`（取决于是否挂接了终端）；其他会话中显示 `interactive`。Claude 正在回复时也可使用 |
| 36 | `/tags [tag=value ...\|clear]` | ![Context](https://img.shields.io/badge/Context-8E44AD?style=flat) | 在部分 Enterprise 组织中，为本次会话的用量最多选择五个管理员设定的标签。单独运行 `/tags` 可从列表中挑选。在 VS Code 聊天面板中，重新加载窗口后需重新选择标签。需要 Claude Code v2.1.345 及以上版本、claude.ai 登录、feature flag 拉取，以及一个由管理员为 **Chats and sessions**（聊天与会话）启用且带预定义值的标签。云会话中不可用 |
| 37 | `/usage` | ![Context](https://img.shields.io/badge/Context-8E44AD?style=flat) | 显示会话费用、套餐用量限额与活动统计。在 Pro、Max、Ultra、Team 或 Enterprise 套餐上，会包含计入套餐限额的各项明细。处于追踪支出的 Claude apps gateway 之后时，会显示你经由该网关产生的支出。`/cost` 与 `/stats` 是它的别名 |
| 38 | `/usage-credits` | ![Context](https://img.shields.io/badge/Context-8E44AD?style=flat) | 当你碰到限额时，配置用量额度（usage credits），或向管理员申请。会在浏览器中打开用量额度结算设置；无法访问结算的 Team 与 Enterprise 成员则改为从 CLI 向管理员发送用量额度申请。没有可用浏览器时会打印 URL，例如通过 SSH 连接时（需要 Claude Code v2.1.205 及以上版本）。此前名为 `/extra-usage` |
| 39 | `/bug [report]` | ![Debug](https://img.shields.io/badge/Debug-E74C3C?style=flat) | 报告 bug 或分享你的对话。你可以选择附带多少会话历史，并在发送前通过同意页面确认。以第一方连接登录时，报告会发送给 Anthropic；使用第三方提供商或没有 Anthropic 凭据时，Claude Code 会把报告写入 `~/.claude/feedback-bundles/` 下的本地归档，由你自己转发。在 VS Code 扩展中，会打开扩展自带的反馈对话框（需要 Claude Code v2.1.229 及以上版本）。在 Claude 正在回复时运行，Claude Code 会立即打开对话框。v2.1.232 之前，Claude Code 会把该命令排队到回合结束后执行。v2.1.212 之前，`/bug` 与 `/share` 是 `/feedback` 的别名。别名：`/share` |
| 40 | `/feedback [report]` | ![Debug](https://img.shields.io/badge/Debug-E74C3C?style=flat) | 提交关于 Claude Code 的产品反馈。打开与 `/bug` 相同的对话框，同意步骤、发送规则与回合中途的行为也一致。不带参数时，在存在 Claude 起草反馈的会话中，会打开草稿队列，你可以在其中审阅、编辑、发送或丢弃草稿；队列里也有在对话框中撰写新报告的选项。带参数时，对话框直接打开 |
| 41 | `/heapdump` | ![Debug](https://img.shields.io/badge/Debug-E74C3C?style=flat) | 将 JavaScript 堆快照与内存明细写入 `~/Desktop`，用于诊断内存占用过高的问题。Linux 上没有 Desktop 文件夹时写入主目录。该命令从命令菜单中隐藏；需完整输入。不要分享 `.heapsnapshot` 文件——其中包含你的对话与凭据。提交 bug 报告时，只分享 `-diagnostics.json` 文件 |
| 42 | `/help` | ![Debug](https://img.shields.io/badge/Debug-E74C3C?style=flat) | 显示帮助与可用命令 |
| 43 | `/changelog` | ![Debug](https://img.shields.io/badge/Debug-E74C3C?style=flat) | 浏览并搜索各版本的发布说明。需要 Claude Code v2.1.345 及以上版本。别名：`/release-notes` |
| 44 | `/tasks` | ![Debug](https://img.shields.io/badge/Debug-E74C3C?style=flat) | 查看并管理当前会话的后台工作，包括已完成的子代理。也可用 `/bashes` |
| 45 | `/copy [N]` | ![Export](https://img.shields.io/badge/Export-7F8C8D?style=flat) | 把最近一条助手回复复制到剪贴板。传入数字 `N` 可复制倒数第 N 条回复：`/copy 2` 复制倒数第二条。存在代码块或引用块时，会显示交互式选择器，可选择单个块或整条回复。在选择器中按 `w` 可将所选内容写入文件而非剪贴板，通过 SSH 连接时尤其有用 |
| 46 | `/export [filename]` | ![Export](https://img.shields.io/badge/Export-7F8C8D?style=flat) | 将当前对话导出为纯文本。给定文件名时直接写入该文件，v2.1.327 及以上版本会拒绝已存在的文件名。不带文件名时，打开对话框供你复制到剪贴板或保存为文件 |
| 47 | `/agents` | ![Extensions](https://img.shields.io/badge/Extensions-16A085?style=flat) | 打印一条提醒：让 Claude 创建或管理子代理，或直接编辑 `.claude/agents/` 与 `~/.claude/agents/`。v2.1.197 及更早版本则会打开用于创建和管理子代理配置的交互界面 |
| 48 | `/chrome` | ![Extensions](https://img.shields.io/badge/Extensions-16A085?style=flat) | 在 Chrome 设置中配置 Claude |
| 49 | `/hooks` | ![Extensions](https://img.shields.io/badge/Extensions-16A085?style=flat) | 查看钩子（hooks）配置 |
| 50 | `/ide` | ![Extensions](https://img.shields.io/badge/Extensions-16A085?style=flat) | 管理 IDE 集成并显示状态 |
| 51 | `/mcp [(reconnect\|enable\|disable) (<server>\|all)]` | ![Extensions](https://img.shields.io/badge/Extensions-16A085?style=flat) | 管理 MCP 服务器连接与 OAuth 认证。不带参数运行可打开交互式列表；或传入 `reconnect`、`enable`、`disable` 加服务器名或 `all`，在不打开列表的情况下更改连接状态。`reconnect all` 会重试所有失败或需要认证的服务器。在非交互模式（`-p`）下，不带参数的 `/mcp` 会以文本形式打印服务器状态摘要 |
| 52 | `/plugin [subcommand]` | ![Extensions](https://img.shields.io/badge/Extensions-16A085?style=flat) | 管理 Claude Code 插件。不带参数运行可打开插件菜单；或传入 `list`、`install`、`enable`、`disable` 等子命令直接操作。Claude Code 可能在安装过程中就激活插件；安装摘要会说明它是否已激活，或是否需要运行 `/reload-plugins`。 |
| 53 | `/plugin-authoring` | ![Extensions](https://img.shields.io/badge/Extensions-16A085?style=flat) | 加载 Claude 编写 mod 时参考的资料。当你请求编写 mod 时，Claude 也可以自行加载它。这是内置插件附带的一项技能，可在 `/plugin` 中关闭。需要 Claude Code v2.1.287 及以上版本 |
| 54 | `/reload-plugins [--force]` | ![Extensions](https://img.shields.io/badge/Extensions-16A085?style=flat) | 重新加载所有已启用的插件，应用待生效的更改而无需重启。会报告每个重载组件的数量并标出加载错误。当重载会改变已加载的 MCP 工具并使提示词缓存失效时，命令会发出警告并跳过，除非传入 `--force`。在非交互模式（`-p`）、Agent SDK 和桌面应用中同样可用；在这些环境中，它只对直接输入到会话中的输入生效，且不应用插件的 MCP 服务器更改；需要 Claude Code v2.1.260 及以上版本 |
| 55 | `/reload-skills` | ![Extensions](https://img.shields.io/badge/Extensions-16A085?style=flat) | 重新扫描技能与命令目录，让会话期间在磁盘上新增或修改的技能无需重启即可使用。会报告当前可用技能数量以及新增、移除的数量 |
| 56 | `/skill-doctor` | ![Extensions](https://img.shields.io/badge/Extensions-16A085?style=flat) | 显示每项技能占用的上下文与使用频率，帮你找出可以关闭的技能。需要 Claude Code v2.1.252 及以上版本以及 feature flag 拉取 |
| 57 | `/skills` | ![Extensions](https://img.shields.io/badge/Extensions-16A085?style=flat) | 列出可用技能。输入文字可按名称、描述或来源筛选。按 `t` 可按 token 数排序。按 `Space` 或 `Enter` 循环切换某技能对 Claude 与 `/` 菜单的可见性；`Esc` 保存并关闭。插件技能、设置了 `disable-model-invocation: true` 的技能，以及带托管 `skillOverrides` 条目或通过 `--settings` 标志提供的技能不可循环切换 |
| 58 | `/memory` | ![Memory](https://img.shields.io/badge/Memory-3498DB?style=flat) | 编辑 `CLAUDE.md` 文件、启用或停用自动记忆（auto memory），并查看自动记忆条目 |
| 59 | `/advisor [model\|off]` | ![Model](https://img.shields.io/badge/Model-E67E22?style=flat) | 启用或停用 advisor 工具，它会在任务的关键时刻咨询第二个模型寻求指导。接受 `fable`、`opus`、`sonnet` 或完整模型 ID。`fable` 需要 Fable 访问权限。不带参数时打开选择器。在没有交互终端的会话中，或通过 Remote Control 使用时，请以参数形式传入模型或 `off`；在这些场景下不带参数运行，命令会以文本打印当前 advisor。这些形式需要 Claude Code v2.1.260 及以上版本 |
| 60 | `/effort [level\|auto\|status\|ultracode [on\|off]]` | ![Model](https://img.shields.io/badge/Model-E67E22?style=flat) | 设置努力程度（effort level）：`low` 到 `xhigh`、`max`，或 `auto`；`status` 会打印当前级别。`ultracode` 或 `ultracode on` 为会话开启 ultracode，`ultracode off` 关闭它；`ultracode` 键会持久保存。`max` 仅对当前会话生效。`on` 与 `off` 参数需要 Claude Code v2.1.284 及以上版本。如果在 Claude 工作时运行 `/effort`，请参阅"新级别何时生效"的说明。v2.1.205 及以上版本支持在 `-p` 中使用 |
| 61 | `/fast [on\|off]` | ![Model](https://img.shields.io/badge/Model-E67E22?style=flat) | 开启或关闭 fast mode。在 Claude 正在回复时运行，Claude Code 会立即切换 fast mode，无需等待当前回合结束，不过正在运行的回合仍按原速度完成。v2.1.242 之前，Claude Code 会依据 feature flag 决定是回合中途执行该命令还是排队到回合结束，而在不拉取 feature flag 的会话中总是排队执行。在 `-p` 非交互模式下的可用性有限。 |
| 62 | `/model [model]` | ![Model](https://img.shields.io/badge/Model-E67E22?style=flat) | 切换 AI 模型并保存为新会话的默认模型。对支持的模型，可用左右方向键调整努力程度。不带参数时打开选择器；在某一行上按 `s` 可仅对当前会话切换。请参阅"新模型何时生效"的说明。v2.1.242 之前，它可能会排队等待。使用 `-p` 时需传入模型参数，且不会保存为默认值；需要 v2.1.205 及以上版本 |
| 63 | `/passes` | ![Model](https://img.shields.io/badge/Model-E67E22?style=flat) | 与朋友分享一周免费的 Claude Code。仅当你的账户符合条件时可见 |
| 64 | `/plan [description]` | ![Model](https://img.shields.io/badge/Model-E67E22?style=flat) | 让 Claude 在动手前先写好计划，可在计划模式或侧边栏中进行。传入可选描述可从该任务开始，例如 `/plan fix the auth bug` |
| 65 | `/add-dir <path>` | ![Project](https://img.shields.io/badge/Project-27AE60?style=flat) | 为当前会话添加一个可访问文件的工作目录。输入部分路径可看到匹配的目录建议；按 `Tab` 接受一项。大多数 `.claude/` 配置不会从新添加的目录中读取。大多数网络路径（如 `\\server\share`）无法添加。添加成功后会触发你的 `DirectoryAdded` 钩子。如果在 Claude 正在回复时运行 `/add-dir`，你确认添加后，Claude 的下一次工具调用即可访问该目录 |
| 66 | `/diff` | ![Project](https://img.shields.io/badge/Project-27AE60?style=flat) | 审查工作树中的改动，包括 Claude 到目前为止所做的编辑 |
| 67 | `/init` | ![Project](https://img.shields.io/badge/Project-27AE60?style=flat) | 为项目初始化一份 `CLAUDE.md` 指南。设置 `CLAUDE_CODE_NEW_INIT=1` 可启用交互式流程，同时引导你配置技能、钩子与个人记忆文件。如果 `/init` 发现 OpenAI Codex 或 Google Gemini CLI 的配置，会提议用 `/import` 迁移过来 |
| 68 | `/review [low\|medium\|high\|xhigh\|max\|ultra] [--fix] [--comment] [--include-nits] [--include-pre-existing] [--max-findings n\|all\|default] [pr#\|branch\|path]` | ![Project](https://img.shields.io/badge/Project-27AE60?style=flat) | `/code-review` 的别名：审查当前 diff，或你传入的 PR 编号、分支或路径（如 `/review 1234`），并接受相同的努力程度与标志。未指定级别时，审查会沿用你上次输入的 `low` 到 `max` 级别；确切规则见"使用 `/code-review` 本地审查"。要进行深度云端审查，请使用 `/code-review ultra` |
| 69 | `/security-review` | ![Project](https://img.shields.io/badge/Project-27AE60?style=flat) | 分析当前分支的改动是否存在安全漏洞。审查你的分支与 origin 默认分支之间的 diff，识别注入、认证问题与数据暴露等风险。需要 `origin` 远程仓库；如果审查因 `ambiguous argument` 错误失败，请参阅错误参考文档 |
| 70 | `/ship:review` | ![Project](https://img.shields.io/badge/Project-27AE60?style=flat) | `/code-review` 的别名 |
| 71 | `/team-onboarding` | ![Project](https://img.shields.io/badge/Project-27AE60?style=flat) | 根据你的 Claude Code 使用历史生成团队入职指南。Claude 会分析过去 30 天的会话、命令与 MCP 服务器使用情况，产出一份 Markdown 指南，团队成员把它作为第一条消息粘贴即可快速完成配置。对 Team 与 Enterprise 套餐的 claude.ai 订阅者，还会返回一个分享链接，团队成员可在 Claude Code 中直接打开 |
| 72 | `/ultrareview [PR or branch]` | ![Project](https://img.shields.io/badge/Project-27AE60?style=flat) | 在云端沙盒中运行深度的多智能体代码审查。传入 PR 引用可审查该拉取请求，传入基准分支或提交可更改对比基准。推荐用法是 `/code-review ultra`，`/ultrareview` 是其别名。Pro、Max 与 Ultra 套餐含 3 次免费运行，之后需要用量额度 |
| 73 | `/autofix-pr [prompt]` | ![Remote](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 启动一个云会话，监视当前分支的 PR，并在 CI 失败或审查者留下评论时推送修复。通过 `gh pr view` 从你检出的分支探测已打开的 PR；要监视其他 PR，请先检出其分支。默认情况下，云会话被要求修复所有 CI 失败与审查评论；传入提示词可给出不同指示，例如 `/autofix-pr only fix lint and type errors`。需要 `gh` CLI 以及云会话访问权限 |
| 74 | `/desktop` | ![Remote](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 在 Claude Code Desktop 应用中继续当前会话。需要 Claude 订阅。受支持的平台及最低版本请参阅 `/desktop` 的要求说明。别名：`/app` |
| 75 | `/install-github-app` | ![Remote](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 为仓库安装 Claude GitHub App，并可选设置 GitHub Actions 工作流与 secrets。会引导你选择仓库并完成集成配置。仅支持 github.com 仓库。当仓库的 git 远程在 gitlab.com 或 bitbucket.org 上时，命令会打印提示并退出，而不是开始安装。要从 GitLab 流水线运行 Claude Code，请参阅 [GitLab CI/CD](https://code.claude.com/docs/en/gitlab-ci-cd.md) |
| 76 | `/install-slack-app` | ![Remote](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 安装 Claude Slack 应用。会打开浏览器完成 OAuth 流程 |
| 77 | `/mobile` | ![Remote](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 显示二维码以下载 Claude 移动端应用。别名：`/ios`、`/android` |
| 78 | `/remote-control` | ![Remote](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 让本会话可从 claude.ai 通过 Remote Control 访问。未登录时运行会提示 Remote Control 需要 claude.ai 订阅，并告诉你如何登录。别名：`/rc` |
| 79 | `/remote-env` | ![Remote](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 为你从 CLI 启动的云会话选择默认云环境 |
| 80 | `/schedule [description]` | ![Remote](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 创建、更新、列出或运行云端定时任务（旧称 routines）。Claude 以对话方式引导你完成设置。可以询问某个定时任务最近的运行情况。别名：`/routines` |
| 81 | `/teleport` | ![Remote](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 把一个云会话拉到本终端。先打开选择器，再加载对话。也可用 `/tp`。需要 claude.ai 订阅 |
| 82 | `/web-setup` | ![Remote](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 使用本地 `gh` CLI 凭据连接你的 GitHub 账户，以便使用云会话 |
| 83 | `/artifacts` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 列出你拥有的或分享给你的 artifacts，然后可将其附加到会话、在浏览器中打开或复制链接。在支持 artifacts 的地方可用 |
| 84 | `/background [prompt]` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 将当前会话脱离为后台智能体运行，释放本终端。传入提示词可在脱离前再发送一条指令。用 `claude agents` 监视会话。要在本会话继续运行的同时把对话复制到一个新的后台会话，请用 `/fork`。当 `/ship` 或 `/steward` 的 watch 处于开启状态时，请参阅"watch 期间的消息"。别名：`/bg` |
| 85 | `/branch [name]` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 在当前位置为当前对话创建一个分支，让你尝试不同方向而不丢失现状对话。会切换到该分支并保留原对话，可用 `/resume` 回到原对话。要把副本作为独立的后台会话运行而不是切换过去，请用 `/fork`；要把某个支线任务交给会向本对话汇报结果的子代理，请用 `/subtask` |
| 86 | `/btw [question]` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 就当前会话提出支线问题，且不加入对话。不带问题时，Claude Code 会显示你最近一次的支线问题，方便回看之前的回答；如果你还没问过，Claude Code 会打印一行用法说明 |
| 87 | `/cd <path>` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 在保留对话的同时，把本会话移动到新的工作目录。输入部分路径可看到匹配的目录建议；按 `Tab` 接受一项。关于 Claude Code 会从新目录应用哪些内容，以及 `/cd` 与 `/add-dir` 的区别，请参阅权限指南 |
| 88 | `/clear [name]` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 以空上下文开始新对话。传入名称可为上一个对话在 `/resume` 选择器中做标注。要在继续同一对话的前提下释放上下文，请改用 `/compact`。用 `/resume` 恢复上一个对话，或在同一个 Claude Code 进程中从 rewind 菜单的"上一个会话"条目恢复。别名：`/reset`、`/new` |
| 89 | `/compact [instructions]` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 通过总结目前的对话来释放上下文。可选择性传入摘要的侧重指示 |
| 90 | `/exit` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 退出 CLI。在已挂接的后台会话中，此命令会脱离会话，会话继续运行。别名：`/quit` |
| 91 | `/fork [prompt]` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 把当前对话复制到一个新的后台会话，而你可以继续在这里工作。传入提示词，副本会立即开始处理；不传则它在 agent 视图中等待第一条提示词。除非副本就地编辑，Claude Code 会指示它在修改代码前先创建自己的 worktree；该隔离指示需要 Claude Code v2.1.221 及以上版本。要把支线任务交给结果会回到本对话的子代理，请用 `/subtask`；要亲自切换到副本，请用 `/branch`。关闭 agent 视图时，`/fork` 会改为启动派生的子代理 |
| 92 | `/goal [condition\|clear]` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 设定一个目标：Claude 会跨回合持续工作，直到条件满足或目标因其他原因清除。不带参数时显示当前目标或最近达成的目标。`clear`、`stop`、`off`、`reset`、`none` 或 `cancel` 可提前移除生效中的目标 |
| 93 | `/list-agents` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 列出 Claude 可以发消息的子代理、智能体团队队友以及其他 Claude Code 会话，并给出各自使用的名称。也可用 `/peers`。队友行与显示本会话自身名称的首行需要 v2.1.239 及以上版本。仅在启用跨会话消息的地方可用 |
| 94 | `/recap` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 按需生成当前会话的一行式摘要 |
| 95 | `/rename [name]` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 重命名当前会话，并在提示栏显示名称。不带名称时会根据对话历史自动生成。在非交互模式（`-p`）下同样可用。Claude Code 会把新名称中的控制字符与不可见字符替换为空格，并把名称限制在 200 个字符以内（需要 Claude Code v2.1.221 及以上版本）。如果去除不可见字符后名称为空，Claude Code 会拒绝并报错 `That name is empty once invisible characters are removed. Usage: /rename <name>`。这些规则适用于所有重命名入口，包括 claude.ai 与 Claude Code 桌面应用 |
| 96 | `/restart` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 重启 Claude Code 并恢复本会话，从而应用已安装的更新。更新安装完成后，当底部栏提示时运行即可。需要 Pro、Max 或 Ultra 套餐，以及 macOS 或 Linux 的原生安装（不支持 WSL）。需要 Claude Code v2.1.288 及以上版本。别名：`/update` |
| 97 | `/resume [session]` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 按 ID 或名称恢复对话，或打开会话选择器。后台会话会以 `bg` 标记出现在选择器中。从选择器或按 ID、名称恢复一个仍在运行的会话时，会打开该会话：你当前的对话转入后台，本终端挂接到正在运行的那个。在空提示符上按 `←` 可返回 agent 视图，其中也会列出你刚离开的对话。v2.1.285 之前，Claude Code 会拒绝恢复，并提示你用 `claude attach` 打开会话或先将其停止。别名：`/continue` |
| 98 | `/rewind` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 把对话和/或代码回退到之前的某个时点，或从选定的消息开始总结。请参阅检查点（checkpointing）。别名：`/checkpoint`、`/undo` |
| 99 | `/stop` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 停止你已挂接的后台会话，或你以 peek 回复形式把该命令发给的那个后台会话；会话记录与所有 worktree 都会保留。只想脱离而不停止，请用 `/exit` 或按 `←` |
| 100 | `/subtask <task>` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 启动一个派生子代理：一个继承完整对话的后台子代理，在你继续工作的同时处理该任务。完成后其结果会返回到本对话。要把对话复制到独立的后台会话，请改用 `/fork`。关闭 agent 视图时，`/subtask` 不可用，`/fork` 会改为启动派生子代理 |
| 101 | `/workflows` | ![Session](https://img.shields.io/badge/Session-4A90D9?style=flat) | 打开工作流进度视图，查看、暂停、恢复或保存正在运行与已完成的工作流 |

`/debug` 等随包分发的技能（bundled skills）也可能出现在斜杠命令菜单中，但它们不属于内置命令。

---

## 资料来源

- [Claude Code 命令——官方文档](https://code.claude.com/docs/en/commands)
- [Claude Code 交互模式](https://code.claude.com/docs/en/interactive-mode)
- [Claude Code CHANGELOG](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
