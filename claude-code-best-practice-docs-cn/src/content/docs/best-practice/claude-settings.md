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

> **注意（v2.1.126）**：`/config` 现在会把更改持久化到 `~/.claude/settings.json`，而不是仅保存在内存中。通过交互式 Config UI 做出的修改在重启后依然保留。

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

## 权限

控制 Claude 可以执行哪些工具与操作。

### 权限结构

```json
{
  "permissions": {
    "allow": [],
    "ask": [],
    "deny": [],
    "additionalDirectories": [],
    "defaultMode": "acceptEdits",
    "disableBypassPermissionsMode": "disable"
  }
}
```

### 权限键

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `permissions.allow` | array | 无需提示即允许工具使用的规则 |
| `permissions.ask` | array | 需要用户确认的规则 |
| `permissions.deny` | array | 阻止工具使用的规则（最高优先级） |
| `permissions.additionalDirectories` | array | Claude 可以访问的额外目录 |
| `permissions.defaultMode` | string | 默认权限模式。有效取值：`"default"`、`"manual"`（`"default"` 的别名，v2.1.200）、`"acceptEdits"`、`"dontAsk"`、`"bypassPermissions"`、`"auto"`、`"plan"`。在云端/Remote 会话中，`acceptEdits`、`plan`、`default` 与 `auto` 生效；`dontAsk` 与 `bypassPermissions` 不生效。**注意（v2.1.142）**：在项目（`.claude/settings.json`）或本地设置中设置时，`"auto"` 会被忽略——仓库不能给自己授予 auto 模式；请改用 `~/.claude/settings.json`。**注意（v2.1.257）**：`"bypassPermissions"` 在项目与本地设置中同样被忽略 |
| `permissions.disableBypassPermissionsMode` | string | 阻止 bypass 模式被激活 |
| `skipDangerousModePermissionPrompt` | boolean | **顶层键（不嵌套在 `permissions.` 下）**：跳过通过 `--dangerously-skip-permissions` 或 `defaultMode: "bypassPermissions"` 进入 bypass 权限模式前显示的确认提示。作用域：用户、本地或托管设置，外加 `--settings`。在项目设置（`.claude/settings.json`）中设置时被忽略，以防不可信仓库自动绕过该提示 |
| `allowManagedPermissionRulesOnly` | boolean | **仅托管设置**：仅托管权限规则生效；用户/项目设置中的 `allow`、`ask`、`deny` 规则被忽略 |
| `permissions.blockReadsOutsideWorkingDirectories` | boolean | **作用域例外（任意作用域）**：设为 `true` 时，Claude Code 会阻止所有针对当前工作目录之外文件的 Read 操作（工作目录 + `additionalDirectories` 之外）。来自任意作用域——包括项目与本地设置——的 `true` 即使面对托管设置的 `false` 也会生效。适用于在共享或容器化环境中把读取限制在项目树内（v2.1.257+） |
| `permissions.blockWritesOutsideWorkingDirectories` | boolean | **作用域例外（任意作用域）**：设为 `true` 时，Write、Edit 与 NotebookEdit 工具在所有权限模式下都会拒绝当前工作目录之外的路径，并且 worktree 工具会从工具集中移除。来自任意作用域的 `true` 都生效。与 `blockReadsOutsideWorkingDirectories` 搭配可实现完整的文件系统隔离（v2.1.314+） |
| `permissions.denyInsteadOfPrompting` | boolean | 设为 `true` 时，原本要等待用户权限提示的工具调用会被直接拒绝，让轮次得以继续而不被阻塞。作用域：用户、托管或 `--settings`。适用于不希望出现提示的无人值守会话或 SDK 集成（v2.1.319+） |
| `autoMode` | object | 自定义[自动模式](https://code.claude.com/docs/en/permission-modes#eliminate-prompts-with-auto-mode)分类器阻止与允许的内容。包含 `environment`（受信任的基础设施描述）、`allow`（针对阻止规则的例外）、`soft_deny`（阻止规则）与 `hard_deny`（无条件阻止规则——不能被 `allow` 例外或 `$defaults` 哨兵覆盖，v2.1.136）——全部为描述性字符串数组。还接受 `classifyAllShell`（布尔，默认 `false`）：设为 `true` 时，所有 Bash/PowerShell 命令都经自动模式分类器处理，而不只针对任意代码执行模式，覆盖更严格，但分类器调用更多（v2.1.193）。**不从共享项目设置**（`.claude/settings.json`）**或本地设置**（`.claude/settings.local.json`）读取，以防仓库注入（v2.1.207 移除了本地设置作用域）。仅在用户与托管设置中可用；请在 `~/.claude/settings.json` 中配置。设置 `allow` 或 `soft_deny` 会**整体替换**对应部分的默认列表，除非在数组中加入字面字符串 `"$defaults"`——该哨兵会在相应位置继承内置规则，使自定义条目与内置规则并存（v2.1.118）。自定义前可运行 `claude auto-mode defaults` 查看内置规则 |
| `disableAutoMode` | string | 设为 `"disable"` 可阻止[自动模式](https://code.claude.com/docs/en/permission-modes#eliminate-prompts-with-auto-mode)被激活。会从 `Shift+Tab` 循环中移除 `auto`，并在启动时拒绝 `--permission-mode auto`。可在任何设置层级设置；在用户无法覆盖的托管设置中最有用 |
| `useAutoModeDuringPlan` | boolean | 当自动模式可用时，计划模式是否采用自动模式的语义。默认：`true`。不从共享项目设置（`.claude/settings.json`）读取。在 `/config` 中显示为 "Use auto mode during plan" |

### 权限模式

| 模式 | 行为 |
|------|----------|
| `"default"` | 带提示的标准权限检查 |
| `"manual"` | v2.1.200 引入的 `"default"` 别名——同样是带提示的标准权限检查。此次改名提升了 CLI、VS Code 与 JetBrains UI 间的表述一致性。凡接受 `"default"` 之处均接受它 |
| `"acceptEdits"` | 对工作目录或 `additionalDirectories` 中的路径，自动接受文件编辑**以及常见文件系统命令**（`mkdir`、`touch`、`mv`、`cp` 等）。**v2.1.160**：在写入会授予代码执行权限的构建工具配置文件（`.npmrc`、`.yarnrc*`、`bunfig.toml`、`.bazelrc`、`.pre-commit-config.yaml`、`.devcontainer/` 等）之前，以及写入 shell 启动文件（`.zshenv`、`.zlogin`、`.bash_login`）与 `~/.config/git/` 之前，总是先提示 |
| `"dontAsk"` | 自动拒绝工具，除非已通过 `/permissions` 或 `permissions.allow` 规则预先批准。在其 MCP 服务器清单中标记 `requiresUserInteraction` 的工具，以及组织设定为 ask 的连接器工具，即使你已显式允许也会被**拒绝** |
| `"bypassPermissions"` | 跳过所有权限检查（危险）。所有基于路径的提示都被跳过——对 `.git`、`.config/git`、`.claude`、`.vscode`、`.idea`、`.husky`、`.cargo`、`.devcontainer`、`.yarn`、`.mvn` 的写入不再提示（**v2.1.121** 豁免了 `.claude/commands/`、`.claude/agents/`、`.claude/skills/` 与 `.claude/worktrees/`；**v2.1.126** 移除了其余全部基于路径的提示）。仍有三类操作无论如何都会提示：(1) 针对文件系统根目录或主目录的删除（`rm -rf /`、`rm -rf ~`，包括使用 `$(...)`、反引号替换或 `<(...)` 进程替换的命令）；(2) 在其 MCP 服务器清单中标记 `requiresUserInteraction` 的工具；(3) 组织设定为 ask 的连接器工具。显式的 `permissions.ask` 规则仍会提示——被绕过的只是内置权限检查 |
| `"auto"` | 在后台安全检查验证操作符合你的请求的前提下，自动批准工具调用。研究预览版。分类器自动批准只读操作与文件编辑；其余操作送交安全检查。连续 3 次或累计 20 次被阻止后回退为提示。自 v2.1.111 起进入默认的 `Shift+Tab` 权限模式循环（`--enable-auto-mode` 参数已在 v2.1.111 移除——可用 `--permission-mode auto` 以该模式启动）。通过 `autoMode` 设置进行配置 |
| `"plan"` | 只读探索模式。自 v2.1.136 起，即使存在匹配的 `Edit(...)` allow 规则，文件写入也会被阻止——计划模式现在会覆盖显式 allow 规则，以维持其只读保证 |

### 工具权限语法

| 工具 | 语法 | 示例 |
|------|--------|----------|
| `Bash` | `Bash(command pattern)` | `Bash(npm run *)`, `Bash(* install)`, `Bash(git * main)` |
| `PowerShell` | `PowerShell(cmd *)` | `PowerShell(Get-ChildItem *)`, `PowerShell(git commit *)`——与 Bash 形状相同；常见别名会被规范化（`gci`/`ls`/`dir` → `Get-ChildItem`），并解析 PowerShell AST，因此 `|`/`;`/`&&`/`||` 链中的每个子命令都必须匹配 |
| `Read` | `Read(path pattern)` | `Read(.env)`, `Read(./secrets/**)` |
| `Edit` | `Edit(path pattern)` | `Edit(src/**)`, `Edit(*.ts)` |
| `Write` | `Write(path pattern)` | `Write(*.md)`, `Write(./docs/**)`——**仅在 `deny` 与 `ask` 规则中有效**；在 `allow` 规则中解析时被接受，但从不被查询（见下方说明） |
| `NotebookEdit` | `NotebookEdit(pattern)` | `NotebookEdit(*)`——**仅在 `deny` 与 `ask` 规则中有效**；在 `allow` 规则中解析时被接受，但从不被查询（见下方说明） |
| `WebFetch` | `WebFetch(domain:pattern)` | `WebFetch(domain:example.com)` |
| `WebSearch` | `WebSearch` | 全局网络搜索 |
| `Task` | `Task(agent-name)` | `Task(Explore)`, `Task(my-agent)`——`Agent` 的旧别名；新配置请优先使用 `Agent(name)` |
| `Agent` | `Agent(name)` | `Agent(researcher)`, `Agent(*)`——权限作用于子代理的派生 |
| `Skill` | `Skill(skill-name)` 或 `Skill(prefix *)` | `Skill(weather-fetcher)`, `Skill(weather *)` 匹配 `weather-fetcher`/`weather-svg-creator`（v2.1.139）*（官方权限文档未收录——未经验证）* |
| `MCP` | `mcp__server__tool` | `mcp__memory__*`, `mcp__github__*`——官方文档只展示了双下划线形式；`MCP(server:tool)` 简写*（官方权限文档未收录——未经验证）* |
| `Tool` | `Tool(param:value)` | `Agent(model:opus)`, `Agent(isolation:worktree)`, `Bash(run_in_background:true)`——针对工具的输入参数匹配 **deny 与 ask 规则**；值位置支持 `*` 通配符。**allow 规则不使用该语法**——针对单个参数值的 allow 规则无法确立整体安全性，因此 allow 规则继续使用各工具自身的指定语法。匹配工具的主内容字段（如 `Bash(command:rm *)`）也被禁止，并触发启动警告（v2.1.178） |
| `Cd` | `Cd(path pattern)` | `Cd(/home/*)`, `Cd(~/projects/*)`——控制 `/cd` 命令可以导航到哪些目录。**允许列表模式**：添加*任何* `Cd` allow 规则都会把 `/cd` 切换为允许列表模式——所有未显式允许的路径都被拒绝。单独一条裸 `Cd` deny 会完全禁用 `/cd`。**通配符语义与 Read/Edit 不同**：`*` 恰好匹配一个路径段；`**` 可跨路径段。结尾的 `/**` 也会匹配具名根目录本身。这些规则不遵循 gitignore 风格的匹配 |

> **v2.1.210**：在 **allow** 规则中，`Write(path)`、`NotebookEdit(path)` 与 `Glob(path)` 在解析时被接受，但**从不被查询**——Claude Code 的 allow 规则评估只检查 `Edit(path)` 与 `Read(path)`。启动时会发出警告标记这些条目，并建议正确的替代写法。在 **deny** 与 **ask** 规则中，`Write(path)`、`NotebookEdit(path)` 与 `Glob(path)` 仍按预期工作。

**评估顺序**：规则按以下顺序评估：先 deny，再 ask，最后 allow。第一条匹配的规则胜出。

**deny 规则的 glob 模式（v2.1.166）**：在 `deny` 规则的工具名位置使用 `"*"` 会匹配所有工具——等价于全局 deny。例如，deny 数组中的 `"*"` 会阻止每一次工具调用。这样可以完全锁死访问，再为特定操作留出 allow/ask 例外。

**allow 规则的 glob 限制**：在 `allow` 规则中，工具名通配符只在字面 `mcp__<server>__` 前缀**之后**才被接受——服务器段必须不含通配符。未锚定的 allow 通配符（如 `"*"`、`"B*"` 或 `"mcp__*"`）会**被跳过并记录启动警告**，不会自动批准任何东西。例如，`"allow": ["mcp__github__*"]` 有效，而 `"allow": ["mcp__*"]` 无效。请改用 `"deny": ["*"]` 加具体 allow 规则来实现允许列表。

**Read/Edit 路径模式**：`Read`、`Edit` 与 `Write` 的权限规则支持 gitignore 风格的模式，包含四种前缀类型：

| 前缀 | 含义 | 示例 |
|--------|---------|---------|
| `//` | 文件系统根目录起的绝对路径 | `Read(//Users/alice/file)` |
| `~/` | 相对主目录 | `Read(~/.zshrc)` |
| `/` | 相对项目根目录 | `Edit(/src/**)` |
| `./` 或无 | 相对路径（当前目录） | `Read(.env)`, `Read(*.ts)` |

**符号链接解析**：权限规则会同时检查符号链接路径与其解析后的目标。**allow** 规则只在符号链接与其目标*两者*都匹配时生效——允许目录内指向其外部的符号链接仍会提示。**deny** 规则在符号链接*或*其目标任一匹配时生效——指向被拒文件的符号链接本身也被拒绝。

**Bash 通配符说明**：
- `*` 可出现在**任意位置**：前缀（`Bash(* install)`）、后缀（`Bash(npm *)`）或中间（`Bash(git * main)`）
- **单词边界**：`Bash(ls *)`（`*` 前有空格）匹配 `ls -la`，但不匹配 `lsof`；`Bash(ls*)`（无空格）两者都匹配
- `Bash(*)` 被视为等价于 `Bash`（匹配所有 bash 命令）
- 权限规则支持输出重定向：`Bash(python:*)` 匹配 `python script.py > output.txt`
- `:*` 后缀语法（如 `Bash(npm:*)`）是结尾通配符的等价写法——它**没有被弃用**，但只在结尾处被识别（如 `Bash(git:* push)` 会把冒号当作字面字符）。权限对话框写入的是空格形式
- **复合命令**：shell 操作符（`&&`、`||`、`;`、`|`、`|&`、`&` 与换行）会拆分命令，每个子命令都必须独立匹配——`Bash(safe-cmd *)` **不会**授权 `safe-cmd && other-cmd`
- **进程包装器**：`timeout`、`time`、`nice`、`nohup` 与 `stdbuf` 会在匹配前被剥离（因此 `Bash(npm test *)` 也能匹配 `timeout 30 npm test`）；不带参数的裸 `xargs` 也会被剥离。执行类包装器 `watch`、`setsid`、`ionice`、`flock` 以及带 `-exec`/`-delete` 的 `find` 总是提示，且无法通过前缀规则批准

**示例：**
```json
{
  "permissions": {
    "allow": [
      "Edit(*)",
      "Bash(npm run *)",
      "Bash(git *)",
      "WebFetch(domain:*)",
      "mcp__memory__*"
    ],
    "ask": [
      "Bash(rm *)",
      "Bash(git push *)"
    ],
    "deny": [
      "Read(.env)",
      "Read(./secrets/**)",
      "Bash(curl *)"
    ],
    "additionalDirectories": ["../shared-libs/"]
  }
}
```

---

## 钩子（Hooks）

钩子配置（事件、属性、matcher、退出码、环境变量与 HTTP 钩子）维护在一个专门的仓库中：

> **[claude-code-hooks](https://github.com/shanraisshan/claude-code-hooks)**——完整的钩子参考，含声音通知系统、全部 33 个钩子事件（包括 `PostToolBatch`、`PostToolUseFailure`、`UserPromptExpansion`、`StopFailure`、`CwdChanged`、`DirectoryAdded`、`FileChanged`、`WorktreeCreate`、`WorktreeRemove`、`PostCompact`、`Elicitation`、`ElicitationResult`、`InstructionsLoaded`、`MessageDisplay`、`PermissionDenied`、`TaskCreated` 等）、HTTP 钩子、`mcp_tool` 处理器类型、`onFailure: "block"` 选项（v2.1.295+）、matcher 模式、退出码与环境变量。

钩子相关的设置键（`hooks`、`disableAllHooks`（也会禁用任何自定义状态栏）、`allowManagedHooksOnly`、`allowedHttpHookUrls`、`httpHookAllowedEnvVars`）均记录在该仓库中。

官方钩子参考请见 [Claude Code Hooks 文档](https://code.claude.com/docs/en/hooks)。

---

## MCP 服务器

配置 Model Context Protocol 服务器以获得扩展能力。

> **OAuth（v2.1.111）**：通过 OAuth 认证的 MCP 服务器遵循 [RFC 9728](https://datatracker.ietf.org/doc/rfc9728/) 进行受保护资源元数据发现。合规的服务器会在 `/.well-known/oauth-protected-resource` 下暴露授权端点，Claude Code 会自动完成 OAuth 流程——对符合规范的服务器，无需手动配置 `apiKeyHelper` 或 `headersHelper` 脚本。

> **保留服务器名（v2.1.128+）**：`workspace`、`Claude Browser` 与 `Claude Preview` 是保留的 MCP 服务器名。使用这些名称的用户自定义服务器会在加载时被跳过，并向会话日志记录一条警告。请重命名既有的同名服务器以避免冲突。

> **`.mcp.json` 热重载（v2.1.139）**：`/mcp` 的 Reconnect 操作现在会在重连前从磁盘重新读取 `.mcp.json`，因此新增或编辑服务器不再需要重启会话。Claude Code 还会向 stdio 启动的 MCP 服务器环境注入 `CLAUDE_PROJECT_DIR`（v2.1.139），使服务器能够解析相对项目根的路径。

> **按服务器超时下限（v2.1.162）**：小于 1000ms 的按服务器 `timeout` 值会被忽略，改用全局 `MCP_TOOL_TIMEOUT` 默认值。≥ 1000ms 的值照常生效。

### MCP 设置

| 键 | 类型 | 作用域 | 说明 |
|-----|------|-------|-------------|
| `enableAllProjectMcpServers` | boolean | 任意 | 自动批准所有 `.mcp.json` 服务器。**安全提示（v2.1.196）**：`.mcp.json` 服务器不再自行批准——现在必须通过 `enableAllProjectMcpServers: true` 或 `enabledMcpjsonServers` 显式选择加入 |
| `enabledMcpjsonServers` | array | 任意 | 允许列出指定的服务器名 |
| `disabledMcpjsonServers` | array | 任意 | 屏蔽指定的服务器名 |
| `allowedMcpServers` | array | 任意 | 按名称/命令/URL 匹配的允许列表。条目跨设置文件合并 |
| `deniedMcpServers` | array | 任意 | 带匹配规则的阻止列表。条目跨设置文件合并。**v2.1.318**：基于 URL 的条目现在也会在云会话与自托管 runner 中阻止匹配的 Anthropic 官方服务器与连接器，而不只是用户添加的服务器 |
| `allowManagedMcpServersOnly` | boolean | 仅托管 | 仅允许托管允许列表中显式列出的 MCP 服务器 |
| `channelsEnabled` | boolean | 仅托管 | 为 Team 与 Enterprise 用户允许[频道（channels）](https://code.claude.com/docs/en/channels)。未设置或为 `false` 时，无论 `--channels` 参数如何，频道消息投递都会被阻止 |
| `allowedChannelPlugins` | array | 仅托管 | 允许推送消息的频道插件允许列表。设置后替换默认的 Anthropic 允许列表。未定义 = 回退到默认值；空数组 = 阻止所有频道插件。需要 `channelsEnabled: true`。每个条目为含 `marketplace` 与 `plugin` 字段的对象（v2.1.84） |
| `managedMcpServers` | object | 仅托管 | 管理员部署的 MCP 服务器定义，优先于所有其他作用域（包括用户与项目的 `.mcp.json` 条目）。结构与 `mcpServers` 相同。存在时，托管 MCP 服务器被无条件加载——用户无法禁用它们。需要 v2.1.259+ |
| `allowAllClaudeAiMcps` | boolean | 仅托管 | 在 `managed-mcp.json` 之外同时加载 claude.ai 云端 MCP 连接器。启用后，除管理员部署的托管 MCP 服务器外，claude.ai 托管的 MCP 连接器也可用 |
| `disableClaudeAiConnectors` | boolean | 任意 | 禁用 claude.ai MCP 连接器的自动拉取。为 `true` 时，不加载 claude.ai 云端连接器。**限制性取值例外**：`true` 可从任意作用域生效（包括项目设置），即使面对托管设置的 `false`——低优先级作用域可以选择退出，但不能选择加入（v2.1.182） |
| `allowClaudeInChromeWithManagedMcp` | boolean | `false` | **仅托管，且限设备类来源**：允许 Claude in Chrome 访问托管 MCP 服务器。设为 `true` 时，基于 Chrome 的 Claude 实例可获得 `managedMcpServers` 中管理员部署的 MCP 服务器。需要 v2.1.282+ |
| `allowedProviders` | array | 仅托管 | 限制可使用的 API 提供方（Anthropic、Bedrock、Vertex、Foundry）。每个条目是一个提供方标识符。设置后，Claude Code 拒绝针对列表之外的提供方启动会话。需要 v2.1.285+。与 `forceLoginMethod` 搭配用于强制提供方 |

### MCP 服务器匹配（托管设置）

```json
{
  "allowedMcpServers": [
    { "serverName": "github" },
    { "serverCommand": ["npx", "-y", "@modelcontextprotocol/server-filesystem"] },
    { "serverUrl": "https://mcp.company.com/*" }
  ],
  "deniedMcpServers": [
    { "serverName": "dangerous-server" }
  ]
}
```

> **`${VAR}` 插值（v2.1.219）**：`allowedMcpServers` 与 `deniedMcpServers` 的条目可以包含 `${VAR}` 占位符。Claude Code 会在加载时从启动环境与托管设置的 `env` 块中解析它们。用于引用环境特定的服务器名或 URL，而不必在托管设置中硬编码（如 `{ "serverUrl": "https://${MCP_HOST}/*" }`）。

### 按服务器加载工具（`alwaysLoad`，v2.1.121）

默认情况下，MCP 工具定义是延迟加载的（按需通过工具搜索载入上下文）。在 `.mcp.json`（或内联 `mcpServers`）中的单个 MCP 服务器条目上设置 `alwaysLoad: true`，可让该服务器豁免延迟加载——该服务器的每个工具都会在会话开始时前置加载，不受 `ENABLE_TOOL_SEARCH` 影响。适用于所有服务器类型；需要 Claude Code v2.1.121+。只应对每轮都需要的一小部分工具使用它——每个前置加载的工具都会占用本可用于对话的上下文。

```json
{
  "mcpServers": {
    "always-on-server": {
      "type": "http",
      "url": "https://mcp.example.com",
      "alwaysLoad": true
    }
  }
}
```

MCP 服务器也可以在工具的 `_meta` 对象中加入 `"anthropic/alwaysLoad": true`，把单个工具标记为总是加载——适用于服务器上只有一部分工具需要绕过延迟加载的情况。

**示例：**
```json
{
  "enableAllProjectMcpServers": true,
  "enabledMcpjsonServers": ["memory", "github", "filesystem"],
  "disabledMcpjsonServers": ["experimental-server"]
}
```

---

## 沙箱

出于安全考虑配置 bash 命令沙箱。

### 沙箱设置

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `sandbox.enabled` | boolean | `false` | 启用 bash 沙箱 |
| `sandbox.failIfUnavailable` | boolean | `false` | 当沙箱已启用但无法启动时，以错误退出，而不是在无沙箱状态下运行。适用于要求严格沙箱的企业策略（v2.1.83） |
| `sandbox.autoAllowBashIfSandboxed` | boolean | `true` | 沙箱化时自动批准 bash。自 v2.1.139 起，shell 展开形式（`$VAR`、`$(cmd)`）会被正确识别，因此启用沙箱自动批准时，包含变量替换的命令不再回退到提示 |
| `sandbox.excludedCommands` | array | `[]` | 在沙箱外运行的命令 |
| `sandbox.allowUnsandboxedCommands` | boolean | `true` | 允许 `dangerouslyDisableSandbox`。设为 `false` 时，该逃生通道被完全禁用，所有命令必须在沙箱内运行（或列入 `excludedCommands`）。适用于要求严格沙箱的企业策略 |
| `sandbox.filesystem.disabled` | boolean | `false` | 跳过文件系统隔离，同时保留网络出口控制。为 `true` 时，沙箱不限制文件访问，但网络出口仍被限制在 `sandbox.network.allowedDomains` 内。**仅用户设置、托管设置或 `--settings` 中的取值生效**——在 `.claude/settings.json` 与 `.claude/settings.local.json` 中被忽略（v2.1.216） |
| `sandbox.ignoreViolations` | object | `{}` | 命令模式到路径数组的映射——抑制违规警告*（在 JSON schema 中，未列入官方设置页）* |
| `sandbox.enableWeakerNestedSandbox` | boolean | `false` | （仅 Linux 与 WSL2）为无特权的 Docker 环境启用较弱的沙箱（降低安全性） |
| `sandbox.allowNestedUserNamespaces` | boolean | - | **仅 Linux 与 WSL2；用户或托管作用域**：允许沙箱创建嵌套的用户命名空间。内部使用非特权命名空间的工具需要它。**警告**：启用后会削弱沙箱隔离。作用域：仅用户或托管设置（v2.1.305+） |
| `sandbox.network.allowUnixSockets` | array | `[]` | （仅 macOS）沙箱内可访问的特定 Unix socket 路径。在 Linux 与 WSL2 上被忽略——那里的 seccomp 过滤器无法检查 socket 路径；请改用 `allowAllUnixSockets` |
| `sandbox.network.allowAllUnixSockets` | boolean | `false` | 允许所有 Unix socket（覆盖 `allowUnixSockets`）。在 Linux 与 WSL2 上，这是允许 Unix socket 的唯一方式，因为它会跳过原本拦截 `socket(AF_UNIX, ...)` 调用的 seccomp 过滤器 |
| `sandbox.network.allowLocalBinding` | boolean | `false` | 允许绑定 localhost 端口（macOS） |
| `sandbox.network.allowedDomains` | array | `[]` | 沙箱的网络域名允许列表 |
| `sandbox.network.strictAllowlist` | boolean | `false` | 设为 `true` 时，对**不在** `allowedDomains` 中的主机的所有网络访问都会被拒绝，且不提示用户。默认情况下，未列出的主机会请求许可；本设置让允许列表成为硬性封锁。有效允许列表还包含任何 `WebFetch(domain:...)` allow 规则。仅作用于沙箱化 bash 命令的出站连接——Claude Code 自身的 API 与 WebFetch 调用不受影响。**仅用户设置、托管设置或 `--settings` 中的取值生效**——在 `.claude/settings.json` 与 `.claude/settings.local.json` 中被忽略（v2.1.219） |
| `sandbox.network.deniedDomains` | array | `[]` | bash 沙箱的网络域名阻止列表。优先于 `allowedDomains` 中的通配符。支持 glob 模式（如 `"*.example.com"`）（v2.1.113） |
| `sandbox.network.httpProxyPort` | number | - | HTTP 代理端口 1-65535（自定义代理） |
| `sandbox.network.socksProxyPort` | number | - | SOCKS5 代理端口 1-65535（自定义代理） |
| `sandbox.network.allowManagedDomainsOnly` | boolean | `false` | 仅允许托管允许列表中的域名（托管设置） |
| `sandbox.network.allowMachLookup` | array | `[]` | （仅 macOS）沙箱可以查找的其他 XPC/Mach 服务名。支持结尾单个 `*` 进行前缀匹配。通过 XPC 通信的工具（如 iOS Simulator 或 Playwright）需要它。示例：`["com.apple.coresimulator.*"]` |
| `sandbox.filesystem.allowWrite` | array | `[]` | 沙箱化命令可以写入的其他路径。数组跨所有设置作用域合并。还会与 `Edit(...)` allow 权限规则中的路径合并。前缀：`/`（绝对）、`~/`（主目录）、`./` 或无（项目设置中相对项目根，用户设置中相对 `~/.claude`）。旧的绝对路径 `//` 前缀仍可用。**注意**：这与 [Read/Edit 权限规则](#工具权限语法)不同——后者用 `//` 表示绝对路径、`/` 表示项目相对路径 |
| `sandbox.filesystem.denyWrite` | array | `[]` | 沙箱化命令不能写入的路径。数组跨所有设置作用域合并。还会与 `Edit(...)` deny 权限规则中的路径合并。路径前缀约定与 `allowWrite` 相同 |
| `sandbox.filesystem.denyRead` | array | `[]` | 沙箱化命令不能读取的路径。数组跨所有设置作用域合并。还会与 `Read(...)` deny 权限规则中的路径合并。路径前缀约定与 `allowWrite` 相同 |
| `sandbox.filesystem.allowRead` | array | `[]` | 在 `denyRead` 范围内重新允许读取的路径。覆盖匹配的 `denyRead` glob 条目，但精确路径的 `denyRead` 规则仍会阻止精确匹配——`allowRead` 并非在所有情况下都压过每一条 `denyRead` 模式。数组跨所有设置作用域合并。路径前缀约定与 `allowWrite` 相同 |
| `sandbox.filesystem.allowManagedReadPathsOnly` | boolean | `false` | **仅托管设置**：仅托管设置中的 `allowRead` 路径被采纳。来自用户、项目与本地设置的 `allowRead` 条目被忽略 |
| `sandbox.enableWeakerNetworkIsolation` | boolean | `false` | （仅 macOS）允许访问系统 TLS 信任（`com.apple.trustd.agent`）；降低安全性 |
| `sandbox.bwrapPath` | string | - | （仅托管设置，Linux/WSL2）bubblewrap（`bwrap`）二进制的绝对路径。覆盖自动 `PATH` 检测。仅托管设置中的取值生效，用户或项目设置无效。示例：`/opt/admin/bwrap`（v2.1.133） |
| `sandbox.socatPath` | string | - | （仅托管设置，Linux/WSL2）沙箱网络代理所用 `socat` 二进制的绝对路径。覆盖自动 `PATH` 检测。仅托管设置中的取值生效。示例：`/opt/admin/socat`（v2.1.133） |
| `sandbox.allowAppleEvents` | boolean | `false` | （仅 macOS）允许沙箱化命令发送 Apple Events（需显式选择加入）。使用 `open`、`osascript` 或依赖 Apple Events IPC 的浏览器认证流程的工具需要它。**警告**：启用后会移除代码执行隔离——Apple Events 可被用于在其他应用中执行代码（v2.1.181） |
| `sandbox.credentials` | object | — | 细粒度控制哪些凭据文件与环境变量被挡在沙箱化子进程环境之外。对象包含两个数组：`files`（凭据文件条目数组——见下方子键）与 `envVars`（`{name: string, mode: string, injectHosts?: string[]}` 条目数组——`mode` 为 `"deny"`（默认，剥离该变量）或 `"mask"`（替换为占位符，仅用户设置/托管/`--settings` 生效；同一变量同时出现两种模式时 `deny` 优先），`injectHosts` 可选择只向列出的主机暴露该值）。单个无效条目会在警告后被剥离；有效的子集仍被强制执行。（v2.1.187；单条目对象结构自 v2.1.191 起；单条目 `mode` 与 `injectHosts` 自 v2.1.199 起） |
| `sandbox.credentials.files[].path` | string | — | 要保护的凭据文件的绝对路径或 `~/` 前缀路径 |
| `sandbox.credentials.files[].mode` | string | `"deny"` | `"deny"` 阻止沙箱读取该文件；`"mask"` 拦截读取并替换为占位值，命令仍可运行，但无法外泄原始凭据。**`mask` 模式仅用户设置、托管设置或 `--settings` 生效**（v2.1.187 deny；v2.1.221 mask） |
| `sandbox.credentials.files[].extract` | string | — | 带单个捕获组的正则，用于在文件中定位需要掩码的凭据值。`mode` 为 `"mask"` 且文件不是已知格式时必填。示例：`"oauth_token:\\s*(\\S+)"`（v2.1.221） |
| `sandbox.credentials.files[].injectHosts` | array | — | 即使 `mode` 为 `"mask"`，也通过 TLS 终止代理接收真实凭据值的主机名。需要配置 `sandbox.network.tlsTerminate`（v2.1.199） |
| `sandbox.credentials.files[].onExtractNoMatch` | string | `"warn"` | `extract` 正则无匹配时的行为：`"warn"`（记录警告，允许读取）、`"deny"`（阻止读取）或 `"error"`（中止沙箱化命令）（v2.1.221） |
| `sandbox.credentials.files[].maskDuplicates` | boolean | `false` | 设为 `true` 时，同一条沙箱化命令读取的其他文件与环境变量中出现的该凭据值也会被掩码（v2.1.221） |
| `sandbox.credentials.files[].decode` | string | - | 凭据提取的解码策略。设为 `"jwt"` 启用 JWT 感知掩码——文件按 JWT 解码，并逐个掩码其声明。配合 `maskClaims` 指定要保护的声明（v2.1.224） |
| `sandbox.credentials.files[].maskClaims` | array | - | 当 `decode` 为 `"jwt"` 时，需要在沙箱化命令输出中掩码取值的 JWT 声明名列表。示例：`["access_token", "id_token"]`（v2.1.224） |
| `sandbox.credentials.awsPairs` | object | - | 面向沙箱化命令的 AWS 凭据对掩码。将 AWS 访问密钥 ID 与对应的秘密访问密钥作为关联对进行掩码。对象包含凭据对条目，用于凭据被掩码环境中的 AWS SigV4 重签名。需要相关凭据文件启用 `mask` 模式（v2.1.224） |
| `sandbox.credentials.sigv4` | object | - | 沙箱化 HTTP 请求的 AWS SigV4 重签名配置。配置后，TLS 终止代理会在凭据掩码之后用 AWS 凭据对出站请求重新签名——使沙箱化命令无需直接访问原始凭据即可发起经过认证的 AWS API 调用。需要 `sandbox.network.tlsTerminate`（v2.1.224） |
| `sandbox.network.tlsTerminate` | object | — | 沙箱化 bash 命令的 TLS 终止配置。设置后，Claude Code 对沙箱出站 HTTPS 充当 TLS 中间人，从而支持凭据掩码（`sandbox.credentials` 的 `mask` 模式）。设为 `{}` 可为会话生成临时证书颁发机构，或设置 `caCertPath` 与 `caKeyPath` 提供你自己的 CA。**仅用户设置、托管设置或 `--settings` 中的取值生效**——在 `.claude/settings.json` 与 `.claude/settings.local.json` 中被忽略。实验性（v2.1.199） |
| `sandbox.credentials.allowPlaintextInject` | boolean | `false` | 允许 `mask` 凭据替换同样作用于**纯 HTTP 请求**（上游身份未验证、凭据以明文传输）。为 `false`（默认）时，经 `injectHosts` 的凭据注入仅限于 TLS 终止的 HTTPS 连接，防止凭据经未加密信道发送。仅在明文暴露可接受的受信任本地环境中使用（v2.1.199） |

**示例：**
```json
{
  "sandbox": {
    "enabled": true,
    "autoAllowBashIfSandboxed": true,
    "excludedCommands": ["git", "docker", "gh"],
    "allowUnsandboxedCommands": false,
    "network": {
      "allowUnixSockets": ["/var/run/docker.sock"],
      "allowLocalBinding": true
    }
  }
}
```

---

## 插件

配置 Claude Code 插件与插件市场。

### 插件设置

| 键 | 类型 | 作用域 | 说明 |
|-----|------|-------|-------------|
| `enabledPlugins` | object | 任意 | 启用/禁用特定插件 |
| `extraKnownMarketplaces` | object | 任意 | 添加自定义插件市场。在项目/本地设置中受信任门槛限制。别名：`additionalMarketplaces`。支持 `autoUpdate` 字段。取最高优先级设置文件中的条目整体使用 |
| `strictKnownMarketplaces` | array | 仅托管 | 允许的市场来源对象数组。只有匹配某一条目的市场才被允许；**空数组会阻止一切（包括官方市场）**。每个条目是一个 `hostPattern`、`pathPattern` 或 `skills-dir` 来源规格。别名：`allowedMarketplaces`。**所有者通配条目（v2.1.223）**：接受 `"owner/*"` 以匹配一个组织下的所有仓库 |
| `strictPluginOnlyCustomization` | boolean \| array | 仅托管 | 屏蔽来自用户与项目来源的技能、agent、钩子与 MCP 服务器，使其只能来自插件或托管设置。`true` 锁定全部四类；`["skills", "hooks"]` 这样的数组只锁定指定的类别 |
| `pluginSuggestionMarketplaces` | array | 仅托管 | 市场名允许列表，其中的插件可在会话中作为上下文相关的安装建议出现。限制哪些市场可以弹出"你可能想要这个插件"之类的提示（v2.1.152） |
| `skippedMarketplaces` | array | 任意 | 用户拒绝安装的市场*（在 JSON schema 中，未列入官方设置页）* |
| `skippedPlugins` | array | 任意 | 用户拒绝安装的插件*（在 JSON schema 中，未列入官方设置页）* |
| `pluginConfigs` | object | 托管 / 用户 / --settings | 按插件配置的 MCP 服务器配置（以 `plugin@marketplace` 为键）。自 v2.1.207 起，不再从项目级 `.claude/settings.json` 或 `.claude/settings.local.json` 读取；仅用户、`--settings` 与托管设置生效 |
| `blockedMarketplaces` | array | 仅托管 | 屏蔽特定插件市场。每个条目可按来源字符串、`hostPattern` 或 `pathPattern` 匹配——自 v2.1.119 起，`hostPattern` 与 `pathPattern` 匹配器会在任何下载触及文件系统之前被正确执行，因此被屏蔽的市场永远不会落盘 |
| `pluginTrustMessage` | string | 仅托管 | 提示用户信任插件时显示的自定义消息 |
| `disableSideloadFlags` | boolean | 仅托管 | 拒绝 `--plugin-dir`、`--plugin-url`、`--agents` 与 `--mcp-config` 启动参数。设为 `true` 时，用户无法在启动时通过侧载参数绕过 `strictKnownMarketplaces`。在托管环境中用于强制"仅市场"的插件分发（v2.1.193） |
| `disableCommandPluginSources` | boolean | 仅托管 | 屏蔽 `command` 类型的市场来源（通过本地命令动态解析插件目录）。设为 `true` 时，即使插件配置中存在 `command` 类型的市场来源条目也会被忽略。用于防止使用命令来源的插件在托管环境中加载（v2.1.229+） |
| `prependPlugins` | array | 托管（无托管层级时为用户） | 无论用户设置如何，注入到插件列表开头的插件。随 Claude Mods 引入（约 v2.1.287） |
| `appendPlugins` | array | 托管（无托管层级时为用户） | 在用户插件之后注入到插件列表末尾的插件。随 Claude Mods 引入（约 v2.1.287） |

**市场来源类型**：`github`、`git`、`directory`、`settings`、`url`、`npm`、`file`、`archive`、`command`。使用 `source: 'settings'` 可在不搭建托管市场仓库的情况下内联声明少量插件。使用 `source: 'archive'` 可进行基于 zip 的插件安装，并用 SHA-256 固定校验（v2.1.224）。使用 `source: 'command'` 可动态解析插件目录——本地命令打印插件目录路径，每个会话重新解析；`mode: "link"` 会原地使用该目录而不是复制（v2.1.229）。注意：`hostPattern` 是 `blockedMarketplaces` 的*匹配器*字段，不是来源类型。

**所有者通配条目（v2.1.223）**：`strictKnownMarketplaces` 与 `blockedMarketplaces` 现在接受 `"owner/*"` 通配条目，以匹配特定组织或用户的全部仓库。

**示例：**
```json
{
  "enabledPlugins": {
    "formatter@acme-tools": true,
    "deployer@acme-tools": true,
    "experimental@acme-tools": false
  },
  "extraKnownMarketplaces": {
    "acme-tools": {
      "source": {
        "source": "github",
        "repo": "acme-corp/claude-plugins"
      }
    },
    "inline-tools": {
      "source": {
        "source": "settings",
        "name": "inline-tools",
        "plugins": [
          {
            "name": "code-formatter",
            "source": { "source": "github", "repo": "acme-corp/code-formatter" }
          }
        ]
      }
    }
  }
}
```

---

## 模型配置

### 模型别名

| 别名 | 说明 |
|-------|-------------|
| `"default"` | 针对你的账户类型推荐的模型 |
| `"sonnet"` | 最新的 Sonnet 模型（自 v2.1.284 起，在 Anthropic API 上为 **Claude Sonnet 5.5**；在 Bedrock、Vertex、Agent Platform 与 Foundry 上为 Claude Sonnet 4.5）。默认 `medium` 努力程度。原生 1M token 上下文 |
| `"opus"` | 最新的 Opus 模型（自 v2.1.280 起，在 Anthropic API 与大多数提供方上为 **Claude Opus 5.5**；在 Foundry 上为 Opus 4.6）。默认 `medium` 努力程度。原生 1M token 上下文。支持 `ultracode` 努力程度 |
| `"haiku"` | 快速的 Haiku 模型（自 v2.1.293 起，在 Anthropic API 上为 **Claude Haiku 5.5**；在其他云提供方上为 Haiku 4.5）。默认 `medium` 努力程度 |
| `"sonnet[1m]"` | 带 1M token 上下文的 Sonnet |
| `"opus[1m]"` | 带 1M token 上下文的 Opus（自 v2.1.75 起为 Max、Team 与 Enterprise 的默认值） |
| `"opusplan"` | 规划用 Opus，执行用 Sonnet |
| `"fable"` | 自 v2.1.321 起为 **Claude Fable 5.2**（`claude-fable-5-2`）——长程推理模型。Anthropic API 与大多数提供方。Claude 应用网关上的 `fable` 解析为 Fable 5。默认包含 1M 上下文；`[1m]` 后缀会被自动剥离（v2.1.173；v2.1.321 更新为 Fable 5.2） |
| `"best"` | 与 `opus` 相同的模型 |

**示例：**
```json
{
  "model": "opus"
}
```

> **注意（v2.1.144）**：`/model` 会把你的选择保存为作用于新会话的**持久默认值**。在 `/model` 选择器中按 `s` 可仅对当前会话应用该选择。`model` 设置与 `ANTHROPIC_MODEL` 同样控制持久默认值。

### 模型覆盖

为 Bedrock、Vertex 或 Foundry 部署，把 Anthropic 模型 ID 映射到提供方特定的模型 ID。

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `effortLevel` | string | - | 跨会话持久化努力程度。接受 `"low"`、`"medium"`、`"high"`、`"xhigh"`（Fable 5、Opus 5、Sonnet 5、Opus 4.7、Opus 4.8，v2.1.111）。**`"max"` 与 `"ultracode"` 仅限单会话，此处不接受**——可通过 `/effort` 或 `--settings` 为单个会话设置，但不要写入 `settings.json`。运行 `/effort <level>` 时自动写入。在每个支持努力程度的模型上，默认努力程度都是 `high`，唯独 Opus 4.7 默认为 `xhigh`。不支持的档位会回退到当前模型支持的最高档位。**在 v2.1.251 之前，`/effort` 写入 `effortLevel`；自 v2.1.251 起，`/effort` 通过 `modelSettings` 按模型保存默认值**——想为不同模型设置不同的努力程度默认值时请使用 `modelSettings`。注意：Opus 5.5 及之后的 5.x 模型会忽略用户设置中的顶层 `effortLevel` |
| `modelSettings` | object | - | 按模型保存的努力程度与配置，以模型别名或 ID 为键。每个条目包含 `effortLevel`（以及 `maxEffortLevel`、`autoCompactWindow` 字段）。自 v2.1.251 起，`/effort` 写入此键，使不同模型可以有不同的默认努力程度。按模型解析（而非"整个对象"）。需要 v2.1.251+。示例：`{"opus": {"effortLevel": "xhigh"}, "sonnet": {"effortLevel": "high"}}` |
| `modelPicker` | object | - | 用带标签、有顺序的行来策划并排序 `/model` 选择器。对象结构：`{options: [{model: "opus", label: "Opus 5"}, ...], replaceBuiltInOptions?: boolean}`。**作用域：仅用户或托管**——项目与本地设置中忽略。**不跨设置文件合并**——定义它的最高优先级文件提供整个对象。用 `replaceBuiltInOptions: true` 可移除全部内置条目（v2.1.242+） |
| `modelPricing` | object | - | **仅托管设置**：应用于用量成本报告的按模型约定费率与折扣乘数。让组织在使用协商价格而非公开牌价时，也能配置准确的成本归属（v2.1.243+） |
| `fallbackModel` | array | - | 最多 3 个回退模型 ID，当主模型不可用（如被限流或容量不足）时按顺序尝试。每个条目是模型 ID 或别名；`"default"` 展开为账户默认模型。Claude Code 先尝试主模型；失败后按顺序尝试每个回退，在第一个成功响应处停止。**与大多数数组设置不同，此键不跨设置文件合并**——定义它的最高优先级文件提供整条链；超过 3 个的条目（去重后）被静默忽略（v2.1.166） |
| `modelOverrides` | object | - | 把模型选择器条目映射到提供方特定 ID（如 Bedrock inference profile ARN）。每个键是模型选择器条目名，每个值是提供方模型 ID |
| `maxEffortLevel` | string | 无上限 | **作用域例外（任意作用域）**：用户通过 `/effort`、`--effort` 或 `effortLevel` 可设置的最高努力程度。接受 `"low"`、`"medium"`、`"high"`、`"xhigh"` 或 `"max"`（`"max"` = 无上限）。来自任意作用域的最低上限生效——用户或托管设置中更严格的上限优先于项目设置中更宽松的。适用于托管部署中的成本控制（v2.1.267+） |
| `deniedModels` | array | - | **仅托管设置**：用户无法选择的模型 ID 或别名列表。与 `availableModels` 允许列表互补——`deniedModels` 是阻止列表思路，让你无需维护完整允许列表即可封禁特定新模型。条目按 `availableModelsMatch` 规则匹配（v2.1.283+） |
| `availableModelsMatch` | string | `"prefix"` | **仅托管设置**：`availableModels` 与 `deniedModels` 条目的匹配规则。`"prefix"`（默认）匹配任何以该条目开头的模型 ID；`"exact"` 要求完全匹配。需要精确固定时使用 `"exact"`（例如只封禁 `claude-opus-5-5`，而不封禁未来的 Opus 5.x 模型）。需要 v2.1.283+ |

**示例：**
```json
{
  "modelOverrides": {
    "claude-opus-4-6": "arn:aws:bedrock:us-east-1:123456789:inference-profile/anthropic.claude-opus-4-6-v1:0",
    "claude-sonnet-4-6": "arn:aws:bedrock:us-east-1:123456789:inference-profile/anthropic.claude-sonnet-4-6-v1:0"
  }
}
```

### 努力程度（Effort Level）

`/model` 命令提供**努力程度**（effort level）控制，用于调整模型每次回复投入的推理量。在 `/model` UI 中使用 ← → 方向键可循环切换努力程度。

| 努力程度 | 说明 |
|-------------|-------------|
| Ultracode | 仅限会话：触发 ultracode 工作流。**自 v2.1.284 起**，切换 ultracode 不会改变努力程度——只有 `--effort ultracode`（或 `ultracode` 设置）会设为 `xhigh`。通过 `/effort ultracode` 激活——**不是 settings.json 中有效的 `effortLevel` 取值**（v2.1.203+） |
| Max | 仅限会话：在支持的模型（Fable 5、Opus 5、Sonnet 5、Opus 4.8、Opus 4.7、Opus 4.6、Sonnet 4.6）上达到最大推理深度。**不是 settings.json 中有效的 `effortLevel` 取值** |
| XHigh | 加强的深度推理。可用于 Fable 5.1、Opus 5.5、Sonnet 5.5、Haiku 5.5、Opus 4.7、Opus 4.8（v2.1.111）。在所有套餐的 Opus 4.7 上为默认值；在其他支持的 4.x 模型上默认为 `high` |
| High（除 Opus 4.7 外支持努力程度的 4.x 模型默认） | 完整推理深度，最适合复杂任务 |
| Medium | 平衡的推理，适合日常任务 |
| Low | 最少推理，响应最快 |

**使用方法**：
1. 运行 `/effort low`、`/effort medium` 或 `/effort high` 直接设置（v2.1.76+）
2. 或运行 `/model` → 选择模型 → 使用 **← →** 方向键调整
3. 该设置通过 `settings.json` 中的 `effortLevel` 键持久化。**自 v2.1.243 起，`/effort` 通过 `modelSettings` 按模型保存默认值**——当 `modelSettings` 中没有当前模型的条目时，全局 `effortLevel` 仍是回退值

**注意**：努力程度可用于 Opus 4.6、Sonnet 4.6、Opus 4.7、Opus 4.8 以及所有 5.x 模型。默认值在 v2.1.68 从 High 改为 Medium，随后在 v2.1.94 对 API 密钥、Bedrock/Vertex/Foundry、Team 与 Enterprise 用户改回 **High**。在 v2.1.117，Pro/Max 订阅者在 Opus 4.6 与 Sonnet 4.6 上的默认值也从 `medium` 提升到 `high`，使所有套餐在 `high` 上对齐。v2.1.111 引入了 **`xhigh`**（当时仅 Opus 4.7），并使其成为所有套餐中 Opus 4.7 的默认努力程度。**v2.1.154** 新增 **Opus 4.8**；它支持 `xhigh` 但默认为 `high`。**Fable 5.2、Opus 5.5、Sonnet 5.5 与 Haiku 5.5 默认为 `medium` 努力程度**——低于 4.x 模型的 `high` 默认值。Opus 5 与 Sonnet 5 默认为 `high`。自 v2.1.75 起，Opus 4.6 的 1M 上下文窗口在 Max、Team 与 Enterprise 套餐上默认可用。

**努力程度的环境变量传递**：在技能文件内，使用 `${CLAUDE_EFFORT}` 引用当前努力程度（v2.1.120）。自 v2.1.133 起，同一个 `$CLAUDE_EFFORT` 变量也会注入 Bash 工具子进程与钩子处理器的环境，因此 shell 脚本与钩子命令可以根据当前努力档位调整行为，而无需读取单独的配置文件。

### 模型环境变量

通过 `env` 键配置：

```json
{
  "env": {
    "ANTHROPIC_MODEL": "sonnet",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "custom-haiku-model",
    "ANTHROPIC_DEFAULT_SONNET_MODEL": "custom-sonnet-model",
    "ANTHROPIC_DEFAULT_OPUS_MODEL": "custom-opus-model",
    "CLAUDE_CODE_SUBAGENT_MODEL": "haiku",
    "MAX_THINKING_TOKENS": "10000"
  }
}
```

---

## 显示与 UX

### 显示设置

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `statusLine` | object | - | 自定义状态栏配置 |
| `outputStyle` | string | `"default"` | 输出风格（如 `"Explanatory"`） |
| `spinnerTipsEnabled` | boolean | `true` | 等待时显示提示 |
| `spinnerVerbs` | object | - | 自定义 spinner 动词，含 `mode`（"append" 或 "replace"）与 `verbs` 数组 |
| `spinnerTipsOverride` | object | - | 自定义 spinner 提示，含 `tips`（字符串数组）与可选的 `excludeDefault`（布尔）。`excludeDefault` 为 `true` 时只显示自定义提示；为 `false` 或缺省时，自定义提示与内置提示合并。自 v2.1.121 起，`excludeDefault: true` 也会抑制基于时间的 spinner 提示 |
| `respectGitignore` | boolean | `true` | 文件选择器遵循 .gitignore |
| `prefersReducedMotion` | boolean | `false` | 减少 UI 中的动画与动效 |
| `axScreenReader` | boolean | `false` | 启用对屏幕阅读器友好的输出模式。设为 `true` 时，Claude 输出扁平文本，不带装饰性制表符画框、颜色及其他终端 UI 元素。在 `/config` 中显示为 **Screen reader mode**。也可通过 `--ax-screen-reader` CLI 参数使用（v2.1.181） |
| `syntaxHighlightingDisabled` | boolean | `false` | 在 diff、代码块与文件预览中禁用语法高亮。与 `CLAUDE_CODE_SYNTAX_HIGHLIGHT` 环境变量不同，后者只控制 diff 输出 |
| `fileSuggestion` | object | - | 自定义文件建议命令（见下方"文件建议配置"） |
| `autoScrollEnabled` | boolean | `true` | 全屏模式下自动滚动对话。设为 `false` 可禁用自动滚动（v2.1.110）。v2.1.119 之前的版本把它存放在 `~/.claude.json` |
| `editorMode` | string | `"normal"` | 输入提示的按键绑定模式：`"normal"` 或 `"vim"`。在 `/config` 中显示为 **Editor mode**。v2.1.119 之前的版本把它存放在 `~/.claude.json` |
| `vimInsertModeRemaps` | object | - | vim 插入模式下的自定义按键重映射。对象的键为恰好两个可打印字符（输入序列），值为替换序列——唯一有效的目标值是 `<Esc>`。仅在 `editorMode` 为 `"vim"` 时生效。示例：`{"jk": "<Esc>", "jj": "<Esc>"}`（v2.1.208） |
| `showTurnDuration` | boolean | `true` | 回复后显示轮次耗时信息（如 "Cooked for 1m 6s"）。v2.1.119 之前的版本把它存放在 `~/.claude.json` |
| `teammateMode` | string | `"in-process"` | [智能体团队](https://code.claude.com/docs/en/agent-teams)队友的显示方式：`"auto"`（在 tmux 或 iTerm2 中选分屏，否则进程内）、`"in-process"`（自 v2.1.179 起默认）、`"tmux"`、或 `"iterm2"`（无论自动检测结果如何都强制 iTerm2 分屏，v2.1.186）。参见[选择显示模式](https://code.claude.com/docs/en/agent-teams#choose-a-display-mode)。v2.1.119 之前的版本把它存放在 `~/.claude.json` |
| `terminalProgressBarEnabled` | boolean | `true` | 在支持的终端中显示终端进度条（ConEmu、Ghostty 1.2.0+ 与 iTerm2 3.6.6+）。在 `/config` 中显示为 **Terminal progress bar**。v2.1.119 之前的版本把它存放在 `~/.claude.json` |
| `preferredNotifChannel` | string | `"auto"` | 任务完成与权限提示通知的方式。取值：`"auto"`、`"terminal_bell"`、`"iterm2"`、`"iterm2_with_bell"`、`"kitty"`、`"ghostty"`、`"notifications_disabled"`。默认值 `"auto"` 在 iTerm2、Ghostty 与 Kitty 中发送桌面通知，在其他终端不做任何事。设为 `"terminal_bell"` 可在任意终端响铃。在 `/config` 中显示为 **Notifications**。参见[获取终端响铃或通知](https://code.claude.com/docs/en/terminal-config#get-a-terminal-bell-or-notification) |
| `wheelScrollAccelerationEnabled` | boolean | `true` | 在全屏模式下禁用鼠标滚轮滚动加速。设为 `false` 可使用固定的每刻度滚动步长，而不是操作系统级的加速曲线（v2.1.174） |
| `footerLinksRegexes` | array | - | 针对**轮次输出**（工具结果、文件内容、抓取的页面、Claude 的回复）匹配的对象数组，匹配项显示为页脚行的链接徽章。每个条目为 `{type, pattern, url, label}`，其中 `pattern` 是带命名捕获组的正则，`url`/`label` 可引用这些组。匹配结果会在聊天 UI 底部生成可点击徽章。每轮最多 5 个徽章；URL 最长 2048 字符；允许的协议：`http`、`https`、`vscode`、`cursor`、`windsurf`、`zed`、`jetbrains`、`idea`、`slack`、`linear`、`notion`、`figma`、`vscode-insiders`。仅用户/`--settings`/托管（v2.1.176） |
| `emojiCompletionEnabled` | boolean | `true` | 在提示词输入框启用 emoji 短代码自动补全（如 `:tada:` → 🎉）。设为 `false` 可禁用。需要 v2.1.217+ |
| `keybindingFlavor` | string | - | 删除单词的快捷键风格。取值：`"readline"`（Bash/GNU readline 风格的 Ctrl+W——向前删除到空白边界）、`"classic"`（默认的单词删除行为）。未设置时使用 classic 行为（v2.1.236） |
| `spellcheck` | object | - | 提示词输入框中的拼写检查下划线。作用域：用户或托管。对象含 `enabled`（布尔）、`checker`（字符串——`"aspell"`、`"hunspell"`、`"ispell"` 或 `"auto"`）、`language`（字符串——如 `"en_US"`）与 `color`（字符串——下划线颜色）。通过 `/config` 设置。需要 v2.1.235+ |
| `promptCacheTtl` | string | - | 覆盖主对话的提示词缓存 TTL。接受 `"5m"` 或 `"1h"`。优先级顺序：`FORCE_PROMPT_CACHING_5M` > `CLAUDE_CODE_PROMPT_CACHE_TTL` > 本键 > `ENABLE_PROMPT_CACHING_1H`。与 `subagentPromptCacheTtl` 搭配（v2.1.243+） |
| `subagentPromptCacheTtl` | string | - | 覆盖子代理、工作流与后台/辅助请求的提示词缓存 TTL。接受 `"5m"` 或 `"1h"`。优先级顺序：`FORCE_PROMPT_CACHING_5M` > `CLAUDE_CODE_SUBAGENT_PROMPT_CACHE_TTL` > 本键 > `ENABLE_PROMPT_CACHING_1H`。与 `promptCacheTtl` 搭配可独立控制（v2.1.243+） |
| `timeFormat` | string | `"auto"` | UI 中的时间显示格式。取值：`"auto"`、`"12-hour"`、`"24-hour"`、`"24-hour-utc"`，或 `strftime` 格式字符串。默认值 `"auto"` 使用系统区域设置。需要 v2.1.257+ |
| `timeZone` | string | - | 时间显示用的 IANA 时区名（如 `"America/New_York"`、`"UTC"`）。未设置时使用系统时区。需要 v2.1.257+ |
| `maxProseWidth` | number | - | 散文输出的最大宽度，单位字符（最小 40）。设置后，Claude 会把长文本折行到该宽度内。需要 v2.1.282+ |
| `subagentStatusLine` | object | - | 子代理运行时显示的自定义状态栏。对象含 `type`（设为 `"command"`）与 `command`（shell 命令）。受 `disableAllHooks`/`allowManagedHooksOnly` 门控。需要 v2.1.214+ |
| `bashEditDiffEnabled` | boolean | - | 当 Bash 命令修改文件时显示 diff 预览。作用域：用户或托管。环境变量覆盖：`CLAUDE_CODE_BASH_EDIT_DIFF`。需要 v2.1.269+ |

### 全局配置设置（`~/.claude.json`）

这些 IDE 相关的偏好存放在 `~/.claude.json`，**而不是** `settings.json`。

> **v2.1.119 迁移说明**：自 v2.1.119 起，`autoScrollEnabled`、`editorMode`、`showTurnDuration`、`teammateMode` 与 `terminalProgressBarEnabled` 已移入 `settings.json`，记录在上方的"显示设置"表中。更早的版本把它们存放在此处。

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `autoConnectIde` | boolean | `false` | 当 Claude Code 从外部终端启动时，自动连接正在运行的 IDE。在 VS Code 或 JetBrains 终端之外运行时，在 `/config` 中显示为 **Auto-connect to IDE (external terminal)** |
| `autoInstallIdeExtension` | boolean | `true` | 从 VS Code 终端运行时自动安装 Claude Code IDE 扩展。在 `/config` 中显示为 **Auto-install IDE extension**。也可通过 `CLAUDE_CODE_IDE_SKIP_AUTO_INSTALL` 环境变量禁用 |
| `externalEditorContext` | boolean | `false` | 用 `Ctrl+G` 打开外部编辑器时，把 Claude 的上一条回复作为 `#` 注释上下文前置。设为 `true` 启用 |
| `teammateDefaultModel` | string | `null` | **已在 v2.1.234 移除**：此前用于在队长派发队友时设置[智能体团队](https://code.claude.com/docs/en/agent-teams)队友的默认模型。现在队友默认继承队长的模型 |
| `diffTool` | string | `"auto"` | Diff 查看器模式。`"auto"`（默认）在已连接 IDE 时于 IDE 中打开 diff；`"terminal"` 无论 IDE 是否连接都强制使用内置终端 diff 视图 |
| `permissionExplainerEnabled` | boolean | `true` | **已在 v2.1.257 移除**：此前会在权限提示旁显示一段 AI 生成的自然语言解释，说明为何请求该权限。此设置现在是无操作项；权限解释器已从 UI 中移除 |

### 工作区与团队

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `sshConfigs` | object[] | 在桌面端以下拉框形式呈现的 SSH 连接定义。每个条目必须包含 `id`、`name` 与 `sshHost`；可选 `sshPort`、`sshIdentityFile` 与 `startDirectory`。仅托管与用户设置中的取值生效——项目设置中的值被忽略 |

**字段参考**：

| 字段 | 是否必填 | 说明 |
|-------|----------|-------------|
| `id` | 是 | SSH 连接条目的唯一标识符 |
| `name` | 是 | 桌面端下拉框中显示的名称 |
| `sshHost` | 是 | SSH 主机（如 `user@dev.example.com` 或 `dev.example.com`） |
| `sshPort` | 否 | SSH 端口号 |
| `sshIdentityFile` | 否 | SSH 身份文件（私钥）路径 |
| `startDirectory` | 否 | 连接后的初始工作目录 |

**示例：**
```json
{
  "sshConfigs": [
    {
      "id": "dev-vm",
      "name": "Dev VM",
      "sshHost": "user@dev.example.com",
      "sshPort": 22,
      "sshIdentityFile": "~/.ssh/id_ed25519",
      "startDirectory": "/home/user/project"
    }
  ]
}
```

### 状态栏配置

```json
{
  "statusLine": {
    "type": "command",
    "command": "~/.claude/statusline.sh",
    "padding": 2,
    "refreshInterval": 5
  }
}
```

| 字段 | 说明 |
|-------|-------------|
| `type` | 设为 `"command"` 以运行 shell 脚本 |
| `command` | 生成状态栏输出的 shell 命令或脚本路径 |
| `padding` | 附加到状态栏内容的额外水平间距（按字符计）。默认为 `0`。控制在界面内置间距之外的相对缩进 |
| `refreshInterval` | 除事件驱动更新外，每 N 秒重新运行一次命令。最小值为 `1`。适用于状态栏显示基于时间的数据（如时钟），或后台子代理在主会话空闲时改变 git 状态的场景。不设置则仅在事件时运行（v2.1.97） |
| `hideVimModeIndicator` | 设为 `true` 时，从状态区域隐藏内置的 vim 模式指示器，以便自定义状态栏命令代为渲染。仅在 `editorMode` 为 `"vim"` 时有效 |

**状态栏输入字段**：

状态栏命令通过 stdin 接收一个 JSON 对象。完整的 JSON schema 与示例请见[状态栏文档](https://code.claude.com/docs/en/statusline)。

| 字段 | 说明 |
|-------|-------------|
| `model.id`, `model.display_name` | 当前模型的标识符与显示名 |
| `cwd`, `workspace.current_dir` | 当前工作目录（两者包含相同的值；优先使用 `workspace.current_dir`） |
| `workspace.project_dir` | 启动 Claude Code 的目录（如果工作目录发生变化，可能与 `cwd` 不同） |
| `workspace.added_dirs` | 通过 `/add-dir` 或 `--add-dir` 添加的其他目录 |
| `workspace.git_worktree` | 处于 `git worktree add` 创建的链接 worktree 内时的 worktree 名称。在主工作树中不存在（v2.1.97） |
| `cost.total_cost_usd` | 会话总成本（美元） |
| `cost.total_duration_ms` | 会话开始以来的总挂钟时间（毫秒） |
| `cost.total_api_duration_ms` | 等待 API 响应的总时间（毫秒） |
| `cost.total_lines_added`, `cost.total_lines_removed` | 会话期间更改的代码行数 |
| `context_window.total_input_tokens`, `context_window.total_output_tokens` | 整个会话的累计 token 数 |
| `context_window.context_window_size` | 最大上下文窗口大小（token，默认 200000，扩展上下文为 1000000） |
| `context_window.used_percentage` | 预计算的上下文窗口已用百分比 |
| `context_window.remaining_percentage` | 预计算的上下文窗口剩余百分比 |
| `context_window.current_usage` | 最近一次 API 调用的 token 数（输入、输出、缓存 token） |
| `exceeds_200k_tokens` | 最近一次 API 响应的总 token 数是否超过 200k（固定阈值） |
| `rate_limits.five_hour.used_percentage` | 五小时速率限制的使用百分比（v2.1.80+） |
| `rate_limits.five_hour.resets_at` | 五小时速率限制的重置时间戳（Unix 纪元秒） |
| `rate_limits.seven_day.used_percentage` | 七天速率限制的使用百分比 |
| `rate_limits.seven_day.resets_at` | 七天速率限制的重置时间戳（Unix 纪元秒） |
| `session_id` | 会话唯一标识符 |
| `session_name` | 通过 `--name` 或 `/rename` 设置的自定义会话名。未设置时不存在 |
| `transcript_path` | 会话转录文件路径 |
| `version` | Claude Code 版本 |
| `output_style.name` | 当前输出风格的名称 |
| `vim.mode` | 启用 vim 模式时的当前 vim 模式（`NORMAL` 或 `INSERT`） |
| `agent.name` | 使用 `--agent` 参数或 agent 设置运行时的 agent 名称 |
| `effort.level` | 当前推理努力程度（`low`、`medium`、`high`、`xhigh` 或 `max`）。反映实时会话值，包括会话中途的 `/effort` 更改。当前模型不支持 effort 参数时不存在（v2.1.121） |
| `fast_mode` | 会话当前是否处于 fast mode |
| `prompt_cache.write_tokens`, `prompt_cache.read_tokens` | 最近一次 API 调用的提示词缓存写入与读取 token 数。`prompt_cache.cache_creation_input_tokens` 也可用（v2.1.251+） |
| `prompt_id` | 最近一次提示词的标识符，便于与 OTel trace 关联 |
| `rate_limits.spend_limit.used_usd` | 当前账单周期的支出限额使用量（美元）（v2.1.284+） |
| `rate_limits.spend_limit.limit_usd` | 支出限额上限（美元） |
| `rate_limits.spend_limit.period` | 账单周期名称 |
| `thinking.enabled` | 会话是否启用扩展思考（v2.1.121） |
| `worktree.name` | 活动工作树的名称（仅在 `--worktree` 会话中存在） |
| `worktree.path` | worktree 目录的绝对路径 |
| `worktree.branch` | worktree 的 git 分支名。基于钩子的 worktree 不存在 |
| `worktree.original_cwd` | 进入 worktree 之前的目录 |
| `worktree.original_branch` | 进入 worktree 之前检出的 git 分支。基于钩子的 worktree 不存在 |
| `pr.number` | 当前分支关联 PR 的 pull request 编号（v2.1.145+） |
| `pr.url` | pull request 的 URL |
| `pr.review_state` | PR 当前的评审状态（`"approved"`、`"changes_requested"`、`"commented"`、`"pending"` 等） |
| `pr.kind` | PR 类型（如 `"github"`、`"gitlab"`） |
| `workspace.repo.host` | git 托管服务主机名（如 `"github.com"`） |
| `workspace.repo.owner` | 仓库所有者或组织 |
| `workspace.repo.name` | 仓库名称 |

### 文件建议配置

文件建议脚本通过 stdin 接收一个 JSON 对象（如 `{"query": "src/comp"}`），并必须输出最多 15 个文件路径（每行一个）。

```json
{
  "fileSuggestion": {
    "type": "command",
    "command": "~/.claude/file-suggestion.sh"
  },
  "respectGitignore": true
}
```

**示例：**
```json
{
  "statusLine": {
    "type": "command",
    "command": "git branch --show-current 2>/dev/null || echo 'no-branch'"
  },
  "spinnerTipsEnabled": true,
  "spinnerVerbs": {
    "mode": "replace",
    "verbs": ["Cooking", "Brewing", "Crafting", "Conjuring"]
  },
  "spinnerTipsOverride": {
    "tips": ["Use /compact at ~50% context", "Start with plan mode for complex tasks"],
    "excludeDefault": true
  }
}
```

---

## AWS 与云端凭据

### AWS 设置

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `awsAuthRefresh` | string | 刷新 AWS 认证的脚本（会修改 `.aws` 目录） |
| `awsCredentialExport` | string | 输出含 AWS 凭据的 JSON 的脚本 |

**示例：**
```json
{
  "awsAuthRefresh": "aws sso login --profile myprofile",
  "awsCredentialExport": "/bin/generate_aws_grant.sh"
}
```

### OpenTelemetry

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `otelHeadersHelper` | string | 生成动态 OpenTelemetry 请求头的脚本 |

**示例：**
```json
{
  "otelHeadersHelper": "/bin/generate_otel_headers.sh"
}
```

---

## 环境变量（通过 `env`）

为所有 Claude Code 会话设置环境变量。

```json
{
  "env": {
    "ANTHROPIC_API_KEY": "...",
    "NODE_ENV": "development",
    "DEBUG": "true"
  }
}
```

### 常用环境变量

| 变量 | 说明 |
|----------|-------------|
| `ANTHROPIC_API_KEY` | 用于身份验证的 API 密钥 |
| `ANTHROPIC_AUTH_TOKEN` | OAuth 令牌 |
| `CLAUDE_CODE_OAUTH_TOKEN` | 用于 Claude.ai 认证的 OAuth 访问令牌。是 `/login` 在 SDK 与自动化环境中的替代方案。优先于钥匙串中存储的凭据 |
| `CLAUDE_CODE_OAUTH_REFRESH_TOKEN` | 用于 Claude.ai 认证的 OAuth 刷新令牌。设置后，`claude auth login` 直接交换该令牌，而不再打开浏览器。需要 `CLAUDE_CODE_OAUTH_SCOPES` |
| `CLAUDE_CODE_OAUTH_SCOPES` | 刷新令牌签发时的 OAuth 作用域（以空格分隔，如 `"user:profile user:inference user:sessions:claude_code"`）。设置 `CLAUDE_CODE_OAUTH_REFRESH_TOKEN` 时必填 |
| `ANTHROPIC_WORKSPACE_ID` | [工作负载身份联合](https://platform.claude.com/docs/en/manage-claude/workload-identity-federation)的工作区 ID。当联合规则的作用域覆盖多个工作区时设置，让令牌交换知道目标工作区（v2.1.141） |
| `ANTHROPIC_BASE_URL` | 自定义 API 端点 |
| `ANTHROPIC_BEDROCK_BASE_URL` | 覆盖 Bedrock 端点 URL |
| `ANTHROPIC_BEDROCK_MANTLE_BASE_URL` | 覆盖 Bedrock Mantle 端点 URL。参见 [Mantle 端点](https://code.claude.com/docs/en/amazon-bedrock#use-the-mantle-endpoint) |
| `ANTHROPIC_BEDROCK_SERVICE_TIER` | Bedrock 服务档位：`default`、`flex` 或 `priority`。随每个请求以 `X-Amzn-Bedrock-Service-Tier` 请求头发送。参见 [Amazon Bedrock 服务档位](https://code.claude.com/docs/en/amazon-bedrock#service-tiers)（v2.1.122） |
| `ANTHROPIC_AWS_API_KEY` | AWS 上的 Claude Platform 的工作区 API 密钥 |
| `ANTHROPIC_AWS_BASE_URL` | 覆盖 AWS 上 Claude Platform 的端点 URL |
| `ANTHROPIC_AWS_WORKSPACE_ID` | AWS 上 Claude Platform 必需的工作区 ID |
| `CLAUDE_CODE_PROVIDER_MANAGED_BY_HOST` | 由嵌入 Claude Code 并代用户管理模型提供方路由的宿主平台设置。设置后，`settings.json` 中的提供方选择/端点/身份验证环境变量（如 `CLAUDE_CODE_USE_BEDROCK`、`ANTHROPIC_BASE_URL`、`ANTHROPIC_API_KEY`）会被忽略，用户设置无法覆盖宿主的路由。针对 Bedrock/Vertex/Foundry 的自动遥测退出也会被跳过，遥测遵循标准的 `DISABLE_TELEMETRY` 退出（v2.1.126） |
| `ANTHROPIC_VERTEX_BASE_URL` | 覆盖 Vertex AI 端点 URL |
| `ANTHROPIC_BETAS` | 以逗号分隔的 Anthropic beta 请求头值 |
| `ANTHROPIC_VERTEX_PROJECT_ID` | Vertex AI 的 GCP 项目 ID |
| `GCLOUD_PROJECT` | Vertex AI 请求的 GCP 项目 ID（覆盖 `ANTHROPIC_VERTEX_PROJECT_ID`） |
| `GOOGLE_APPLICATION_CREDENTIALS` | 用于 Vertex AI 认证的 GCP 服务账号凭据文件路径 |
| `GOOGLE_CLOUD_PROJECT` | Vertex AI 请求的 GCP 项目 ID（覆盖 `ANTHROPIC_VERTEX_PROJECT_ID`） |
| `ANTHROPIC_CUSTOM_MODEL_OPTION` | 要作为自定义条目加入 `/model` 选择器的模型 ID。用于让非标准或网关特定的模型可选，而不替换内置别名 |
| `ANTHROPIC_CUSTOM_MODEL_OPTION_NAME` | `/model` 选择器中自定义模型条目的显示名。未设置时默认为模型 ID |
| `ANTHROPIC_CUSTOM_MODEL_OPTION_DESCRIPTION` | `/model` 选择器中自定义模型条目的显示描述。未设置时默认为 `Custom model (<model-id>)` |
| `ANTHROPIC_CUSTOM_MODEL_OPTION_SUPPORTED_CAPABILITIES` | 覆盖自定义模型条目的能力检测。逗号分隔的取值（如 `effort,thinking`）。当自定义模型支持自动检测无法确认的特性时必填。参见[模型配置](https://code.claude.com/docs/en/model-config#customize-pinned-model-display-and-capabilities) |
| `ANTHROPIC_MODEL` | 要使用的模型名。接受别名（`sonnet`、`opus`、`haiku`）或完整模型 ID。覆盖 `model` 设置 |
| `INIT_PROMPT` | 会话初始化时注入的自定义系统提示词 |
| `ANTHROPIC_DEFAULT_HAIKU_MODEL` | 用自定义模型 ID 覆盖 Haiku 模型别名（例如用于第三方部署） |
| `ANTHROPIC_DEFAULT_HAIKU_MODEL_NAME` | 在 Bedrock/Vertex/Foundry 上使用固定模型时，自定义 `/model` 选择器中 Haiku 条目的标签。默认为模型 ID |
| `ANTHROPIC_DEFAULT_HAIKU_MODEL_DESCRIPTION` | 自定义 `/model` 选择器中 Haiku 条目的描述。默认为 `Custom model (<model-id>)` |
| `ANTHROPIC_DEFAULT_HAIKU_MODEL_SUPPORTED_CAPABILITIES` | 覆盖固定 Haiku 模型的能力检测。逗号分隔的取值（如 `effort,thinking`）。当固定模型支持自动检测无法确认的特性时必填 |
| `CLAUDE_PID` | 只读。在 Claude Code 生成的每个子进程（Bash 工具、钩子、状态栏命令、MCP stdio 服务器）中设为 Claude Code 进程的 PID。可在脚本中用于向父 Claude Code 进程发信号，或检测 Claude Code 血统。v2.1.214 引入 |
| `CLAUDECODE` | 在 Claude Code 派生的 shell 环境（Bash 工具、tmux 会话）中设为 `1`。在钩子或状态栏命令中不设置。用于检测脚本是否运行在 Claude Code shell 内 |
| `CLAUDE_CODE_CHILD_SESSION` | 在 Claude Code 通过 Bash、PowerShell 与 Monitor 工具派生的子进程、钩子命令以及状态栏命令中设为 `1`。stdio MCP 服务器子进程不设置。与 `CLAUDECODE` 不同，它只由 Claude Code 自身的派生路径设置（IDE 扩展不会），因此能可靠区分嵌套 `claude` 会话与 IDE 集成终端中启动的顶层 `claude`。嵌套的交互式 TUI 会话会被自动排除在 `--resume`、`--continue`、上箭头历史与 `claude agents` 之外。非交互的 `claude -p` 会话仍会持久化。设 `CLAUDE_CODE_FORCE_SESSION_PERSISTENCE=1` 可覆盖该排除（v2.1.172） |
| `CLAUDE_CODE_FORCE_SESSION_PERSISTENCE` | 设为 `1` 可覆盖"嵌套交互式 TUI 会话被排除在 `--resume`、`--continue`、上箭头历史与 `claude agents` 之外"的行为。默认排除嵌套会话（`CLAUDE_CODE_CHILD_SESSION=1`）是为了避免污染历史。想要跟踪嵌套会话时设置此项强制持久化 |
| `CLAUDE_CODE_SESSION_ID` | 只读。在 Bash 与 PowerShell 工具子进程中自动设为当前会话 ID。与传给钩子的 `session_id` 字段一致。`/clear` 时更新。用于把脚本与外部工具同启动它们的 Claude Code 会话关联起来（v2.1.132）。`--resume` 时也会注入 stdio MCP 服务器环境 |
| `AI_AGENT` | 由 Claude Code 自动设置在子进程环境（Bash 工具、钩子、MCP stdio 服务器）中。通用标志，把父进程标识为 AI 智能体——适用于"被任意 AI 智能体调用时调整行为"的工具，而不必逐个检查 `CLAUDECODE` 等 agent 专属变量*（见于 v2.1.120 更新日志，尚未列入官方 env-vars 页）* |
| `CLAUDE_CODE_SKIP_FAST_MODE_NETWORK_ERRORS` | 设为 `1` 可在组织状态检查因网络错误失败时仍允许 fast mode。适用于公司代理封锁状态端点的环境 |
| `CLAUDE_CODE_USE_BEDROCK` | 使用 AWS Bedrock（设 `1` 启用） |
| `CLAUDE_CODE_USE_VERTEX` | 使用 Google Vertex AI（设 `1` 启用） |
| `CLAUDE_CODE_USE_FOUNDRY` | 使用 Microsoft Foundry（设 `1` 启用） |
| `CLAUDE_CODE_USE_MANTLE` | 使用 Bedrock [Mantle 端点](https://code.claude.com/docs/en/amazon-bedrock#use-the-mantle-endpoint)（设 `1` 启用） |
| `CLAUDE_CODE_USE_POWERSHELL_TOOL` | 设为 `1` 可在 Windows 上启用 PowerShell 工具（自愿加入的预览版）。启用后，Claude 可原生运行 PowerShell 命令，而不再经由 Git Bash。仅支持原生 Windows，不支持 WSL（v2.1.84） |
| `CLAUDE_CODE_POWERSHELL_RESPECT_EXECUTION_POLICY` | 设为 `1` 可让 Claude Code 在为工具调用、钩子与状态栏命令启动 PowerShell 时不再传入 `-ExecutionPolicy Bypass`，转而遵循机器的实际执行策略。默认情况下，Claude Code 在进程作用域绕过执行策略，以便 `.ps1` 脚本与模块导入在默认 Restricted 的 Windows 上可用。绝不覆盖组策略 `MachinePolicy`/`UserPolicy`（v2.1.143） |
| `CLAUDE_CODE_REMOTE` | 只读。Claude Code 作为云会话运行时自动设为 `true`。可从钩子或安装脚本读取，以检测是否处于云环境 |
| `CLAUDE_CODE_REMOTE_SESSION_ID` | 只读。云会话中自动设为当前会话的 ID。读取它可构造回指会话转录的链接 |
| `CLAUDE_CODE_BRIDGE_SESSION_ID` | 只读。会话存在活动的远程控制连接时，在 Bash 工具与钩子命令子进程中自动设置。值为 `session_` 形式的会话 ID（与会话 `claude.ai/code` URL 中的标识符相同）。连接结束时移除。使脚本能够回链到运行它们的会话。云会话中请改读 `CLAUDE_CODE_REMOTE_SESSION_ID`（v2.1.199） |
| `CLAUDE_REMOTE_CONTROL_SESSION_NAME_PREFIX` | 自动生成的远程控制会话名前缀。默认为机器主机名 |
| `CLAUDE_CLIENT_PRESENCE_FILE` | 指向一个文件的路径，该文件存在时表示有活动客户端，并抑制来自远程控制的移动端推送通知。适用于桌面客户端常驻运行、又不希望手机响动的环境 |
| `CLAUDE_CODE_DISABLE_NOTIFICATION_PRESENCE_CHECK` | 设为 `1` 可在用户正在会话中活跃输入时也发送推送通知。默认情况下，检测到活跃的用户在场时通知会被抑制（v2.1.193） |
| `CLAUDE_CODE_ENABLE_TELEMETRY` | 启用/禁用遥测（`0` 或 `1`） |
| `DISABLE_ERROR_REPORTING` | 禁用错误上报（设 `1` 禁用） |
| `DISABLE_AUTOUPDATER` | 设为 `1` 可禁用针对 npm registry 的自动更新检查。也可配置为仅启动时生效的变量——参见 [CLI 启动参数](/best-practice/claude-cli-startup-flags#环境变量) |
| `DISABLE_UPDATES` | 设为 `1` 可完全阻断所有更新路径——自动检查、通知与手动 `claude update`。比 `DISABLE_AUTOUPDATER`（只禁用后台检查）更严格。适用于在显式重新启用前必须阻止一切更新的环境 |
| `CLAUDE_CODE_PACKAGE_MANAGER_AUTO_UPDATE` | 设为 `1` 可让 Claude Code 在有新版本时于后台运行你的包管理器的升级命令。适用于 Homebrew 与 WinGet 安装。其他包管理器继续显示升级命令但不执行。参见[自动更新](https://code.claude.com/docs/en/setup#auto-updates)（v2.1.129） |
| `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY` | 设为 `1` 可在 `ANTHROPIC_BASE_URL` 指向 Anthropic 兼容网关（如 LiteLLM、Kong 或内部代理）时，从网关的 `/v1/models` 端点填充 `/model` 选择器。默认关闭，因为由共享 API 密钥支撑的网关会暴露该密钥可访问的所有模型。发现的模型仍会按 `availableModels` 允许列表过滤（v2.1.129，相对于此前自动发现的自愿加入式变更） |
| `DISABLE_TELEMETRY` | 禁用遥测（设 `1` 禁用） |
| `DO_NOT_TRACK` | 标准退出变量；设为 `1` 退出遥测收集。`DISABLE_TELEMETRY` 会尊重它 |
| `MCP_TIMEOUT` | MCP 启动超时（毫秒） |
| `MCP_CONNECT_TIMEOUT_MS` | MCP 服务器 TCP/Unix 连接阶段的超时（毫秒）（默认：`5000`）。不同于 `MCP_TIMEOUT`（启动）与 `MCP_TOOL_TIMEOUT`（单次调用） |
| `MCP_SERVER_CONNECTION_BATCH_SIZE` | 启动时并行连接的本地（stdio）MCP 服务器数量。用于在服务器较多的机器上限制启动负载 |
| `MCP_REMOTE_SERVER_CONNECTION_BATCH_SIZE` | 启动时并行连接的远程（HTTP/SSE）MCP 服务器数量。与本地批量大小分开设置，以考虑网络延迟 |
| `CLAUDE_CODE_MCP_ALLOWLIST_ENV` | 以安全基线环境启动 stdio MCP 服务器，剥离大多数继承的环境变量，防止凭据泄漏进不可信的服务器进程 |
| `MAX_MCP_OUTPUT_TOKENS` | MCP 输出 token 上限（默认：25000）。输出超过 10,000 token 时显示警告 |
| `API_TIMEOUT_MS` | API 请求超时（毫秒）（默认：600000） |
| `API_FORCE_IDLE_TIMEOUT` | 覆盖流式连接的 5 分钟空闲超时。设为 `0` 完全禁用空闲超时，设为 `1` 在所有连接上强制启用，不设置则为默认（在经常卡顿的慢速或不可靠网关上自动启用）。适用于慢速 API 网关（v2.1.169） |
| `CLAUDE_CODE_CONNECT_TIMEOUT_MS` | **已在 v2.1.186 移除**：该变量无任何效果。请改用 `API_TIMEOUT_MS`。此前控制流式 API 请求的连接、TLS 与响应头阶段超时 |
| `CLAUDE_AFK_TIMEOUT_MS` | 当 `askUserQuestionTimeout` 设为时长时，未回答的 AskUserQuestion 对话框在多少毫秒后自动继续。自 v2.1.200 起默认为 `"never"`（不自动继续），由 `askUserQuestionTimeout` 控制；该环境变量仅在超时时长处于激活状态时生效。设为 `0` 会立即关闭对话框。想让问题保持打开，优先使用 `askUserQuestionTimeout: "never"`（v2.1.198；默认值在 v2.1.200 变更） |
| `CLAUDE_AFK_COUNTDOWN_MS` | 未回答的 AskUserQuestion 对话框在自动继续前多少毫秒出现屏幕倒计时（默认：`20000`，即 20 秒）（v2.1.198） |
| `BASH_MAX_TIMEOUT_MS` | Bash 命令超时 |
| `BASH_MAX_OUTPUT_LENGTH` | Bash 输出长度上限 |
| `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` | 自动压缩阈值百分比（1-100）。默认约 95%。设低一些（如 `50`）可更早触发压缩。高于 95% 的值无效果。用 `/context` 监控当前用量。示例：`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=50 claude` |
| `CLAUDE_CODE_MAX_CONTEXT_TOKENS` | 覆盖 Claude Code 为当前模型假定的上下文窗口大小。仅在同时设置 `DISABLE_COMPACT` 时生效。适用于通过 `ANTHROPIC_BASE_URL` 路由到上下文窗口与其名称对应内置大小不符的模型时 |
| `CLAUDE_BASH_MAINTAIN_PROJECT_WORKING_DIR` | 设为 `1` 可在每条 Bash 或 PowerShell 命令后**返回原工作目录**。默认情况下，命令内部发生的目录更改会延续到下一条命令——该变量在每次调用后恢复原始 cwd |
| `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS` | 禁用后台任务（设 `1` 禁用） |
| `CLAUDE_CODE_DISABLE_BG_SHELL_PRESSURE_REAP` | 设为 `1` 可禁用对空闲后台 shell 命令的自动内存压力回收。未设置时，Claude Code 会在内存压力下自动回收空闲的后台 shell 以释放资源 |
| `CLAUDE_CODE_DISABLE_BG_EXIT_HANDOFF` | 设为 `1` 可在 supervisor 停止、重启或更新某个后台会话的进程时，终止该会话正在运行的后台 shell 命令、动态工作流与后台子代理。默认情况下它们会被移交给该会话的下一个进程（v2.1.198） |
| `CLAUDE_CODE_DISABLE_ADVISOR_TOOL` | 设为 `1` 可禁用 advisor 工具与 `/advisor` 命令。等价于"不使用 advisor"的环境变量形式。与 `advisorModel` 搭配进行 advisor 配置（最低 v2.1.98） |
| `CLAUDE_CODE_DISABLE_AGENT_VIEW` | 设为 `1` 可关闭后台代理与 agent 视图（`claude agents`、`--bg`、`/background`、按需 supervisor）。`disableAgentView` 设置的环境变量等价形式 |
| `CLAUDE_CODE_DISABLE_EXPLORE_PLAN_AGENTS` | 设为 `1` 可禁用内置的 Explore 与 Plan 子代理。Claude 会改用搜索工具或通用子代理探索。计划模式会直接读取文件而不是启动 Explore 与 Plan agent（v2.1.198） |
| `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` | 启用实验性的智能体团队功能（设 `1` 启用）。允许在会话内派生相互协作的子代理团队。也可配置为仅启动时生效的变量——参见 [CLI 启动参数](/best-practice/claude-cli-startup-flags#环境变量) |
| `CLAUDE_CODE_DISABLE_WORKFLOWS` | 设为 `1` 可禁用[动态工作流](https://code.claude.com/docs/en/workflows)（`/workflows`）与内置的工作流斜杠命令。`disableWorkflows` 设置的环境变量等价形式 |
| `CLAUDE_CODE_ENABLE_AUTO_MODE` | **自 v2.1.207 起，自动模式在 Bedrock、Vertex AI 与 Foundry 上默认可用，不再需要此开关**。此前（v2.1.158–v2.1.206）：设为 `1` 可让[自动模式](https://code.claude.com/docs/en/permission-modes#eliminate-prompts-with-auto-mode)在这些提供方上可用。要关闭自动模式，请在设置中使用 `disableAutoMode: "disable"` |
| `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS` | 设为 `1` 可对模型隐藏 Claude Code 的内置能力（捆绑技能）。`disableBundledSkills` 设置的环境变量等价形式（v2.1.169） |
| `CLAUDE_CODE_DISABLE_ARTIFACT` | 设为 `1` 可禁用 [Artifact](https://code.claude.com/docs/en/artifacts) 工具，该工具把会话输出发布为 claude.ai 上的私有网页。等价于 `disableArtifact` 设置 |
| `CLAUDE_CODE_ARTIFACT_AUTO_OPEN` | 设为 `0` 可让 Claude Code 在发布新 artifact 时不再自动打开浏览器。重新发布既有 artifact 时无论如何都不会打开浏览器 |
| `ENABLE_TOOL_SEARCH` | MCP 工具搜索阈值（如 `auto:5`） |
| `ENABLE_PROMPT_CACHING_1H` | 选择使用 1 小时提示词缓存 TTL。取代已弃用的 `ENABLE_PROMPT_CACHING_1H_BEDROCK` |
| `FORCE_PROMPT_CACHING_5M` | 强制 5 分钟提示词缓存 TTL |
| `CLAUDE_CODE_ENABLE_AWAY_SUMMARY` | 退出"离开摘要/空闲会话回顾"。设为 `0` 禁用。与 `awaySummaryEnabled` 设置搭配（v2.1.110） |
| `DISABLE_PROMPT_CACHING` | 禁用全部提示词缓存（设 `1` 禁用） |
| `DISABLE_PROMPT_CACHING_HAIKU` | 禁用 Haiku 提示词缓存 |
| `DISABLE_PROMPT_CACHING_SONNET` | 禁用 Sonnet 提示词缓存 |
| `DISABLE_PROMPT_CACHING_OPUS` | 禁用 Opus 提示词缓存 |
| `ENABLE_PROMPT_CACHING_1H_BEDROCK` | **已弃用**：在 Bedrock 上请求 1 小时缓存 TTL（设 `1` 启用）。已被 `ENABLE_PROMPT_CACHING_1H` 取代 |
| `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS` | 禁用实验性 beta 特性（设 `1` 禁用） |
| `CLAUDE_CODE_SHELL` | 覆盖自动 shell 检测 |
| `CLAUDE_CODE_FILE_READ_MAX_OUTPUT_TOKENS` | 覆盖默认的文件读取 token 上限 |
| `CLAUDE_CODE_GLOB_HIDDEN` | 设为 `false` 可在 Claude 调用 Glob 工具时从结果中排除点文件。默认包含。不影响 `@` 文件自动补全、`ls`、Grep 或 Read |
| `CLAUDE_CODE_GLOB_NO_IGNORE` | 设为 `false` 可让 Glob 工具遵循 `.gitignore` 模式。默认情况下，Glob 返回所有匹配文件（包括被 gitignore 的）。不影响 `@` 文件自动补全，后者有自己的 `respectGitignore` 设置 |
| `CLAUDE_CODE_GLOB_TIMEOUT_SECONDS` | Glob 文件发现的超时（秒） |
| `CLAUDE_CODE_ENABLE_TASKS` | 控制会话使用结构化的 Task 工具（`TaskCreate`、`TaskUpdate`、`TaskGet`、`TaskList`）还是旧版 `TodoWrite` 工具。自 v2.1.142 起，Task 工具在所有模式下都是默认。设为 `0` 可回退到 `TodoWrite` |
| `CLAUDE_CODE_SIMPLE` | 设为 `1` 可以精简系统提示词与仅 Bash、文件读取、文件编辑工具运行。也可配置为仅启动时生效的变量——参见 [CLI 启动参数](/best-practice/claude-cli-startup-flags#环境变量) |
| `CLAUDE_CODE_EXIT_AFTER_STOP_DELAY` | 空闲多久后自动退出 SDK 模式（毫秒） |
| `CLAUDE_CODE_DISABLE_ADAPTIVE_THINKING` | 禁用自适应思考（设 `1` 禁用） |
| `CLAUDE_CODE_DISABLE_THINKING` | 强制禁用扩展思考（设 `1` 禁用） |
| `DISABLE_INTERLEAVED_THINKING` | 阻止发送交错思考 beta 请求头（设 `1` 禁用） |
| `CLAUDE_CODE_DISABLE_1M_CONTEXT` | 通过自动压缩把所有 1M 上下文窗口模型限制到 200K 上下文大小。自 v2.1.223 起，适用于所有 1M 模型（不再只是单个）。设为 `1` 可在整个部署中禁用 1M 上下文 |
| `CLAUDE_CODE_ACCOUNT_UUID` | 覆盖用于身份验证的账户 UUID |
| `CLAUDE_CODE_DISABLE_GIT_INSTRUCTIONS` | 禁用 git 相关的系统提示词指令 |
| `CLAUDE_CODE_ATTRIBUTION_HEADER` | 设为 `0` 可在系统提示词中省略 Claude Code 署名块 |
| `CLAUDE_CODE_NEW_INIT` | 设为 `true` 可让 `/init` 运行交互式安装流程。在探索代码库前询问要生成哪些文件（CLAUDE.md、技能、钩子）。不设置时，`/init` 自动生成 CLAUDE.md |
| `CLAUDE_CODE_PLUGIN_SEED_DIR` | 一个或多个只读插件种子目录的路径，Unix 上以 `:` 分隔，Windows 上以 `;` 分隔。把预置插件打包进容器镜像。Claude Code 在启动时从这些目录注册市场，并使用预缓存的插件而不重新克隆 |
| `ENABLE_CLAUDEAI_MCP_SERVERS` | 启用 Claude.ai MCP 服务器 |
| `CLAUDE_CODE_EFFORT_LEVEL` | 设置努力程度：`low`、`medium`、`high`、`xhigh`（Fable 5.x、Opus 5.x、Sonnet 5.x、Haiku 5.x、Opus 4.7、Opus 4.8，v2.1.111+）、`max`（所有支持努力程度的模型）或 `auto`（使用模型默认值）。优先于 `/effort` 与 `effortLevel` 设置。`maxEffortLevel` 上限仍然适用。也可配置为仅启动时生效的变量——参见 [CLI 启动参数](/best-practice/claude-cli-startup-flags#环境变量) |
| `CLAUDE_EFFORT` | 只读。注入 Bash 工具子进程与钩子处理器，携带当前努力程度，使 shell 脚本与钩子能适配当前档位（`CLAUDE_CODE_EFFORT_LEVEL` 的配套变量；v2.1.133）。技能文件内使用 `${CLAUDE_EFFORT}` *（见于更新日志，未列入官方 env-vars 页——只读，用户不可配置）* |
| `CLAUDE_CODE_ALWAYS_ENABLE_EFFORT` | 设为 `1` 可在所有模型上强制启用 effort 参数，包括通常不支持努力程度选择的模型。让 `/effort` 与 `effortLevel` 设置在标准 effort 模型集合之外也能生效（v2.1.154） |
| `CLAUDE_CODE_MAX_TURNS` | 停止前的最大 agentic 轮数 |
| `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` | 等价于同时设置 `DISABLE_AUTOUPDATER`、`DISABLE_FEEDBACK_COMMAND`、`DISABLE_ERROR_REPORTING` 与 `DISABLE_TELEMETRY` |
| `CLAUDE_CODE_SKIP_SETTINGS_SETUP` | 跳过首次运行的设置流程*（官方文档未收录——未经验证）* |
| `CLAUDE_CODE_PROMPT_CACHING_ENABLED` | 覆盖提示词缓存行为*（官方文档未收录——未经验证）* |
| `CLAUDE_CODE_DISABLE_TOOLS` | 要禁用的工具的逗号分隔列表*（官方文档未收录——未经验证）* |
| `CLAUDE_CODE_DISABLE_MCP` | 禁用所有 MCP 服务器（设 `1` 禁用）*（官方文档未收录——未经验证）* |
| `CLAUDE_CODE_MAX_OUTPUT_TOKENS` | 每次回复的最大输出 token 数。默认值与上限因模型而异；未知模型默认 32,000，上限 128,000。覆盖按模型的默认值 |
| `CLAUDE_CODE_DISABLE_FAST_MODE` | 完全禁用 fast mode（设 `1` 禁用） |
| `CLAUDE_CODE_OPUS_4_6_FAST_MODE_OVERRIDE` | **已在 v2.1.160 移除**——该环境变量现在无任何效果。无论此变量如何，fast mode 都运行在默认模型上。此前把 [fast mode](https://code.claude.com/docs/en/fast-mode) 固定到 Claude Opus 4.6 而非默认模型（v2.1.142–v2.1.159） |
| `CLAUDE_CODE_DISABLE_NONSTREAMING_FALLBACK` | 设为 `1` 可在流式请求中途失败时禁用非流式回退。流式错误会传播到重试层。适用于代理或网关导致回退产生重复工具执行的场景（v2.1.83） |
| `CLAUDE_ENABLE_STREAM_WATCHDOG` | 中止卡住流式连接的流空闲看门狗。自 v2.1.163 起默认启用；设为 `0` 禁用 |
| `CLAUDE_CODE_ENABLE_FINE_GRAINED_TOOL_STREAMING` | 在 Anthropic API 上默认启用（v2.1.139+）；设为 `0` 可退出 |
| `CLAUDE_CODE_DISABLE_AUTO_MEMORY` | 禁用自动记忆（设 `1` 禁用） |
| `CLAUDE_CODE_DISABLE_FILE_CHECKPOINTING` | 禁用 `/rewind` 的文件检查点（设 `1` 禁用） |
| `CLAUDE_CODE_DISABLE_ATTACHMENTS` | 禁用附件处理（设 `1` 禁用） |
| `CLAUDE_CODE_DISABLE_CLAUDE_MDS` | 阻止加载 CLAUDE.md 文件（设 `1` 禁用） |
| `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD` | 从启动时通过 `--add-dir` 指定的附加目录加载 CLAUDE.md 记忆文件（设 `1` 启用）。也可配置为仅启动时生效的变量——参见 [CLI 启动参数](/best-practice/claude-cli-startup-flags#环境变量) |
| `CLAUDE_CODE_DISABLE_POLICY_SKILLS` | 跳过从系统级托管技能目录加载技能（设 `1` 禁用） |
| `CLAUDE_CODE_RESUME_INTERRUPTED_TURN` | 上个会话在轮次中途结束时自动恢复（设 `1` 启用） |
| `CLAUDE_CODE_RESUME_INTERRUPTED_TURN_MAX_AGE_MS` | 重启时可自动恢复的中断轮次的最大年龄（毫秒）。超过该时长的轮次会被跳过。仅在 `CLAUDE_CODE_RESUME_INTERRUPTED_TURN=1` 时适用 |
| `CLAUDE_CODE_RESUME_PROMPT` | 自动恢复中断轮次开始时注入的自定义提示词。默认为内置的续接消息 |
| `CLAUDE_CODE_SAFE_MODE` | 设为 `1` 可在不加载 CLAUDE.md、技能、插件、钩子、MCP 服务器或其他外部配置的情况下启动 Claude Code。等价于 `--safe-mode` CLI 参数。适用于在干净环境中审计或排查会话 |
| `CLAUDE_CODE_SKIP_PROMPT_HISTORY` | 设为 `1` 可跳过把提示词历史与会话转录写入磁盘。以此变量启动的会话不出现在 `--resume`、`--continue` 或上箭头历史中。适用于一次性的脚本化会话 |
| `CLAUDE_CODE_USER_EMAIL` | 同步提供用户邮箱用于身份验证 |
| `CLAUDE_CODE_ORGANIZATION_UUID` | 同步提供组织 UUID 用于身份验证 |
| `CLAUDE_CONFIG_DIR` | 自定义配置目录（覆盖默认的 `~/.claude`） |
| `CLAUDE_CODE_TMPDIR` | 覆盖内部临时文件使用的临时目录。Claude Code 会在该路径后追加 `/claude/`。默认：Unix/macOS 为 `/tmp`，Windows 为 `os.tmpdir()` |
| `ANTHROPIC_CUSTOM_HEADERS` | API 请求的自定义请求头（`Name: Value` 格式，多个请求头以换行分隔） |
| `CLAUDE_CODE_EXTRA_BODY` | 合并进每个 API 请求体顶层的 JSON 对象。用于注入厂商特定字段（如自定义网关的路由提示） |
| `CLAUDE_CODE_PROPAGATE_TRACEPARENT` | 设为 `1` 可在经由自定义代理路由时传播 W3C `traceparent` 请求头，把 Claude Code trace 关联到你的上游遥测 |
| `ANTHROPIC_FOUNDRY_API_KEY` | 用于 Microsoft Foundry 认证的 API 密钥 |
| `ANTHROPIC_FOUNDRY_BASE_URL` | Foundry 资源的基础 URL |
| `ANTHROPIC_FOUNDRY_RESOURCE` | Foundry 资源名 |
| `ANTHROPIC_FOUNDRY_AUTH_TOKEN` | Foundry 的 Azure 认证令牌（服务主体认证的替代方案，v2.1.203+） |
| `AWS_BEARER_TOKEN_BEDROCK` | 用于认证的 Bedrock API 密钥 |
| `ANTHROPIC_SMALL_FAST_MODEL` | **已弃用**——请改用 `ANTHROPIC_DEFAULT_HAIKU_MODEL` |
| `ANTHROPIC_SMALL_FAST_MODEL_AWS_REGION` | 已弃用的 Haiku 级模型覆盖所用的 AWS 区域 |
| `CLAUDE_CODE_SHELL_PREFIX` | 前置到 bash 命令的命令前缀 |
| `BASH_DEFAULT_TIMEOUT_MS` | 默认 Bash 命令超时（毫秒） |
| `CLAUDE_CODE_SKIP_BEDROCK_AUTH` | 跳过 Bedrock 的 AWS 认证（设 `1` 跳过） |
| `CLAUDE_CODE_AWS_CHAIN_RESOLVE_TIMEOUT_MS` | Bedrock 上 AWS 凭据链解析的超时（毫秒）。在缺少凭据来源的环境中设低一些（如 `5000`）让链快速失败。默认：`60000`（60 秒）（v2.1.207） |
| `CLAUDE_CODE_DISABLE_BEDROCK_CONTENT_TYPE_GUARD` | 设为 `1` 可禁用拒绝意外 MIME 类型响应的 Bedrock content-type 防护。适用于网关返回非标准内容类型但响应体有效的情况（v2.1.208） |
| `CLAUDE_CODE_SKIP_FOUNDRY_AUTH` | 跳过 Foundry 的 Azure 认证（设 `1` 跳过） |
| `CLAUDE_CODE_SKIP_MANTLE_AUTH` | 跳过 Bedrock Mantle 的 AWS 认证（例如使用 LLM 网关时） |
| `CLAUDE_CODE_SKIP_VERTEX_AUTH` | 跳过 Vertex 的 Google 认证（设 `1` 跳过） |
| `CLAUDE_CODE_PROXY_RESOLVES_HOSTS` | 允许代理执行 DNS 解析 |
| `CLAUDE_CODE_API_KEY_HELPER_TTL_MS` | `apiKeyHelper` 的凭据刷新间隔（毫秒） |
| `CLAUDE_CODE_CLIENT_CERT` | mTLS 的客户端证书路径 |
| `CLAUDE_CODE_CLIENT_KEY` | mTLS 的客户端私钥路径 |
| `CLAUDE_CODE_CLIENT_KEY_PASSPHRASE` | 加密 mTLS 私钥的口令 |
| `CLAUDE_CODE_CERT_STORE` | TLS 连接 CA 证书来源的逗号分隔列表：`bundled`（Claude Code 自带的 Mozilla CA 集）和/或 `system`（操作系统信任库）。默认：`bundled,system`。系统信任库集成需要原生二进制发行版；在 Node.js 运行时上，无论此值如何都只使用 bundled 集（v2.1.101） |
| `CLAUDE_CODE_PLUGIN_GIT_TIMEOUT_MS` | 插件市场 git clone 超时（毫秒）（默认：120000） |
| `CLAUDE_CODE_PLUGIN_PREFER_HTTPS` | 设为 `1` 可在克隆 GitHub `owner/repo` 简写插件来源时走 HTTPS 而不是 SSH。适用于插件安装/更新与 `/plugin marketplace add`/`update`。适用于没有为 `github.com` 配置 SSH 密钥的 CI runner 或容器（v2.1.141） |
| `CLAUDE_CODE_PLUGIN_CACHE_DIR` | 覆盖插件根目录 |
| `CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL` | 跳过自动添加官方市场（设 `1` 禁用） |
| `CLAUDE_CODE_SYNC_PLUGIN_INSTALL` | 首次查询前等待插件安装完成（设 `1` 启用） |
| `CLAUDE_CODE_SYNC_PLUGIN_INSTALL_TIMEOUT_MS` | 同步插件安装的超时（毫秒） |
| `CLAUDE_CODE_SYNC_SKILLS` | 设为 `1` 可在首次查询前等待技能同步完成，确保会话开始前技能是最新的 |
| `CLAUDE_CODE_SYNC_SKILLS_INSTALL_TIMEOUT_MS` | 同步技能同步中安装阶段的超时（毫秒） |
| `CLAUDE_CODE_SYNC_SKILLS_WAIT_TIMEOUT_MS` | `CLAUDE_CODE_SYNC_SKILLS=1` 时等待全部技能同步完成的超时（毫秒） |
| `CLAUDE_CODE_PLUGIN_KEEP_MARKETPLACE_ON_FAILURE` | 设为 `1` 可在 `git pull` 失败时保留既有市场缓存，而不是清空后重新克隆。适用于重新克隆也会同样失败的离线或气隙环境 |
| `CLAUDE_CODE_ENABLE_BACKGROUND_PLUGIN_REFRESH` | 在后台安装完成后，于会话轮次边界刷新插件状态（设 `1` 启用）。不设置时，新装插件在下一个会话才生效 |
| `CLAUDE_CODE_HIDE_ACCOUNT_INFO` | 在 UI 中隐藏邮箱/组织信息*（官方文档未收录——未经验证）* |
| `CLAUDE_CODE_DISABLE_CRON` | 禁用定时/cron 任务（设 `1` 禁用） |
| `DISABLE_INSTALLATION_CHECKS` | 禁用安装警告 |
| `DISABLE_FEEDBACK_COMMAND` | 禁用 `/feedback` 命令。旧名称 `DISABLE_BUG_COMMAND` 也被接受 |
| `DISABLE_DOCTOR_COMMAND` | 隐藏 `/doctor` 命令（设 `1` 禁用） |
| `DISABLE_LOGIN_COMMAND` | 隐藏 `/login` 命令（设 `1` 禁用） |
| `DISABLE_LOGOUT_COMMAND` | 隐藏 `/logout` 命令（设 `1` 禁用） |
| `DISABLE_UPGRADE_COMMAND` | 隐藏 `/upgrade` 命令（设 `1` 禁用） |
| `DISABLE_EXTRA_USAGE_COMMAND` | 隐藏 `/extra-usage` 命令——该命令在 v2.1.144 改名为 `/usage-credits`，但此环境变量名不变（设 `1` 禁用） |
| `DISABLE_INSTALL_GITHUB_APP_COMMAND` | 隐藏 `/install-github-app` 命令（设 `1` 禁用） |
| `DISABLE_NON_ESSENTIAL_MODEL_CALLS` | 禁用点缀性文本与非必要的模型调用*（官方文档未收录——未经验证）* |
| `CLAUDE_CODE_DEBUG_LOGS_DIR` | 覆盖调试日志文件路径。尽管名字如此，这是文件路径而非目录。需要单独通过 `--debug`、`/debug` 或 `DEBUG` 环境变量启用调试模式；仅设置该变量不会开启日志。用 `--debug-file` 可同时启用调试模式并设置路径。默认：`~/.claude/debug/<session-id>.txt` |
| `CLAUDE_CODE_DEBUG_LOG_LEVEL` | 最低调试日志级别 |
| `CLAUDE_AUTO_BACKGROUND_TASKS` | 强制把长任务自动转入后台（设 `1` 启用） |
| `CLAUDE_CODE_DISABLE_LEGACY_MODEL_REMAP` | 阻止把 Opus 4.0/4.1 重映射到更新的模型（设 `1` 禁用） |
| `FALLBACK_FOR_ALL_PRIMARY_MODELS` | 为所有主模型触发回退模型，而不只是默认模型（设 `1` 启用） |
| `CCR_FORCE_BUNDLE` | 设为 `1` 可强制 `claude --remote` 在 GitHub 可访问时也打包并上传你的本地仓库。也可配置为仅启动时生效的变量——参见 [CLI 启动参数](/best-practice/claude-cli-startup-flags#环境变量) |
| `CLAUDE_CODE_GIT_BASH_PATH` | 仅限 Windows：Git Bash 可执行文件（`bash.exe`）路径。Git Bash 已安装但不在 PATH 中时使用 |
| `DISABLE_COST_WARNINGS` | 禁用成本警告消息 |
| `CLAUDE_CODE_SUBAGENT_MODEL` | 子代理的默认模型（如 `haiku`、`sonnet`）。**自 v2.1.238 起（破坏性变更）**：从覆盖改为默认——显式设置模型的 agent 定义与传入显式模型的子代理工具调用，现在优先于此变量 |
| `CLAUDE_CODE_FORWARD_SUBAGENT_TEXT` | 设为 `1` 可把子代理的流式文本输出实时转发给父会话。默认情况下，子代理输出会被缓冲到子代理完成。自 v2.1.219 起，转发也适用于深度 2+ 的嵌套子代理（v2.1.211） |
| `CLAUDE_CODE_SUBPROCESS_ENV_SCRUB` | 设为 `1` 可从子进程环境（Bash 工具、钩子、MCP stdio 服务器）剥离 Anthropic 与云提供方凭据。当子进程不应继承 API 密钥时用作纵深防御（v2.1.83） |
| `CLAUDE_CODE_SCRIPT_CAPS` | 当 `CLAUDE_CODE_SUBPROCESS_ENV_SCRUB` 设置时，限制特定脚本每次会话可被调用次数的 JSON 对象。键为与命令文本匹配的子串，值为整数调用上限。例如 `{"deploy.sh": 2}` 允许 `deploy.sh` 最多被调用两次。匹配基于子串；经 `xargs` 或 `find -exec` 的运行时扇出不会被检测到——这是纵深防御控制 |
| `CLAUDE_CODE_PERFORCE_MODE` | 设为 `1` 可启用 Perforce 感知的写保护。设置后，若目标文件缺少属主写位（Perforce 会在同步的文件上清除该位，直到 `p4 edit` 打开文件），Edit、Write 与 NotebookEdit 会失败并给出 `p4 edit <file>` 提示。防止 Claude Code 绕过 Perforce 变更跟踪（v2.1.98） |
| `CLAUDE_CODE_PROCESS_WRAPPER` | 在启动时包装 Claude Code 进程。指定包装器可执行文件与参数；Claude Code 作为最后一个参数追加。适用于性能分析工具、沙箱或追踪（如 `CLAUDE_CODE_PROCESS_WRAPPER="strace -e trace=file"`） |
| `CLAUDE_CODE_MAX_RETRIES` | 覆盖 API 请求重试次数（默认：10） |
| `CLAUDE_CODE_RETRY_WATCHDOG` | 把非容量类 API 错误的重试次数提高到 300。标准重试上限（`CLAUDE_CODE_MAX_RETRIES`，默认：10）对容量错误仍然适用（v2.1.199） |
| `CLAUDE_CODE_MAX_TOOL_USE_CONCURRENCY` | 并行只读工具数上限（默认：10） |
| `CLAUDE_CODE_MAX_WEB_SEARCHES_PER_SESSION` | 每个会话允许的最大网络搜索次数（默认：`200`）。防止长 agentic 会话中的工具滥用。自 v2.1.290 起，预算还会按 `CLAUDE_CODE_WEB_SEARCH_REFILLS_PER_HOUR` 的速率每小时回填 |
| `CLAUDE_CODE_MAX_SUBAGENTS_PER_SESSION` | 每个会话可派生的子代理数上限（默认：`200`）。防止深度嵌套的 agentic 工作流耗尽资源 |
| `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` | 并发运行的子代理数上限（默认：`20`）。限制并行的 agent 扇出；超出的 agent 排队，待槽位空闲后运行（v2.1.217） |
| `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` | 子代理的最大嵌套深度（自 v2.1.219 起默认：`3`）。处于深度上限的子代理不能再派生子代理（v2.1.217） |
| `CLAUDE_AGENT_SDK_DISABLE_BUILTIN_AGENTS` | SDK 模式下禁用内置子代理类型（设 `1` 禁用） |
| `CLAUDE_AGENT_SDK_MCP_NO_PREFIX` | SDK 模式下跳过 MCP 工具的 `mcp__<server>__` 前缀（设 `1` 启用） |
| `CLAUDE_ASYNC_AGENT_STALL_TIMEOUT_MS` | 后台子代理的停滞超时（毫秒）（默认：600000，即 10 分钟）。子代理在该时长内没有输出即被终止 |
| `MCP_CONNECTION_NONBLOCKING` | 在 `-p` 模式下设为 `true` 可完全跳过 MCP 连接等待。把 `--mcp-config` 服务器连接限制在 5 秒内，而不是阻塞在最慢的服务器上 |
| `CLAUDE_CODE_MCP_AUTO_BACKGROUND_MS` | 慢速 MCP 工具调用自动转入后台的时长（毫秒）（默认：`120000`，即 2 分钟）。超过该阈值的 MCP 调用会在后台继续运行，不阻塞 agent 轮次 |
| `CLAUDE_CODE_MCP_TOOL_IDLE_TIMEOUT` | MCP 工具调用的空闲超时（毫秒）。工具调用在该窗口内没有流式响应即被取消。适用于网关或 MCP 服务器静默挂起的情况——不同于 `MCP_TOOL_TIMEOUT`（总挂钟时间限制）（v2.1.187） |
| `CLAUDE_CODE_SESSIONEND_HOOKS_TIMEOUT_MS` | SessionEnd 钩子超时（毫秒）（取代硬编码的 1.5 秒上限） |
| `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` | Stop 钩子阻止会话结束的最大次数（默认：`8`）。达到该次数后，无论钩子退出码如何会话都会结束 |
| `CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY` | 禁用反馈调查提示（设 `1` 禁用） |
| `CLAUDE_CODE_ENABLE_FEEDBACK_SURVEY_FOR_OTEL` | 设为 `1` 可在发往 Anthropic 的非必要流量被封锁时，把会话质量调查路由到你自己的 OpenTelemetry 收集器。调查评分只作为 OTEL 事件发送到你配置的收集器——不会向 Anthropic 发送任何调查数据。在设置了 `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`、`DISABLE_TELEMETRY` 或 `DO_NOT_TRACK` 时适用；否则无效。`CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY` 与组织的产品反馈策略优先（v2.1.136） |
| `CLAUDE_CODE_DISABLE_TERMINAL_TITLE` | 禁用终端标题更新（设 `1` 禁用） |
| `CLAUDE_CODE_TMUX_TRUECOLOR` | 设为 `1` 可允许 tmux 内的 24 位真彩输出。默认情况下，设置 `$TMUX` 时 Claude Code 会限制在 256 色，因为 tmux 在未配置时不会透传真彩转义序列。请先在 `~/.tmux.conf` 中加入 `set -ga terminal-overrides ',*:Tc'` 再设置此项 |
| `CLAUDE_CODE_NO_FLICKER` | 设为 `1` 可启用无闪烁的备用屏渲染。消除全屏重绘时的视觉闪烁（v2.1.88） |
| `CLAUDE_CODE_ALT_SCREEN_FULL_REPAINT` | 设为 `1` 可在全屏渲染时每帧重绘整个屏幕。当部分重绘在特殊终端模拟器中产生视觉伪影时使用 |
| `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN` | 设为 `1` 可禁用全屏渲染，改用经典主屏渲染器。对话保留在终端原生回滚缓冲区中，`Cmd+f` 与 tmux copy mode 照常可用。优先于 `CLAUDE_CODE_NO_FLICKER` 与 `tui` 设置。也可以用 `/tui default` 切换（v2.1.132） |
| `CLAUDE_CODE_FORCE_SYNC_OUTPUT` | 设为 `1` 可在终端支持但未被自动检测到时，强制启用 DEC private mode 2026 同步输出。适用于实现了 BSU/ESU 但不响应能力探测的模拟器（如 Emacs `eat`）。在 tmux 下无效（v2.1.129） |
| `CLAUDE_CODE_SCROLL_SPEED` | 全屏渲染的鼠标滚轮滚动倍率。调大滚动更快，调小控制更精细 |
| `CLAUDE_CODE_DISABLE_VIRTUAL_SCROLL` | 设为 `1` 可禁用全屏渲染中的虚拟滚动，转而渲染转录中的每条消息。当全屏模式滚动时消息应出现的位置显示空白区域时使用 |
| `CLAUDE_CODE_DISABLE_MOUSE` | 设为 `1` 可禁用全屏渲染中的鼠标跟踪。鼠标事件干扰终端复用器或辅助功能工具时有用 |
| `CLAUDE_CODE_DISABLE_MOUSE_CLICKS` | 设为 `1` 可禁用全屏渲染中的鼠标点击交互，同时保留滚轮滚动。把"点击事件抑制"与"完全禁用鼠标跟踪"（`CLAUDE_CODE_DISABLE_MOUSE`）区分开。终端选择或外部辅助功能工具与应用内鼠标点击冲突时有用 |
| `CLAUDE_CODE_HIDE_CWD` | 设为 `1` 可在 Claude Code 启动 logo 横幅中隐藏当前工作目录。适用于 cwd 路径会泄露主机或项目布局信息的录屏、演示或共享会话（v2.1.119） |
| `CLAUDE_CODE_ACCESSIBILITY` | 设为 `1` 可为屏幕阅读器与辅助功能工具保留原生终端光标 |
| `CLAUDE_AX_SCREEN_READER` | 设为 `1` 可渲染对屏幕阅读器友好的输出：不带装饰性边框或动画的扁平文本。设为 `0` 可强制关闭屏幕阅读器模式，即使 `axScreenReader` 设置为 `true`。`--ax-screen-reader` CLI 参数优先（v2.1.181+） |
| `CLAUDE_CODE_NATIVE_CURSOR` | 设为 `1` 可在输入光标位置显示终端自身的光标，而不是 Claude Code 的自定义光标字符 |
| `CLAUDE_CODE_SYNTAX_HIGHLIGHT` | 设为 `0` 可禁用 diff 输出中的语法高亮 |
| `CLAUDE_CODE_IDE_SKIP_AUTO_INSTALL` | 跳过自动安装 IDE 扩展（设 `1` 跳过） |
| `CLAUDE_CODE_AUTO_CONNECT_IDE` | 覆盖自动连接 IDE 的行为 |
| `CLAUDE_CODE_IDE_HOST_OVERRIDE` | 覆盖连接用的 IDE 主机地址 |
| `CLAUDE_CODE_IDE_SKIP_VALID_CHECK` | 跳过 IDE 锁文件校验（设 `1` 跳过） |
| `CLAUDE_CODE_OTEL_HEADERS_HELPER_DEBOUNCE_MS` | OTel 请求头辅助脚本的防抖间隔（毫秒） |
| `CLAUDE_CODE_OTEL_FLUSH_TIMEOUT_MS` | OpenTelemetry 刷新的超时（毫秒） |
| `CLAUDE_CODE_OTEL_SHUTDOWN_TIMEOUT_MS` | OpenTelemetry 关闭的超时（毫秒） |
| `CLAUDE_ENABLE_BYTE_WATCHDOG` | 设为 `1` 强制启用字节级流式空闲看门狗，设为 `0` 强制禁用。未设置时，Anthropic API 连接默认启用。字节看门狗在线路上 `CLAUDE_STREAM_IDLE_TIMEOUT_MS` 设定的时长内无字节到达时中止连接（最小 5 分钟），独立于事件级看门狗 |
| `CLAUDE_ENABLE_BYTE_WATCHDOG_BEDROCK` | 设为 `1` 专门为 Bedrock 连接启用字节级流式空闲看门狗。默认情况下字节看门狗在 Bedrock 上不生效。与 `CLAUDE_STREAM_IDLE_TIMEOUT_MS` 搭配配置超时 |
| `CLAUDE_STREAM_IDLE_TIMEOUT_MS` | 流式空闲看门狗的超时（毫秒）。有两个看门狗：**字节级**（默认且最小 `300000`，即 5 分钟，无字节到达即中止）与**事件级**（默认 `90000`，即 90 秒，无最小值，无 SSE 事件到达即中止）。字节看门狗在 Anthropic API 连接上默认启用；通过 `CLAUDE_ENABLE_BYTE_WATCHDOG` 控制。长时间运行的工具或慢速网络导致过早超时错误时，可调大事件超时 |
| `OTEL_LOG_TOOL_DETAILS` | 设为 `1` 可在 OpenTelemetry 事件中包含 `tool_parameters`。出于隐私默认省略（v2.1.85） |
| `CLAUDE_CODE_OTEL_CONTENT_MAX_LENGTH` | OpenTelemetry 事件负载的最大内容长度（字节）（默认：`61440`，即 60 KB）。在把大体积的工具输入、输出或消息体作为 OTel 事件发出前截断，防止负载过大 |
| `OTEL_LOG_RAW_API_BODIES` | 设为 `1` 可把完整的 API 请求与响应体作为 OpenTelemetry 日志事件发出。出于隐私与负载大小默认省略。在网关或代理处调试时有用 |
| `OTEL_RESOURCE_ATTRIBUTES` | 以逗号分隔的 `key=value` 对，作为资源属性附加到 Claude Code 发出的所有 OpenTelemetry 指标数据点上。用于附加环境或部署标签（如 `environment=production,team=platform`），显示在每条指标上便于在收集器中过滤（v2.1.162） |
| `OTEL_LOG_USER_PROMPTS` | 设为 `1` 可在 OpenTelemetry LLM 请求 span 中包含 `user_system_prompt` 字段。出于隐私默认省略——用户提示词可能包含敏感数据，只有在你控制 OTel 收集器且有相应策略时才选择加入 |
| `OTEL_LOG_ASSISTANT_RESPONSES` | 设为 `1` 可在 OpenTelemetry 日志事件中包含模型回复文本。出于隐私与负载大小默认省略。仅在你控制 OTel 收集器且有处理模型输出的策略时使用 |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | 用于指标与日志的 OpenTelemetry 收集器端点 URL。参见[监控](https://code.claude.com/docs/en/monitoring-usage) |
| `OTEL_EXPORTER_OTLP_HEADERS` | OpenTelemetry 导出器请求头（`Name=Value` 格式，逗号分隔），用于向收集器认证 |
| `OTEL_LOG_TOOL_CONTENT` | 设为 `1` 可把完整的工具输入与输出作为 OpenTelemetry 日志事件发出。出于隐私默认省略 |
| `OTEL_METRICS_EXPORTER` | OpenTelemetry 指标导出器类型（如 `otlp`）。参见[监控](https://code.claude.com/docs/en/monitoring-usage) |
| `OTEL_TRACES_EXPORTER` | OpenTelemetry trace 导出器类型（如 `otlp`）。参见[监控](https://code.claude.com/docs/en/monitoring-usage) |
| `OTEL_METRICS_INCLUDE_ENTRYPOINT` | 设为 `1` 可把会话入口点（如交互式、`-p`、SDK）作为标签加入所有 OpenTelemetry 指标数据点。便于按 Claude Code 的调用方式拆分指标（v2.1.161） |
| `OTEL_ATTRIBUTE_VALUE_LENGTH_LIMIT` | OpenTelemetry 属性值的最大长度（字节）。超过限制的属性值会被截断。在发出含大属性值的 span 时，用它限制内存与负载大小 |
| `OTEL_METRICS_INCLUDE_ACCOUNT_UUID` | 设为 `1` 可把认证账户 UUID 作为标签加入所有 OpenTelemetry 指标数据点 |
| `OTEL_METRICS_INCLUDE_SESSION_ID` | 设为 `1` 可把会话 ID 作为标签加入所有 OpenTelemetry 指标数据点 |
| `OTEL_METRICS_INCLUDE_VERSION` | 设为 `1` 可把 Claude Code 版本作为标签加入所有 OpenTelemetry 指标数据点 |
| `OTEL_METRICS_INCLUDE_RESOURCE_ATTRIBUTES` | 设为 `1` 可把 `OTEL_RESOURCE_ATTRIBUTES` 的键值对提升为每个指标数据点上的维度 |
| `CLAUDE_CODE_OTEL_DIAG_STDERR` | 设为 `1` 可把 OpenTelemetry SDK 诊断输出到 stderr。用于排查收集器连接或导出器配置问题 |
| `CLAUDE_CODE_FORK_SUBAGENT` | fork 子代理**默认启用**。设为 `0` 可禁用 fork 子代理。fork 子代理在隔离的子进程中运行，而不是共享主 agent 的上下文 |
| `CLAUDE_CODE_MCP_SERVER_NAME` | MCP 服务器名，作为环境变量传给 `headersHelper` 脚本，使其能生成服务器特定的认证请求头*（见于 v2.1.85 更新日志，尚未列入官方 env-vars 页）* |
| `CLAUDE_CODE_MCP_SERVER_URL` | MCP 服务器 URL，与 `CLAUDE_CODE_MCP_SERVER_NAME` 一起作为环境变量传给 `headersHelper` 脚本*（见于 v2.1.85 更新日志，尚未列入官方 env-vars 页）* |
| `ANTHROPIC_DEFAULT_OPUS_MODEL` | 覆盖 Opus 模型别名（如 `claude-opus-4-6[1m]`） |
| `ANTHROPIC_DEFAULT_OPUS_MODEL_NAME` | 在 Bedrock/Vertex/Foundry 上使用固定模型时，自定义 `/model` 选择器中 Opus 条目的标签。默认为模型 ID |
| `ANTHROPIC_DEFAULT_OPUS_MODEL_DESCRIPTION` | 自定义 `/model` 选择器中 Opus 条目的描述。默认为 `Custom model (<model-id>)` |
| `ANTHROPIC_DEFAULT_OPUS_MODEL_SUPPORTED_CAPABILITIES` | 覆盖固定 Opus 模型的能力检测。逗号分隔的取值（如 `effort,thinking`）。当固定模型支持自动检测无法确认的特性时必填 |
| `ANTHROPIC_DEFAULT_SONNET_MODEL` | 覆盖 Sonnet 模型别名（如 `claude-sonnet-4-6`） |
| `ANTHROPIC_DEFAULT_SONNET_MODEL_NAME` | 在 Bedrock/Vertex/Foundry 上使用固定模型时，自定义 `/model` 选择器中 Sonnet 条目的标签。默认为模型 ID |
| `ANTHROPIC_DEFAULT_SONNET_MODEL_DESCRIPTION` | 自定义 `/model` 选择器中 Sonnet 条目的描述。默认为 `Custom model (<model-id>)` |
| `ANTHROPIC_DEFAULT_SONNET_MODEL_SUPPORTED_CAPABILITIES` | 覆盖固定 Sonnet 模型的能力检测。逗号分隔的取值（如 `effort,thinking`）。当固定模型支持自动检测无法确认的特性时必填 |
| `ANTHROPIC_DEFAULT_FABLE_MODEL` | 覆盖 Fable 模型别名（如 `claude-fable-5`） |
| `ANTHROPIC_DEFAULT_FABLE_MODEL_NAME` | 在 Bedrock/Vertex/Foundry 上使用固定模型时，自定义 `/model` 选择器中 Fable 条目的标签。默认为模型 ID |
| `ANTHROPIC_DEFAULT_FABLE_MODEL_DESCRIPTION` | 自定义 `/model` 选择器中 Fable 条目的描述。默认为 `Custom model (<model-id>)` |
| `ANTHROPIC_DEFAULT_FABLE_MODEL_SUPPORTED_CAPABILITIES` | 覆盖固定 Fable 模型的能力检测。逗号分隔的取值（如 `effort,thinking`）。当固定模型支持自动检测无法确认的特性时必填 |
| `MAX_THINKING_TOKENS` | 每次回复的最大扩展思考 token 数。设为 `0` 可在 Anthropic API 上完全禁用扩展思考（等价于 `--thinking disabled`）。仅在使用固定思考预算时适用——在自适应思考模型（Opus 4.7+）上，改由努力程度控制思考深度 |
| `CLAUDE_CODE_AUTO_COMPACT_WINDOW` | 设置自动压缩计算所用的上下文容量（token）。默认为模型的上下文窗口（标准 200K，扩展上下文模型为 1M）。在 1M 模型上设一个较低值（如 `500000`）可让压缩把它当作 500K。上限为实际上下文窗口。`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` 会以该值的百分比应用。设置后会把压缩阈值与状态栏的 `used_percentage` 解耦 |
| `DISABLE_AUTO_COMPACT` | 禁用自动上下文压缩（设 `1` 禁用）。手动 `/compact` 仍可用 |
| `DISABLE_COMPACT` | 禁用全部压缩——自动与手动（设 `1` 禁用） |
| `CLAUDE_CODE_ENABLE_PROMPT_SUGGESTION` | 启用提示词建议 |
| `CLAUDE_CODE_PLAN_MODE_REQUIRED` | 会话强制要求计划模式 |
| `CLAUDE_CODE_TEAM_NAME` | 智能体团队的团队名 |
| `CLAUDE_CODE_TASK_LIST_ID` | 任务集成的任务列表 ID |
| `CLAUDE_ENV_FILE` | 自定义环境文件路径 |
| `FORCE_AUTOUPDATE_PLUGINS` | 强制插件自动更新（设 `1` 启用） |
| `HTTP_PROXY` | 网络请求的 HTTP 代理 URL |
| `HTTPS_PROXY` | 网络请求的 HTTPS 代理 URL |
| `NO_PROXY` | 绕过代理的主机的逗号分隔列表 |
| `MCP_TOOL_TIMEOUT` | MCP 工具执行超时（毫秒） |
| `MCP_CLIENT_SECRET` | MCP OAuth 客户端密钥 |
| `MCP_OAUTH_CALLBACK_PORT` | MCP OAuth 回调端口 |
| `IS_DEMO` | 启用演示模式 |
| `SLASH_COMMAND_TOOL_CHAR_BUDGET` | 斜杠命令工具输出的字符预算 |
| `TASK_MAX_OUTPUT_LENGTH` | 后台任务结果的最大输出长度（字节）。超限的结果会被截断 |
| `MAX_STRUCTURED_OUTPUT_RETRIES` | 结构化输出（受 schema 约束的工具调用）校验失败时的最大重试次数。默认：`3` |
| `DEBUG` | 设为 `claude:*` 或其他调试命名空间以启用详细调试日志。对多数用途等价于 `--debug` 参数 |
| `FORCE_HYPERLINK` | 设为 `1` 可强制 OSC 8 超链接渲染，即使终端未显式声明支持。设为 `0`、`false`、`no` 或 `off` 可禁用超链接，即使终端支持（v2.1.314） |
| `DISABLE_GROWTHBOOK` | 设为 `1` 可禁用 GrowthBook 功能开关客户端，阻止对功能开关 CDN 的出站调用。适用于气隙或防火墙受限环境 |
| `DISABLE_PROMPT_CACHING_FABLE` | 设为 `1` 可专门禁用 Fable 模型请求的提示词缓存 |
| `CLAUDE_CODE_FORCE_STRIKETHROUGH` | 设为 `1` 可强制启用 diff 输出中删除行的删除线渲染，即使终端未确认支持 |
| `CLAUDE_DISABLE_ADOPT` | 设为 `1` 可阻止 Claude Code 收养可能正在同一终端运行的既有 `claude` 进程。用于进程收养会导致意外行为的环境 |
| `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS` | 等待后台任务产生输出的最长时间（毫秒），超过后打印等待指示。控制 Claude Code 在告知用户后台任务仍在运行之前静默等待多久 |
| `CLAUDE_CODE_TEAM_TEARDOWN_PARK_TIMEOUT_MS` | 智能体团队在停放队友时拆除（teardown）的超时（毫秒）。控制队长在继续之前等待团队成员完成拆除的时长 |
| `CLAUDE_CODE_SIMPLE_SYSTEM_PROMPT` | 覆盖系统提示词长度模式。`1` 强制使用较短/精简的系统提示词；`0`、`false`、`no` 或 `off` 强制使用完整系统提示词。未设置时，根据会话类型自动选择提示词长度（v2.1.312） |
| `CLAUDE_CODE_ENABLE_APPEND_SUBAGENT_PROMPT` | 设为 `1` 可把父级的系统提示词追加到每个子代理的系统提示词之后。未设置时，子代理只收到自己的提示词 |
| `CLAUDE_CODE_SKIP_FAST_MODE_ORG_CHECK` | 设为 `1` 可跳过判定 fast mode 是否可用的组织级检查。适用于组织状态端点不可达、且 fast mode 应始终视为可用的环境 |
| `CLAUDE_CODE_USE_ANTHROPIC_AWS` | 设为 `1` 可让 API 请求使用 AWS 上的 Claude Platform。需要 `ANTHROPIC_AWS_API_KEY` 与 `ANTHROPIC_AWS_WORKSPACE_ID` |
| `CLAUDE_CODE_SKIP_ANTHROPIC_AWS_AUTH` | 设为 `1` 可在使用 AWS 上的 Claude Platform 时跳过认证。适用于凭据由外部注入的环境 |
| `CLAUDE_CODE_SKIP_AWS_CRED_CACHE` | 设为 `1` 可禁用 AWS 凭据缓存。强制每次请求都重新解析凭据。凭据频繁轮换时有用 |
| `CLAUDE_CODE_USE_NATIVE_FILE_SEARCH` | 设为 `1` 可让 macOS（Spotlight/mdfind）与 Windows（Windows Search）上的 Glob 工具使用操作系统原生文件搜索，而不是内置搜索。在配置了原生索引的大型仓库上可能更快 |
| `VERTEX_REGION_CLAUDE_3_5_HAIKU` | Claude 3.5 Haiku 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_3_5_SONNET` | Claude 3.5 Sonnet 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_3_7_SONNET` | Claude 3.7 Sonnet 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_0_OPUS` | Claude 4.0 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_0_SONNET` | Claude 4.0 Sonnet 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_1_OPUS` | Claude 4.1 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_5_OPUS` | Claude 4.5 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_5_SONNET` | Claude 4.5 Sonnet 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_6_OPUS` | Claude 4.6 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_6_SONNET` | Claude 4.6 Sonnet 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_7_OPUS` | Claude 4.7 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_8_OPUS` | Claude 4.8 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_5_OPUS` | Claude 5 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_5_SONNET` | Claude 5 Sonnet 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_FABLE_5` | Claude Fable 5 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_FABLE_5_1` | Claude Fable 5.1 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_FABLE_5_2` | Claude Fable 5.2 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_5_5_OPUS` | Claude Opus 5.5 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_5_5_SONNET` | Claude Sonnet 5.5 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_HAIKU_5_5` | Claude Haiku 5.5 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_HAIKU_4_5` | Claude Haiku 4.5 的 Vertex AI 区域覆盖 |
| `CLAUDE_BYTE_STREAM_IDLE_TIMEOUT_MS` | 字节级流式空闲看门狗中止卡住连接前的超时（毫秒）。在 `CLAUDE_ENABLE_BYTE_WATCHDOG` 激活时适用。最小：300,000（5 分钟） |
| `CLAUDE_CODE_DISABLE_ADMIN_ENV_UNION` | 设为 `1` 可禁用 `env` 跨多个管理员控制托管来源的按键并集行为。设置后，仅使用胜出托管来源的 `env` 块（v2.1.223） |
| `CLAUDE_CODE_ENABLE_OPUS_4_7_FAST_MODE` | **已在 v2.1.142 移除**：此前用于在 Opus 4.7 上启用 fast mode。该环境变量现在无任何效果 |
| `MCP_DISCOVERY_CACHE` | MCP 服务器发现结果的本地缓存文件路径。设置后，Claude Code 从该文件读取发现结果，而不是在启动时查询发现端点，降低 MCP 服务器较多环境中的延迟 |
| `USE_BUILTIN_RIPGREP` | 设为 `0` 可让 Grep 工具使用系统的 `rg` 二进制而不是 Claude Code 捆绑的 ripgrep。默认使用捆绑的二进制。也可配置为仅启动时生效的变量——参见 [CLI 启动参数](/best-practice/claude-cli-startup-flags#环境变量) |
| `ANTHROPIC_BEDROCK_REGION_PREFIX` | Bedrock 跨区域 inference profile ID 的区域前缀。设置后，Claude Code 会把该值前置到 Bedrock 模型 ID，自动构造跨区域 inference profile ARN（v2.1.224） |
| `ANTHROPIC_DEFAULT_MODEL` | 在任何设置文件都未设置 `model` 键时应用的默认模型名。与始终覆盖模型的 `ANTHROPIC_MODEL` 不同，该变量只在没有任何设置文件指定模型时作为最后手段生效（v2.1.236+） |
| `CLAUDE_CODE_PROJECT_DIR_NAME` | 会话转录目录名中使用的当前项目短显示名。设置后，覆盖转录路径中自动派生的项目名（通常是仓库或目录名）。多个项目共用一个目录名时有用（v2.1.234+） |
| `CLAUDE_CODE_TOOL_MEMORY_LIMIT` | Linux 上沙箱化工具进程的内存上限（由 cgroup 强制）。防止失控的构建耗尽所有可用内存。接受字节数或人类可读大小（如 `"2G"`）。仅在 Linux 沙箱激活时强制（v2.1.233） |
| `CLAUDE_CODE_WEBFETCH_CACHE_TTL_MS` | WebFetch 响应的缓存 TTL（毫秒）。默认：`900000`（15 分钟）。设置后，抓取的页面按该时长缓存。设为 `0` 保持默认——**不会**禁用缓存（v2.1.233） |
| `CLAUDE_CODE_ENABLE_TODO_TOOLS` | 设为 `1` 可在所有模型上提供任务跟踪工具（`TodoWrite`/`TodoRead`/`TodoDone`），包括通常不提供它们的模型。这些是旧版工具；默认任务工具是 `TaskCreate`/`TaskUpdate`/`TaskGet`（v2.1.234） |
| `CLAUDE_CODE_WORKFLOW_PREFIX_STAGGER_MS` | 动态工作流中启动同前缀 agent 之间的错峰延迟（毫秒）。多个 agent 共享同一标签前缀时，该延迟可避免同时启动压垮下游服务。默认：`0`（不错峰）（v2.1.229） |
| `CLAUDE_CODE_DISABLE_STRUCTURED_OUTPUTS` | 设为 `1` 可禁用模型响应的结构化输出格式。在与不支持结构化输出特性的旧模型版本或自定义 API 代理搭配时可能提升兼容性（v2.1.288） |
| `CLAUDE_CODE_WEB_SEARCH_REFILLS_PER_HOUR` | 每小时 WebSearch 预算回填次数（默认：`100`）。控制回填预算的恢复速率。需要 v2.1.290+ |
| `CLAUDE_CODE_OVERLOADED_RETRY_BASE_DELAY_MS` | API 返回过载错误时首次重试的基础延迟（毫秒）。后续重试在该基础上指数退避（v2.1.292） |
| `CLAUDE_CODE_OVERLOADED_RETRY_MAX_DELAY_MS` | 过载错误重试的最大延迟上限（毫秒）。防止指数退避无限增长（v2.1.296） |
| `CLAUDE_CODE_RETRY_WATCHDOG_MAX_WAIT_MS` | 重试看门狗在放弃卡住的请求前的最长总等待时间（毫秒）。防止重试无限挂起（v2.1.295） |
| `CLAUDE_CODE_WORKFLOW_SUBAGENT_MODEL` | 专门覆盖工作流子代理使用的模型。对动态工作流内启动的 agent，优先于 `CLAUDE_CODE_SUBAGENT_MODEL`。接受模型别名或完整 ID（v2.1.296） |
| `MCP_PROTOCOL_NEGOTIATION` | 控制 MCP 协议版本协商。设为 `"legacy"` 可让 stdio MCP 服务器与连接器退出 2026-07-28 协议版本（自 v2.1.292 起默认协商）。（v2.1.292） |
| `CLAUDE_CODE_DISABLE_FILE_MENTIONS` | 设为 `1` 可禁用基于 Claude 在一轮中引用的内容浮现相关文件建议的文件提及系统。设置后，UI 中不再出现文件建议（v2.1.299） |
| `CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS` | 空闲触发自动压缩的最小 token 数阈值。只有对话超过该 token 数时，空闲计时器触发的自动压缩才会执行。默认：`0`（空闲限制触发时总是压缩）。与 `idleCompaction` 设置键配合使用（v2.1.299） |
| `CLAUDE_CODE_RETRY_WATCHDOG_MAX_USAGE_LIMIT_WAIT_MS` | 重试触及用量限制的请求时，放弃前的最长总等待时间（毫秒）。防止持续的用量限制节流期间无限等待（v2.1.301） |
| `CLAUDE_CODE_AUTO_MODE_MODEL` | 自动化/非交互模式（如 GitHub Actions、CI）使用的模型。设置后，覆盖无头会话的已配置模型。接受模型别名或完整模型 ID（v2.1.302） |
| `CLAUDE_CODE_RETRY_WATCHDOG_USAGE_LIMIT_RECHECK_MS` | 重试看门狗中用量限制复查轮询的间隔（毫秒）。控制 Claude Code 轮询用量限制配额是否已刷新的频率（v2.1.305） |
| `CLAUDE_CODE_DISABLE_REFUSAL_FALLBACK` | 设为 `1` 可禁用检测到模型拒答时的自动回退行为。设置后，拒答直接呈现给用户，而不是触发修改提示词后的重试（v2.1.312） |
| `CLAUDE_CODE_MODEL_CATALOG` | 本地 JSON 文件路径，定义自定义模型目录，覆盖或扩展内置模型列表。可添加默认目录中尚不存在的专有或预览模型（v2.1.311） |
| `CLAUDE_CODE_DISABLE_LOOPED_CROSS_CERT_DROP` | 设为 `1` 可禁用循环/长时会话中的自动交叉证书颁发机构证书下发行为。让 CA 证书在上下文重置后保持有效（v2.1.316） |
| `CLAUDE_CODE_DISABLE_ULTRATHINK` | 设为 `1` 可禁用 ultrathink 扩展推理预算，即使支持它的模型处于活动状态且本应应用该预算（v2.1.316） |
| `CLAUDE_CODE_SUBAGENT_EFFORT` | 通过 Agent 工具启动的子代理的默认努力程度。接受努力档位别名：`low`、`medium`、`high`、`xhigh`、`max`。设置后，为所有派生的子代理覆盖会话努力程度，除非 agent 定义指定了自己的 `effort` 字段（v2.1.316） |
| `CLAUDE_CODE_DISABLE_NESTED_SESSION_ID` | 设为 `1` 可阻止 Claude Code 把父会话 ID 传播到嵌套/子代理会话。设置后，每个子代理生成自己独立的会话 ID，而不是继承父级的（v2.1.317） |
| `CLAUDE_CODE_AUTO_MODE_SERVER` | 自动化模式 API 请求的服务器端点 URL。与 `CLAUDE_CODE_AUTO_MODE_MODEL` 同时设置时，把非交互/CI 会话路由到该端点，而不是默认 Anthropic API 端点（v2.1.319） |
| `CLAUDE_CODE_DISABLE_FEATURE_FLAGS` | 设为 `1` 可禁用功能开关客户端，阻止对功能开关 CDN 的出站调用。取代 `DISABLE_GROWTHBOOK`（后者为向后兼容继续可用）。适用于气隙或防火墙受限环境（v2.1.319） |
| `CLAUDE_CODE_DISABLE_MCP_TASK_BACKGROUND` | 设为 `1` 可禁用 MCP 任务操作的后台执行。强制 MCP 任务工具调用同步运行（v2.1.319） |
| `CLAUDE_CODE_DISABLE_MCP_TASKS` | 设为 `1` 可完全禁用 MCP 任务子系统。设置后，与任务相关的 MCP 工具不可用（v2.1.319） |
| `CLAUDE_CODE_LOOP_KEEPALIVE` | `/loop` 会话的保活间隔（毫秒）。发送心跳信号，防止长时间运行的循环迭代在具备空闲检测的代理或负载均衡器上超时（v2.1.319） |
| `CLAUDE_CODE_PLUGIN_DIR_WATCH` | 设为 `1` 可启用插件目录的文件系统监视。激活后，Claude Code 在运行时即可检测到插件文件的新增或移除，无需重启（v2.1.321） |
| `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` | 强制所有子代理使用特定模型，同时覆盖其 agent 定义的 `model` 字段与 `CLAUDE_CODE_SUBAGENT_MODEL`。接受模型别名或完整模型 ID。在测试或成本管理期间把一批子代理固定到单一模型时使用 |

---

## 实用命令

| 命令 | 说明 |
|---------|-------------|
| `/model` | 切换模型并调整努力程度。保存为持久默认值；按 `s` 可仅应用于当前会话 |
| `/effort` | 直接设置努力程度：`low`、`medium`、`high`、`xhigh`（Fable 5、Opus 5、Sonnet 5、Opus 4.7、4.8）、`max`（仅限会话；所有支持努力程度的模型可用）或 `ultracode`（仅限会话；启用 ultracode 工作流，v2.1.203+）（v2.1.76+） |
| `/config` | 交互式配置 UI；也接受 `key=value` 语法进行基于提示的设置：`/config model=sonnet`（v2.1.181） |
| `/autocompact` | 以 token 为单位设置自动压缩窗口大小。会把 `autoCompactWindow` 写入用户设置。每会话可用 `--autocompact <tokens>` CLI 参数达到同样效果（v2.1.221+） |
| `/memory` | 查看/编辑所有记忆文件 |
| `/agents` | 管理子代理 |
| `/mcp` | 管理 MCP 服务器 |
| `/hooks` | 查看已配置的钩子 |
| `/plugin` | 管理插件 |
| `claude plugin tag` | 在市场中为插件版本打标签以便分发。在市场仓库中运行，需提供插件名与版本（v2.1.118） |
| `claude plugin prune` | 移除其市场来源已不存在的插件（如市场被删除或 `extraKnownMarketplaces` 条目被移除）。清理本地缓存并禁用孤儿插件（v2.1.121） |
| `claude plugin details <plugin>` | 显示插件的组件清单（命令、agent、技能、钩子）及其带来的每会话上下文 token 开销。在托管环境中启用插件前审计 token 开支时有用（v2.1.139） |
| `/keybindings` | 配置自定义键盘快捷键 |
| `/skills` | 查看并管理技能 |
| `/permissions` | 查看并管理权限规则 |
| `/usage-credits` | 查看剩余用量额度与限额。v2.1.144 由 `/extra-usage` 改名（旧名仍可用） |
| `claude gateway` | 管理组织托管部署的 Claude Gateway 连接。需要在托管设置中设置 `forceLoginMethod: "gateway"`（v2.1.195） |
| `claude auto-mode reset` | 重置当前会话的自动模式分类。会请求确认；传 `--yes` 可跳过提示（v2.1.212） |
| `/fork` | 把当前会话上下文分叉为新的隔离子代理会话（v2.1.212） |
| `/subtask` | 在独立上下文中启动隔离子任务。子任务独立运行，完成后返回结果（v2.1.212） |
| `claude doctor` / `/doctor` | 诊断配置问题 |
| `--debug` | 调试模式，含钩子执行细节 |

---

## 快速参考：完整示例

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "model": "sonnet",
  "advisorModel": "opus",
  "agent": "code-reviewer",
  "language": "english",
  "cleanupPeriodDays": 30,
  "autoUpdatesChannel": "stable",
  "alwaysThinkingEnabled": false,
  "showThinkingSummaries": true,
  "viewMode": "default",
  "tui": "fullscreen",
  "awaySummaryEnabled": false,
  "includeGitInstructions": true,
  "defaultShell": "bash",
  "plansDirectory": "./plans",
  "claudeMdExcludes": ["**/vendor/**/CLAUDE.md"],
  "effortLevel": "high",
  "autoCompactWindow": 800000,
  "skillListingMaxDescChars": 1536,
  "skillListingBudgetFraction": 0.01,
  "disableAgentView": false,
  "disableWorkflows": false,
  "workflowKeywordTriggerEnabled": true,
  "workflowSizeGuideline": "medium",
  "syntaxHighlightingDisabled": false,
  "emojiCompletionEnabled": true,

  "worktree": {
    "symlinkDirectories": ["node_modules"],
    "sparsePaths": ["packages/my-app", "shared/utils"],
    "baseRef": "fresh",
    "bgIsolation": "worktree"
  },

  "skillOverrides": {
    "legacy-context": "name-only",
    "deploy": "off"
  },

  "modelOverrides": {
    "claude-opus-4-6": "arn:aws:bedrock:us-east-1:123456789:inference-profile/anthropic.claude-opus-4-6-v1:0"
  },

  "autoMode": {
    "classifyAllShell": false,
    "environment": [
      "Source control: github.example.com/acme-corp and all repos under it",
      "Trusted internal domains: *.internal.example.com"
    ],
    "soft_deny": ["$defaults", "Never run terraform apply"],
    "hard_deny": ["Never run rm -rf on directories outside the project"]
  },

  "permissions": {
    "allow": [
      "Edit(*)",
      "Bash(npm run *)",
      "Bash(git *)",
      "WebFetch(domain:*)",
      "mcp__memory__*",
      "Agent(*)"
    ],
    "deny": [
      "Read(.env)",
      "Read(./secrets/**)"
    ],
    "additionalDirectories": ["../shared/"],
    "defaultMode": "acceptEdits"
  },

  "enableAllProjectMcpServers": true,

  "sshConfigs": [
    {
      "id": "dev-vm",
      "name": "Dev VM",
      "sshHost": "user@dev.example.com"
    }
  ],

  "sandbox": {
    "enabled": true,
    "excludedCommands": ["git", "docker"],
    "filesystem": {
      "denyRead": ["./secrets/"],
      "denyWrite": ["./.env"]
    }
  },

  "attribution": {
    "commit": "Generated with Claude Code",
    "pr": ""
  },
  "prUrlTemplate": "https://github.example.com/{owner}/{repo}/pull/{number}",

  "statusLine": {
    "type": "command",
    "command": "git branch --show-current"
  },

  "spinnerTipsEnabled": true,
  "spinnerTipsOverride": {
    "tips": ["Custom tip 1", "Custom tip 2"],
    "excludeDefault": false
  },
  "prefersReducedMotion": false,
  "preferredNotifChannel": "terminal_bell",

  "env": {
    "NODE_ENV": "development",
    "CLAUDE_CODE_EFFORT_LEVEL": "medium",
    "ANTHROPIC_BEDROCK_SERVICE_TIER": "priority"
  }
}
```

---

## 资料来源

- [Claude Code 设置参考](https://code.claude.com/docs/en/settings-reference)——权威的键索引（249+ 个键，含 Scope/Type/Default 列）
- [Claude Code 设置文档](https://code.claude.com/docs/en/settings)
- [Claude Code CLI 参考](https://code.claude.com/docs/en/cli-reference)
- [Claude Code 模型配置](https://code.claude.com/docs/en/model-config)
- [Claude Code 状态栏参考](https://code.claude.com/docs/en/statusline)
- [Claude Code 环境变量](https://code.claude.com/docs/en/env-vars)
- [Claude Code 设置 JSON Schema](https://json.schemastore.org/claude-code-settings.json)
- [Claude Code 更新日志](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
- [Claude Code GitHub 设置示例](https://github.com/feiskyer/claude-code-settings)
- [Claude Code 权限参考](https://code.claude.com/docs/en/permissions)
- [Claude Code 沙箱参考](https://code.claude.com/docs/en/sandboxing)
