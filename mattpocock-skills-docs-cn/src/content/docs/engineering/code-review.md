---
title: "code-review：两轴代码评审"
source: "https://www.aihero.dev/skills-code-review"
---

## 它做什么

`code-review` 沿两条轴评审你的 working tree（工作树）与你指定的固定点（一个提交、一个分支、一个 tag、`main`、`HEAD~5`）之间的 diff。**标准轴（Standards）**问的是代码是否遵循这个仓库的写法。**规格轴（Spec）**问的是代码是否做到了来源工单或[规格](https://www.aihero.dev/ai-coding-dictionary/spec)所要求的事。每条轴在各自的[子智能体](https://www.aihero.dev/ai-coding-dictionary/subagent)里运行，谁也看不到对方的推理。

这个技能从不合并、从不重新排序这两条轴。报告结尾给出*每条轴各自*的最严重问题，并拒绝在两轴之间评出唯一赢家。一个改动可能过一条轴而挂另一条。遵循所有约定却实现了错误东西的代码过标准轴、挂规格轴。完全照[工单](https://www.aihero.dev/ai-coding-dictionary/ticket)所求去做、却破坏仓库约定的代码正好相反。混合的裁决会让通过的那条轴把失败的那条藏起来。

## 何时使用

输入 `/code-review`，或者当你要求评审一个分支、一个 PR、进行中的工作或任何"自 X 以来"的东西时，智能体会自动选用它。

| 你的情况 | 选用 |
| --- | --- |
| 已有一个 diff，你想知道它既*建造得对*、又是*对的东西* | `code-review` |
| 你想在 diff 里猎 bug：空值路径、竞态、差一错误（off-by-one） | Claude Code 自带的内置评审，而不是这个技能（见下文的命名冲突） |
| 还什么都没写，你希望以测试优先的方式写出来 | [tdd](/engineering/tdd) |
| 需要构建一整个规格，评审也包括在内 | [implement](/engineering/implement)，它自己会调用这个技能 |
| 漂移的是整个代码库，而不只是一个 diff | [improve-codebase-architecture](/engineering/improve-codebase-architecture) |
| 有东西坏了，而你不知道为什么 | [diagnosing-bugs](/engineering/diagnosing-bugs) |

你必须提供固定点。如果没有提供，技能会向你索要而不是瞎猜。在启动任何东西之前，它会先检查 ref 能否解析、diff 是否非空，于是打错的分支名会当着你的面失败，而不是在两个子智能体内部失败。

## 前置条件

标准轴什么都不需要。它读取仓库记录的任何内容（`CODING_STANDARDS.md`、`CONTRIBUTING.md` 之类），仓库什么都没写时退回内置基线。

规格轴需要存在一个能找到的规格。它按以下顺序查找：

1. 提交信息里的工单引用（`#123`、`Closes #45`、GitLab 的 `!67`），通过追踪器文档获取。
2. 你作为参数传入的路径。
3. `docs/`、`specs/` 或 `.scratch/` 下与分支名或功能名匹配的规格文件。
4. 直接问你。

第 1 步依赖这份追踪器文档，它由 [setup-matt-pocock-skills](/engineering/setup-matt-pocock-skills) 写入。没有它，只要你递给这条轴一个路径，它仍能工作。完全找不到规格时，技能会跳过 Spec 子智能体，报告写明 "no spec available"，而不是凭空发明需求。

## 两条轴

| | 标准轴（Standards） | 规格轴（Spec） |
| --- | --- | --- |
| 问的问题 | 建造得对吗？ | 是对的东西吗？ |
| 读取 | 仓库成文的标准，加上坏味道基线 | 来源工单或规格 |
| 报告 | 对成文规则的违反（可以是硬性的），以及坏味道（永远是主观判断） | 缺失或不完整的需求、范围蔓延、实现错了的需求 |
| 每条发现都引用 | 标准文件及具体规则，或点名坏味道并附上 hunk | 规格中的某一行 |

这套设计的存在，就是为了避开一个不了解你那些标准的通用评审技能。这样的技能会标记你代码库里有意的取舍，却漏掉你的代码库真正依赖的不变量。所以在标准轴上，仓库自己的文档才是[一手来源](https://www.aihero.dev/ai-coding-dictionary/primary-source)，而且**仓库永远优先**。

**坏味道基线**位于仓库标准之下。它由 _Refactoring_（Fowler 著）第 3 章的十二个代码坏味道组成：Mysterious Name、Duplicated Code、Feature Envy、Data Clumps、Primitive Obsession、Repeated Switches、Shotgun Surgery、Divergent Change、Speculative Generality、Message Chains、Middle Man、Refused Bequest。每一个都是带标注的启发式判断（"可能是 Feature Envy"），从不算硬性违规。每一个都陈述这个坏味道是什么、该怎么修，于是每条发现到来时都自带一个修法，而不只是一句抱怨。凡是 linter 已经强制的东西，两条轴都会跳过。

## 常见问题

**它和 Claude Code 自带的 `/code-review` 命名冲突。我该怎么办？**

这是该技能被反映最多的问题，而且尚未修复。Claude Code 自带一个 `/code-review`，干的是另一回事：它在 diff 里猎 bug，而这个技能检查规格符合度与仓库标准。安装了这个库，两者中就会有一个胜出，而谁胜出取决于你的安装方式：

- **插件市场**。每个技能都会拿到 `mattpocock-skills:` 前缀，内置版在无前缀名称下变得难以触达。
- **普通 skills 安装**。本地文件胜出，这个技能会遮蔽（shadow）内置版。

推荐的答案是关掉 Claude Code 的内置技能：在 `~/.claude/settings.json` 里设置 `"disableBundledSkills": true`。这样能省下一大笔[上下文](https://www.aihero.dev/ai-coding-dictionary/context)，冲突不再是问题，而且按名字调用 `code-review` 的技能（[implement](/engineering/implement)、[implement-spec](/engineering/implement-spec)）也能触达这一个。遮蔽本身可以说是一个 Claude Code [harness](https://www.aihero.dev/ai-coding-dictionary/harness) 的 bug（技能作者本应可以给技能起任何名字），所以另一个答案是给本地副本改名。`npx skills update` 会撤销对 frontmatter 的修改或改掉的目录名。用户报告的持久办法是把这个技能 fork 成一个新名字，并从托管集合中去掉 `code-review`。记下你 fork 自哪个提交，以便手工重新同步。

**它的子智能体不断再次调用 `/code-review`，还生出更多智能体。**

这是一个已知的开放 bug。多人复现过它，而且在不止一个 harness 里。标准轴和规格轴的提示词没有禁止委派，于是子智能体可能重新发现这个技能并再次展开。有一份报告达到了 50 多个智能体。大家在 fork 上采用的修复，是在两个子智能体的任务简报里各追加一行："Do not invoke `/code-review` or spawn additional agents: perform this review directly."（不要调用 `/code-review`，也不要再生成额外智能体：直接执行本次评审。）有些人更愿意在 harness 层面处理，好让每个技能都继承这道防线。两者都还没进入正式发布的技能。如果你在无人值守下运行，留意智能体的数量。

**我该在写代码的同一个会话里运行它吗？**

最好换一个新的。正如一位读者所说："同一份上下文评审它自己，那不是评审，是装在斜杠命令里的确认偏误。"在写作会话里做评审的智能体，把塑造这段代码的每一个假设都装进了自己的上下文。独立评审者不会有这些上下文。这也是为什么有人要求 [implement](/engineering/implement) 去掉其内置评审步骤——因为那一步会在刚写完 diff 的那个会话内部运行评审。独立的版本，是你自己从一个干净会话里调用 `/code-review`。

**每张工单之后评审一次，还是最后一次性评审？**

两种都行，技能不替你决定。按工单评审能让每个 diff 小到规格轴有唯一一份清晰的规格可查，`implement` 用的就是这个模式。攒到分支末尾一次性评审，则能抓住各次按工单评审都会漏掉的工单之间的交互。拿不准的话，按工单评审，再对着分支点跑最后一轮。

**这些发现可信吗？**

不核对就不能信。子智能体的输出是假设，不是证据。有一个团队报告了十几个破坏性变更，都是散文式的评审漏掉的。这个技能把两份报告原样或轻度清理后合并，不逐条对着文件复核，所以一条发现可能引错位置或夸大影响。动手之前，先读每条发现带的引用。这个技能要求每条发现都带引用（一条标准规则、一个坏味道加它的 hunk、或一行规格），正是这一点让这些发现可核对。

**为什么我每次运行它都能找出新问题？**

每一次修复都会增添新的待评审代码，而且标准轴中靠主观判断的那一半在不同运行之间会给出不同的结果。一位读者把这个循环描述成这样："/code-review 和 /improve-code-architecture 每次都能找出新东西。我实现修复，重跑这些技能，一次又一次。"没有收敛保证。把一轮评审当作线索清单。处理那些背后有据可引的，然后停下。不要循环运行直到它返回干净，因为它永远不会。

**它会评审我未提交的工作吗？**

会。它评审从与你固定点的 merge-base 起的一切：提交、已暂存和未暂存的改动，以及 git 不忽略的新文件。你 working tree 里无关的改动也会被评审，所以先把它们 stash 起来。

## 怎样算正常工作

- 遇到坏 ref 或空 diff 时拒绝启动，而且是在任何子智能体启动之前。
- 报告以 `## Standards` 和 `## Spec` 两个独立块的形式到来，而不是一份合并的清单。
- 每条标准轴发现要么点名你仓库某个文件里的规则、要么点名十二个坏味道之一并引用 hunk；每条规格轴发现都引用规格中的一行。
- 收尾总结给出每条轴各自的最严重问题，拒绝选出总赢家。
- 找不到规格时，Spec 块会如实说明，而不是列出它从代码反推出来的需求。

## 它在整体中的位置

`code-review` 是构建链接近末端处的评审步骤：`grill-with-docs → to-spec → to-tickets → implement → code-review → retro`。它也能独立使用，指向任何你指定的分支或 PR。

- [implement](/engineering/implement) 是最近的邻居。它驱动构建，并在提交前调用这个技能作为自己的收尾评审。[implement-spec](/engineering/implement-spec) 做同样的事，但只做一次，覆盖整条集成分支（integration branch）。
- [retro](/engineering/retro) 排在它后面，并反过来调校它。当某次会话显示评审漏掉了某一类错误时，`retro` 会提出相应的检查项或 `CODING_STANDARDS.md` 规则，供标准轴随后读取。
- [pr](/engineering/pr) 在评审过的工作提上去之后撰写 PR 正文（PR body）。
- [to-spec](/engineering/to-spec) 和 [to-tickets](/engineering/to-tickets) 产出规格轴所核对的那份文档，所以含糊的规格会让那条轴含糊。
- [improve-codebase-architecture](/engineering/improve-codebase-architecture) 是面向整个代码库的对应物，因为这个技能只看一个 diff。

当你不确定当前情况想要哪个技能时，[ask-matt](/engineering/ask-matt) 会在整套技能中为你路由。
