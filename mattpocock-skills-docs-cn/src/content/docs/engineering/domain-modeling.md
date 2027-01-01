---
title: "domain-modeling：领域建模"
source: "https://www.aihero.dev/skills-domain-modeling"
---

## 它做什么

`domain-modeling` 在你做设计的同时，构建并磨利一个项目的**统一语言（ubiquitous language）**。它会挑战一个与词汇表冲突的术语，在你用词含糊处要一个精确的词，用具体场景检验一段关系，直到边界严丝合缝。

它是**主动的**纪律，不是被动的。任何技能都能读 `GLOSSARY.md` 借用其词汇。这个技能属于你在*改动*模型的时刻，这也正是它会打断你的原因。一个术语被你敲定的那一刻，它就地写进 `GLOSSARY.md`、写在对话中间，而不是最后产出一份整洁的词汇表。最后写出的那份词汇表是一段[会话](https://www.aihero.dev/ai-coding-dictionary/session)的摘要；就地版才是会话的产出。

## 什么时候该用它

输入 `/domain-modeling`，或任务合适时由智能体自动够到。实践中，自动调用是这个技能最弱的一环。当 `grill-with-docs` 或 `wayfinder` 说要加载它时，[模型](https://www.aihero.dev/ai-coding-dictionary/model)经常加载了 `grilling` 而跳过它。如果一场[追问（grilling）](https://www.aihero.dev/ai-coding-dictionary/grilling)跑完而 `GLOSSARY.md` 纹丝未动，就是发生了这种事。在另一个技能旁边点名调用它即可。

问题出在*用词*上时用它：

| 处境 | 动作 |
| --- | --- |
| 两个人说 "cancellation" 各有所指 | `domain-modeling`：选出规范术语，另一个列进 `_Avoid_` |
| "Account" 在三个文件里干着三份工 | `domain-modeling`：拆成 Customer 和 User |
| 你刚做了一项难以逆转的架构选择 | `domain-modeling`：它提议一份 ADR，前提是这项选择够得上门槛 |
| 问题在模块的*形状*：接缝放哪、接口多深 | [codebase-design](/engineering/codebase-design) |
| 你要在开工前把整个方案盘问一遍 | [grill-with-docs](/engineering/grill-with-docs)，由它在底下驱动本技能 |
| 你想查一个术语，不是改它 | 什么都不用。读 `GLOSSARY.md`。它就是个文件。 |

## 前置条件

没有。技能往两处写入，两处都惰性创建：

- 仓库根目录的 **`GLOSSARY.md`**。第一个术语被你敲定时，技能创建它。若根目录有 `GLOSSARY-MAP.md`，术语则写进地图指向的那个分上下文的 `GLOSSARY.md`。
- **`docs/adr/`**。第一份够得上门槛的 ADR 落笔时，技能创建它。

开工前什么都不需要存在，技能也不会预先创建任何东西。

## 两样产物，两道门槛

词汇表和 ADR 的门槛不同。这个技能的大部分麻烦，来自把两者混为一谈。

| | `GLOSSARY.md` | `docs/adr/NNNN-slug.md` |
| --- | --- | --- |
| 装什么 | 术语。一样东西**是**什么，一两句话，被弃用的同义词列在 `_Avoid_` 下 | 一项决策，一到三句话：背景、选择、理由 |
| 写入门槛 | 一个含糊的词变成了规范术语 | **三条全过**：难以逆转、脱离上下文令人意外、真实取舍的结果 |
| 怎么写 | 就地，术语敲定那一刻 | 提议，不擅自落笔 |
| 永不装 | 实现细节、[规格（spec）](https://www.aihero.dev/ai-coding-dictionary/spec)、草稿本、泛泛的通用概念 | 本场会话每个选择的流水账 |

ADR 三条测试漏掉任何一条，就没有 ADR。容易逆转的决策直接逆转就好；不令人意外的决策没人会问；没有真实替代方案的决策，记下来的只是"你做了显然的事"。

`GLOSSARY.md` 那条规则最重要，因为实践中败坏的就是它。**它是词汇表，仅此而已。**放任不管时，模型会把“写 `GLOSSARY.md`”当成把你给的每个答案都持久化的许可，文件就变成一份越写越长的规格。这是这个技能被报告最多的问题，横跨好几个模型。

## 交叉核对，以及它止步于何处

当你陈述某样东西如何工作时，技能去核对代码，并指出任何矛盾。*"你的代码取消的是整个 Order，但你刚说部分取消是可能的——哪个对？*"技能让语言和代码先当众达成一致，然后才动其中任何一边。

它交叉核对的只有**代码**、已提交的 `GLOSSARY.md` 和 ADR，别的都不查。它不搜你的工单追踪器。如果你的团队几个月前在某个已关闭工单里把一场命名冲突吵透并定案，技能会把它当作新问题重新摆出来。有一个[开放请求](https://github.com/mattpocock/skills/issues/717)要修这一点。在那之前，变通办法是把指令写进你自己的 `docs/agents/domain.md`，技能本来就读它。

## 常见问题

**我的 `GLOSSARY.md` 有 500 行。1000 行。3000 行。怎么办？**

体量是症状。病根在于文件吸收了实现细节和从来就不属于词汇表的决策。修复靠一句直给的指令：`/grill-with-docs make my GLOSSARY.md more concise and remove any implementation details from it`。对一个虚胖的文件跑一遍，大半就没了。只有当文件足够精炼、却仍覆盖读者不愿同时装进脑子的两个领域时，才用 `GLOSSARY-MAP.md` 拆分。拆一个虚胖的文件只会得到几个虚胖的文件。技能在这方面的指引还不足以防患于未然，跟踪这件事的 issue 仍开放。

**我需要一份 `GLOSSARY.md` 还是一份 `GLOSSARY-MAP.md`？**

从一份 `GLOSSARY.md` 起步。数的是[限界上下文（bounded context）](https://martinfowler.com/bliki/BoundedContext.html)，不是包：一个有二十个包的 monorepo 也能共享同一套语言。当同一个词在仓库的两个部分含义不同、且两种含义都成立时，再换用 `GLOSSARY-MAP.md`。要执行拆分，运行 `/domain-modeling split GLOSSARY.md by bounded context`。每个上下文得到自己的 `GLOSSARY.md`，仓库根目录的地图链接到它们。

**为什么叫 `GLOSSARY.md` 而不是 `CONTEXT.md`？**

1.3.0 之前它叫 `CONTEXT.md`（以及 `CONTEXT-MAP.md`）。这个文件是词汇表，仅此而已，`GLOSSARY.md` 就把这一点说出来了，而且正如一位读者所说，“对 AI 智能体来说，一切都是[上下文](https://www.aihero.dev/ai-coding-dictionary/context)”。如果你的仓库还留着 `CONTEXT.md`，重跑一次 `/setup-matt-pocock-skills`：它会提议用 `git mv` 挪走这个文件，并更新 `docs/agents/domain.md`。集里每个技能找的都是 `GLOSSARY.md`，留着旧名意味着给它们全部打补丁。

**`/ubiquitous-language` 去哪了？**

已移除，而且不是弃用。它的职责并入了 `domain-modeling`——后者持续维护整个模型，而不是从一场对话里倒出一份词汇表。词汇的执行现在变得更承重，而不是更轻。它跑在追问、分诊和绘图的底下，而不是一场你得记得去做的独立环节。

**怎么给一个没有词汇表的代码库建一份？**

明确开口要，而不是等它自然积累。文档化路径是 `/grill-with-docs help me scaffold my existing repo with a GLOSSARY.md`。做好被长篇盘问的准备。有用户报告文件成形前被问了 50 多个问题。顺带的使用在存量仓库上积累词汇表的速度实在太慢。

**我能保留领域建模、但用自己的 ADR 格式吗？**

今天做不到干净分离。词汇表一半和 ADR 一半装在同一个技能里，于是已有一套 ADR 约定（不同模板、不同位置、不同命名）的团队，拿到的指令与自家风格冲突。目前的选项是把技能复制到本地改，或者在你仓库自己的智能体文档里覆盖 ADR 约定。把两者拆开是一个[开放请求](https://github.com/mattpocock/skills/issues/557)。

**词汇表真的物有所值吗？它多了一件要评审的产物，还会过期。**

有时确实不值。DDD 越贴近实现越没用。回报在上游，在命名和概念对齐里，不在聚合与分层的仪式里。同义词控制在命名边界上要紧：模块名、表名、状态枚举、工单标题、CLI 命令。在普通行文里它要紧的程度低得多。还有一条反对意见：领域术语压缩的是*人与人*之间（已共享这套词的人）的沟通，而智能体对平实的英文描述响应如常。按这种读法，词汇表的价值在于让你和评审者与智能体的所作所为保持对齐，而不是让智能体变得更好。一天的活儿，跳过它。而且一份没人评审、由智能体代笔的词汇表比没有更糟：它会被笃定的断言填满，而后来的会话把这些断言当作事实。

**它能替我把含糊的提示词变成领域语言吗？**

不能，也没有做这件事的技能计划。一种你自己都不理解的领域语言，写下来毫无意义。这个技能在你已有理解之后强制精确；它不发明你没有的词汇。相关的陷阱是不做建模却使用领域词。正确的名词盖在错误的概念上，产出的东西读着对、其实不对。

## 正常工作的标志

- 它把你拦在半句话上，问你两个东西指的是哪一个，而不是自己挑一个继续。
- `GLOSSARY.md` 在对话**进行中**变化，而不是结尾爆发一次。
- 它拒绝为你明天就能撤销的东西写 ADR，并且说得出三条测试败在哪条。
- 新条目用一两句话定义一样东西*是*什么，并在 `_Avoid_` 下写明你放弃的词。
- 你的代码和你的句子打架时，它把代码原文引给你看。
- `GLOSSARY.md` 变短的频率和变长一样高。

## 它在全局中的位置

`domain-modeling` 是一个**模型调用的参考**，更多时候跑在其他技能*底下*，而不是独立运行。[grill-with-docs](/engineering/grill-with-docs) 通过一场[追问会话](https://www.aihero.dev/my-grill-me-skill-has-gone-viral)驱动它，[wayfinder](/engineering/wayfinder) 绘图时加载它，[triage](/engineering/triage) 用它让[工单](https://www.aihero.dev/ai-coding-dictionary/ticket)说项目自己的话，[improve-codebase-architecture](/engineering/improve-codebase-architecture) 在决策落定时调用它。它最近的同胞是 [codebase-design](/engineering/codebase-design)。两者合起来是其余一切底下的词汇层，这个管*领域*，那个管模块的*形状*。它也可以直接够到——当你想要这套纪律、又不想走完通常会加载它的那个技能的步骤时。拿不准哪个技能合适时，[ask-matt](/engineering/ask-matt) 为你路由。
