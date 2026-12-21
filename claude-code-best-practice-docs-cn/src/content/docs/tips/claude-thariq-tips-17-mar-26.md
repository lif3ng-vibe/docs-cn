---
title: Thariq：我们如何使用技能（2026-03-17）
description: Thariq 于 2026 年 3 月 17 日分享的 Anthropic 内部技能使用经验：技能的 9 大类型与 9 条编写最佳实践。
---

本文全面介绍 Anthropic 内部是如何使用技能的，由 Thariq（[@trq212](https://x.com/trq212)）于 2026 年 3 月 17 日分享。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

技能已成为 Claude Code 中使用最广泛的扩展点之一。它灵活、易创建、易分发，但这种灵活性也让人难以判断怎样做效果最好。Thariq 分享了 Anthropic 内部大量使用技能所积累的经验教训——那里有数百个技能正处于活跃使用状态。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/1.png" alt="Thariq 的开场推文" width="50%" /></a>

---

## 技能是什么？

一个常见的误解是技能"只是 Markdown 文件"，但最有意思的地方在于：技能其实是**文件夹**，其中可以包含脚本、资源、数据等——也就是智能体能够发现、探索和操作的东西。技能还有丰富多样的配置选项，包括注册动态钩子（hooks）。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/2.png" alt="技能是什么？" width="50%" /></a>

---

## 技能的类型

在把团队的所有技能编目归类之后，大家发现它们可以聚成 9 个反复出现的类别。最好的技能能干净地落进其中一类；让人困惑的技能则往往横跨好几类。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/3.png" alt="技能类型一览" width="50%" /></a>

---

### 1/ 库与 API 参考

这类技能讲解如何正确使用某个库、CLI 或 SDK。既可以是内部库，也可以是 Claude Code 有时处理不好的常见库。它们通常会附带一个存放参考代码片段的文件夹，以及一份编写脚本时要避开的坑点清单。

**示例**：billing-lib、internal-platform-cli、frontend-design

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/4.png" alt="库与 API 参考" width="50%" /></a>

---

### 2/ 产品验证

这类技能描述如何测试或验证你的代码能正常工作，通常会搭配 Playwright、tmux 等外部工具一起使用。验证类技能对确保 Claude 的输出正确极为有用——让一名工程师花上一周时间把验证技能打磨到极致，可能是非常值得的。

**示例**：signup-flow-driver、checkout-verifier、tmux-cli-driver

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/5.png" alt="产品验证" width="50%" /></a>

---

### 3/ 数据获取与分析

这类技能负责对接你的数据与监控体系，其中可能包含带凭证拉取数据的库、具体的仪表盘 ID 等，还有关于常见工作流或取数方式的说明。

**示例**：funnel-query、cohort-compare、grafana

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/6.png" alt="数据获取与分析" width="50%" /></a>

---

### 4/ 业务流程与团队自动化

这类技能把重复性的工作流自动化成一条命令。它们的说明通常相当简单，但可能对其他技能或 MCP 有较复杂的依赖。把以往结果存进日志文件，可以帮助模型保持一致，并回顾该工作流以往的执行情况。

**示例**：standup-post、create-\<ticket-system\>-ticket、weekly-recap

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/7.png" alt="业务流程与团队自动化" width="50%" /></a>

---

### 5/ 代码脚手架与模板

这类技能为代码库中的特定功能生成框架样板代码。你可以把这些技能与可组合的脚本搭配使用。当你的脚手架包含无法纯靠代码覆盖的自然语言要求时，它们尤其有用。

**示例**：new-\<framework\>-workflow、new-migration、create-app

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/8.png" alt="代码脚手架与模板" width="50%" /></a>

---

### 6/ 代码质量与评审

这类技能在组织内部强制执行代码质量标准，并协助评审代码。为了最大的稳健性，其中可以包含确定性脚本或工具。你也可以让这些技能作为钩子的一部分、或放进 GitHub Action 里自动运行。

**示例**：adversarial-review、code-style、testing-practices

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/9.png" alt="代码质量与评审" width="50%" /></a>

---

### 7/ CI/CD 与部署

这类技能帮助你在代码库内拉取、推送和部署代码。它们可能会引用其他技能来收集数据。

**示例**：babysit-pr、deploy-\<service\>、cherry-pick-prod

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/10.png" alt="CI/CD 与部署" width="50%" /></a>

---

### 8/ 运维手册（Runbooks）

这类技能以一个症状（比如某条 Slack 会话、一条告警或一个错误签名）为起点，走完一套多工具排查流程，最后产出一份结构化报告。

**示例**：\<service\>-debugging、oncall-runner、log-correlator

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/11.png" alt="运维手册（Runbooks）" width="50%" /></a>

---

### 9/ 基础设施运维

这类技能执行例行维护和运维操作——其中一些涉及破坏性动作，很需要护栏保护。它们能让工程师在关键操作中更容易遵循最佳实践。

**示例**：\<resource\>-orphans、dependency-management、cost-investigation

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/12.png" alt="基础设施运维" width="50%" /></a>

---

## 编写技能的技巧

编写高效技能的 9 条最佳实践，外加关于分发与度量的指引。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/13.png" alt="编写技能的技巧一览" width="50%" /></a>

---

### 技巧 1：不要说显而易见的事

Claude Code 对你的代码库已了如指掌，Claude 本身也对编程知之甚多，包括许多默认的"成见"。如果你发布的技能主要是提供知识，那就尽量聚焦于能把 Claude 推出其惯常思路的信息。frontend-design 技能就是一个很好的例子——它是通过与客户反复迭代、改进 Claude 的设计品味而打造出来的，刻意避开了 Inter 字体、紫色渐变这类经典套路。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/14.png" alt="不要说显而易见的事" width="50%" /></a>

---

### 技巧 2：建立 Gotchas（坑点）章节

任何技能中信息密度最高的内容都是 Gotchas（坑点）章节。这些章节应当从 Claude 使用你的技能时经常踩到的失败点中逐步积累而成。理想情况下，你会随着时间不断更新技能，把这些坑点一一记录下来。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/15.png" alt="建立 Gotchas 章节" width="50%" /></a>

---

### 技巧 3：用好文件系统与渐进式披露

技能是一个文件夹，而不只是一个 Markdown 文件。你应该把整个文件系统视为一种上下文工程和渐进式披露的手段。告诉 Claude 你的技能里有哪些文件，它就会在合适的时机去读它们。最简单的形式是指向其他 Markdown 文件——例如把详细的函数签名和使用示例拆到 `references/api.md` 里。你可以建多个文件夹，分别放参考资料、脚本、示例等。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/16.png" alt="渐进式披露" width="50%" /></a>

---

### 技巧 4：避免过度束缚 Claude

Claude 通常会努力遵循你的指示，而技能又被高度复用，所以要当心别写得太具体、太死板。给 Claude 它需要的信息，但也给它因地制宜的灵活性。与其给出命令式的分步指令，不如给出目标和约束。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/17.png" alt="避免过度束缚 Claude" width="50%" /></a>

---

### 技巧 5：把初始设置想清楚

有些技能可能需要先用用户提供的上下文完成初始化设置。一个好模式是把这些设置信息存进技能目录下的 `config.json` 文件；如果配置尚未建立，智能体就会向用户询问所需信息。你可以指示 Claude 使用 AskUserQuestion 工具来提出结构化的选择题。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/18.png" alt="把初始设置想清楚" width="50%" /></a>

---

### 技巧 6：description 字段是写给模型的

Claude Code 启动会话时，会为每个可用技能及其 description 构建一份清单。Claude 正是扫描这份清单来判断"这个请求有没有对应的技能？"。这意味着 description 字段不是摘要——它描述的是**何时触发**这个技能。要为模型而写。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/19.png" alt="description = 触发条件" width="50%" /></a>

---

### 技巧 7：记忆与数据存储

有些技能可以在自身内部存储数据，从而具备某种记忆能力。存储方式可简可繁：简单的可以用只追加的文本日志文件或 JSON 文件，复杂的可以用 SQLite 数据库。存放在技能目录里的数据可能在升级技能时被删除，所以请用 `${CLAUDE_PLUGIN_DATA}` 作为每个插件稳定的数据存储文件夹。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/20.png" alt="记忆与数据存储" width="50%" /></a>

---

### 技巧 8：存放脚本与生成代码

你能送给 Claude 的最强大工具之一就是代码。给 Claude 备好脚本和库，它就能把回合花在组合与决定下一步做什么上，而不是重新拼装样板代码。在此基础上，Claude 还能临场生成脚本，把这些功能组合起来做更高级的分析。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/21.png" alt="存放脚本与生成代码" width="50%" /></a>

---

### 技巧 9：按需启用的钩子

技能可以包含只在技能被调用时才激活、并持续整个会话的钩子。适合那些你不想一直运行、但某些时刻极为有用的高度定制化钩子。

**示例**：

- `/careful`——通过作用于 Bash 的 PreToolUse 匹配器，拦截 rm -rf、DROP TABLE、force-push、kubectl delete
- `/freeze`——拦截所有不在指定目录内的 Edit/Write 操作

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/22.png" alt="按需启用的钩子" width="50%" /></a>

---

## 分发技能

与团队共享技能有两种方式：

- **提交进你的仓库**（放在 `.claude/skills` 下）——最适合在数量不多的仓库上协作的小团队
- **做成插件**，搭建一个 Claude Code 插件市场，让用户上传和安装插件

每个提交进仓库的技能都会给模型的上下文增加一点负担。规模扩大之后，内部插件市场让你既能分发技能，又能让团队自行决定安装哪些。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/23.png" alt="分发技能" width="50%" /></a>

---

## 管理插件市场

没有一个中心化团队来决定哪些技能进入市场。相反，要让最有用的技能自然涌现：先上传到 GitHub 上的沙箱文件夹，再在 Slack 或其他论坛里告诉大家。等某个技能积累起人气（由技能所有者自行判断），他就可以提交 PR 把它挪进市场。发布前的把关很重要，可以避免功能重复的技能。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/24.png" alt="管理插件市场" width="50%" /></a>

---

## 组合技能

你可能需要让技能之间相互依赖。例如：一个文件上传技能负责上传文件，一个 CSV 生成技能先生成 CSV 再把它上传。这类依赖管理目前还没有原生内建于市场或技能之中，但你可以直接按名称引用其他技能，只要它们已安装，模型就会调用它们。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/25.png" alt="组合技能" width="50%" /></a>

---

## 度量技能

想了解某个技能的使用情况，可以用 PreToolUse 钩子在公司范围内记录技能使用日志。这样你就能发现哪些技能很受欢迎、哪些技能的触发次数低于预期。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/26.png" alt="度量技能" width="50%" /></a>

---

## 结语

对智能体来说，技能是极其强大而灵活的工具，但现在仍处于早期，大家都在摸索怎样用得最好。与其把它当成一份权威指南，不如把它看作一袋我们亲测有效的实用技巧。理解技能的最好方式就是动手开始、多做实验，看看哪些对你有效。我们的技能大多起步于几行文字加一条坑点记录，随着 Claude 不断撞见新的边界情况、大家持续往里补充，才越变越好。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/thariq-26-3-17/27.png" alt="结语" width="50%" /></a>

---

## 参考资料

- [Thariq（@trq212）发布于 X——2026 年 3 月 17 日](https://x.com/trq212/status/2033949937936085378)
- [Skilljar——Agent Skills 课程](https://code.claude.com/docs/en/skills)
- [Skill Creator](https://code.claude.com/docs/en/skills)
