---
title: "Bot 快速上手"
description: "创建一个 Bot，交给它任务、排上计划，并决定谁能召唤它。"
source: "https://orca.dev/docs/bots"
---

Bot（AI 队友）从它的聊天、Slack、Linear、GitHub 或计划任务中领取工作。它在你的电脑上用你自己的 Claude Code 或 Codex（或其他受支持的智能体）干活，并在你召唤它的地方汇报结果。当它需要你做决定时，会在 Orca 里等你。

本页带你从零开始：创建一个 Bot，交给它第一个任务、给它排上计划，并让队友能找到它。灵感参考见[使用场景](/bots/use-cases)。

每个 Bot 都有名字、职责、记忆和自动化，并驻留在某台电脑的一个文件夹里。

## 开始之前

- 电脑上装有最新版 Orca。
- 电脑上已安装并登录 Claude Code、Codex 或其他受支持的智能体。Bot 在其上运行，因此它的工作会计入该订阅的用量。
- 若要从 Slack、GitHub 或 Linear 召唤 Bot：需要登录 Orca。聊天、计划任务与 Google 集成无需登录也能用。

## 创建 Bot

1. 在侧边栏的 **Bots** 分区，选择 **+**（**New bot or group**，新建 Bot 或分组），然后 **New bot** → **Start from scratch**（从零开始）。若想从 24 个模板之一起步，选 **Browse templates**（浏览模板）。
2. 给它起个名字并设置头像。
3. 在写着 _Who it is and what it does_（它是谁、做什么）的输入框里，用一句话描述它的职责。这一步可选，也可以在第一次聊天时告诉它。
4. 检查标明它运行位置的那一行：哪台电脑、哪个智能体、哪个模型与推理选项。选择 **Change**（更改）可换其他选择。Bot 会留在你选定的电脑上。
5. 选择 **Create**（创建）。在你点击之前不会创建任何东西。

## 修改它的启动设置

打开 Bot 的 **Settings**（设置），用 **Agent** 选择器更换其对话与自动化所用的智能体、模型或推理选项。对模型或选项的修改会在已有 Home Chat 的下一条消息时生效；新运行则直接采用更新后的选择。

> **没看到 Bots？** Bots 默认开启。如果侧边栏没有 **Bots** 分区，请打开 **Settings → Bots → Enable bots**。关闭 Bots 会隐藏它们，并停止新消息与自动化运行。它们的文件夹、记忆和聊天都保留原处。

## 交给它第一个任务

从零创建的 Bot 会先跟你打招呼，问你想先做什么。回答一个真实任务即可，例如：

- "每天早上，总结 acme/web 里改动了什么、哪些需要我评审。"
- "当 PR 上的 CI 失败时，告诉我是抖动还是真挂了。"

Bot 会分析这个任务需要什么，立刻完成其中一小步并给你看结果。然后它会写下自己的职责，让之后的每次聊天都从同一个起点开始。它把学到的东西存进记忆，因此你可以为每个任务新开一个聊天，而不必重复自我介绍。

对于代码改动，Bot 会把工作交给一个 worker（工作者）：一个 Claude Code 或 Codex 会话，运行在它自己的新工作区（一个 git worktree）里，因此它的改动不会混进你的 checkout。Worker 显示在侧边栏该 Bot 下方，其 PR 也会回到该 Bot 这里。

模板自带职责说明，有些还带能力和计划。它的计划初始为关闭状态；它的自动化与连接器会在你选定仓库或频道之后，在该 Bot 的第一次聊天中完成配置。

## 与它对话

在侧边栏选择 Bot 打开它的聊天，问任何问题。在任何 Orca 聊天中，输入 `@` 即可提及某个 Bot，把它拉进对话。

在 macOS 与 Linux 上，受支持的本地 Bot 聊天可以在 Orca 重启或更新后继续运行并保留工具。Orca 重启期间发起的工具调用可能需要重试。这取决于智能体与后台服务；Windows 与远程主机上的聊天仍会随应用关闭而结束。

当 Bot 需要你时——做个决定、登录一次或批准某事——它会明说，请求会挂在 Bot **Home**（主页）的 **Needs you**（需要你）下面等你处理。可以从它建议的回复里选一个，也可以用自己的话回答。等待外部条件的事项（如 CI、评审或部署）会显示 **Waiting**（等待中）并注明原因。

![Bot 的 Home（简化示意）：先列需要你处理的事项，再看它正在进行的，最后是它的自动化。数据为演示数据。](/docs/bots/needs-you.webp)

## 转移事项

在打开的事项里，用 **Assignee**（负责人）把它分配给你自己或同一主机上的另一个 Bot。事项的链接、评论与状态都会保留。转给另一个 Bot 时会唤醒它并完成交接；分配给你自己则不会唤醒任何 Bot。

## 在分组中协作

Bot 分组可以包含本机与已配对电脑上的 Bot。至少要有一个 Bot 位于承载分组的电脑上，且成员名字不能重复。在分组里提及远程 Bot，就会把问题发到它所在的电脑上；它的回答会出现在你的消息下方。要从承载分组的电脑上的 Orca 窗口发消息。手机与已配对窗口可以读取分组，但不能向含远程成员的分组发消息。帖子里的图片不会送达远程成员，关闭房间也不会停止它们的工作。如果 Orca 在你添加其 Bot 前要求更新已配对的电脑，请先更新。见[远程 Orca 服务器](/remote-servers)。

从分组房间创建的自动化可以在该房间内运行。运行时它可以在房间里提及其他成员；若该成员离开了房间，运行会被拒绝。见[计划自动化](/cli/automations)。

## 让它按计划运行

在聊天里让 Bot 按计划做事（"每个工作日早上 9 点"），或者在特定事件发生时行动（"当 acme/web 有 PR 被打开时"）。它会自己设置自动化，并告诉你它在哪里运行、结果送到哪里。自动化会显示在 Bot 的面板中，你可以在那里暂停或恢复。

计划可以是每小时、每天、工作日、每周、cron 或 RRULE。Bot 能响应的启动事件取决于你添加的连接器。见[连接器](/bots/connectors)与[计划自动化](/cli/automations)。

![任务到达 Bot 的四种方式：#eng 频道里的 Slack 提及、贴着 bot:scout 标签的 Linear 事项、GitHub 上一次失败的 CI 运行，以及工作日早上 9:00 的计划。数据为演示数据。](/docs/bots/triggers.webp)

> **电脑必须开着** Bot 只有在其所在电脑唤醒且在线时才会工作。Orca 的 **Keep computer awake**（保持电脑唤醒）设置可在智能体工作时防止空闲休眠；在 Mac 上合盖仍会睡眠。来自 Slack、GitHub 与 Linear 的请求最多等待一天，等电脑回来。要让 Bot 始终可达，请把它跑在与 Orca 配对的服务器上并保持该服务器唤醒，见[远程 Orca 服务器](/remote-servers)。

## 介入接管

Bot 的工作全程留在 Orca 里，你可以在任何节点接手：

- **Worker 的工作区：** 在侧边栏选择该 Bot 下方的 worker。你会接手它的 worktree，以及编辑器、终端与浏览器，一切停在它离开的地方。
- **来自 Slack、GitHub 或 Linear 的会话：** 它在 Bot 之下有自己的聊天。在 Slack 里，找线程中的 **Open this thread in Orca** 链接。在 Linear 里，在事项上打开该 Bot 的智能体会话，选择 **Open in Orca**。
- **它的 PR：** 像评审其他 PR 一样评审。它们来自 worker 的分支，而不是你的 checkout。

## 从 Slack、GitHub 与 Linear 召唤它

在 Bot 的 **Connectors**（连接器）标签页添加连接器。然后大家就在他们本来工作的地方召唤它：

- **Slack：** 在频道里 `@scout`，或直接私信。每个 Bot 都是独立的 Slack 应用。
- **GitHub：** 在 issue 或 PR 上提及它，格式见 Bot 的 **How to ask**（如何召唤）一行。
- **Linear：** 在事项上 `@Orca scout`（Linear 的提及经 Orca 应用中转），或使用 `bot:scout` 标签。

Slack 需要每个工作区一次性配置 App Configuration Token。你的工作区可能还需要管理员批准该 Bot 的应用。[连接器](/bots/connectors#slack)一页有逐步指引。

## 决定谁可以召唤

默认只有你能召唤自己的 Bot。要让队友从 Slack、Linear 或 GitHub 召唤它，把他们加到 **Who can ask**（谁可以召唤）名单里。他们的请求以你的权限、在你的电脑上运行，所以只加你敢让他坐在你键盘前的人。名单外的人召唤时，Orca 通常会回复一条提示，让对方来问你：Slack 上私下回复，GitHub 与 Linear 上公开回复。具体行为你可以在 Orca 里决定。

加人之前，先读[安全](/bots/security)。如果它的智能体支持，可考虑把 Bot 切到 **Ask for approval**（请求批准）模式，见[权限](/bots/security#权限)。

## 不等你吩咐也会做的事

除了你的召唤与自动化之外，Bot 还会自己做两件小事。两者都消耗你智能体的订阅用量：

- **Look around（环顾）：** 每天数次，Claude Code 或 Codex 上的 Bot 会浏览 Slack、Linear、GitHub 和你的项目里有哪些在等你，并把下一步列在 **Suggestions**（建议）下面。它是只读的：不能发消息，也不能改文件。默认在工作日早上 8 点到晚上 8 点之间每 4 小时运行一次，且只在 Bot 所在电脑上的 Orca 正在运行时执行。在 Bot 设置的 **Look around** 下面可以调整频率或关闭。
- **Memory upkeep（记忆维护）：** 默认情况下，如果某天有过新聊天，Claude Code 或 Codex 上的 Bot 会在当晚凌晨 3 点后整理自己的记忆（前提是它没有暂停或忙碌）。电脑睡眠错过的运行会在唤醒后补跑一次。你可以审阅改动，并在 **Undo**（撤销）可用时恢复 `MEMORY.md`。在 Bot 设置的 **Memory upkeep** 下面可改为每周一次或关闭。

## 迁移你已有的 Bot

如果你在别的 bot 应用里已经跑着一个 Bot，在 **Bots** 分区选择 **+**，然后 **New bot** → **Import from another app…**（从其他应用导入…）。新 Bot 会读取旧 Bot，给你一份计划并完成自我配置。导入会跳过密钥与登录凭据文件，各服务需要在 Orca 里重新连接。见[导入 Bot](/bots/import)。

## 下一步

- [使用场景](/bots/use-cases)：八个可以交给 Bot 的工作，一步步带你做。
- [连接器](/bots/connectors)：从 Slack、GitHub 与 Linear 召唤你的 Bot，并让它在 Google 里工作。
- [导入 Bot](/bots/import)：把你在其他应用里已有的 Bot 迁移过来。
- [安全](/bots/security)：Bot 能碰到什么、谁能召唤它、数据留在哪里。
