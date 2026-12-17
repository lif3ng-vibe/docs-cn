---
title: Claude Code 团队的 10 条技巧（2026-02-01）
description: Claude Code 作者 Boris Cherny 于 2026 年 2 月 1 日分享的 10 条团队内部使用技巧汇总。
---

本文汇总了 Claude Code 作者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 2 月 1 日分享的一组来自团队的实用技巧。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

Boris 分享的这些 Claude Code 使用技巧直接来自 Claude Code 团队。团队使用 Claude 的方式与 Boris 个人的用法并不相同。请记住：使用 Claude Code 没有唯一正确的方式——每个人的环境配置都各不相同。你应该多加试验，看看什么最适合自己！

<a href="https://x.com/bcherny/status/2017742741636321619"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-1/0.png" alt="Boris Cherny 的开场推文" width="50%" /></a>

---

## 1/ 并行做更多事

一次性开起 3–5 个 git worktree，每个并行运行一个 Claude 会话。这是单项收益最大的生产力提升，也是团队公认的头号技巧。Boris 本人使用多个 git checkout，但 Claude Code 团队的大多数成员更偏爱 worktree——`@amorisscode` 正是因此才在 Claude Desktop 应用里为它构建了原生支持！

有些人还会给 worktree 命名，并设置 shell 别名（`2a`、`2b`、`2c`），一键即可在它们之间跳转。另一些人则专门留了一个"分析"用 worktree，只用来读日志和跑 BigQuery。

参见：[Worktrees 文档](https://code.claude.com/docs/en/common...)

<a href="https://x.com/bcherny/status/2017742743125299476"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-1/1.png" alt="并行做更多事" width="50%" /></a>

---

## 2/ 每个复杂任务都从计划模式开始

把精力倾注到计划上，让 Claude 一次就把实现做对。

有人让一个 Claude 写计划，然后再开第二个 Claude，以资深工程师的视角评审这份计划。

另一位则说，一旦情况不对劲，就立刻切回计划模式重新规划，不要硬推下去。他们还会明确要求 Claude 在验证环节（而不仅仅是构建环节）进入计划模式。

<a href="https://x.com/bcherny/status/2017742745365057733"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-1/2.png" alt="每个复杂任务都从计划模式开始" width="50%" /></a>

---

## 3/ 用心经营你的 CLAUDE.md

每次纠正 Claude 之后，都以这句话收尾："更新你的 CLAUDE.md，别再犯这个错。"Claude 给自己立规矩的能力出奇地好。

随着时间推移，毫不留情地修剪你的 `CLAUDE.md`。持续迭代，直到 Claude 的犯错率出现可观测的下降。

有一位工程师让 Claude 为每个任务/项目维护一个笔记目录，每完成一个 PR 就更新一次，然后再让 `CLAUDE.md` 指向它。

<a href="https://x.com/bcherny/status/2017742747067945390"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-1/3.png" alt="用心经营你的 CLAUDE.md" width="50%" /></a>

---

## 4/ 创建自己的技能并提交进 Git

在所有项目中复用。来自团队的技巧：

- 如果你一天要做某件事不止一次，就把它做成一个技能或命令
- 构建一个 `/techdebt` 斜杠命令，在每次会话结束时运行，找出并清除重复代码
- 设置一个斜杠命令，把最近 7 天的 Slack、GDrive、Asana 和 GitHub 内容同步成一份上下文汇总
- 构建分析工程师式的智能体，负责编写 dbt 模型、评审代码，并在开发环境测试改动

参见：[用技能扩展 Claude — Claude Code 文档](https://code.claude.com/docs/en/skills)

<a href="https://x.com/bcherny/status/2017742748984742078"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-1/4.png" alt="创建你自己的技能" width="50%" /></a>

---

## 5/ 大多数 Bug Claude 自己就能修

团队的做法是：

启用 Slack MCP，然后把 Slack 上的 bug 讨论串粘贴给 Claude，只说一句"修复"。完全无需切换上下文。

或者，直接说一句"去把失败的 CI 测试修好。"不必事无巨细地插手它怎么修。

让 Claude 去读 docker logs 来排查分布式系统问题——它在这方面的能力强得出人意料。

<a href="https://x.com/bcherny/status/2017742750473720121"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-1/5.png" alt="Claude 自己修复大多数 Bug" width="50%" /></a>

---

## 6/ 提升你的提示词水平

a. **挑战 Claude**。对它说："就这些改动拷问我，在我通过你的测试之前不许开 PR。"让 Claude 当你的评审者。或者，说一句"向我证明这确实可行"，让 Claude 对比 main 分支与你的功能分支之间的行为差异。

b. **当修复质量平平**时，就说："以你现在掌握的一切，把这份实现推倒重来，写出优雅的方案。"

c. **写详细的规格（spec）**，在交付工作之前先消除歧义。你写得越具体，产出就越好。

<a href="https://x.com/bcherny/status/2017742752566632544"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-1/6.png" alt="提升你的提示词水平" width="50%" /></a>

---

## 7/ 终端与环境配置

团队都很爱 Ghostty！好几个人喜欢它的同步渲染、24 位色深和完善的 unicode 支持。

为了更轻松地同时驾驭多个 Claude，可以用 `/statusline` 自定义状态栏，让它始终显示上下文用量和当前 git 分支。很多人还会给终端标签页配色并命名，有时借助 tmux——每个任务/worktree 一个标签页。

使用语音听写。你说话的速度是打字的 3 倍，提示词也会因此详细得多。（在 macOS 上连按两次 fn）

参见：[终端配置文档](https://code.claude.com/docs/en/termin...)

<a href="https://x.com/bcherny/status/2017742753971769626"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-1/7.png" alt="终端与环境配置" width="50%" /></a>

---

## 8/ 使用子代理

a. 在任何希望 Claude 为问题投入更多算力的请求后面，附上一句"use subagents"（使用子代理）。

b. 把单个任务交给子代理去办，让主智能体的上下文窗口保持干净、聚焦。

c. 通过钩子（hook）把权限请求路由给 Opus 4.5——让它扫描攻击并自动放行安全请求。参见：[钩子文档](https://code.claude.com/docs/en/hooks#...)

<a href="https://x.com/bcherny/status/2017742755737555434"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-1/8.png" alt="使用子代理" width="50%" /></a>

---

## 9/ 用 Claude 做数据与分析

让 Claude Code 使用"bq" CLI 即时拉取并分析指标。团队把一个 BigQuery 技能提交进了代码库，每个人都在 Claude Code 里直接用它做分析查询。就 Boris 个人而言，他已经 6 个多月没写过一行 SQL 了。

任何拥有 CLI、MCP 或 API 的数据库都适用这套做法。

<a href="https://x.com/bcherny/status/2017742757666902374"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-1/9.png" alt="用 Claude 做数据与分析" width="50%" /></a>

---

## 10/ 用 Claude 学习

团队分享的几条用 Claude Code 学习的技巧：

a. 在 `/config` 里启用"Explanatory"或"Learning"输出风格，让 Claude 解释其改动背后的"为什么"。

b. 让 Claude 生成一份可视化的 HTML 演示文稿来讲解陌生的代码。它做出来的幻灯片出奇地好！

c. 让 Claude 为新协议和代码库画 ASCII 图，帮助你理解它们。

d. 构建一个间隔重复学习技能：你讲出自己的理解，Claude 通过追问填补盲区，并把结果存储下来。

<a href="https://x.com/bcherny/status/2017742759218794768"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-1/10.png" alt="用 Claude 学习" width="50%" /></a>

---

## 参考资料

- [Boris Cherny（@bcherny）发布于 X——2026 年 2 月 1 日](https://x.com/bcherny/status/2017742741636321619)
