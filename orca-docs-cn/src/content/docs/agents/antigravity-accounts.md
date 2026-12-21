---
title: "Antigravity 账号"
description: "在 Orca 里保存多个 Antigravity CLI（agy）账号，从 Settings 切换当前机器登录，并追踪各账号用量。"
source: "https://orca.dev/docs/agents/antigravity-accounts"
---

Orca 可以记住多个 Antigravity CLI（`agy`）账号并在其间切换。与 [Codex 热切换](/agents/codex-hot-swap)不同，这是**切换一个共享登录**，不是把相互隔离的账号并排运行。

## 保存账号

1. 在运行智能体的机器上的终端里运行 `agy`，完成它的浏览器登录。
1. 打开 **Settings → AI Provider Accounts → Antigravity**，点击 **Save current account**（保存当前账号）。
1. 要添加另一个账号，在 `agy` 里运行 `/logout`，用下一个账号登录，点 **Refresh accounts**（刷新账号），再点一次 **Save current account**。
1. 每个账号重复上述步骤。

## 切换账号

在已保存的账号上点 **Select**（选择）。Orca 会把该登录写入本机 `agy` 自己的凭据存储，并确认 `agy` 现在报告的就是它。新的 `agy` 会话使用所选账号；已在运行的会话可能保留之前的账号，直到重启。

## 并发限制

- `agy` 每台机器只保留一个登录，所以该机器上所有新的 Antigravity 终端都用当前选中的账号。运行中的会话可能保留之前的账号，但你无法同时把两个新会话固定到两个不同账号。
- 保存多个账号不会带来并行的、相互隔离的身份，Orca 也不会在它们之间合并配额。
- Antigravity 用量表反映的是当前登录 `agy` 的账号（经 `agy -p /usage`）。选择另一个账号并刷新用量即可看到它的配额。

## Antigravity 聊天

[聊天界面](/agents/native-chat)里的 Antigravity 使用它自己的登录，与你的 `agy` 账号相互独立。已保存的 `agy` 账号不决定聊天用哪个账号；在同一 Settings 分区的 **Antigravity** 聊天一行里为聊天登录。

## 账号存在哪里

- 账号属于运行 `agy` 的那台机器。在[远程 Orca 服务器](/remote-servers)上，要在那台服务器上保存与选择。
- Windows 上，Orca 管理 Windows 的 `agy` 登录，或被选为账号位置的 WSL 发行版内的 `agy` 登录。每个发行版保存自己的账号。管理某发行版的账号前先启动它；Orca 不会替你启动。
- Linux 桌面上，`agy` 把登录保存在系统密钥环（Secret Service）里。Orca 需要 `secret-tool`（来自 `libsecret-tools` 或你发行版的等价包）和一把解锁的密钥环才能切换。密钥环不可达或没有默认集合的主机（如无头服务器）、容器与 SSH 会话改用 `agy` 的凭据文件，与 `agy` 自身的行为一致。当 `agy` 在锁住的密钥环上超时后的一小时内，它只用凭据文件，Orca 也会读那个文件，但在 `agy` 回到密钥环之前不切换账号。要让两者都固定用文件（例如密钥环一直锁着的服务器），为 Orca 和运行 `agy` 的 shell 设置 `AGY_CLI_FORCE_FILE_TOKEN_STORAGE=1`。
