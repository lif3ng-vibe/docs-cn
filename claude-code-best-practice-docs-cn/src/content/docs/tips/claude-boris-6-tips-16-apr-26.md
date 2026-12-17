---
title: 用好 Opus 4.7 的 6 条技巧（2026-04-16）
description: Claude Code 作者 Boris Cherny 于 2026 年 4 月 16 日分享的 6 条用好 Opus 4.7 的技巧：自动模式、/fewer-permission-prompts 技能、Recap、专注模式、努力程度调节与工作验证。
---

以下是 Claude Code 作者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 4 月 16 日分享的一组技巧——此前他自己试用 Opus 4.7 已有几周。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

连续几周试用 Opus 4.7 之后，Boris 感觉自己"效率高得惊人"，于是分享了六条用好新模型的方法——从权限自动化、努力程度调节，到验证模式。

<a href="https://x.com/bcherny"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-4-16/0.png" alt="Boris Cherny 开场推文——试用 Opus 4.7" width="50%" /></a>

---

## 1/ 自动模式——不再有权限弹窗

Opus 4.7 特别喜欢做复杂的长时任务：深度研究、重构代码、构建复杂功能、不断迭代直到跑出性能基准。过去，遇到这类长任务，你要么得全程盯着模型，要么使用 `--dangerously-skip-permissions`。

Anthropic 近期推出了**自动模式（auto mode）**，作为更安全的替代方案。在该模式下，权限确认会被路由给一个基于模型的分类器，由它判断命令是否可以安全运行：

- 安全，则自动放行
- 有风险，则暂停并询问

这意味着模型运行时不用再盯着了。不止如此，你还可以并行跑更多个 Claude——如果安全，就可以把注意力切到下一个 Claude。

自动模式现已面向 Max、Teams 与 Enterprise 用户的 Opus 4.7 开放。在 CLI 里按 **Shift+Tab**，即可在 `Ask permissions` → `Plan mode` → `Auto mode` 之间循环切换，也可以在桌面端或 VS Code 的下拉菜单里选择。

<a href="https://x.com/bcherny"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-4-16/1.png" alt="Boris Cherny 谈自动模式" width="50%" /></a>

---

## 2/ 全新的 /fewer-permission-prompts 技能

Anthropic 发布了新的 `/fewer-permission-prompts` 技能。它会扫描你的会话历史，找出那些安全却反复触发权限确认的常见 bash 与 MCP 命令，然后给出一份建议加入权限允许清单的命令列表。

用它来调优你的权限配置、避免不必要的权限弹窗——尤其是当你不用自动模式的时候。

<a href="https://x.com/bcherny"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-4-16/2.png" alt="Boris Cherny 谈 /fewer-permission-prompts 技能" width="50%" /></a>

---

## 3/ Recap（会话摘要）

为给 Opus 4.7 铺路，Anthropic 本周早些时候上线了 **Recap（会话摘要）**。Recap 是对 agent 做了什么、接下来做什么的简短总结。

隔几分钟或几小时回到一个长时间运行的会话时非常有用：

```
* Cogitated for 6m 27s

* recap: Fixing the post-submit transcript shift bug. The styling-flash
  part is shipped as PR #29869 (auto-merge on, posted to stamps). Next:
  I need a screen recording of the remaining horizontal rewrap on `cc -c`
  to target that separate cause. (disable recaps in /config)
```

不想要的话，可以在 `/config` 里关闭 Recap。

<a href="https://x.com/bcherny"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-4-16/3.png" alt="Boris Cherny 谈 Recap" width="50%" /></a>

---

## 4/ 专注模式

Boris 非常喜欢 CLI 里新增的**专注模式（focus mode）**：它会隐藏全部中间过程，只聚焦最终结果。模型已经进步到让他大体上可以信任它会跑对命令、改对代码——他只看最终结果就好。

用 `/focus` 开关。

<a href="https://x.com/bcherny"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-4-16/4.png" alt="Boris Cherny 谈专注模式" width="50%" /></a>

---

## 5/ 配置努力程度（effort level）

Opus 4.7 用**自适应思考**（adaptive thinking）取代了思考预算。想让模型多想或少想，就调节努力程度（effort）。

- **更低努力程度**——响应更快、token 用量更低
- **更高努力程度**——智能与能力最强

滑块提供五档：`low` · `medium` · `high` · `xhigh` · `max`——左边是速度，右边是智能。

<a href="https://x.com/bcherny"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-4-16/5.png" alt="Boris Cherny 谈努力程度档位" width="50%" /></a>

---

## 6/ 给 Claude 一个验证自身工作的途径

最后，务必让 Claude 有办法验证自己的工作。这一直都很重要——如今 4.7 能把 Claude 的产出放大 2-3 倍，所以比以往任何时候都重要。

验证方式因任务而异：

- **后端工作**——让 Claude 把你的服务器/服务跑起来做端到端测试
- **前端工作**——使用 [Claude Chromium 扩展](https://code.claude.com/docs/en/chrome)给 Claude 一个控制你浏览器的方式
- **桌面应用**——使用 Computer Use

Boris 如今的提示词长这样：`Claude do blah blah /go`，其中 `/go` 是一个技能，它会：

1. 用 bash、浏览器或 computer use 做端到端自测
2. 运行 `/simplify`
3. 提交一个 PR

对长时间运行的工作来说，验证更是重中之重——等你回到任务时，你确定代码是能跑的。

<a href="https://x.com/bcherny"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-4-16/6.png" alt="Boris Cherny 谈工作验证" width="50%" /></a>

---

## 参考资料

- [Boris Cherny（@bcherny）发布于 X——2026 年 4 月 16 日](https://x.com/bcherny)
