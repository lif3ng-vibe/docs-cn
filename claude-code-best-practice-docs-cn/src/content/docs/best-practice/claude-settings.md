---
title: 设置（Settings）
description: 本页是 Claude Code 设置参考（settings.json）的完整中文指南，涵盖设置层级、权限与权限模式、钩子、MCP、沙箱、插件、模型配置与常用环境变量。
---

![最后更新](https://img.shields.io/badge/Last_Updated-Nov%2011%2C%202026%2010%3A47%20AM%20PKT-white?style=flat&labelColor=555) ![版本](https://img.shields.io/badge/Claude_Code-v2.1.322-blue?style=flat&labelColor=555)<br>
[![已实现](https://img.shields.io/badge/Implemented-2ea44f?style=flat)](https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/.claude/settings.json)

本指南完整梳理 Claude Code `settings.json` 文件中所有可用的配置项。自 v2.1.322 起，Claude Code 共暴露 **249+ 个设置项**与 **403+ 个环境变量**（请使用 `settings.json` 中的 `"env"` 字段，以避免依赖包装脚本）。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

## 目录

1. [设置层级](#设置层级)
2. [核心配置](#核心配置)
3. [权限](#权限)
4. [钩子（Hooks）](#钩子hooks)
5. [MCP 服务器](#mcp-服务器)
6. [沙箱](#沙箱)
7. [插件](#插件)
8. [模型配置](#模型配置)
9. [显示与 UX](#显示与-ux)
10. [AWS 与云端凭据](#aws-与云端凭据)
11. [环境变量](#环境变量通过-env)
12. [实用命令](#实用命令)

---

## 设置层级

设置按优先级从高到低依次生效：

| 优先级 | 位置 | 作用域 | 是否共享 | 用途 |
|----------|----------|-------|---------|---------|
| 1 | 托管设置（managed settings） | 组织 | 是（由 IT 部署） | 不可被覆盖的安全策略 |
| 2 | 命令行参数 | 会话 | 不适用 | 临时性的单会话覆盖 |
| 3 | `.claude/settings.local.json` | 项目 | 否（被 git 忽略） | 个人的项目专属设置 |
| 4 | `.claude/settings.json` | 项目 | 是（已提交入库） | 团队共享设置 |
| 5 | `~/.claude/settings.json` | 用户 | 不适用 | 全局个人默认值 |

**托管设置**由组织强制执行，不能被任何其他层级覆盖（包括命令行参数）。下发方式：
- **服务器托管**设置（远程下发）
- **MDM 描述文件**——macOS plist，位于 `com.anthropic.claudecode`
- **注册表策略**——Windows 的 `HKLM\SOFTWARE\Policies\ClaudeCode`（管理员）与 `HKCU\SOFTWARE\Policies\ClaudeCode`（用户级，策略优先级最低）
- **文件**——`managed-settings.json` 与 `managed-mcp.json`（macOS：`/Library/Application Support/ClaudeCode/`，Linux/WSL：`/etc/claude-code/`，Windows：`C:\Program Files\ClaudeCode\`）
- **drop-in 目录**——与 `managed-settings.json` 并列的 `managed-settings.d/` 目录，用于存放相互独立的策略片段（v2.1.83）。遵循 systemd 惯例：先合并 `managed-settings.json` 作为基础，再按字母序合并 drop-in 目录中的所有 `*.json` 文件并叠加在其上。标量值后合并的文件覆盖先合并的文件；数组拼接并去重；对象深度合并。以 `.` 开头的隐藏文件会被忽略。可用数字前缀控制合并顺序（如 `10-telemetry.json`、`20-security.json`）

在托管层级内部，优先级顺序为：服务器托管 > MDM/操作系统级策略 > 基于文件的配置（`managed-settings.d/*.json` + `managed-settings.json`）> HKCU 注册表（仅 Windows）。对大多数键而言，只有一个托管来源生效；不同层级之间不会合并。在基于文件的层级内部，drop-in 文件与基础文件会合并在一起。

**例外——管理员来源并集键**：下列键只要有*任意*一个管理员控制的托管来源设置即生效，而不仅限于胜出的来源：`sandbox.network.allowManagedDomainsOnly`、`sandbox.network.allowedDomains`（在设置 `allowManagedDomainsOnly` 时）、`sandbox.filesystem.allowManagedReadPathsOnly`、`sandbox.filesystem.allowRead`（在设置 `allowManagedReadPathsOnly` 时）、`allowAllClaudeAiMcps`、`sandbox.bwrapPath`、`sandbox.socatPath`、`forceRemoteSettingsRefresh`，以及 `env`（`env` 会跨所有管理员来源**按键**合并，而不是取最高优先级来源的整个对象）。

> **注意**：自 v2.1.75 起，已弃用的 Windows 回退路径 `C:\ProgramData\ClaudeCode\managed-settings.json` 已被移除。请改用 `C:\Program Files\ClaudeCode\managed-settings.json`。

> **注意（v2.1.126）：**`/config` 现在会把更改持久化到 `~/.claude/settings.json`，而不是仅保存在内存中。通过交互式 Config UI 做出的修改在重启后依然保留。

**仅托管设置可用的策略键：**

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `parentSettingsBehavior` | string | `"first-wins"` | 控制当同时存在管理员部署的托管层级时，由嵌入方宿主进程（SDK 父进程）以编程方式提供的托管设置是否生效。`"first-wins"`：丢弃父进程提供的设置，仅管理员层级生效。`"merge"`：父进程提供的设置在管理员层级之下生效，并经过过滤，只能**收紧**策略而不能放松。需要 v2.1.133+ |
| `policyHelper` | object | - | 管理员部署的可执行文件，在启动时动态计算托管设置。对象结构：`{path: string, timeoutMs?: number, refreshIntervalMs?: number}`——`path` 指向辅助程序二进制；`timeoutMs` 限制等待时长（省略或设为 `0` 表示不超时）；`refreshIntervalMs` 控制会话启动时是否重新运行（省略表示仅在启动时运行，`0` 表示禁用，否则必须 ≥ `60000`）。仅 MDM 或系统级 `managed-settings.json` 文件中的取值有效（用户/项目设置中从不生效）。**配置后，`policyHelper` 的输出是当次运行唯一生效的托管来源——其他托管层级来源（服务器托管、MDM、文件）都会被忽略**。需要 v2.1.136+ |
| `requiredMinimumVersion` | string | - | **仅托管设置**：当安装版本低于该下限时阻止 Claude Code 启动。CLI 退出并报错，提示用户升级。与 `minimumVersion`（控制自动更新的下限）互补——本键在启动时强制执行。示例：`"2.1.163"` |
| `requiredMaximumVersion` | string | - | **仅托管设置**：当安装版本超过该上限时阻止 Claude Code 启动。版本过新时 CLI 退出并报错。与 `requiredMinimumVersion` 搭配使用，可在托管环境中锁定特定版本范围。示例：`"2.1.165"` |
| `browserExternalPageTools` | string | - | **仅托管设置**：设为 `"disabled"` 可阻止 Claude 在桌面应用的 Browser 面板中使用工具读取或操作外部页面。用户仍可自行导航到外部网站，本地开发服务器预览不受影响 |
| `disableBrowserExternalNavigation` | boolean | - | **仅托管设置**：设为 `true`（仅接受 JSON 布尔值——字符串 `"true"` 会被静默忽略）可阻止 Claude 将桌面应用的 Browser 面板导航到外部 URL。仅接受 JSON 布尔值 `true` |
| `disableMobileSimulatorTools` | boolean | - | **仅托管设置**：设为 `true`（仅接受 JSON 布尔值——格式错误的值会记录一条警告）可从 Claude 处移除移动模拟器工具。仅接受 JSON 布尔值 `true` |

**重要**：
- `deny` 规则具有最高的安全优先级，不能被优先级更低的 allow/ask 规则覆盖。
- 即使本地文件指定了不同的值，托管设置也可能锁定或覆盖本地行为。
- 数组类设置（如 `permissions.allow`）跨作用域**拼接并去重**——所有层级的条目会合并在一起，而不是相互替换。**例外**：`fallbackModel`、`availableModels`、`modelPicker` 与 `modelSettings` **不会**合并——定义它们的最高优先级设置文件提供整个值。对于 `availableModels`，托管来源的值原样生效，更低的作用域无法扩展它。

---

## 核心配置

### 通用设置

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `$schema` | string | - | 用于 IDE 校验与自动补全的 JSON Schema URL（如 `"https://json.schemastore.org/claude-code-settings.json"`） |
| `model` | string | - | 覆盖默认模型。接受别名（`sonnet`、`opus`、`haiku`）或完整模型 ID。未设置时使用账户默认模型 |
| `agent` | string | - | 设置主对话使用的默认 agent。取值为 `.claude/agents/` 中的 agent 名称。也可通过 `--agent` CLI 参数设置 |
| `language` | string | - | Claude 的首选回复语言。同时设定语音听写语言与**自动生成的会话标题**（v2.1.121；未设置时标题跟随对话语言） |
| `claudeMdExcludes` | array | - | 加载[记忆](https://code.claude.com/docs/en/memory)时要跳过的 `CLAUDE.md` 文件的 glob 模式或绝对路径。模式针对绝对文件路径匹配。仅作用于用户、项目与本地记忆；托管策略文件不可排除。示例：`["**/vendor/**/CLAUDE.md"]` |
| `claudeMd` | string | - | **仅托管设置**：以组织托管[记忆](https://code.claude.com/docs/en/memory)形式注入的 CLAUDE.md 风格指令。仅在托管或策略设置中设置时生效；用户、项目与本地设置中忽略。示例：`"Always run make lint before committing."` |
| `cleanupPeriodDays` | number | `30` | 启动清理扫描的年龄截止天数（最小 1）。不活跃的会话转录与孤立的子代理 worktree 会被删除；自 v2.1.117 起，扫描范围还包括 `~/.claude/tasks/`、`~/.claude/shell-snapshots/` 与 `~/.claude/backups/`。设为 `0` 会被校验错误拒绝。要在非交互模式（`-p`）下禁用转录写入，请使用 `--no-session-persistence` 或 SDK 选项 `persistSession: false` |
| `autoUpdatesChannel` | string | `"latest"` | 发布通道：`"stable"` 或 `"latest"` |
| `minimumVersion` | string | - | 防止自动更新程序降级到特定版本以下。切换到 stable 通道并选择留在当前版本（直到 stable 追上）时会自动设置。与 `autoUpdatesChannel` 搭配使用 |
| `alwaysThinkingEnabled` | boolean | - | 扩展思考**默认开启**。设为 `false` 可在所有会话中禁用它。设为 `true` 无任何效果。**注意**：对 Claude Opus 5.5、Sonnet 5.5、Haiku 5.5 与 Fable 无效——这些模型无法禁用思考 |
| `thinkingBudgetTokens` | number | - | 为每次回复的扩展思考设定固定的 token 预算。设置后，思考 token 的数量被限制为指定值。未设置时，Claude Code 使用基于模型与努力程度的动态预算。与 `alwaysThinkingEnabled` 搭配使用 *（官方设置页未列出——未经验证）* |
| `skipWebFetchPreflight` | boolean | `false` | 跳过 WebFetch 的域名安全预检（该预检会在抓取前把每个请求的主机名发送到 `api.anthropic.com`）。在对 Anthropic 出站流量有限制的环境中设为 `true`，例如出口（egress）受控的 Bedrock、Vertex AI 或 Foundry 部署 |
| `availableModels` | array | - | 限制用户通过 `/model`、`--model`、Config 工具或 `ANTHROPIC_MODEL` 可选择的模型。不影响 Default 选项。自 v2.1.172 起，也约束子代理派发的模型选择器与 `advisorModel` 选择器。可另设 `enforceAvailableModels: true` 进一步约束 Default 模型选项。示例：`["sonnet", "haiku"]` |
| `enforceAvailableModels` | boolean | `false` | 设为 `true` 时，`availableModels` 允许列表也约束 Default 模型选项——用户即使通过 Default 槽位也无法选择列表之外的模型。没有此开关时，`availableModels` 不限制 Default 选项。与 `availableModels` 搭配可实现完整的模型锁定（v2.1.175） |
| `fastModePerSessionOptIn` | boolean | `false` | 要求用户每个会话都手动选择启用 fast mode |
| `fastMode` | boolean | `false` | 为所有会话启用 fast mode。为 `true` 时，Claude Code 默认使用更快的模型档位。用户也可通过 `/fast` 按会话切换 fast mode。与 `fastModePerSessionOptIn` 搭配 |
| `defaultShell` | string | `"bash"` | 输入框 `!` 命令使用的默认 shell。接受 `"bash"`（默认）或 `"powershell"`。设为 `"powershell"` 时，Windows 上的交互式 `!` 命令经由 PowerShell 执行。需要 `CLAUDE_CODE_USE_POWERSHELL_TOOL=1`（v2.1.84）。**v2.1.120**：只要 PowerShell 可用，即使未安装 Git for Windows，Windows 上也会用它作为回退 shell。**v2.1.126**：启用 PowerShell 后，它会被视为*主* shell，而不是默认回退到 Bash。PowerShell 7 的检测现在也覆盖 Microsoft Store 安装、不在 PATH 中的 MSI 安装与 `.NET` 全局工具安装 |
| `includeGitInstructions` | boolean | `true` | 在 Claude 的系统提示词中包含内置的提交与 PR 工作流指令以及 git 状态快照。设置了 `CLAUDE_CODE_DISABLE_GIT_INSTRUCTIONS` 环境变量时，该变量优先于本设置 |
| `voice` | object | - | 语音听写配置。对象包含三个字段：`enabled`（布尔——按键说话开/关）、`mode`（字符串——`"hold"` 按住说话，`"tap"` 点按切换）与 `autoSubmit`（布尔——听写结束后立即提交转写文本）。运行 `/voice` 时自动写入。需要 Claude.ai 账户（v2.1.118 扩展了结构） |
| `voiceEnabled` | boolean | - | **已弃用**——`voice.enabled` 的旧别名。请改用 `voice` 对象，以获得 `mode` 与 `autoSubmit` 控制 |
| `showClearContextOnPlanAccept` | boolean | `false` | 在计划接受界面显示"清除上下文"选项。设为 `true` 可恢复该选项（自 v2.1.81 起默认隐藏） |
| `viewMode` | string | - | 启动时的默认转录视图模式：`"default"`、`"verbose"` 或 `"focus"`。设置后覆盖粘性的 `/focus` 切换选择 |
| `disableDeepLinkRegistration` | string | - | 设为 `"disable"` 可阻止 Claude Code 在启动时向操作系统注册 `claude-cli://` 协议处理器。深链允许外部工具通过 `claude-cli://open?q=...` 打开带有预填提示词的 Claude Code 会话。`q` 参数支持用 URL 编码换行（`%0A`）表示的多行提示词。在协议处理器注册受限或被单独管控的环境中很有用 |
| `showThinkingSummaries` | boolean | `false` | 在交互式会话中显示扩展思考摘要。未设置或为 `false`（交互模式的默认值）时，思考块由 API 脱敏，显示为折叠占位。脱敏只改变你看到的内容，不改变模型生成的内容——要降低思考开销，应改为调低预算或禁用思考。非交互模式（`-p`）与 SDK 调用方无论此项如何设置都会收到摘要 |
| `disableSkillShellExecution` | boolean | `false` | 禁用来自用户、项目、插件或附加目录来源的技能与自定义命令中 `` !`...` `` 与 `` ```! `` 块的内联 shell 执行。命令会被替换为 `[shell command execution disabled by policy]`，而不是真正运行。内置与托管技能不受影响（v2.1.91） |
| `skillListingMaxDescChars` | number | `1536` | Claude 每轮看到的[技能列表](https://code.claude.com/docs/en/skills)中，单个技能 `description` 与 `when_to_use` 合计文本的字符上限。超长文本会被截断（v2.1.105） |
| `skillListingBudgetFraction` | number | `0.01` | 为 Claude 每轮看到的[技能列表](https://code.claude.com/docs/en/skills)预留的上下文窗口比例（`0.01` = 1%）。当列表超出预算时，最少使用的技能描述会折叠为纯名称——Claude 仍可调用它们，但看不到用途说明（v2.1.105） |
| `forceRemoteSettingsRefresh` | boolean | `false` | **仅托管设置**：阻止 CLI 启动，直到远程托管设置被重新拉取。拉取失败时 CLI 退出（fail-closed）。用于策略执行必须在任何会话开始前保持最新的企业环境（v2.1.92） |
| `wslInheritsWindowsSettings` | boolean | `false` | **仅 Windows 托管设置**：设为 `true` 时，WSL 上的 Claude Code 除 `/etc/claude-code` 外还会从 Windows 策略链（HKLM 注册表 + `C:\Program Files\ClaudeCode\managed-settings.json`）读取托管设置，且 Windows 来源优先。仅在 HKLM 注册表键或 `C:\Program Files\ClaudeCode\managed-settings.json` 中设置时生效，两者都需要 Windows 管理员权限才能写入。要让 HKCU 策略同样作用于 WSL，还必须在 HKCU 自身中设置此项。对原生 Windows 无效（v2.1.118） |
| `tui` | string | - | 渲染模式：`"fullscreen"` 或 `"default"`。未设置时根据终端自动选择。通过 `/tui fullscreen` 设置为无闪烁的备用屏渲染（v2.1.110） |
| `awaySummaryEnabled` | boolean | `true` | 当用户离开一段时间后返回时，生成"离开摘要"（空闲会话回顾）。设为 `false` 可关闭。与 `CLAUDE_CODE_ENABLE_AWAY_SUMMARY` 环境变量搭配（v2.1.110） |
| `autoCompactEnabled` | boolean | `true` | 当上下文接近模型上限时自动压缩对话。设为 `false` 可禁用自动压缩并手动管理上下文。也可通过 `DISABLE_AUTO_COMPACT` 环境变量禁用 |
| `autoCompactWindow` | number | 按模型调校 | 触发自动压缩前上下文窗口的填充量，单位为 token（100,000–1,000,000）。未设置时，Claude Code 使用针对你的模型调校的窗口。可通过 `/autocompact` 命令（写入用户设置）或 `--autocompact` CLI 参数设置。与 `CLAUDE_CODE_AUTO_COMPACT_WINDOW` 环境变量搭配（v2.1.221+） |
| `skillOverrides` | object | - | 按技能名设置可见性覆盖。取值为 `"on"`（完全可见）、`"name-only"`（可见但不自动描述）、`"user-invocable-only"`（对模型发现隐藏但仍可斜杠调用）或 `"off"`（完全隐藏）。示例：`{"legacy-context": "name-only", "deploy": "off"}`（v2.1.129） |
| `disableRemoteControl` | boolean | `false` | 禁用[远程控制](https://code.claude.com/docs/en/remote-control)：阻止 `claude remote-control`、`--remote-control` 参数、自动启动与会话内切换。通常放在托管设置中以按设备实施 MDM 强制，但在任何作用域都有效（v2.1.128） |
| `agentPushNotifEnabled` | boolean | `false` | 当 Claude 决定推送时（如任务完成），向[远程控制](https://code.claude.com/docs/en/remote-control)发送主动推送通知。在 `/config` 中显示为 **Push when Claude decides** |
| `inputNeededNotifEnabled` | boolean | `false` | 当权限提示或问题等待用户输入时，向[远程控制](https://code.claude.com/docs/en/remote-control)发送推送通知。在 `/config` 中显示为 **Push when actions required** |
| `remoteControlAtStartup` | boolean/null | - | 启动时自动连接[远程控制](https://code.claude.com/docs/en/remote-control)。`true` 总是自动连接，`false` 从不自动连接，未设置时使用组织默认值。**作用域例外**：项目或本地设置中的 `false` 即使面对托管设置的 `true` 也会生效（用户与项目设置可以选择退出）。只有用户设置、`--settings` 与托管设置能把它设为 `true`（v2.1.119+） |
| `disableAgentView` | boolean | `false` | 设为 `true` 可关闭[后台代理与 agent 视图](https://code.claude.com/docs/en/agent-view)：`claude agents`、`--bg`、`/background` 与按需 supervisor。可在任何作用域设置，但通常放在托管设置中。等价于把 `CLAUDE_CODE_DISABLE_AGENT_VIEW` 环境变量设为 `1` |
| `disableWorkflows` | boolean | `false` | 设为 `true` 可禁用[动态工作流](https://code.claude.com/docs/en/workflows)（`/workflows`）与内置的工作流斜杠命令。可在任何作用域设置。等价于 `CLAUDE_CODE_DISABLE_WORKFLOWS` 环境变量。Workflows 于 v2.1.154 引入 |
| `workflowKeywordTriggerEnabled` | boolean | `true` | 在提示词中输入"ultracode"一词是否触发[动态工作流](https://code.claude.com/docs/en/workflows)。设为 `false` 则需要显式调用 `/workflows`。Ultracode、`/workflows` 与已保存的工作流命令不受此设置影响。在 `/config` 中显示为 **Ultracode keyword trigger**（v2.1.157；触发关键词在 v2.1.160 由 workflow 改名为 ultracode） |
| `ultracode` | boolean | - | 设为 `true` 时，对每个实质性任务默认由 harness 编写并运行一个工作流，最大化彻底性而不计 token 成本。持久布尔值——可在任何设置文件中设置（默认未设置）。也可通过 `/effort ultracode` 或 `--settings` 按会话激活（v2.1.154） |
| `dynamicWorkflowSize` | string | - | [动态工作流](https://code.claude.com/docs/en/workflows)中生成 agent 数量的参考指引。取值：`"small"`、`"medium"`、`"large"`。设置后，工作流 harness 将其用作默认编队规模，再根据任务向上或向下扩缩。通过 `/config` 以 **Workflow size** 设置（v2.1.202；取值在 v2.1.205 正式化）*（官方文档未收录——未经验证；v2.1.219 起被 `workflowSizeGuideline` 取代）* |
| `workflowSizeGuideline` | string | `"medium"` | 动态工作流编队规模的参考指引，可在任何设置文件中设置。取值：`"small"`、`"medium"`（自 v2.1.219 起的默认值）、`"large"`、`"unrestricted"`。默认编队规模现在会显示在运行中的工作流状态栏里。请改用此键而非 `dynamicWorkflowSize`——它可从托管或用户设置向下传递（v2.1.219） |
| `disableBundledSkills` | boolean | `false` | 对模型隐藏 Claude Code 的内置能力（捆绑技能）。为 `true` 时，模型无法调用内置技能。与 `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS` 环境变量搭配。在需要严格的"仅插件"定制时有用（v2.1.169） |
| `disableArtifact` | boolean | `false` | 禁用 Artifact 网页发布工具。为 `true` 时，Claude 无法创建或发布 web artifact。可在任何作用域设置 |
| `enableArtifact` | boolean | - | **v2.1.196+**：只能用于**禁用** Artifact 网页发布工具。设为 `false` 时，可从任何作用域禁用它——一旦禁用便无法重新开启。设为 `true` 等价于未设置，本身没有任何作用。`disableArtifact: true` 具有同样的禁用效果 |
| `feedbackSurveyRate` | number | - | 符合条件时出现会话质量调查的概率（0–1）。企业管理员可控制调查出现的频率。示例：`0.05` = 5% 的符合条件会话 |
| `advisorModel` | string | - | 服务端 advisor 工具使用的模型。接受模型别名（`opus`、`sonnet`）或完整模型 ID。**未设置时，advisor 处于关闭（禁用）状态**。需要 v2.1.98+。可用 `--advisor` CLI 参数按会话启用。**v2.1.210+**：设置 `"fable"` 不再附带 advisor——Fable 暂时不在 advisor 选择器中；请改用 `"opus"` 或 `"sonnet"` |
| `respondToBashCommands` | boolean | `true` | Claude 是否在 `!` shell 命令完成后自动响应。设为 `false` 可在 `!` bash 命令结束后禁用自动跟进回复（v2.1.186） |
| `askUserQuestionTimeout` | string | `"never"` | 未回答的 AskUserQuestion 对话框在多长时间后自动继续（无需用户）。取值：`"60s"`、`"5m"`、`"10m"`、`"never"`（不自动继续——默认值）。通过 `/config` 以 **Question auto-continue timeout** 设置。与 `CLAUDE_AFK_TIMEOUT_MS` 环境变量搭配；该环境变量仅在此设置设为某个时长时生效。仅用户与托管设置中的取值有效——项目与本地设置中的值被忽略。（v2.1.200） |
| `theme` | string | `"dark"` | UI 配色主题。取值：`"auto"`（跟随操作系统）、`"dark"`、`"light"`、`"dark-daltonized"`、`"light-daltonized"`、`"dark-ansi"`、`"light-ansi"`、`"custom:<slug>"`、`"custom:<plugin>:<slug>"`。插件提供的主题使用 `custom:` 前缀 |
| `verbose` | boolean | `false` | 显示完整工具输出而非截断摘要。等价于以 `--verbose` 运行；verbose 视图跨会话保持 |
| `switchModelsOnFlag` | boolean | `true` | 当安全分类器标记某个请求时，自动切换到回退模型。设为 `false` 时，被标记的请求会被阻止而不是改道（v2.1.170） |
| `processWrapper` | string | - | 用于后台进程的企业启动器命令（如注入凭据的包装器）。仅托管设置、用户设置（`~/.claude/settings.json`）或 `--settings` 中的取值有效；项目与本地设置中忽略，以防不可信仓库劫持后台进程的启动（v2.1.210） |
| `remote.defaultEnvironmentId` | string | - | 通过 `--remote` 启动远程会话或后台代理且未显式指定环境 ID 时使用的默认环境 ID。设置后，Claude Code 会自动选择该环境而不是弹出询问。仅用户与托管设置中的取值有效（v2.1.200+） |
| `crossSessionInbound` | string | - | 控制本会话如何通过远程控制处理来自你其他 Claude 会话的消息。取值：`"accept"`（接收来自其他会话的消息）、`"hold"`（将入站消息排队但不处理）、`"refuse"`（拒绝会话间的入站流量）。作用域例外：项目或本地设置中更严格的值即使面对托管设置也会生效（`accept` < `hold` < `refuse`）。在 `/config` 中显示为 **Messages from your other sessions**（v2.1.224） |
| `dialogExpiry` | string | `"5m"` | 来自你其他会话的入站对话框请求在自动过期前排队保留多久。接受 `"60s"`、`"5m"`、`"10m"` 或 `"never"`（不过期）。作用域：用户或托管。当 `crossSessionInbound: "hold"` 的会话恢复时，超过此时长的排队请求会被丢弃。环境变量覆盖：`CLAUDE_CODE_USER_DIALOG_TIMEOUT_MS`。覆盖远程客户端对话框、暂挂的跨会话消息与 Fable 同意提示。在 `/config` 中显示为 **Dialog expiry**（v2.1.246） |
| `autoContinueAtUsageLimit` | boolean | - | 设为 `true` 时，用量限制（API 速率限制、每日上限）重置后，Claude Code 自动继续会话，而不是等待用户输入。在 `/config` 中显示为 **Auto-continue at usage limit**（v2.1.234） |
| `feedbackDrafts` | string | `"notify"` | 控制后台 bug 报告草稿的排队行为。取值：`"notify"`（默认——排队草稿并显示通知）、`"quiet"`（静默排队，不通知）、`"off"`（完全禁用）。作用域：用户或托管。控制 `SendFeedback` 工具。可通过环境变量禁用：`CLAUDE_CODE_SEND_FEEDBACK=0`。在 `/config` 中显示为 **Feedback drafts**（v2.1.247） |
| `desktopSessionCleanupPeriodDays` | number | - | 桌面会话数据清理的年龄截止天数（与 `cleanupPeriodDays` 控制的转录清理相互独立）。超过该阈值的非活跃桌面会话产物会在启动清理扫描中移除（v2.1.248） |
| `bashOutputMaxChars` | number | - | 覆盖 Claude 从 Bash 或 PowerShell 工具响应中捕获的最大字符数。设置后优先于 `BASH_MAX_OUTPUT_LENGTH` 环境变量。可用于为冗长命令提高捕获上限，或收紧它以控制上下文占用。需要 v2.1.261+ |
| `syncClaudeAiSkills` | boolean | - | 把 claude.ai 中的技能同步到本 Claude Code 会话。作用域：用户、本地、托管或 `--settings`。需要 v2.1.275+ |
| `syncClaudeAiPlugins` | boolean | - | 把 claude.ai 中的插件同步到本 Claude Code 会话。作用域：用户、本地、托管或 `--settings`。需要 v2.1.275+ |
| `idleCompaction` | boolean | `true` | 当会话空闲且上下文占用较高时触发压缩。设为 `false` 时不进行空闲压缩，仅保留轮次边界的压缩。可在任何作用域设置。与 `CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS` 搭配。需要 v2.1.299+ |
| `promptSuggestionEnabled` | boolean | `true` | 根据上下文在输入框中显示提示词建议。设为 `false` 可禁用提示词自动补全建议 |

**示例：**
```json
{
  "model": "opus",
  "agent": "code-reviewer",
  "language": "japanese",
  "cleanupPeriodDays": 60,
  "autoUpdatesChannel": "stable",
  "alwaysThinkingEnabled": true
}
```

### 计划与记忆目录

把计划文件与自动记忆文件存储到自定义位置。

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `plansDirectory` | string | `~/.claude/plans` | `/plan` 输出的存储目录 |
| `autoMemoryDirectory` | string | - | 自动记忆存储的自定义目录。接受可展开的 `~/` 路径。可在任何设置文件中设置；项目与本地值仅在工作区受信任后生效 |
| `autoMemoryEnabled` | boolean | `true` | 启用[自动记忆](https://code.claude.com/docs/en/memory)。设为 `false` 时，Claude 不读写自动记忆目录。也可在会话中通过 `/memory` 切换，或通过 `CLAUDE_CODE_DISABLE_AUTO_MEMORY` 环境变量禁用 |
| `fileCheckpointingEnabled` | boolean | `true` | 在每次编辑前对文件做快照，便于通过 `/rewind` 恢复。设为 `false` 可跳过检查点以节省磁盘空间。也可通过 `CLAUDE_CODE_DISABLE_FILE_CHECKPOINTING` 环境变量禁用 |

**示例：**
```json
{
  "plansDirectory": "./my-plans"
}
```

**使用场景**：用于把规划产物独立于 Claude 的内部文件来组织，或把计划保存在团队共享位置。

### Worktree 设置

配置 `--worktree` 如何创建和管理 git worktree。有助于在大型 monorepo 中降低磁盘占用与启动耗时。

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `worktree.symlinkDirectories` | array | `[]` | 从主仓库符号链接到每个 worktree 的目录，避免在磁盘上重复存放大型目录 |
| `worktree.sparsePaths` | array | `[]` | 每个 worktree 中通过 git sparse-checkout（cone 模式）检出的目录。只有列出的路径会写入磁盘 |
| `worktree.baseRef` | string | `"fresh"` | 新 worktree 从哪个 ref 分出。`"fresh"` 从 `origin/<default-branch>` 分出，得到与远程一致的干净树。`"head"` 从当前本地 `HEAD` 分出，包含已跟踪但未提交的更改（v2.1.133） |
| `worktree.bgIsolation` | string | `"worktree"` | [后台会话](https://code.claude.com/docs/en/agent-view)的隔离模式。`"worktree"`（默认）在 `EnterWorktree` 被调用前阻止在主检出中执行 `Edit`/`Write`；`"none"` 允许后台作业直接编辑工作副本（v2.1.143） |

**示例：**
```json
{
  "worktree": {
    "symlinkDirectories": ["node_modules", ".cache"],
    "sparsePaths": ["packages/my-app", "shared/utils"]
  }
}
```

### 署名设置

自定义 git 提交与 pull request 的署名信息。

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `attribution.commit` | string | Co-authored-by | Git 提交署名（支持 trailer） |
| `attribution.pr` | string | Generated message | Pull request 描述署名 |
| `attribution.sessionUrl` | boolean | `true` | 在网页会话或远程控制会话生成的提交与 PR 中，包含 claude.ai 会话 URL 的链接。设为 `false` 可省略链接。对本地 CLI 会话无影响（v2.1.183） |
| `prUrlTemplate` | string | - | URL 模板，用于把 Claude Code 在页脚徽章与工具摘要中渲染的 PR 链接改写为指向内部评审工具。支持的占位符：`{host}`、`{owner}`、`{repo}`、`{number}`、`{url}`。适用于自托管 GitHub Enterprise 或自定义评审工具。**注意**：GitLab MR 链接保留其原生 GitLab URL，不会被该模板改写（v2.1.119） |
| `includeCoAuthoredBy` | boolean | `true` | **已弃用**——请改用 `attribution` |

**示例：**
```json
{
  "attribution": {
    "commit": "Generated with AI\n\nCo-Authored-By: Claude <noreply@anthropic.com>",
    "pr": "Generated with Claude Code"
  }
}
```

**注意**：设为空字符串（`""`）可完全隐藏署名。

### 身份验证辅助工具

用于动态生成身份验证令牌的脚本。

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `apiKeyHelper` | string | 输出身份验证令牌的 shell 脚本路径（会同时作为 `X-Api-Key` 与 `Authorization: Bearer` 请求头发送） |
| `forceLoginMethod` | string | 把登录限制为 `"claudeai"`、`"console"` 或 `"gateway"` 账户。组织托管的 Claude 网关部署请使用 `"gateway"`。`"gateway"` 仅当设置来源同时提供 `forceLoginGatewayUrl`（托管或用户设置）时才生效 |
| `forceLoginOrgUUID` | string \| array | 要求登录归属于特定组织。接受单个 UUID 字符串（登录时还会预选该组织）或 UUID 数组（列表内任一组织皆可，且不预选）。在托管设置中设置时，若认证账户不属于列表中的任一组织，登录将失败；空数组会 fail-closed，阻止登录并给出配置错误提示 |
| `forceLoginGatewayUrl` | string | 当 `forceLoginMethod` 为 `"gateway"` 时，在登录界面预填 Claude 网关 URL，免去用户手动输入。通常与 `forceLoginMethod: "gateway"` 一起设置。**作用域**：用户或托管；自 v2.1.295 起，在没有机器托管来源时，用户设置中的取值也生效 |
| `gcpAuthRefresh` | string | 自定义脚本，在 GCP Application Default Credentials 过期或无法加载时刷新它们。由 Claude Code 在重试认证前运行。适用于 ADC 有效期短、需要组织专用辅助程序续期的场景。示例：`"gcloud auth application-default login"` |

**示例：**
```json
{
  "apiKeyHelper": "/bin/generate_temp_api_key.sh",
  "forceLoginMethod": "console",
  "forceLoginOrgUUID": ["xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx", "yyyyyyyy-yyyy-yyyy-yyyy-yyyyyyyyyyyy"]
}
```

### 公司公告

在启动时向用户展示自定义公告（随机轮播）。

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `companyAnnouncements` | array | 启动时展示的字符串数组 |

**示例：**
```json
{
  "companyAnnouncements": [
    "Welcome to Acme Corp!",
    "Remember to run tests before committing!",
    "Check the wiki for coding standards"
  ]
}
```

---
