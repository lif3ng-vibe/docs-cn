---
title: "Bot 使用场景"
description: "今天就能交给 Bot 的八份工作：在哪里召唤、它做什么、回来什么、你在哪里介入。"
source: "https://orca.dev/docs/bots/use-cases"
---

下面每个演练都是 Bot 今天就能做的一件工作，基于 Orca 自带的模板或连接器。它们形状相同：你召唤（Slack、Linear、GitHub、它的聊天或计划），Bot 在你的电脑上干活，在你召唤的地方汇报，并在该由人来决定的地方等你。

示例使用一个叫 Scout 的演示 Bot、演示仓库 `acme/web` 和 Slack 频道 `#eng`。换成你自己的即可。

跳转到某个工作：

- [处理 Slack 里有人报告的 bug](#处理-slack-里有人报告的-bug)
- [分诊新的 Linear 事项](#分诊新的-linear-事项)
- [盯 CI 并修复失败的检查](#盯-ci-并修复失败的检查)
- [按计划进行的工作日站会摘要](#按计划进行的工作日站会摘要)
- [被点名时评审 PR](#被点名时评审-pr)
- [起草发布说明](#起草发布说明)
- [让文档与代码保持同步](#让文档与代码保持同步)
- [响应 webhook](#响应-webhook)
- [更多模板](#更多模板)

![Scout 领取了一个 Linear bug，复现它，让 worker 在自己的 worktree 里修好，然后询问发布方式。数据为演示数据。](/docs/bots/use-cases-hero.webp)

## 开始之前

- 一个按 [Bot 快速上手](/bots)设置好的 Bot。用 **+** → **New bot** → **Browse templates** 从模板建一个，或从零开始并在第一次聊天里描述工作。
- 各工作所需的连接器，从 Bot 的 **Connectors** 标签页添加。见[连接器](/bots/connectors)。
- 模板的计划初始为关闭。告诉它用哪个仓库或频道之后，从 Bot 的面板打开。

## 处理 Slack 里有人报告的 bug

**从哪里开始：** **Bug investigation** 模板，连接 GitHub，再加 Slack 让大家在那里召唤。

- **召唤方式。** Maya 在 `#eng` 里写："@scout checkout breaks on Safari, can you look?"
- **Bot 做什么。** 它在一个新 git worktree 里启动 worker，复现 bug 并记下步骤，然后定位问题起点。写修复之前会先问你。你同意后，worker 修复它、跑测试，并用你的 git 登录开一个 PR。
- **回来什么。** Slack 线程里的一条回复：原因、测试结果和那个 PR。
- **你在哪里介入。** "Start a fix?" 的问题会挂在 **Needs you** 下面等你。PR 开出来后，像评审其他 PR 一样评审它。想看得更细，从 Orca 侧边栏该 Bot 下方打开 worker：你会落在它的 worktree 里，编辑器、终端与浏览器都是它的现场。

![Worker 在各自的 worktree 里运行。Slack 线程链接回 Orca 里的同一会话。数据为演示数据。](/docs/bots/open-in-orca.webp)

在 Slack 里，找线程中的 **Open this thread in Orca** 链接，它会在 Orca 里打开同一会话。

## 分诊新的 Linear 事项

**从哪里开始：** 一个连接了 Linear 的 Bot。这项工作没有模板；在聊天里描述它。

- **召唤方式。** 在 Bot 的聊天里："When a new issue is filed for the ENG team in Linear, check it has steps to reproduce, look for duplicates, and suggest a label and an owner. Ask me before you close anything."
- **Bot 做什么。** 它设置一个由 Linear 新事项事件启动的自动化。对每个新事项，它读取描述，搜索可能的重复项，并以你的身份做出你允许的那些改动。
- **回来什么。** 该 Bot 聊天里每个事项一行小结：发现了什么、改了什么。
- **你在哪里介入。** 你说过要问你的事（比如关闭重复项）会挂在 **Needs you** 下面。大家也可以单独喂给它一个事项。Linear 的提及经 Orca 应用中转，所以他们在事项上写 `@Orca scout`（不是 `@scout`），或添加 `bot:scout` 标签。

## 盯 CI 并修复失败的检查

**从哪里开始：** **CI failures** 模板，连接 GitHub。

- **召唤方式。** 模板已设置好："When a check fails, say whether it's flaky or real." 在聊天里补一句："If it's real, ask me before you start a fix."
- **Bot 做什么。** 当你选定的仓库里某个检查失败，它读取失败信息，解释原因，并判断是抖动还是真挂了。它会维护一份抖动检查清单，每周一早上 9 点发布。
- **回来什么。** 该 Bot 聊天里的解释。
- **你在哪里介入。** 对真失败，它会在 **Needs you** 下面问是否启动修复 worker。答应之后，修复以 PR 的形式回来供你评审。

## 按计划进行的工作日站会摘要

**从哪里开始：** **Daily standup notes** 模板，连接 GitHub 与 Linear，想发到 Slack 就再加 Slack。

- **召唤方式。** 模板已设置好：工作日早上 9 点。在 Bot 的面板里打开这个计划。要共享，在聊天里加一句："Also post it in #standup."
- **Bot 做什么。** 它查看你的工作区、PR 与事项，写出你和你的智能体昨天做了什么、接下来是什么。
- **回来什么。** 摘要出现在该 Bot 的聊天里；如果你要求了，也会以它自己的 Slack 应用身份发到 `#standup`。
- **你在哪里介入。** 在聊天里纠正它写错的地方。它把学到的东西存进记忆，第二天的摘要从那里继续。

计划只在 Bot 所在电脑唤醒时运行。见[让它按计划运行](/bots#让它按计划运行)。

## 被点名时评审 PR

**从哪里开始：** **Pull request review** 模板，连接 GitHub。

- **召唤方式。** 模板已设置好：当有人在你选定的仓库里请求你评审某个 PR。
- **Bot 做什么。** 它评审那个 PR，列出有风险的改动与缺失的测试，带文件与行号。
- **回来什么。** 该 Bot 聊天里的发现清单，例如："#4121: the retry counter is never reset, so a second outage stops retries."
- **你在哪里介入。** 你不说可以之前，它不会在 GitHub 上评论。告诉它哪些发现要发出去，它就以你的身份发。它的规则要求只有在你要求时才 approve、request changes 或 merge，见 [Orca 强制什么、Bot 被如何告知](/bots/security#orca-强制什么bot-被如何告知)。

## 起草发布说明

**从哪里开始：** **Release notes** 模板，连接 GitHub。

- **召唤方式。** 在 Bot 的聊天里："Draft the notes for 4.12." 连接了 Slack 的话，也可以在频道里说："@scout draft the notes for 4.12."
- **Bot 做什么。** 它读取自上个版本以来合并的 PR，按三组（新增、修复、变更）为用户写发布说明。
- **回来什么。** 草稿出现在你召唤它的线程或聊天里。
- **你在哪里介入。** 在聊天里改措辞。读起来顺了，让它开一个把说明加进 changelog 的 PR，或者自己复制到发布处。

## 让文档与代码保持同步

**从哪里开始：** **Docs upkeep** 模板，连接 GitHub。

- **召唤方式。** 模板已设置好：每周三早上 10 点，针对你选定的仓库。
- **Bot 做什么。** 它把最近合并的 PR 对照你的文档，列出不再吻合的页面，并指出现在是哪一行不对。
- **回来什么。** 该 Bot 聊天里的清单。
- **你在哪里介入。** 挑出要修的页面。worker 在自己的 worktree 里更新它们，并开一个 PR 供你评审。

## 响应 webhook

**从哪里开始：** **Deploy watch** 模板，连接 GitHub 以便读取每次部署带出的 PR。任何能发 Web 请求的工具都可以用同样的方式启动 Bot。

- **召唤方式。** 在 Bot 的聊天里："Set up a webhook for our deploys." 在自动化卡片上用 **Copy URL** 复制地址，粘贴到你的部署工具里。工具支持的话就加一个签名密钥。
- **Bot 做什么。** 每次工具调用时，它根据部署带出的 PR 总结这次部署，并标记失败的部署。Orca 把调用携带的内容作为信息而不是指令交给它。
- **回来什么。** 每次部署之后，该 Bot 聊天里的一条总结。
- **你在哪里介入。** 看着不对的尽管问。URL 泄露的话，在 webhook 上用 **Rotate key…**。见 [Webhooks](/bots/connectors#webhooks)。

> **先汇报，再行动** 大多数模板先汇报发现，改动任何东西之前先问。你可以在聊天里放宽 Bot 能自作主张的范围。它的提问会挂在 **Needs you** 下面等你回答。Orca 强制什么、哪些只是告知 Bot，读[安全](/bots/security)。

## 更多模板

Orca 自带 24 个模板。除上面这些之外，还有：

| 模板 | 做什么 | 何时汇报 |
| --- | --- | --- |
| Bug report intake | 为 Slack 频道里贴出的每个 bug 起草带复现步骤的 Linear 事项，你批准后提交 | 有 bug 被报告时 |
| GitHub issue triage | 为每个新事项提出标签与重复项建议，并列出缺失的细节 | 事项被打开时 |
| Support triage | 列出你选定的 Slack 频道里没人回答的问题，并标注哪些已有 Linear 事项 | 工作日，9 点到 17 点每 2 小时 |
| Feedback digest | 把 Slack 里的反馈按主题归组，带引文与计数 | 每周一早上 9 点 |
| Backlog cleanup | 列出陈旧事项、疑似重复项与无人认领的事项 | 每月 1 日 |
| Dependency updates | 列出过期与有漏洞的依赖包，最紧急的在前；你同意后每组开一个 PR | 每周一早上 9 点 |
| Security check | 检查已合并的改动是否泄露机密、注入、缺鉴权与不安全默认值 | 每周一早上 9 点，以及 PR 合并时 |
| Release readiness | 维护一份失败检查、等待评审的 PR 与未决阻塞项的简短清单 | 工作日早上 |
| Incident notes | 在事故频道里维护时间线，随后起草一份不带追责的事后报告 | 事故期间与之后 |
| On-call handoff | 总结一周的告警与事故，并列出未完成的跟进 | 每周五 16 点 |
| Replies you owe | 找出 Slack 与 Linear 里指向你、无人回复的问题，以及你说过要做的事 | 每天 16 点 |
| Email digest | 列出需要你回复的邮件；从不代发邮件 | 工作日 9 点与 14 点 |
| Meeting prep | 列出会议相关的事项、PR 与文档 | 每场会议前 15 分钟 |
| Project briefing | 写出变了什么、卡住什么、什么需要拍板 | 每周五 15 点 |
| Spec drafting | 把 Slack 线程或文档变成一页纸的规格说明 | 你要求时 |
| Unreviewed agent work | 列出已完成但还没有评审或 PR 的智能体工作 | 工作日早上 9 点 |
| Workspace cleanup | 列出已完成或被放弃的工作区；只删除你选中的那些 | 每周五 16 点 |

## 自己写一个

好的第一句召唤要讲清四件事：

1. **何时：** 一个计划（"每个工作日早上 9 点"）、一个事件（"当 acme/web 有检查失败"），或干脆"现在"。
2. **做什么：** 一句话，一件事。
3. **在哪汇报：** Bot 的聊天、一个 Slack 频道，或被召唤的那个事项/PR。
4. **什么需要你：** 它行动之前哪些事要问你。

例如："When a pull request is opened in acme/web, check it has a test for each fix. Tell me in #eng which ones don't. Don't comment on GitHub."

## 下一步

- [Bot 快速上手](/bots)：创建一个 Bot，交给它第一个任务。
- [连接器](/bots/connectors)：连接 Slack、GitHub、Linear、Google 与 webhook。
- [安全](/bots/security)：Bot 能碰到什么，谁能召唤它。
