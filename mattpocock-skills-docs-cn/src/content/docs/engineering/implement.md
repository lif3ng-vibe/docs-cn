---
title: "implement：按规格实现"
source: "https://www.aihero.dev/skills-implement"
---

## 它做什么

`implement` 构建已经定好的工作。你把它指向一张[工单（ticket）](https://www.aihero.dev/ai-coding-dictionary/ticket)、一份[规格（spec）](https://www.aihero.dev/ai-coding-dictionary/spec)，或你刚在对话里谈定的计划，它就写代码、在接缝（seam）处驱动 [tdd](/engineering/tdd)、边做边跑类型检查、最后跑 [code-review](/engineering/code-review)，并提交到当前分支。

它从不重开计划。没有访谈，没有澄清轮次，也不会提议另一种方案。上游敲定的一切就是输入，这个技能的全部工作就是把它变成一个 commit。这也是它与对着一个全新[智能体（agent）](https://www.aihero.dev/ai-coding-dictionary/agent)敲一句 “build this” 的区别——后者往往一边施工一边把方案重新设计一遍。

## 什么时候该用它

你要自己输入 `/implement` 来调用，智能体不会主动用它。它自带 `disable-model-invocation: true`，所以其他技能也无法调用它。凡是 [ask-matt](/engineering/ask-matt) 或 [to-tickets](/engineering/to-tickets) 说“然后每张工单 `/implement`”的地方，那都是给你的指令，不是智能体会自觉去做的事。

工作现在待在哪，决定这是不是对的技能：

| 工作是…… | 该用什么 |
| --- | --- |
| 追踪器上的一张工单 | `/implement #42`，一张工单一个[会话（session）](https://www.aihero.dev/ai-coding-dictionary/session)，工单之间[清空（clearing）](https://www.aihero.dev/ai-coding-dictionary/clearing)上下文 |
| 一份规格，还没拆，且构建跨会话 | 先 [to-tickets](/engineering/to-tickets)，然后每张工单 `/implement` |
| 一份规格，且构建很小 | 直接对着规格 `/implement` |
| 只在你刚进行的对话里，且规模还小 | 就地 `/implement`，同一个窗口里 |
| 还哪儿都没写下来 | [grill-with-docs](/engineering/grill-with-docs)，没有代码库则用 [grill-me](/productivity/grill-me) |
| 一个想测试先行、没有规格的具体行为 | 直接 [tdd](/engineering/tdd) |
| 已经建好了，你想检查它 | 直接 [code-review](/engineering/code-review) |

“同会话”这种情况值得一提，因为技能自己的第一行没覆盖它。`SKILL.md` 说的是 “the spec or tickets”，这会推着[模型（model）](https://www.aihero.dev/ai-coding-dictionary/model)去找一个并不存在的文件。如果计划只存在于线程里，调用时就直说。

## 前置条件

`implement` 提交到你当前所在的分支。它不建分支，也不问。开工前确认自己就在想让这份工作落上去的那个分支上。

如果工单来自 [to-tickets](/engineering/to-tickets)，那么是 [setup-matt-pocock-skills](/engineering/setup-matt-pocock-skills) 配置了它们所在的追踪器。`code-review` 收尾时读同一份配置，找到最初那份规格。

## 一次运行做什么

一次运行有五个步骤，依序：

1. 读工单及其规格（如果有的话），理出接缝。
2. 在改变行为之前，驱动 [tdd](/engineering/tdd)，由它与你约定接缝，一次一个红绿（red-green）切片。
3. 频繁类型检查，边做边跑单个测试文件。
4. 完整测试套件只在最后跑一次。
5. 跑 [code-review](/engineering/code-review)，然后提交到当前分支。

一次运行覆盖一张工单。[to-tickets](/engineering/to-tickets) 产出的工单是曳光弹（tracer bullet）式的垂直切片（vertical slice），体量按单个全新[上下文窗口（context window）](https://www.aihero.dev/ai-coding-dictionary/context-window)裁剪，所以预期的节奏是：清空上下文，实现一张工单，提交，再清空。每次运行只需要它的工单和规格，所以上一张工单的上下文可以丢弃。

## 事先约定的接缝

这个技能的核心概念是**接缝（seam）**——你在其上观察行为、而不伸进内部的公共边界。测试住在接缝上。接缝在任何代码存在之前就约定好，测试便能持久，底下的实现可以重写而测试不动。

“事先约定”这部分很要紧，也是这个技能最薄弱的一点。`implement` 内部没有任何东西去约定接缝。发问的是 `tdd`，它拒绝在未经确认的接缝上写测试。所以实践中，约定要么发生在上游的规格里，要么发生在运行的头几个来回里。如果哪儿都没发生，运行就变成“直接写代码吧”，而且没有任何东西提醒你。在规格里点名接缝，正是为了拦住这一点。

## 常见问题

**它跑完了，可我的工单还开着，验收标准也还没勾。**

对，而且符合预期。`implement` 没有收尾步骤。它止于 commit，从不碰工作项。GitHub Issues 和本地 markdown 追踪器上都是如此，所以这不是追踪器集成的问题。它也不处置 `code-review` 产出的发现，不去勾最初那张工单上的 `- [ ]` 框。关工单、对账验收标准，都由你自己来。这在依赖链上影响最大，因为 `to-tickets` 把前沿（frontier）定义为阻塞项全部关闭的那些工单。什么都不关，就永远没有任何东西看起来被解锁了。

**我能把它对准全部工单一次跑，或者并行跑好几个吗？**

`/implement` 做不到：一次调用，一张工单。要一次运行吃下整份规格，用 [implement-spec](/engineering/implement-spec)——它把就绪前沿（ready frontier）上的每张工单交给一个自带 worktree 的[子智能体（subagent）](https://www.aihero.dev/ai-coding-dictionary/subagent)，再把结果合并到一条集成分支（integration branch）上。在同一个检出里并排跑多个 `/implement` 会话，比“不支持”更糟。一份实地报告描述过：一个会话里的 `git commit --amend` 落到了另一个会话的 commit 上，一个 stash 从 `refs/stash` 里消失，commit 落上了错误的分支——这一切发生在同一个下午、横跨三张工单。这些会话共享同一个工作目录、同一个 index、同一个 HEAD。用户用 git worktree 变通，但 `refs/stash` 也是跨 worktree 共享的，所以光靠 worktree 解决不了 stash 那种情况。

**它能不开 commit、改开 pull request 吗？**

没有内置。它直接提交到当前分支。好几个人觉得这太急了——代码落了地，他们还没来得及验证能不能用。没有配置开关，也没有 PR 模式。大家的变通是在调用时改口（“提交到一个分支并开一个 PR”），或者改自己本地那份技能。当智能体确实动笔写 PR 时，[pr](/engineering/pr) 负责塑造它的 PR 正文（PR body）。

**能把评审挡在这次运行之外吗？**

能。有些人就是不想要评审出现在运行里，因为智能体评审自己刚写的代码时，会偏向自己的解法。在一个全新会话里对照某个固定点跑 [code-review](/engineering/code-review) 是正当的替代方案。那个技能把自己的两条轴放进分开的子智能体里跑，也是出于同一个偏向。

**一张工单烧掉 150k token。是我用错了吗？**

多半不是。更可能是工单太大。一次运行要做代码库勘察、每个接缝一轮红绿循环、完整套件、外加一次评审，所以一张不小的工单超过 100k [token](https://www.aihero.dev/ai-coding-dictionary/token) 属于正常，不是出了故障的信号。解法在上游。在 [to-tickets](/engineering/to-tickets) 里把工单裁到合适体量，让每张都装进一个全新窗口。单张工单老是超出，就拆它，而不是调高[用力度（effort）](https://www.aihero.dev/ai-coding-dictionary/effort)。

**全新会话里 `/implement #2` 做了一件完全不相关的事。**

智能体把 `#2` 对到了上下文里的另一张编号清单上——比如一个 todo 文件或一张核对清单——而不是配置好的追踪器。现在 `implement` 会从工单追踪器拉取传入的引用（以及它的规格，如果有的话），开工前先报出工单标题，引用有歧义时会发问。确认那个标题就是你要的工单；传入 issue URL 或 `owner/repo#2` 则能把歧义彻底消除。

## 怎么算正常工作

- 会话开场先读工单或规格、复述它要构建什么，而不是反过来问你构建什么。
- 你能在轨迹里看到货真价实的 `tdd` Skill 工具调用，而不只是 diff 里凭空冒出的测试。
- 运行期间类型检查和单个测试文件反复执行，完整套件在临近结尾跑一次。
- 不用你催它继续，运行自己走到当前分支上的一个 commit。
- diff 恰是一张工单的体量：一条纵贯各层的垂直切片，而不是几张工单扫在一起。

## 它在整体中的位置

`implement` 是主链路的构建步骤：

```txt
grill-with-docs → to-spec → to-tickets → implement → code-review → retro
```

它的邻居是 [to-tickets](/engineering/to-tickets)，产出它消费的工单、声明决定先后顺序的阻塞边；[tdd](/engineering/tdd)，它在每条接缝上内部驱动；以及 [code-review](/engineering/code-review)，提交前运行。它位于规划类技能的下游，并且信任它们。它不会重新校验交到手里的东西的形状，所以一张结构糟糕的地图或按层横切的工单会照着写的样子被建出来。

正是这份信任，[wayfinder](/engineering/wayfinder) 才在 [to-spec](/engineering/to-spec) 处汇入链路，而不是把自己的地图直接绕进 `implement`。只有当工作量事后证明很小，才从地图直接进 `implement`。

拿不准自己身处哪条流程时，[ask-matt](/engineering/ask-matt) 是整个技能集的路由器。
