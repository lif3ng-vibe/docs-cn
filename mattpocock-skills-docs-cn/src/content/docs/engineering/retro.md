---
title: "retro：会话复盘沉淀检查"
source: "https://www.aihero.dev/skills-retro"
---

## 它做什么

`retro` 回看一次编码[会话](https://www.aihero.dev/ai-coding-dictionary/session)，就如何改进智能体（agent）的**[环境](https://www.aihero.dev/ai-coding-dictionary/environment)**（environment）提出建议，让下一次运行更顺利。它读的是会话自己的记录（默认是当前这一次，也可以由你指向会话日志里的某一次）。它找出智能体挣扎过的那些时刻，给你一份候选修复清单，最严重的排在前头。

它改的是环境，不是代码。拿智能体交付出去的 bug、它花了二十次[工具调用（tool call）](https://www.aihero.dev/ai-coding-dictionary/tool-call)才找到的文件、或是评审者漏掉的那条规则来说：`retro` 不直接修其中任何一个。它问的是仓库里的什么让这些事得以发生，然后提出能在下次拦住它们的检查、指针或标准。而且它只做提议。在你选定一个候选之前，什么都不会变。

## 何时使用

输入 `/retro` 来调用它；智能体自己不会主动选用它。

在一次比它本该有的样子更艰难的会话结束时用它。比如：智能体为找一样东西搜了太久，犯了一个本可以被工具拦下的错误，或是需要一条它拿不到的信息。顺利的会话没什么可教，发现都来自那些艰难的会话。如果你想要的是对这次会话产出的代码下一个评判，那就改用 [code-review](/engineering/code-review)。

## 发现落在哪里

每个候选都只属于一个类别，而类别决定了修复落在哪里：

| 会话里出了什么问题 | 拿什么修 |
| --- | --- |
| 智能体花了很久才找到一个文件或一条事实 | 用它已经在读的那个文件里的一条**导航指针**（navigation pointer） |
| 它犯了一个本可以被工具拦下的错误 | 一条**[自动化检查](https://www.aihero.dev/ai-coding-dictionary/automated-check)**（automated check）：lint 规则、类型、测试、pre-commit 钩子（hook）、CI 任务 |
| 评审者漏掉了一个主观判断（judgement call）上的错误 | 在 `CODING_STANDARDS.md` 里给评审智能体加一条规则 |
| `AGENTS.md` 或 `CLAUDE.md` 体量过大 | 把其中的引导内容（steering）挪出去，放进标准或检查 |
| 一次工具调用代价很高，回报却很少 | 精简这个工具，或者换掉它 |
| 某个引导文件里塞满了不起任何作用的行 | 删掉那些 **no-op** |
| 智能体需要一条它够不到的信息 | 拓宽它的访问面：把 dev server 日志 tee 进一个文件，给某个服务开只读访问 |

这里的主导思想是：标准属于**评审者**，而不是实现者。负责实现的智能体承受的上下文压力最大，因为它要探索、写代码、还要调试失败；评审智能体拿到一个 diff，此外什么都没有。所以新规则要放进有空间去执行它的地方，也就是评审。它绝不放进 [AGENTS.md](https://www.aihero.dev/ai-coding-dictionary/agents-md)——那个文件不管相不相关，都会载入每个会话的[上下文窗口](https://www.aihero.dev/ai-coding-dictionary/context-window)。

在 `retro` 写下任何规则之前，它先给违反行为分类。**机械性**（mechanical）的违反——被禁用的 API、某种 import 形状、一条文件位置规则——得到的是一条确定性的检查，因为检查可以失败，而标准文件里的一句话不能。只有真正的主观判断——任何 linter 都无法强制的那类——才会变成散文。如果仓库连一条护栏（guardrail）都没有（没有 pre-commit 钩子，也没有跑 lint、typecheck 和测试的 CI 任务），`retro` 会把这一点本身作为一条发现报告出来。

## 常见问题

**它会自己动手把 lint 规则写出来，还是等你点头？我能把它接成每次会话后自动运行吗？**

它会等。`retro` 只做提议。在你选定一个候选之前什么都不会改变，所以它不亲手编辑任何东西，也不自动安装钩子。这是有意为之。一位用户正是在被"自动钩子拦下了好改动"灼伤过之后，提出了这个诉求。决定什么值得一条永久检查需要主观判断，所以这个技能维持[人在回路](https://www.aihero.dev/ai-coding-dictionary/human-in-the-loop)，并保持用户调用。确实有人在每次实现运行之后都跑它。但顺利的会话没什么可教，每次会话都跑，产出的多半是没人需要的规则。没有试运行（dry-run）模式。一条提议中的检查也是普普通通的代码，所以在放手让它拦截合并之前，先拿仓库试一试。

**它会不会让 lint 规则永远堆积下去？它会建议删掉某条吗？**

会堆一部分，而这是它最薄弱的地方。它能删的是散文：引导文件里的 no-op，以及 `AGENTS.md` 或 `CLAUDE.md` 里本该属于标准或检查的引导内容。文件过大时，它会把它们标记为待删。它的判断依据只是它读的那一次会话，所以要把每一条都当成候选，拿去接受删除检验，而不是当成终审判决。它不会审计自己上个月提议的 lint 规则、钩子或 CI 任务。它只看得见一次会话，所以说不出某条规则如今触发得太频繁，也说不出它背后那个 bug 已经消失。修剪检查这件事仍然得你自己做。一条在好代码上不断触发的规则，就是该删它的信号。

**它会不会为了让各个类别都有着落，而编出泛泛的建议？**

这是对它最有力的一条批评。有用户发现："活儿一干完，AI 往往就忘了会话中段的那些挣扎，转而编出泛泛的建议来凑满 retro 的各个类别。"每个候选都必须出自会话自己的记录，所以建议是贴着那一次会话的。这一点有代价也有好处。它很少编出不相关的东西，却可能给这次会话恰好关心的事赋予过高的权重。任何追溯不到具体时刻的候选，都丢掉。严重程度排序也只当第一稿看待，因为一个安静而昂贵的错误，可能排在吵闹而廉价的错误之下。

**我的会话很长。是现在就跑，还是另起一次新的？**

默认它评审当前会话。这是最好的情况，因为那些挣扎还在[上下文窗口](https://www.aihero.dev/what-is-the-context-window)里。如果会话已经移出了[聪明区](https://www.aihero.dev/ai-coding-dictionary/smart-zone)，就[清空](https://www.aihero.dev/ai-coding-dictionary/clearing)它，再让一次新的 `/retro` 指向会话日志里的上一次会话。

**智能体反复犯同一个错。我该往 `CLAUDE.md` 里加一行吗？**

通常不该，而 `retro` 对这一点的反对比对任何事都坚决。`CLAUDE.md` 里的一行会载入每一次会话，稀释文件里其他所有内容的分量，还会随代码变动而过时。如果这个错误是机械性的，修法是一条会失败的检查；如果它是一次主观判断，就写进评审者会读的编码标准里。`AGENTS.md` 和 `CLAUDE.md` 是留给导航指针的，除此之外几乎不放别的。同样的道理，`retro` 也不是一个[记忆系统](https://www.aihero.dev/ai-coding-dictionary/memory-system)。它不存储发生过什么。它改变环境，让那个错误再也无法发生。

**我的设置里提到了 `CODING_STANDARDS.md`，但我没有这个文件。它从哪来？**

没有任何技能自带这个文件。当某次会话第一次为评审者找到一条主观判断类的规则时，`retro` 会提议创建它。你接受之后，[code-review](/engineering/code-review) 会读它。你已经在维护的其他标准文档，比如 `CONTRIBUTING.md`，也是一样的用法。

**它和 `improve-codebase-architecture` 有什么不同？**

输入不同。[improve-codebase-architecture](/engineering/improve-codebase-architecture) 只需要代码，寻找的是代码结构上的改进。`retro` 需要一份会话历史，改进的是智能体工作的环境，而不是代码。两个都用；谁也替代不了谁。

## 怎样算正常工作

- 每个候选都能追溯回会话里的一个具体时刻，而不是一条泛泛的最佳实践。
- 重复出现的错误变成会失败的检查，而且你的 `AGENTS.md` 随时间变短，而不是变长。
- 如果一条检查早已存在、只是没接上，发现的内容是把接上它，而不是新建一个的提案。
- 同类任务的下一次会话，能更快找到它需要的东西。

## 它在整体中的位置

`retro` 是主链的最后一步，也是你复盘（retro）整条链跑得如何的地方：

```txt
grill-with-docs → to-spec → to-tickets → implement → code-review → retro
```

在一次值得学习的构建之后运行它，就在同一个会话里跑，或指向那个会话的日志。顺利的构建之后可以跳过。

- [code-review](/engineering/code-review) 是 `retro` 最常调校的评审智能体。新的编码标准要放到它的标准轴（Standards）会读取的地方。
- [writing-for-agents](/productivity/writing-for-agents) 为 `retro` 提议的每一份引导文件和每个技能定下写作风格，而 `retro` 在开始之前会先载入它。

当你不确定当前情况需要哪个技能时，[ask-matt](/engineering/ask-matt) 会在整套技能中为你路由。
