---
title: 代码评审与测试时计算（2026-03-10）
description: Boris Cherny 于 2026 年 3 月 10 日分享的代码评审与测试时计算（test time compute）要点汇总。
---

本文汇总了 Claude Code 创造者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 3 月 10 日分享的见解。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 1/ 代码评审登场

Claude Code 新功能：**代码评审（Code Review）**。一支智能体团队会对每个 PR 进行深度评审。

- 最初是为 Anthropic 自己的团队打造的——今年每位工程师的代码产出提升了 **200%**，而评审正是当时的瓶颈
- Boris 已经使用了几周，发现它能抓住许多他原本注意不到的真实 bug
- 当一个 PR 被打开时，Claude 会派出一支智能体团队去查找 bug

<a href="https://x.com/bcherny/status/2031089411820228645"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-10/0.png" alt="Boris Cherny 宣布推出代码评审" width="50%" /></a>

---

## 2/ 测试时计算与多个上下文窗口

大致来说，你往一个编码问题上投入的 token 越多，结果就越好。Boris 把这称为**测试时计算（test time compute）**。

- 使用**相互独立的上下文窗口**能让结果更好——这正是子代理得以奏效的原因，也解释了为什么一个智能体会引入 bug，而另一个智能体（用的是完全相同的模型）却能发现它
- 这和工程团队类似：如果 Boris 引入了一个 bug，负责评审他代码的同事往往比他自己更容易发现它
- 在极限情况下，智能体或许能写出完美无 bug 的代码——但在那之前，**多个互不相关的上下文窗口**往往是个不错的做法

<a href="https://x.com/bcherny/status/2031151689219321886"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-10/1.png" alt="Boris Cherny 谈测试时计算" width="50%" /></a>

---

## 参考来源

- [Boris Cherny（@bcherny）发布于 X——2026 年 3 月 10 日](https://x.com/bcherny)
