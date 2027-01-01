---
title: "implement-spec：并行落地整份规格"
source: "https://www.aihero.dev/skills-implement-spec"
---

## 它做什么

`implement-spec` 接过一份[规格](https://www.aihero.dev/ai-coding-dictionary/spec)和它的[工单](https://www.aihero.dev/ai-coding-dictionary/ticket)，在一次运行里把整件事落地。负责编排的[智能体](https://www.aihero.dev/ai-coding-dictionary/agent)把每张工单交给一个[子智能体](https://www.aihero.dev/ai-coding-dictionary/subagent)在自己的 git worktree（工作树）里实现，把每条完成的分支并进同一条**集成分支（integration branch）**，对结果运行一遍 [code-review](/engineering/code-review)，然后把工单解决掉。

它把工单读成一张**任务图（task graph）**，而不是一份清单。阻塞边（blocking edge）决定什么能开工，于是任一时刻都存在一个**前沿（frontier）**——阻塞已全部落地的那些工单——前沿上的每张工单同时开跑。这正是它与一张一张做工单的区别。定节奏的是图的形状，不是工单在追踪器上的先后顺序。

## 何时使用

输入 `/implement-spec` 来调用它；智能体不会自行选用它。

| 你的情况 | 去哪里 |
| --- | --- |
| 一份已按阻塞边拆好工单、想在一次运行里落地的规格 | `/implement-spec` |
| 一次只做一张工单，在你自己的[上下文窗口](https://www.aihero.dev/ai-coding-dictionary/context-window)里，工单之间做[清空](https://www.aihero.dev/ai-coding-dictionary/clearing) | [implement](/engineering/implement) |
| 一份还没拆成工单的规格 | 先用 [to-tickets](/engineering/to-tickets) |
| 一小块没有真正图结构的工作 | 直接用 [implement](/engineering/implement) |

## 前置条件

- **工单追踪器（issue tracker）。** 技能从这个追踪器上读取工单，也在它上面解决工单，追踪器由 [setup-matt-pocock-skills](/engineering/setup-matt-pocock-skills) 配置。如果一个都没配置，它会停下来让你先去运行那个技能，而不是自己猜。
- **带阻塞边的工单**，也就是 [to-tickets](/engineering/to-tickets) 写出来的那种。没有边，图就是平的，所有工单会同时开工。
- **能在后台运行子智能体、并给每个子智能体一个 git worktree 的[框架](https://www.aihero.dev/ai-coding-dictionary/harness)。** 这个技能存在的意义就是让工单同时跑，所以在一个一次只能跑一个子智能体的框架上，它只是一个更慢的 `implement`。

## 集成分支

所有东西都落在同一条分支上。每个实现者（implementer）：

1. 开工之前，先确认自己的 worktree 是基于集成分支的；
2. 用 [tdd](/engineering/tdd) 构建自己的工单，以红绿（red-green）的节奏一次推进一条切片；
3. 在报告完成之前，先把集成分支的 tip（分支最新提交）并进自己的分支，这样落地就是一次快进（fast-forward）。

要不要有 pull request（PR），由追踪器决定。如果你的追踪器通过 PR 关闭工作，或者你主动要一个，技能会在第一次合并之后开一个草稿 PR（draft PR）。收尾时它会重写 PR 描述，把代码评审的报告作为评论贴到 PR 上，并把 PR 标记为 ready。否则，运行就停在集成分支上，每张工单按你的追踪器关闭工作的方式解决——对着本地 markdown 追踪器，这条路完全可以离线走通。

实现者通过[上下文指针](https://www.aihero.dev/ai-coding-dictionary/context-pointer)与编排者（orchestrator）沟通，指向的是规格本身、工单、共享的探索笔记（exploration notes）和更早的提交，而不是粘贴过来的摘要。这让每个子智能体的提示保持短小，也给编排者的窗口留出装下整张图的空间。

## 常见问题

**这和我自己对每张工单运行 `/implement` 有什么区别？**

这个技能就是为了回答这个问题而存在的。在它发布之前，人们不断造出自己的版本，一位用户这样描述需求：他想要"子智能体去实现工单"，而不是"当一份规格可能包含 5 张以上工单时，还得逐个新建会话、告诉它们一张一张实现工单"。用 `implement` 时，你是调度员（dispatcher）：每张工单一个[会话](https://www.aihero.dev/ai-coding-dictionary/session)，中间做[清空](https://www.aihero.dev/ai-coding-dictionary/clearing)，哪些工单解除了阻塞也得你自己盯着。`implement-spec` 把这份活交给一个负责编排的会话。代价是：工单落地时你不再逐张读到它的工作，你要等到最后才评审集成分支。要开始一次运行，先清空上下文，再输入 `/implement-spec`，并带上指向规格的指针（一个工单编号或一个文件路径）。没有真正图结构的小改动，跳过它，直接用 `implement`。

**它需要 GitHub 吗？我希望它停在分支上就收工。**

现在不需要了。一位喜欢开发中版本的用户提的正是这个意见："它在最后创建一个 PR，这需要像 GitHub 这样的在线仓库。我希望它能离线做同样的工作，停在所有工作合并完的那条分支上。"如今运行就结束在集成分支上。只有当配置的追踪器通过 PR 关闭工作、或者你主动要一个时，PR 才会开，所以在本地 markdown 追踪器上，运行结束时每张工单都已解决，工作都已合并到分支上。

**它的评审与修复循环跑了几个小时，或者一直去"修复"还没构建的工单。**

这两种情况都发生在 `code-review` 跑到了技能给它留的那个唯一时机之外的时候。它拿整份规格来对照代码，所以只有每张工单都落地之后它才有意义。如果它在运行中途跑起来，每张还没构建的工单都会被读成一次失败。智能体于是去构建那张工单，而这又触发新一轮评审。收尾时，技能会运行一次 `code-review`，把每一条发现（finding）都交给一个修复子智能体，但它还没说这轮修复之后该在何时停下。有用户报告一个五张工单的功能，"评审与修复循环花了大约四个小时"。如果你看到第二轮大范围评审开始，就告诉它只针对已修复的发现做聚焦检查，然后停下。要有心理准备：第一轮评审会找到真问题。运行的产出是一份由评审来完成的草稿，不是能单独拿去上线的东西。

**它像 `implement` 那样驱动 `tdd` 吗？**

现在是了，虽然一开始不是。运行开发中版本的用户注意到"实现子智能体不会继承 /tdd 指令"，于是从一张工单放大到整份规格时，红绿就停了。如今每个实现者都用 `tdd` 构建自己的工单。但仍然没有像 `implement` 会话里那样的交互式确认接缝（seam）的步骤，所以想把接缝固定下来，就在规格或工单里点名它们。

**两个实现者并行跑，撞在了同一个文件上，或者给同一个东西起了不同的名字。**

worktree 不能消除冲突，只是把冲突推迟到合并的时候。从工单文本写出的阻塞边，是对"每张工单会碰哪些文件"的猜测，而位于"代码库不同部分"的两张工单仍然会共享一个消息目录（message catalogue）、一个配置注册表（config registry）或一个类型。每个实现者只看得到自己的工单和共享笔记，永远看不到对方进行中的工作，所以有一位用户的 web 工单和 mobile 工单给同一个字符串加了字段，一个叫 `blockedSince`，一个叫 `blockedOn`。当两张前沿工单要碰同一个共享文件时，要么在它们之间补一条阻塞边，让它们一前一后地跑，要么让探索笔记把每张工单要新增的名字精确定下来。

**被阻塞的工单永远不开工，哪怕阻塞它的工单已经合并。**

这是 GitHub 上的一个已知问题。追踪器的 blocked-by 计数只有在一张阻塞工单*关闭*时才会下降，而工单通常在 PR 合并时才关闭，那已经是运行的终点。作为起始图的来源，追踪器是对的；但跑到一半，它就是个过时的来源。让编排者自己去追踪哪些工单已经并入了集成分支，并据此计算前沿。

**它能取代 Sandcastle 或 AFK 脚本吗？**

不能。人们这么问，是因为这些技能如今伸进了实现环节："Sandcastle 还用得上吗？你的这些技能现在好像也能处理实现了。" `implement-spec` 把编排交给一个智能体，在一个框架会话里完成——这不需要任何基础设施，还让你能旁观和随时打方向。对真正 [AFK](https://www.aihero.dev/ai-coding-dictionary/afk) 的工作来说，一个确定性的循环（deterministic loop），比如 [Sandcastle](https://github.com/mattpocock/sandcastle)、一个 shell 脚本或一个 CI 任务，更快、更便宜、也更可靠，因为做编排决策的不是智能体。

**一张工单的关键测试在它的 worktree 里被跳过了，而它报告了绿色。**

worktree 里只装着 git 追踪的东西。读取被 gitignore 的 fixture、本地数据库或凭据的测试，在那里会悄悄跳过。如果一张工单的验证依赖未被追踪的材料，就告诉编排者改到主 checkout 里去运行它。

## 怎样算正常工作

- 只要图允许，就有多个实现者同时在跑，而不是一个接一个。
- 一张工单的最后一个阻塞者一落到集成分支上，它就开工，而不是等整场运行结束。
- 每张工单的轨迹里都看得到 `tdd` 在跑，失败的测试出现在代码之前。
- 并进集成分支的都是快进，不是冲突解决。
- 运行结束在同一条分支上，每张工单都已解决，PR 只在你的追踪器需要时才存在。

## 它在整体中的位置

`implement-spec` 是主链的构建步骤，作为对每张工单各跑一次 [implement](/engineering/implement) 的并行替代：

```txt
grill-with-docs → to-spec → to-tickets → implement-spec → retro
```

它的邻居是 [to-tickets](/engineering/to-tickets)，也就是声明阻塞边、让 `implement-spec` 读成任务图的那一步；以及 [code-review](/engineering/code-review)，`implement-spec` 在收尾之前对集成分支运行它。当你不确定自己在哪条流程里时，[ask-matt](/engineering/ask-matt) 是覆盖全套技能的路由。
