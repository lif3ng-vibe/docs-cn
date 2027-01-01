---
title: "Dark factory（黑灯工厂）"
source: "https://www.aihero.dev/ai-coding-dictionary/dark-factory"
---

一个代码库（或其中一部分），由[软件工厂](/terms/software-factory)写代码，而没有人读它。没有[人工评审](/terms/human-review)。人仍然可以写启动工作的 issue。但没有人读产出的代码。这个名字来自"熄灯"工厂（lights-out factories）——车间里没有人也能照常生产。

黑灯工厂是对一片代码的[氛围编程](/terms/vibe-coding)，不是对单个改动。你氛围编程时，选择不读一个你亲手要来的改动，但你知道这个改动存在。在黑灯工厂里，团队为整个片域一次性做出这个选择。此后，没有人逐个要求改动，也没有人看到改动。改动到达的速度，就是触发器启动新工作的速度。

问题在出故障时显形。你不知道改了什么，因为没有人读过这些改动。你必须调试团队里没人读过的代码。原因可能藏在众多改动中的任何一个里，而每一个都通过了检查。

[自动化检查](/terms/automated-check)和[自动化评审](/terms/automated-review)是仅有的闸门。它们没查出问题，问题就进了代码。

避免：仅因为工厂无人值守运行，就把代码库叫作"黑"。如果[agent](/terms/agent)[会话](/terms/session)以 [AFK](/terms/afk) 方式运行、且有人评审它们的 PR，那是软件工厂，不是黑灯工厂。

用法：

"计费服务的重试逻辑是谁改的？团队里没人记得。"

"计费服务是黑灯工厂。agent 合并所有通过 CI 的改动。那个改动没人读过。"
