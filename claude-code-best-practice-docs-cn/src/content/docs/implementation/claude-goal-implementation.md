---
title: /goal 实现示例
description: /goal 能让智能体跨回合持续工作，直到条件满足；本页汇总社区沉淀的高杠杆 /goal 提示词技巧与官方用法。
---

![最后更新](https://img.shields.io/badge/Last_Updated-May_13%2C_2026-white?style=flat&labelColor=555)

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

<a href="#来自社区的-goal-技巧"><img src="/!/tags/implemented-hd.svg" alt="已实现"></a>

`/goal` 能让智能体跨回合持续工作，直到条件满足——Claude Code、Codex 和 Hermes Agent 都支持它。社区正在收敛出几个高杠杆的提示词技巧，与它搭配使用效果尤佳。

---

## 来自社区的 /goal 技巧

### 1. 让智能体自己提出目标

<p align="center">
  <img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/implementation/assets/impl-goal-claude.png" alt="Alex Finn 推文——/goal 是 2026 年最被低估的 AI 功能" width="50%">
</p>

> 官宣了。Claude Code 刚刚发布了 /goal
>
> 2026 年最被低估的 AI 功能，没有之一
>
> 现在 Claude Code、Codex 和 Hermes Agent 都有了它
>
> 它能让你的智能体完成长时间运行的任务，有时长达数天
>
> 每个人都应该立刻跑一遍这个提示词：
>
> 「根据你对我的了解——我的目标、抱负，以及我们已经一起构建的东西——我们现在可以运行哪 3 个 /goal，既能长时间运行，又能产出最好的结果？」
>
> 从中选一个，然后让它帮你写出对应的提示词
>
> 你应该会拿到几个威力巨大的目标提示词选项，让你选定的智能体长时间运行任务，给你带来惊艳的结果。
>
> 今晚抽出 15 分钟做这件事。之后再来谢我。

**来源**：[Alex Finn（@AlexFinn）发布于 X](https://x.com/AlexFinn/status/2053976411296452887)

---

### 2. 让智能体替你起草 /goal 提示词

<p align="center">
  <img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/implementation/assets/impl-goal-codex.png" alt="Meta Alchemist 推文——Codex 的 /goal 技巧" width="50%">
</p>

> 想知道 Codex 上最好用的 /goal 技巧吗？
>
> 直接对你的 Codex 说：
>
> 「读一下这个会话和这个仓库，深入分析我们究竟想在这里达成什么意图和目标，然后为我写出对应的 /goal 提示词。
>
> 务必翻遍我们已有的历史记录和文档，把目标弄清楚到百分之百」
>
> 你还可以补一句：
>
> 「如果你对某些部分不确定，或者想问我几个问题来进一步澄清某些目标，尽管开口」
>
> 然后把 Codex 给你的内容直接复制粘贴，把开头部分改成 /goal
>
> 它就会完全按你在那个会话/仓库里想做的事去执行，不停歇直到完成。

**来源**：[Meta Alchemist（@meta_alchemist）发布于 X](https://x.com/meta_alchemist/status/2054214497443995694)

---

## ![使用方法](/!/tags/how-to-use.svg)

```bash
$ claude
> /goal <condition>
> /goal clear
```

`/goal <condition>` 会让 Claude 跨回合持续工作，直到一个由 Haiku 评估的条件成立。它与 `/loop`（按时间驱动）和自动模式（按工具粒度）互补。需要 Claude Code v2.1.139 及以上版本。

完整行为参见[官方文档](https://code.claude.com/docs/en/goal)。
