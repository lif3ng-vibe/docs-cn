---
title: "用量与限流追踪"
description: "在 Orca 中追踪 Claude、Codex、Gemini、Antigravity、Cursor、OpenCode、DeepSeek 等的实时限流、重置计时器与额度余额。"
source: "https://www.onorca.dev/docs/agents/usage-tracking"
---

Orca 追踪 Claude Code、Codex、Muse Code、Gemini、Antigravity、OpenCode / OpenCode Go、Kimi Code、MiniMax、Grok、Cursor、DeepSeek、GitHub Copilot CLI、ZCode 和 GLM Coding Plans 的用量并显示在状态栏，让你在智能体被限流卡住之前就知道距离限额还有多近。

Antigravity 的用量通过 `agy -p /usage` 读取（需要 `agy` 1.1.11 或更新版本），只要安装了 `agy` 就默认显示。要停止后台用量检查，可以从状态栏菜单（**Settings → Appearance → Status bar**）隐藏 Antigravity，或禁用该智能体。这一选择适用于运行 Antigravity 的那台主机。

## 显示内容

- 当前用量相对活动账号套餐的情况。
- 5 小时、每日、每周以及 Claude Fable 每周窗口（如适用）的重置倒计时。
- 用量超过某项限额 80% 时的警告微标。
- 当提供方报告额度余额时，会在用量限额旁边显示这些余额——Claude 用量积分、OpenCode Zen 余额和 Codex 积分。没有返回余额的提供方会显示为不可用，而不是零。

## 工作原理

用量来源取决于提供方。对大多数提供方，Orca 通过该智能体已有的登录，或你在 Orca Settings 中添加的密钥或会话 Cookie，经网络获取你的用量。当提供方暴露本地状态时——例如 Muse Code 的本地会话日志——Orca 会读取本地数据；Muse 用量是本地 token 记账，不包含价格估算。

- **OpenCode Go**：用量来自其 console API，需要在 **Settings → Accounts** 下提供完整的 `opencode.ai` Cookie 头，包括 `__Host-console_session`。仅有 `auth` Cookie 能找到工作区，但取不到 Go 用量。
- **Cursor**：Orca 读取你计算机上现有的 Cursor 登录，在状态栏、Usage 弹层和 **Settings → Accounts → Cursor** 中显示套餐的月度用量。它不会替你登录；如果保存的会话过期，请运行 `cursor-agent login`。被拒绝的用量请求会显示为用量失败，而不是登录过期。
- **DeepSeek 预付余额**：在 **Settings → Accounts → DeepSeek API** 下添加一个 API 密钥。当 Orca 里没有保存密钥时，Orca 也会使用 `DEEPSEEK_API_KEY`。余额显示在 Usage 弹层和已配对移动端的 Accounts 屏幕上。
- **GitHub Copilot CLI**：AI 积分显示在状态栏和 Accounts 中。
- **ZCode**：**Coding Plan** 配额与它从磁盘转录读取的会话历史一起显示。
- **GLM Coding Plan**：在 **Settings → Accounts → GLM Coding Plan** 下直接关联一个套餐：选择套餐站点（Z.AI 或 Zhipu BigModel）并保存套餐 API 密钥。无需登录 ZCode CLI，且已保存的密钥优先于 ZCode CLI 登录。该套餐会像其他提供方一样出现在用量清单中。

### Claude 用量轮询

**Settings → Accounts → Claude → Claude usage polling**（Claude 用量轮询）默认开启。把它关掉可以停止 Orca 对 `https://api.anthropic.com/api/oauth/usage` 的请求，包括手动刷新、账号切换、非活动账号预览，以及来自移动端或网页客户端的刷新。关闭它会取消尚在等待的用量请求并移除其缓存的数字，同时保留终端里的实时读数。已经发出的请求无法撤回。

关闭轮询后，用量表会使用 Claude Code 的[状态行数据](https://code.claude.com/docs/en/statusline#rate-limit-usage)：5 小时与每周的百分比及重置时间。这需要一个受支持的 Claude Code 版本，以及 Orca 的状态行数据源。Orca 会保留用户自有的状态行，因此这些会话不会提供该数据源。没有读数时，用量会显示为不可用，直到某个终端会话上报它。模型特定的每周窗口、积分和非活动账号读数则需要轮询。

持久化的设置是 `claudeOAuthUsageEnabled: false`（关闭轮询）。它作用于运行智能体的那台主机，包括无头 Orca 服务器；每台主机需要单独配置。隐藏 Claude 状态栏条目则独立控制可见性。

轮询启用时，Orca 使用你现有 Claude Code 登录的 token。触发时机包括：

- Orca 窗口在启动后变为活动状态时；之后只要窗口保持可见并获得焦点，大约每 15 分钟一次。
- 把窗口重新带回前台，且距上次检查超过 5 分钟时（检查失败后会更快）。
- 切换活动 Claude 账号或其运行的运行时。
- 从 **Usage** 弹层或某个会刷新全部用量的 Settings 控件刷新用量，或更改 OpenCode Go、MiniMax 或 GLM Coding Plan 的用量凭据或设置。这些操作会刷新每个提供方，包括 Claude。
- 展开状态栏 Claude 账号切换器中的账号列表，这会获取你保存的其他 Claude 账号。当有账号需要登录时，列表会以展开状态打开。
- Orca Mobile 或网页客户端连接到这台主机或刷新用量，这也会获取你保存的其他 Claude 账号。

## 多账号计量

状态栏始终反映*活动*账号。其他已配置的账号可在账号切换器中看到各自的用量。

当 **Switch accounts automatically**（自动切换账号）开启时，一个已确认的限额可以把符合条件的 Codex 终端或 worker 移到该主机上的下一个已保存账号。Orca 会等当前回合结束，再把会话重启到所选账号上；切换期间聊天会显示 **Switching accounts automatically**（正在自动切换账号）。手动切换账号仍遵循提供方常规的重启规则。

## 用量清单

点击状态栏中的用量区段可打开 **Usage**（用量）弹层。其中列出每个被追踪的提供方（图标 · 名称 · 套餐 · 最近重置时间 · 各窗口条形图），并按限额最紧张者优先排序。用头部的刷新控件可重新获取用量，或刷新单独一行。

当符合条件的账号有可用的用量重置时，可在其用量行选择 **Use reset**（使用重置）。**Settings → Accounts** 中保存的 Claude 和 Codex 账号卡片也会显示用量、提供刷新，并在账号已触及可用重置来补充的限额时显示 **Use reset**。

在窄窗口中，状态栏会通过隐藏迷你条形图和标签来保持单行显示，然后每个提供方只显示一个百分比。如果空间仍然紧张，部分提供方徽标会收进一个 **+N** 徽标。点击它可在 **Usage** 弹层中查看每个提供方。用量达到 80% 或更高的提供方会被放在最后折叠。当提供方报告余额时，余额会显示在该提供方限额旁边；在狭窄的 **Compact** 区段中，触及套餐上限的提供方会露出其可消费的余额。

- **Detailed**（详细）——显示每个窗口的完整条形图、标签与百分比。
- **Compact**（紧凑）——每个提供方只显示最紧张的那个窗口。

在 [Settings → Appearance](/settings)（设置 → 外观）中，可选择这些数字按 **% used**（已用百分比）还是 **% remaining**（剩余百分比）显示。

没有实时数字的行会改为显示简短状态：**Loading usage…**（正在加载用量…）、**not signed in**（未登录）、**Usage unavailable**（用量不可用）、**No usage data**（无用量数据）或提供方特定错误。Claude 与 Codex 的行可深入账号切换；**Manage accounts**（管理账号）会打开 Settings。

### 移动端

在伴侣应用上，打开宿主机的 **Accounts**（账号）屏幕即可获得同样的切换器/用量读数。当 Codex 攒到 **rate-limit reset**（限流重置）额度时，可从该屏幕消耗一次（参见[移动伴侣应用](/mobile)）。

## 估算成本（Stats）

Stats 细分中可能为已知模型家族显示**估算成本**，包括 Claude Opus 5.5、Fable 5.1，以及 Codex GPT-5.6 和 GPT-6 的 Astra、Sol、Luna。Orca 使用本地价格表，而非提供方的实时账单。**• inferred pricing**（推断定价）标记 Orca 推断了模型的估算值。标记为 **• excludes unpriced models**（不含未定价模型）的 Codex 成本会把那些模型排除在估算之外；Overview 也会标出总量不完整。权威的支出数据请以提供方控制台为准。
