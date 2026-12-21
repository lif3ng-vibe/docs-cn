---
title: Boris 的 13 条使用心得（2026-01-03）
description: Claude Code 作者 Boris Cherny 于 2026 年 1 月 3 日分享的 13 条配置与使用心得汇总。
---

本文汇总了 Claude Code 作者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 1 月 3 日分享的一组配置使用心得。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

Boris 分享了他个人的 Claude Code 配置，并指出它"出人意料地朴素"——Claude Code 开箱即用效果就很好，所以他并没有做太多定制。使用它没有唯一正确的方式：团队有意把它设计成你可以随意使用、定制和魔改的样子。Claude Code 团队里每个人的用法都大不相同。

<a href="https://x.com/bcherny/status/2007179832300581177"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/0.png" alt="Boris Cherny 的开场推文" width="50%" /></a>

---

## 1/ 并行运行 5 个 Claude

在终端里并行运行 5 个 Claude。给标签页编号 1–5，并借助系统通知来获知某个 Claude 何时需要输入。

参见：[终端配置文档](https://code.claude.com/docs/en/terminal)

<a href="https://x.com/bcherny/status/2007179833990885678"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/1.png" alt="并行运行 5 个 Claude" width="50%" /></a>

---

## 2/ 用 claude.ai/code 实现更多并行

在 claude.ai/code 上再并行运行 5–10 个 Claude，与本地 Claude 协同。用 `claude.ai/code` 把本地会话交接给网页会话，在 Chrome 里手动发起会话，并在两边来回跳转。

<a href="https://x.com/bcherny/status/2007179836704600237"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/2.png" alt="claude.ai/code 并行" width="50%" /></a>

---

## 3/ 一律使用 Opus 加深度思考

所有事情都用带深度思考的 Opus 4.5。这是 Boris 用过的最好的编码模型——尽管它比 Sonnet 更大更慢，但你需要引导它的次数更少、它的工具调用也更强，最终算下来几乎总是比用更小的模型更快。

<a href="https://x.com/bcherny/status/2007179838864666847"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/3.png" alt="Opus 加深度思考" width="50%" /></a>

---

## 4/ 与团队共用一份 CLAUDE.md

整个仓库共用一份 `CLAUDE.md`。把它提交进 git，让全团队每周多次往里贡献。每当 Claude 做错了什么，就把它记进 `CLAUDE.md`，让 Claude 下次不再犯。

<a href="https://x.com/bcherny/status/2007179840848597422"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/4.png" alt="共享的 CLAUDE.md" width="50%" /></a>

---

## 5/ 在 PR 上 @claude 更新 CLAUDE.md

做代码评审时，在同事的 PR 上 `@claude`，让它往 `CLAUDE.md` 里补充内容，并作为该 PR 的一部分。用 Claude Code GitHub action（[install-@hub-action](https://github.com/apps/claude)）来实现——这是 Boris 版的 Compounding Engineering。

<a href="https://x.com/bcherny/status/2007179842928947333"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/5.png" alt="在 PR 上 @claude" width="50%" /></a>

---

## 6/ 大多数会话从计划模式开始

大多数会话从计划模式（连按两次 shift+tab）开始。如果目标是产出一个 Pull Request，就用计划模式和 Claude 反复推敲，直到你对它的方案满意为止；然后切到自动接受编辑模式，Claude 通常能一次搞定。一份好的计划非常重要。

<a href="https://x.com/bcherny/status/2007179845336527000"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/6.png" alt="计划模式" width="50%" /></a>

---

## 7/ 用斜杠命令固化内循环工作流

把每天要做很多次的每个"内循环"工作流都做成斜杠命令。这样既免去了反复输入提示词，也让 Claude 自己也能使用这些工作流。命令提交进 git，存放在 `.claude/commands/` 目录下。

示例：`/commit-push-pr`——提交、推送并创建一个 PR。

<a href="https://x.com/bcherny/status/2007179847949500714"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/7.png" alt="斜杠命令" width="50%" /></a>

---

## 8/ 用子代理自动化常见工作流

日常固定使用几个子代理：`code-simplifier` 在 Claude 干完活之后简化代码，`verify-app` 内含端到端测试 Claude Code 的详细指令，等等。可以把子代理理解为对最常用工作流的自动化——和斜杠命令类似。

子代理存放在 `.claude/agents/` 目录下。

<a href="https://x.com/bcherny/status/2007179850139000872"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/8.png" alt="子代理" width="50%" /></a>

---

## 9/ 用 PostToolUse 钩子自动格式化代码

用 `PostToolUse` 钩子来格式化 Claude 写的代码。Claude 生成的代码通常开箱即符合格式规范，钩子负责补上最后那 10%，避免日后在 CI 里报格式错误。

```json
"PostToolUse": [
  {
    "matcher": "Write|Edit",
    "hooks": [
      {
        "type": "command",
        "command": "bun run format || true"
      }
    ]
  }
]
```

<a href="https://x.com/bcherny/status/2007179852047335529"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/9.png" alt="用于格式化的 PostToolUse 钩子" width="50%" /></a>

---

## 10/ 预先放行权限，别用 --dangerously-skip-permissions

不要用 `--dangerously-skip-permissions`。改用 `/permissions` 预先放行那些你确认在自身环境中安全的常用 bash 命令，避免不必要的权限弹窗。其中大部分都提交进了 `.claude/settings.json`，与全团队共享。

<a href="https://x.com/bcherny/status/2007179854077407667"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/10.png" alt="预先放行权限" width="50%" /></a>

---

## 11/ 让 Claude 通过 MCP 用上你的全部工具

Claude Code 会用上你的全部工具。它经常在 Slack 里搜索和发消息（通过 MCP server）、跑 BigQuery 查询来回答数据分析问题（使用 `bq` CLI）、从 Sentry 抓取错误日志等等。Slack MCP 的配置提交进了 `.mcp.json`，与全团队共享。

<a href="https://x.com/bcherny/status/2007179856266789204"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/11.png" alt="MCP 工具" width="50%" /></a>

---

## 12/ 用后台智能体验证长时任务

对于耗时很长的任务，可以：(a) 提示 Claude 在干完后用一个后台智能体验证自己的工作；(b) 用 agent 的 Stop 钩子以更确定性的方式做到这一点；或 (c) 使用 ralph-wiggum 插件（最初由 @GeoffreyHuntley 构想）。

<a href="https://x.com/bcherny/status/2007179858435281082"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/12.png" alt="长时任务的验证" width="50%" /></a>

---

## 13/ 给 Claude 一个验证自身工作的途径

想从 Claude Code 拿到好结果，最重要的大概就是——给 Claude 一个验证自身工作的途径。只要有了这个反馈回路，最终成果的质量就能提升 2–3 倍。

Boris 落地的每一处改动，Claude 都会测试。

<a href="https://x.com/bcherny/status/2007179861115511237"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-1-3/13.png" alt="给 Claude 一个验证途径" width="50%" /></a>

---

## 参考资料

- [Boris Cherny（@bcherny）发布于 X——2026 年 1 月 3 日](https://x.com/bcherny/status/2007179832300581177)
