---
title: Boris 的 15 个隐藏功能（2026-03-30）
description: Claude Code 作者 Boris Cherny 于 2026 年 3 月 30 日分享的 15 个隐藏与少有人用的功能汇总。
---

本文汇总了 Claude Code 作者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 3 月 30 日分享的一组技巧。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

Boris 分享了他最喜欢的一批 Claude Code 隐藏与少有人用的功能，重点放在他自己用得最多的那些上。

<a href="https://x.com/bcherny/status/2038454336355999749"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/0.png" alt="Boris Cherny 的开场推文" width="50%" /></a>

---

## 1/ Claude Code 有移动应用

你知道吗？Claude Code 有移动应用。Boris 的很多代码都是在 iOS 应用上写的——不用打开笔记本，就能方便地完成修改。

- 下载 Claude iOS/Android 应用
- 点开左侧的 **Code** 标签页
- 你可以直接在手机上审查改动、批准 PR 以及写代码

<a href="https://x.com/bcherny/status/2038454337811386436"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/1.png" alt="Claude Code 移动应用" width="50%" /></a>

---

## 2/ 在移动端/网页端/桌面端与终端之间迁移会话

运行 `claude --teleport` 或 `/teleport`，即可在你的电脑上继续一个云端会话。或者运行 `/remote-control`，用手机/网页来控制本地正在运行的会话。

- **Teleport**：把云端会话拉到本地终端
- **Remote Control**：让你从任意设备控制本地会话
- Boris 在自己的 `/config` 里开启了 **"Enable Remote Control for all sessions"**

<a href="https://x.com/bcherny/status/2038454339933548804"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/2.png" alt="Teleport 与 Remote Control" width="50%" /></a>

---

## 3/ /loop 与 /schedule——两个最强大的功能

用它们可以让 Claude 按设定的时间间隔自动运行，一次最长可持续一周。Boris 本地跑着一大堆 loop：

- `/loop 5m /babysit`——自动处理代码评审意见、自动 rebase，并把 PR 一路护送到生产环境
- `/loop 30m /slack-feedback`——每 30 分钟自动根据 Slack 反馈提交 PR
- `/loop /post-merge-sweeper`——提交 PR，处理他遗漏的代码评审意见
- `/loop 1h /pr-pruner`——关掉过时且不再需要的 PR
- ……还有好多！

试试把工作流改造成"技能 + loop"。非常强大。

<a href="https://x.com/bcherny/status/2038454341884154269"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/3.png" alt="/loop 与 /schedule" width="50%" /></a>

---

## 4/ 用钩子确定性运行逻辑

用钩子把逻辑作为 agent 生命周期的一部分来运行。例如：

- 每次启动 Claude 时**动态加载**上下文（`SessionStart`）
- **记录模型运行的每条 bash 命令**（`PreToolUse`）
- 把**权限弹窗路由到 WhatsApp**，由你来批准或拒绝（`PermissionRequest`）
- 每当 Claude 停下来时**戳它一下**让它继续（`Stop`）

<a href="https://x.com/bcherny/status/2038454343519932844"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/4.png" alt="使用钩子" width="50%" /></a>

---

## 5/ Cowork Dispatch

Boris 每天都用 Dispatch 来处理 Slack 和邮件、管理文件，以及在他不在电脑前时操办笔记本上的各种事情。他不写代码的时候，就在 dispatch。

- Dispatch 是 Claude 桌面应用的**安全远程控制**
- 在你授权的前提下，它可以使用你的 MCP、浏览器和电脑
- 可以把它理解为从任何地方把非编码任务委派给 Claude 的方式

<a href="https://x.com/bcherny/status/2038454345419936040"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/5.png" alt="Cowork Dispatch" width="50%" /></a>

---

## 6/ 做前端工作时用 Chrome 扩展

使用 Claude Code 最重要的技巧：**给 Claude 一个验证自身输出的途径**。做到这一点之后，Claude 就会不断迭代，直到结果足够好。

- 想象一下让某人去建一个网站，却不许他用浏览器——结果多半不会好看
- 给 Claude 一个浏览器，它就会一边写代码一边迭代，直到效果令人满意
- Boris 每次写 Web 代码都用 Chrome 扩展——它往往比其他同类 MCP 更可靠

<a href="https://x.com/bcherny/status/2038454347156398333"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/6.png" alt="用于前端的 Chrome 扩展" width="50%" /></a>

---

## 7/ 用 Claude 桌面应用自动启动并测试 Web 服务器

顺着同样的思路，桌面应用内置了让 Claude **自动运行你的 Web 服务器、甚至在内置浏览器里测试它**的能力。

- 你可以在 CLI 或 VSCode 里借助 Chrome 扩展搭建类似的环境
- 或者直接用桌面应用，获得一体化体验

<a href="https://x.com/bcherny/status/2038454348804714642"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/7.png" alt="桌面应用测试 Web 服务器" width="50%" /></a>

---

## 8/ 分叉你的会话

经常有人问怎么分叉一个已有的会话。两种方法：

1. 在会话里运行 `/branch`
2. 在 CLI 里运行 `claude --resume <session-id> --fork-session`

`/branch` 会创建一条分叉出来的对话——你现在就在分叉里。要恢复原会话，用 `claude -r <original-session-id>`。

<a href="https://x.com/bcherny/status/2038454350214041740"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/8.png" alt="分叉你的会话" width="50%" /></a>

---

## 9/ 用 /btw 顺带提问

Boris 经常用它在 agent 干活时顺手解答小问题。`/btw` 让你在不打断 agent 当前任务的前提下提出旁路问题。

示例：
```
/btw how do I spell dachshund?
> dachshund — German for "badger dog" (dachs + badger, hund + dog).
↑/↓ to scroll · Space, Enter, or Escape to dismiss
```

<a href="https://x.com/bcherny/status/2038454351849787485"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/9.png" alt="用 /btw 旁路提问" width="50%" /></a>

---

## 10/ 使用 Git worktree

Claude Code 对 git worktree 有深度内置支持。worktree 是在同一个仓库里大量并行工作的关键。Boris **随时都跑着几十个 Claude**，靠的就是这套办法。

- 用 `claude -w` 在一个 worktree 里开启新会话
- 或在 Claude 桌面应用里勾选 **"worktree" 复选框**
- 非 git VCS 的用户，可以用 `WorktreeCreate` 钩子加入自己的 worktree 创建逻辑

<a href="https://x.com/bcherny/status/2038454353787519164"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/10.png" alt="Git worktree" width="50%" /></a>

---

## 11/ 用 /batch 扇出大规模变更集

`/batch` 会先对你做一番访谈，然后让 Claude 把工作扇出（fan out）给足够多的**worktree 智能体**（几十个、几百个，甚至上千个），直到把事情办完。

- 用它来做大型代码迁移以及其他可并行化的工作
- 每个 worktree 智能体都在代码库自己的副本上独立工作

<a href="https://x.com/bcherny/status/2038454355469484142"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/11.png" alt="用 /batch 扇出大规模变更集" width="50%" /></a>

---

## 12/ 用 --bare 将 SDK 启动提速至多 10 倍

默认情况下，运行 `claude -p`（或 TypeScript、Python SDK）时，Claude 会搜索本地的 CLAUDE.md、settings 和 MCP。但对非交互式用法来说，多数时候你更想通过 `--system-prompt`、`--mcp-config`、`--settings` 等参数显式指定要加载的内容。

- 这是 SDK 最初构建时的一个设计疏忽
- 在未来的版本里，默认值会切换为 `--bare`
- 目前先手动加上这个参数，即可获得最高 **10 倍的启动提速**

```bash
claude -p "summarize this codebase" \
    --output-format=stream-json \
    --verbose \
    --bare
```

<a href="https://x.com/bcherny/status/2038454357088457168"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/12.png" alt="--bare 参数加速 SDK 启动" width="50%" /></a>

---

## 13/ 用 --add-dir 让 Claude 访问更多文件夹

跨多个仓库工作时，Boris 通常在其中一个仓库里启动 Claude，再用 `--add-dir`（或 `/add-dir`）让 Claude 看到另一个仓库。

- 这不仅让 Claude 知道这个仓库的存在，还会**授予它**在该仓库里工作的权限
- 也可以在团队的 `settings.json` 里加上 `"additionalDirectories"`，让 Claude Code 启动时始终加载额外文件夹

<a href="https://x.com/bcherny/status/2038454359047156203"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/13.png" alt="--add-dir 跨仓库工作" width="50%" /></a>

---

## 14/ 用 --agent 给 Claude Code 自定义系统提示词与工具

自定义 agent 是一个强大却常被忽视的原语。要使用它，只需在 `.claude/agents/` 里定义一个新 agent，然后运行：

```bash
claude --agent=<your agent's name>
```

- agent 可以限制可用工具、自定义描述，并指定模型
- 它们很适合用来创建只读 agent、专项评审 agent 或领域专用工具

<a href="https://x.com/bcherny/status/2038454360418787764"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/14.png" alt="--agent 自定义系统提示词" width="50%" /></a>

---

## 15/ 用 /voice 开启语音输入

有个冷知识：Boris 写代码大部分靠对 Claude 说话，而不是打字。

- 在 CLI 里运行 `/voice`，然后按住空格键说话
- 在桌面应用里按语音按钮
- 或者在 iOS 设置里开启听写功能

<a href="https://x.com/bcherny/status/2038454362226467112"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-30/15.png" alt="/voice 语音输入" width="50%" /></a>

---

## 参考资料

- [Boris Cherny（@bcherny）发布于 X——2026 年 3 月 30 日](https://x.com/bcherny/status/2038454336355999749)
