---
title: "Software factory（软件工厂）"
source: "https://www.aihero.dev/ai-coding-dictionary/software-factory"
---

一种工作系统：[agent](/terms/agent)[会话](/terms/session)由触发器启动——一个 issue 被创建、一张时间表、一次 CI 失败、另一个会话收尾——而不是由人启动，于是更多工作以 [AFK](/terms/afk) 方式运行，人的注意力留给剩下的[人在回路](/terms/human-in-the-loop)决定。

没有工厂时，每个会话都是因为有人启动了它才存在。就连全 AFK 的工作也在等一个人：打开会话、指给它[工单](/terms/ticket)、然后发车。团队想要的产出比这允许的多。工厂把人从"启动会话"里拿出来——不一定从别的任何事里拿出来。

常见触发器，与它们启动的会话：

| 触发器 | 启动的会话 | 例子 |
| --- | --- | --- |
| issue 被创建或打标签 | 探索、修 bug、实现 | 打上 `ready-for-agent` 标签的 issue 会得到一个开 PR 的会话 |
| 时间表（cron） | 周期性维护 | 每晚修一条 lint 规则 |
| CI 失败或监控告警 | 诊断、尝试修复 | main 上一次构建失败，会得到一个找出破坏提交、提出修复的会话 |
| 另一个会话收尾 | 后续工作 | 一个 agent 开的 PR 触发一次[自动化评审](/terms/automated-review)，评审意见再触发一个修补会话 |

工厂不必覆盖整个软件流程。一个 cron 任务，跑一种会话、开一个可评审的 PR，就是工厂。从这么小起步有好处：窄的环产出小而相似的 PR，评审它们能看出这个环可以被信任到什么程度，再决定放多宽。

人可以待在工厂的任何位置——撰写并给触发会话的 issue 打标签、在实现开始前批准计划、合并前做[人工评审](/terms/human-review)。决定哪些决定仍然留给人，是主要的设计问题。一个代码库（或其中一部分），如果没有人评审工厂的产出，就是一个[黑灯工厂](/terms/dark-factory)。

用法：

"谁把 `no-floating-promises` 违规全修了？"

"工厂。cron 任务每晚挑一条 lint 规则，开一个 PR。我早上评审一下就行。"
