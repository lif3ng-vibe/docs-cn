---
title: Thariq：会话管理与 1M 上下文（2026-04-16）
description: Thariq 于 2026 年 4 月 16 日分享的 Claude Code 会话管理指南：上下文窗口、压缩、回退与子代理的实战取舍。
---

一篇关于在 Claude Code 中管理会话、上下文窗口与压缩的指南，由 Thariq（[@trq212](https://x.com/trq212)）于 2026 年 4 月 16 日分享。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

有了 100 万 token 的上下文窗口，Claude Code 能够更可靠地处理更长的任务——但如果在管理会话上不够用心，它也打开了对上下文污染的大门。会话管理比以往任何时候都重要：什么时候从头开始，什么时候压缩，什么时候回退，什么时候委托给子代理。

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/1.png" alt="Thariq 的开场推文" width="50%" />

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/2.png" alt="会话管理简介" width="50%" />

---

## 上下文、压缩与上下文腐化快速入门

上下文窗口是模型在生成下一条回复时能一次性"看到"的全部内容。它包括你的系统提示词、到目前为止的对话、每一次工具调用及其输出，以及读过的每一个文件。Claude Code 拥有 **100 万 token** 的上下文窗口。

不幸的是，使用上下文有一笔轻微的代价——**上下文腐化（context rot）**。随着上下文增长，模型性能会下降，因为注意力被分散到更多 token 上，较早且无关的内容开始干扰当前任务。对于 1M 上下文模型来说，大约在 **30 万—40 万 token** 左右就会出现一定程度的上下文腐化，但它高度依赖于具体任务——并非铁律。

上下文窗口是一个硬性截断点。当接近窗口尽头时，你需要总结任务并在新的上下文窗口中继续——这就是**压缩（compaction）**。你也可以自己主动触发压缩。

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/3.png" alt="上下文窗口示意图" width="50%" />

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/4.png" alt="上下文腐化解释" width="50%" />

---

## 每一轮对话都是一个分支点

当 Claude 结束一轮对话后，你接下来能做的选择多得惊人：

- **继续（Continue）**——在同一会话中再发一条消息
- **/rewind（esc esc）**——跳回到之前某条消息，从那里重试
- **/clear**——开启新会话，通常会带上你从刚才的工作中提炼出的一份简报
- **压缩（Compact）**——总结目前为止的会话，然后在总结之上继续
- **子代理（Subagents）**——把下一块工作委托给一个拥有自己干净上下文的智能体，只把它的结果拉回来

虽然最自然的做法就是直接继续，但另外四个选项的存在就是为了帮你管理上下文。

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/5.png" alt="压缩与分支示意图" width="50%" />

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/6.png" alt="一轮对话后的五个选项" width="50%" />

每个选项向后携带的现有上下文各不相同：

| 全新会话 | 压缩 | 子代理 | 回退 | 继续 |
|:---:|:---:|:---:|:---:|:---:|
| 仅你的简报 | 有损摘要 | 全部 + 结果 | 保留前缀、截去尾部 | 一切保留 |
| *一点也不带* | | | | *全部保留* |

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/7.png" alt="上下文携带程度光谱" width="50%" />

---

## 何时开启新会话

新的 1M 上下文窗口意味着你现在可以更可靠地完成更长的任务——比如从零构建一个全栈应用。但模型还没耗尽上下文，不代表你就不该开启新会话。

**一般经验法则：当你开始一项新任务时，也应该开启一个新会话。**

一个灰色地带是：你可能想做相关任务，其中一部分上下文仍然必要，但不是全部。比如为你刚实现的功能编写文档。你当然可以开启新会话，但 Claude 就得重新读一遍那些文件，会更慢也更贵。既然写文档可能不是对智能水平特别敏感的任务，多带一些上下文换取效率提升多半是值得的。

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/8.png" alt="何时开启新会话" width="50%" />

---

## 用回退代替纠正

如果让 Thariq 挑一个最能体现良好上下文管理的习惯，那就是**回退（rewind）**。

在 Claude Code 中，连按两次 Esc（或运行 `/rewind`）可以让你跳回到之前任何一条消息，并从那里重新提示。那个时间点之后的消息会从上下文中丢弃。

**纠正**（在失败的尝试 A 之后说"不对，试试 B"）会把失败的尝试留在上下文里：
> 上下文 = 文件读取 + 2 次失败尝试 + 2 次纠正 + 最终修复

**回退**（跳回到失败尝试之前，带着你学到的东西重新提示）则更干净：
> 上下文 = 文件读取 + 一次带着经验的提示 + 最终修复

回退往往是更好的做法。比如，Claude 读了五个文件，尝试了一种方案，结果行不通。你的本能可能是输入"这样不行，改试 X"。但更好的做法是回退到刚读完文件之后，带着你学到的东西重新提示："不要用方案 A，foo 模块并没有暴露那个接口——直接用 B。"

你也可以使用 **"summarize from here"（从此处总结）**，让 Claude 总结自己的所学并生成一条交接消息，有点像"未来的 Claude"在尝试过某件事却发现行不通之后，写给之前那个自己的一条留言。

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/9.png" alt="纠正与回退对比示意图" width="50%" />

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/10.png" alt="回退并使用 summarize from here" width="50%" />

---

## 压缩与全新会话的取舍

当会话变长之后，你有两种方式给它减重：`/compact` 或 `/clear`（然后从头开始）。它们感觉相似，行为却截然不同。

**压缩**（Compact）会让模型总结到目前为止的对话，然后用这份摘要替换历史。它是有损的——你把"什么重要"的判断交给了 Claude，但自己一个字都不用写。Claude 可能在收录重要经验与文件方面做得更全面。你还可以通过传入指令来引导它（`/compact focus on the auth refactor, drop the test debugging`）。

- **任务进行中**：保持势头——细节可以模糊些
- 成本低，接着干

**全新会话 + 简报**（`/clear`）意味着由*你*写下什么重要（"我们正在重构 auth 中间件，约束条件是 X，关键文件是 A 和 B，方案 Y 已经排除"），然后干净地开始。这更费事，但最终得到的上下文正是*你*认定相关的内容。

- **高风险**的下一步——在 10 万 token 的探索里只挖出一个关键事实
- 更费事，但更精确

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/11.png" alt="压缩与全新会话对比" width="50%" />

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/12.png" alt="压缩与全新会话示意图" width="50%" />

---

## 什么会导致糟糕的压缩？

如果你经常跑长时间的会话，可能注意过有些时候压缩的效果会特别差。当模型无法预测你的工作方向时，就可能出现糟糕的压缩。

比如，自动压缩（autocompact）在一段漫长的调试会话后触发，把整个排查过程总结了一遍。你的下一条消息是"现在把我们刚才在 bar.ts 里看到的另一个警告也修掉"。但由于整个会话聚焦在调试上，那个另外的警告可能已经被从摘要里丢掉了。

这一点尤其棘手，因为受上下文腐化影响，模型在压缩时正处于它最不聪明的时刻。有了 100 万上下文，你有更充裕的时间主动执行 `/compact`，并附上一段描述你接下来想做什么的说明。

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/13.png" alt="糟糕压缩示意图" width="50%" />

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/14.png" alt="糟糕压缩解释" width="50%" />

---

## 子代理与全新上下文窗口

子代理是一种上下文管理手段，适用于你事先就知道某块工作会产生大量不会再用的中间输出的场景。

当 Claude 通过 Agent 工具生成一个子代理时，该子代理会得到自己全新的上下文窗口。它可以按需做尽可能多的工作，然后把结果加以综合，最终只有最终报告返回给父级。

心中自问的测试：**这份工具输出我之后还会用到，还是只需要结论？**

子代理退出时，探索产生的噪声会被垃圾回收——20 次文件读取、12 次 grep、3 条死胡同——只有最终报告回到父级上下文。

虽然 Claude Code 会自动调用子代理，但你也可以明确地让它这么做。例如：

- "启动一个子代理，根据下面的规格文件（spec）验证这项工作的结果"
- "派生一个子代理，通读另一个代码库，总结它是如何实现 auth 流程的，然后你自己按同样的方式实现一遍"
- "派生一个子代理，根据我的 git 改动为这个功能编写文档"

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/15.png" alt="子代理上下文示意图" width="50%" />

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/16.png" alt="子代理解释" width="50%" />

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/17.png" alt="何时使用子代理" width="50%" />

---

## 总结

当 Claude 结束一轮对话、你正要发送新消息时，你就站在一个决策点上。随着时间推移，Claude 会自行处理这件事，但就目前而言，这正是你引导 Claude 输出的方式之一。

| 情形 | 用哪个 | 为什么 |
|-----------|-----------|-----|
| 还是同一个任务，上下文依然相关 | **继续** | 窗口里的每样东西都还在起作用——没必要花代价重建 |
| Claude 走上了错误的路 | **回退**（连按两次 Esc） | 保留有用的文件读取，丢掉失败的尝试，带着经验重新提示 |
| 任务进行中，但会话被过时的调试/探索内容撑得臃肿 | **/compact \<hint\>** | 省力；由 Claude 决定什么重要。需要时可用提示加以引导 |
| 开始一个真正的新任务 | **/clear** | 零腐化；带什么往前走完全由你控制 |
| 下一步会产生大量输出而你只需要结论 | **子代理** | 中间的工具噪声留在子级上下文里；只有结果返回 |

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/18.png" alt="总结" width="50%" />

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-4-16/19.png" alt="决策表" width="50%" />

---

## 参考资料

- [Thariq (@trq212) on X — 2026 年 4 月 16 日](https://x.com/trq212)
