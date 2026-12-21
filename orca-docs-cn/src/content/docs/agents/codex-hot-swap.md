---
title: "热切换 Codex 账号"
description: "在 Orca 中添加多个 OpenAI Codex 或 Claude Code 账号，一键切换活动登录，无需重新验证，也无需编辑配置文件。"
source: "https://orca.dev/docs/agents/codex-hot-swap"
---

同时运行多个 Codex 账号来最大化 token 用量是常见做法。Orca 让你把每个账号各添加一次，即可一键热切换活动账号，无需重新登录，也无需编辑配置。同一套流程也适用于 Claude Code 账号。

状态栏中的 Codex 账号切换器下拉菜单

## 添加账号

1. 打开 [Settings → AI Provider Accounts → Codex](/settings#ai-provider-accounts)（设置 → AI 提供商账号 → Codex）。
2. 点击 **Add Account**（添加账号），并在浏览器中完成 Codex 登录。
3. 对每个账号重复上述操作。Orca 添加的每个账号都会保留自己的登录上下文，因此添加一个账号绝不会让另一个账号登出。

账号是可选的：一个都不添加时，Orca 会使用你正常的 Codex 登录（**System default**，系统默认）。

## 切换账号

点击状态栏中的 Codex 微标打开账号切换器，也可以在 Settings 里选择账号。此后新启动的 Codex 会话都会使用它，已打开的 Codex 聊天也会在下一条消息之前切换过去（已经在进行中的回复会先完成）。手动切换会让已在运行的终端会话保留原账号，直到重启。

要让 Orca 在某个账号达到已确认的用量限额时自动替你切换，请打开 **Settings → AI Provider Accounts** 下的 **Switch accounts automatically**（自动切换账号）。Orca 可以在当前回合结束后，把符合条件的 Codex 终端和 worker 重启到下一个已保存的账号上。切换发生时，活动聊天会显示账号切换的过程。

## 并行运行多个账号

因为每个添加的账号都有自己隔离的 home，两个 Codex 终端会话可以同时在不同账号下运行：先启动一个，切换账号，再启动下一个。每个终端会话保留它启动时所用的账号；聊天则始终跟随所选账号。用量仍会计入各账号自己的套餐；Orca 不会跨账号汇集配额。

## 系统默认

**System default**（系统默认）一行就是你宿主机上 `~/.codex` 下的当前 Codex 登录。托管账号（在 Orca 中添加的）不会改写该登录，它们运行在各自隔离的 home 中。想让启动行为与在 Orca 之外的终端里跑 `codex` 一致时，选择 System default。

## 当配置修改似乎被忽略时

对托管的 Codex 账号，Orca 会把真实 `~/.codex/config.toml` 中的设置镜像到活动运行时 home。如果该源文件缺失、为空（例如云同步尚未下载完）或不可读，Accounts 页会显示警告：Codex 会沿用**上一次成功同步**的设置，直到源文件恢复健康。按横幅中给出的路径修好文件，然后重新启动或重新选择该账号。

## 规则与注意事项

- 切换不会重新进行身份验证；Orca 会在所选账号的 home 中启动新会话。
- 手动切换账号会让已存在的 Codex 终端进程保留当前账号，直到重启。聊天会在其下一条消息时切换；自动限额切换可以替你重启符合条件的终端和 worker。
- 状态栏中的用量读数跟随当前活动账号。
- 重启微标会保持重启那一刻的活动账号。
- 账号属于运行智能体的那台机器。在[远程 Orca 服务器](/remote-servers)上，请在那台服务器上添加账号。

## 其他提供商

- **Claude Code** 账号的添加方式相同，位于 **Settings → AI Provider Accounts → Claude**（`~/.claude`）；切换会作用于你启动的下一个 Claude 会话，同时保留共享的 MCP 服务器登录。
- **Antigravity** 的工作方式不同：它切换的是一个共享的 `agy` 登录，而不是运行相互隔离的账号。参见[Antigravity 账号](/agents/antigravity-accounts)。
