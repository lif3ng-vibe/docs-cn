---
title: "Bot 连接器"
description: "从 Slack、GitHub 与 Linear 召唤你的 Bot，用事件与 webhook 启动它，并让它在你的 Google 账号里工作。"
source: "https://orca.dev/docs/bots/connectors"
---

连接器做三件事：让人们从 Slack、GitHub 与 Linear 召唤你的 Bot；在这些地方发生事件或 webhook 被调用时启动它的自动化；以及让它在你的其他应用（如 Google）里工作。

添加连接器：打开 Bot 的 **Connectors** 标签页，选择 **Add a connector**（添加连接器，已有连接器后为 **Add**），然后选服务。Slack、GitHub 与 Linear 卡片上有一行 **How to ask**（如何召唤），写明召唤这个 Bot 的确切方式。

你也可以直接让 Bot 去连接某个服务。它会在聊天里给你一张 **Connect**（连接）卡片，你完成之前不会真正连接。

## 一览表

| 连接器 | 人们如何召唤 Bot | Bot 以谁的身份行动 | 经过哪里 |
| --- | --- | --- | --- |
| Slack | 在频道里提及 `@bot-name`，或给它发私信 | Bot 自己，以它独立的 Slack 应用（`@bot-name`）身份 | Orca Cloud |
| GitHub | 在 issue 或 PR 上提及 Bot，格式见它的 **How to ask** 一行 | 在被召唤处的回复由 Orca 应用发出；其他 GitHub 操作以你本人执行，且它用你自己的 git 登录推送 | Orca Cloud |
| Linear | 在事项上提及 `@Orca <handle>`，或添加 `bot:<handle>` 标签 | 在被召唤处的回复由 Orca 应用发出；其他 Linear 操作以你本人执行 | Orca Cloud |
| Google | 不是召唤入口；它可以在新邮件与即将开始的事件上启动自动化 | 以你本人身份，作用于 Gmail、Calendar、Drive、Docs 与 Sheets | 你的电脑，直连 Google |
| Webhooks | 任何工具或脚本调用 Bot 的 URL | 启动一个自动化；没有自己的身份 | Orca Cloud |

`<handle>` 是 Bot 的短名，显示在它的 **How to ask** 一行。

> **先登录 Orca** Slack、GitHub、Linear 与 webhook 都经 Orca Cloud 连接，所以添加之前需要 **Sign in to Orca**（登录 Orca）。未登录时，Bot 保留它的聊天与计划，事件则暂停，直到你重新登录。Google 从你的电脑直连 Google，不经过 Orca Cloud，见 [Google](#google)。

## Bot 以谁的身份行动

Bot 始终在它自己的电脑上工作，用的是那台机器上的文件、命令与账号。在此基础上：

- **Slack：** Bot 通过自己独立的 Slack 应用，以自己的身份发帖和表态。
- **GitHub 与 Linear：** 在被召唤的 issue、PR 或线程里，Bot 的回复与评审以 Orca 应用身份发出。其他操作——如在别处评论、打标签、分配、评审或移动事项——使用你的账号。
- **Google：** Bot 以你的身份使用你的 Gmail、Calendar、Drive、Docs 与 Sheets。

当 Orca 能分辨出召唤者不是你本人时，它会在新写的 Linear 评论、Gmail 草稿、带描述的新日历事件，以及 Bot 经 Orca 写下的 Docs 评论的文本里加上一行说明，例如 "asked by Maya via Scout"（由 Maya 经 Scout 发起）。草稿发出时会保留这一行，除非有人先改掉它。Orca 还会在 Bot 创建的 Drive 文件、文件夹与 Docs 的描述里，以及 Drive 共享邮件里注明召唤者。如果 Orca 分辨不出召唤者，就不加。Orca 不会在事项变更这类编辑操作上加注。要查看 Bot 具体能碰到什么并调整它，见[安全](/bots/security)。

## 请求如何到达你的电脑

你的电脑主动向外连接 Orca Cloud 并领取新请求；不需要任何东西反向连进来。如果电脑休眠或离线，人的请求最多等待一天，电脑回来后再执行。Bot 会在被召唤的线程、PR 或 issue 里回答。

## Slack

每个 Bot 都有自己的 Slack 应用，所以大家看到的是 `@bot-name`，可以在频道里提及它或私信它。这样召唤后，Bot 就开始在自己的电脑上干活。

第一次把 Bot 接入 Slack 工作区时，Orca 会要一个 Slack **App Configuration Token**（应用配置令牌）。这是 Slack 发给你的令牌，允许工具替你创建应用；Orca 用它为每个 Bot 建一个独立的 Slack 应用，带自己的名字和头像。

1. 在 Orca 里选择 **Get your configuration token**。在 Slack 应用设置里找到 **Your App Configuration Tokens**，选择 **Generate Token**。
2. 为你的 Bot 选择工作区。
3. 复制 **Refresh Token**（以 `xoxe-` 开头），粘贴进 Orca。

Orca Cloud 会为你的 Orca 账号与该工作区加密保存这个令牌，所以下一个 Bot 不用再粘贴。然后以你自己的身份在 Slack 里批准该 Bot 的应用。如果你的工作区需要管理员批准新应用，管理员批准后 Bot 即加入。

如果关联的 Slack 线程里某一轮失败了，线程里可以出现 **Resume**（恢复）来重试并继续排队的工作。对配对服务器上的 Bot，也可以用 **Open this thread in Orca**。

你可以随时遗忘某个工作区的令牌。已在 Slack 里的 Bot 原地保留；新 Bot 需要新令牌。移除 Slack 连接器会停止来自 Slack 的新工作，但不会删除 Slack 里的应用。

## GitHub

1. 登录 Orca。然后在 Bot 的 **Connectors** 里选 GitHub，选择 **Connect GitHub**，在浏览器里完成 Sign in with GitHub。
2. 选择 **Install the Orca app**，把它安装到 Bot 可能工作的仓库上。在组织里，可能需要 owner 批准。
3. 为你的 Bot 选择 **Turn on**（开启）。

要关联另一个 GitHub 账号，在连接器行的菜单里选 **Add another GitHub account**。每个关联的账号都在 **Settings → GitHub** 下管理。

之后可用 **Add repositories or organizations** 给 Bot 更多工作场所。然后大家就能在 issue 或 PR 上提及 Bot，格式见它的 **How to ask** 一行。

Bot 在被召唤处经 Orca 应用回答。其他 GitHub 工作则用它电脑上你自己的 `gh` 登录。它被告知只有在你要求时才 approve、request changes 或 merge。Orca 不强制这一点，见[安全](/bots/security#orca-强制什么bot-被如何告知)。

GitHub 事件可以启动自动化：

- 新 issue 与 PR、push、评论与评审、评审请求，以及标签。
- CI 失败或通过、合并冲突、合并、部署、安全告警，以及跑完的 workflow run。

你自己在 GitHub 上做的事——评论、评审、push——不会启动 Bot，因为在那里它就是以你的身份工作。例外是针对你开的 PR 的规则，比如"评审我的新 PR"。GitHub 上报的变化——CI 结果、合并冲突、合并、关闭的 PR、部署、安全告警、跑完的 workflow run——会触发已开启的对应规则，即使是你自己造成的。

### GitHub IP 允许列表

如果你的 GitHub 组织启用了 IP 允许列表，把下面两个地址加进去，Orca 才能访问 GitHub：

- `35.255.205.119`
- `136.115.103.177`

## Linear

1. 登录 Orca。然后在 Bot 的 **Connectors** 里选 Linear，选择 **Connect Linear**，在浏览器里登录 Linear 并选择工作区。
2. 如果该工作区还没装 Orca，由一位 Linear 管理员为大家安装一次。
3. 为你的 Bot 选择 **Turn on**（开启）。

之后大家在事项上提及 `@Orca <handle>` 或添加 `bot:<handle>` 标签，Bot 就开始干活。Linear 事件可以启动自动化：事项被分配、被提及、新建事项，或事项被移动。可以让 Bot 把规则限制到某个 Linear 项目，或在 Linear、Slack、GitHub 事件触发器里排除特定的人。

## Google

Google 让 Bot 能在你的 Gmail、Calendar、Drive、Docs 与 Sheets 里工作，并在收到新邮件或事件即将开始时启动自动化。每个 Bot 默认关闭，需要在该 Bot 的 **Connectors** 里开启。

配置 Google 时，你要创建自己的 Google Cloud 应用，Bot 会在聊天里引导你完成。它可以在 Orca 的浏览器里替你点击，也可以引导你在 Orca 浏览器或你自己的浏览器里操作。Google 的条款勾选框要你自己点。因为应用是你自己的，你的 Google 登录凭据留在你的电脑上，Bot 从那里直接调用 Google。它读取的内容仍可能到达其智能体的模型服务商，以及它在 Slack、GitHub 或 Linear 里发出的回答。新邮件与日历规则由你的电脑每分钟检查一次左右。

Bot 被告知把邮件写成草稿而不是直接发送，除非你让它发。Orca 不强制这一点。你可以随时为某个 Bot 关闭 Google；该电脑上其他 Bot 的 Google 连接不受影响。

## Webhooks

Webhook 让任何工具或脚本用一个 Web 请求启动 Bot。在聊天里让 Bot 搭一个；在 Orca 的自动化卡片上用 **Copy URL** 复制 URL。调用发到 Orca Cloud，再转给你的电脑。Orca 把调用携带的内容作为信息（而不是指令）交给 Bot。

把 webhook 的 URL 当密码对待：谁拿到它，谁就能启动自动化。要不止靠 URL 防护，可以添加签名密钥。如果 URL 泄露，用 webhook 上的 **Rotate key…**（轮换密钥…）或 **Delete hook…**（删除钩子…）。

## 其他应用与工具

- **Composio：** 对 Orca 不直接连接的应用（如 Outlook、Notion、HubSpot），添加你自己的 Composio 密钥。应用登录凭据由 Composio 保管，Orca 只保存密钥，Bot 永远看不到它。
- **MCP 服务器：** 让 Bot 添加一个只有它能用的 MCP 服务器。对经网络访问的服务器，Orca 加密保存密钥与登录凭据并在每次调用时附带，Bot 不经手。以命令方式运行的服务器则从其保存的设置里取密钥，那些设置不加密。见[安全](/bots/security#密钥)。

## 下一步

- [使用场景](/bots/use-cases)：用到这些连接器的工作，一步步带你做。
- [安全](/bots/security)：每个连接器让 Bot 能碰到什么，以及如何收回。
- [Bot 快速上手](/bots)：创建一个 Bot，交给它第一个任务。
