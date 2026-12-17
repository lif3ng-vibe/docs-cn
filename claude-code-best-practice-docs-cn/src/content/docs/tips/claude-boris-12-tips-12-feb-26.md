---
title: Boris 的 12 种自定义技巧（2026-02-12）
description: Claude Code 作者 Boris Cherny 于 2026 年 2 月 12 日分享的 12 条 Claude Code 定制技巧汇总。
---

本文汇总了 Claude Code 作者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 2 月 12 日分享的一组定制技巧。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

Boris Cherny 强调，可定制性是工程师最爱 Claude Code 的特性之一——钩子（hooks）、插件、LSP、MCP、技能、努力程度、自定义智能体、状态栏、输出样式，等等。他分享了开发者与团队定制自己环境的 12 种实用方式。

<a href="https://x.com/bcherny/status/2021699851499798911"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/0.webp" alt="Boris Cherny 的开场推文" width="50%" /></a>

---

## 1/ 配置你的终端

配置好终端，获得最佳 Claude Code 体验：

- **主题**：运行 `/config` 设置浅色/深色模式
- **通知**：为 iTerm2 启用通知，或使用自定义通知钩子
- **换行**：如果在 IDE 终端、Apple Terminal、Warp 或 Alacritty 中使用 Claude Code，运行 `/terminal-setup` 以启用 shift+enter 换行（这样就不用再输入 `\`）
- **Vim 模式**：运行 `/vim`

<a href="https://x.com/bcherny/status/2021699859359883608"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/1.webp" alt="配置你的终端" width="50%" /></a>

---

## 2/ 调整努力程度（effort level）

运行 `/model` 选择你偏好的努力程度：

- **Low**——更少 token，响应更快
- **Medium**——行为均衡
- **High**——更多 token，更聪明

Boris 的偏好：所有事都用 High。

<a href="https://x.com/bcherny/status/2021699860869902424"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/2.webp" alt="调整努力程度" width="50%" /></a>

---

## 3/ 安装插件、MCP 与技能

插件让你可以安装 LSP（每种主流语言都有）、MCP、技能、智能体以及自定义钩子。

可以从 Anthropic 官方插件市场安装，也可以为你的公司创建自己的市场。把 `settings.json` 提交进代码库，即可为团队自动添加这些市场。

运行 `/plugin` 即可开始。

<a href="https://x.com/bcherny/status/2021699862522364149"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/3.webp" alt="安装插件、MCP 与技能" width="50%" /></a>

---

## 4/ 创建自定义智能体

把 `.md` 文件放进 `.claude/agents` 目录即可创建自定义智能体。每个智能体都可以有自定义名称、颜色、工具集、预先放行与预先禁用的工具、权限模式和模型。

还可以通过 `settings.json` 中的 `"agent"` 字段或 `--agent` 参数，为主对话设置默认智能体。

运行 `/agents` 即可开始。

<a href="https://x.com/bcherny/status/2021700144039903699"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/4.webp" alt="创建自定义智能体" width="50%" /></a>

---

## 5/ 预先放行常用权限

Claude Code 使用一套结合提示词注入检测、静态分析、沙箱与人工监督的权限系统。

开箱即用时，已有一小部分安全命令被预先放行。要放行更多命令，运行 `/permissions` 并添加到 allow 与 block 列表。把这些配置提交进团队的 `settings.json`。

支持完整的通配符语法——例如 `Bash(bun run *)` 或 `Edit(/docs/**)`。

<a href="https://x.com/bcherny/status/2021700332292911228"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/5.webp" alt="预先放行常用权限" width="50%" /></a>

---

## 6/ 启用沙箱

启用 Claude Code 的开源沙箱运行时，在提升安全性的同时减少权限弹窗。

运行 `/sandbox` 即可启用。沙箱在你本机上运行，同时支持文件与网络隔离。

<a href="https://x.com/bcherny/status/2021700506465579443"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/6.webp" alt="启用沙箱" width="50%" /></a>

---

## 7/ 添加状态栏

自定义状态栏显示在输入框正下方，展示模型、目录、剩余上下文、费用，以及你工作时想看到的任何其他信息。

每位团队成员都可以有不一样的状态栏。使用 `/statusline`，让 Claude 根据你的 `.bashrc`/`.zshrc` 生成一个。

<a href="https://x.com/bcherny/status/2021700784019452195"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/7.webp" alt="添加状态栏" width="50%" /></a>

---

## 8/ 自定义快捷键

Claude Code 中的每一个按键绑定都可以自定义。运行 `/keybindings` 重新映射任意按键。设置支持热重载，立刻就能试出新手感。

<a href="https://x.com/bcherny/status/2021700883873165435"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/8.webp" alt="自定义快捷键" width="50%" /></a>

---

## 9/ 设置钩子（hooks）

钩子让你以确定性的方式接入 Claude 的生命周期：

- 把权限请求自动路由到 Slack 或 Opus
- 在 Claude 结束一个回合时推它继续前进（你甚至可以启动一个智能体，或用提示词来决定 Claude 是否应该继续）
- 对工具调用做前置或后置处理，例如加上你自己的日志

让 Claude 帮你添加一个钩子即可开始。

<a href="https://x.com/bcherny/status/2021701059253874861"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/9.webp" alt="设置钩子" width="50%" /></a>

---

## 10/ 自定义 spinner 动词

自定义 spinner 动词，用自己的动词追加或替换默认列表。把 `settings.json` 提交进版本控制，与团队共享这些动词。

<a href="https://x.com/bcherny/status/2021701145023197516"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/10.webp" alt="自定义 spinner 动词" width="50%" /></a>

---

## 11/ 使用输出样式

运行 `/config` 设置一个输出样式，让 Claude 用不同的语气或格式来回答。

- **Explanatory（讲解式）**——在熟悉新代码库时推荐使用，让 Claude 在工作中讲解框架与代码模式
- **Learning（学习式）**——让 Claude 像教练一样带你完成代码修改
- **Custom（自定义）**——创建自定义输出样式，调整 Claude 的说话风格

<a href="https://x.com/bcherny/status/2021701379409273093"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/11.webp" alt="使用输出样式" width="50%" /></a>

---

## 12/ 万物皆可定制！

Claude Code 开箱即用效果就很好，但如果确实要定制，请把 `settings.json` 提交进 git，让团队也能受益。配置支持多个层级：

- 针对你的代码库
- 针对某个子目录
- 只针对你自己
- 通过企业级策略

共有 37 项设置和 84 个环境变量（用 `settings.json` 里的 `"env"` 字段即可，避免使用包装脚本），你想要的任何行为大概率都可配置。

<a href="https://x.com/bcherny/status/2021701636075458648"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-2-12/12.webp" alt="万物皆可定制" width="50%" /></a>

---

## 参考资料

- [Boris Cherny（@bcherny）发布于 X——2026 年 2 月 12 日](https://x.com/bcherny)
- [Claude Code 终端配置文档](https://code.claude.com/docs/en/terminal)
- [Claude Code 插件与发现文档](https://code.claude.com/docs/en/discover-plugins)
- [Claude Code 子代理文档](https://code.claude.com/docs/en/sub-agents)
- [Claude Code 权限文档](https://code.claude.com/docs/en/permissions)
- [Claude Code 沙箱文档](https://code.claude.com/docs/en/sandbox)
- [Claude Code 状态栏文档](https://code.claude.com/docs/en/statusline)
- [Claude Code 快捷键文档](https://code.claude.com/docs/en/keybindings)
- [Claude Code 钩子参考](https://code.claude.com/docs/en/hooks)
- [Claude Code 输出样式文档](https://code.claude.com/docs/en/output-styles)
- [Claude Code 设置文档](https://code.claude.com/docs/en/settings)
