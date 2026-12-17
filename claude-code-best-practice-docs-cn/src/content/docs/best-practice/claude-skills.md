---
title: 技能（Skills）
description: Claude Code 技能的 frontmatter 字段说明与官方内置技能一览。
---

![最后更新](https://img.shields.io/badge/Last_Updated-Dec%2016%2C%202026%2010%3A03%20AM%20PKT-white?style=flat&labelColor=555) ![版本](https://img.shields.io/badge/Claude_Code-v2.1.348-blue?style=flat&labelColor=555)<br>
[![已实现](https://img.shields.io/badge/Implemented-2ea44f?style=flat)](/implementation/claude-skills-implementation)

Claude Code 技能——frontmatter 字段与官方内置技能。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## Frontmatter 字段（20 个）

| 字段 | 类型 | 必填 | 说明 |
|-------|------|----------|-------------|
| `name` | string | 否 | 显示名称与 `/slash-command` 标识符。省略时默认取目录名 |
| `description` | string | 推荐 | 描述该技能做什么。会显示在自动补全中，并供 Claude 用于自动发现 |
| `when_to_use` | string | 否 | Claude 何时应调用该技能的补充上下文——触发短语与示例请求。会附加在技能列表中的 `description` 之后，计入 1,536 字符上限 |
| `argument-hint` | string | 否 | 自动补全时显示的提示（如 `[issue-number]`、`[filename]`） |
| `arguments` | string/list | 否 | 命名位置参数，用于技能内容中的 `$name` 替换。接受空格分隔的字符串或 YAML 列表——名称按顺序映射到各参数位置 |
| `disable-model-invocation` | boolean | 否 | 设为 `true` 可阻止 Claude 自动调用该技能 |
| `user-invocable` | boolean | 否 | 设为 `false` 可从 `/` 菜单中隐藏——技能仅作为背景知识存在，供智能体预加载使用 |
| `allowed-tools` | string/list | 否 | 该技能处于激活状态时，无需权限提示即可使用的工具 |
| `disallowed-tools` | string/list | 否 | 技能激活期间从 Claude 可用工具池中移除的工具（例如在后台循环中禁用 `AskUserQuestion`）。接受空格/逗号分隔的字符串或 YAML 列表——该限制在下一条消息时解除 |
| `model` | string | 否 | 该技能运行时使用的模型（如 `haiku`、`sonnet`、`opus`） |
| `effort` | string | 否 | 调用时覆盖模型的 effort 级别（`low`、`medium`、`high`、`xhigh`、`max`） |
| `context` | string | 否 | 设为 `fork` 可在隔离的子代理上下文中运行该技能 |
| `agent` | string | 否 | 设置 `context: fork` 时使用的子代理类型（默认：`general-purpose`） |
| `background` | boolean | 否 | 仅在 `context: fork` 时生效。设为 `false` 可在发起调用的这一轮等待派生子代理的结果，而非在后台运行（默认：`true`）。需要 v2.1.218 及以上版本 |
| `hooks` | object | 否 | 作用于该技能的生命周期钩子（hooks） |
| `paths` | string/list | 否 | 限制技能自动激活时机的 Glob 模式。接受逗号分隔的字符串或 YAML 列表——只有处理匹配的文件时，Claude 才会加载该技能 |
| `shell` | string | 否 | `` !`command` `` 块使用的 shell——`bash`（默认）或 `powershell`。需要设置 `CLAUDE_CODE_USE_POWERSHELL_TOOL=1` |
| `metadata` | YAML map | 否 | 自由格式的 YAML 映射，存放你自己的键值数据（如授权或目录字段），由你自己的工具链从 `SKILL.md` 中读取。Claude Code 不会对其内容采取任何动作；非映射类型的值会被丢弃。不要复用 frontmatter 字段名（如 `paths`）作为键 |
| `license` | string | 否 | 技能适用的许可证。[Agent Skills](https://agentskills.io) 规范的一部分。Claude Code 会接受该字段但不使用它 |
| `compatibility` | string | 否 | 技能的环境要求（最多 500 字符），例如目标产品或系统前置条件。[Agent Skills](https://agentskills.io) 规范的一部分。Claude Code 会接受该字段但不使用它 |

---

## ![官方](/!/tags/official.svg) **（31 个）**

| # | 技能 | 说明 |
|---|-------|-------------|
| 1 | `code-review` | 以选定的 effort 级别审查当前 diff 中的正确性 bug（low/medium：结果更少但置信度高；high→max：覆盖面更广）——`--comment` 可将发现以行内 PR 评论的形式发布 |
| 2 | `batch` | 批量对多个文件运行命令 |
| 3 | `debug` | 调试失败的命令或代码问题 |
| 4 | `loop` | 按周期性间隔运行某个提示词或斜杠命令（最长 3 天） |
| 5 | `claude-api` | 使用 Claude API 或 Anthropic SDK 构建应用——在导入 `anthropic` / `@anthropic-ai/sdk` 时触发 |
| 6 | `fewer-permission-prompts` | 扫描会话记录中的常见只读 Bash/MCP 调用，并在 `.claude/settings.json` 中添加按优先级排序的允许列表，以减少权限提示 |
| 7 | `run` | 启动并驱动项目的应用，让改动在真实应用中得到验证（而不只是测试）。需要 v2.1.145 |
| 8 | `verify` | 构建并运行应用，确认代码改动确实实现了预期效果，而不退回到测试或类型检查。需要 v2.1.145 |
| 9 | `run-skill-generator` | 教会 `/run` 与 `/verify` 如何构建并启动项目——在 `.claude/skills/run-<name>/` 记录每个项目的启动配方。需要 v2.1.145 |
| 10 | `simplify` | 审查改动后的代码，寻找清理机会（复用、简化、效率、抽象层级），四个审查智能体并行工作。自 v2.1.154 起**不再**查找正确性 bug——那请用 `/code-review` |
| 11 | `design` | 在一块画布上以画板形式起草 UI 原型、屏幕流程、落地页或海报，并作为 artifact 发布，运行 Claude Design 编辑器的研究预览版。在账号启用了保存功能的会话中，可在画布上编辑画板并保存以发布新版本；否则可查看并导出为 PNG 或 PDF。需要 artifacts 可用的会话。在 Anthropic API 上可用；在 Amazon Bedrock、Google Cloud Agent Platform 与 Microsoft Foundry 上不可用。引入于 v2.1.234 |
| 12 | `design-sync` | 转换你仓库的 React 设计系统并上传到 Claude Design——可选择为设计系统命名（如 `/design-sync Acme DS`）。首次同步会逐一验证每个组件，在大型仓库上可能耗时数小时。仅在 Anthropic API 上可用（Bedrock、Google Cloud Agent Platform 与 Microsoft Foundry 上不可用）。独立的 Claude Design 将于 2026 年 12 月 14 日关闭 |
| 13 | `dataviz` | 设计图表、图形与仪表盘，并带有调色板校验器，确保可视化无障碍且风格一致——任何输出媒介中对图表、图形、绘图或数据可视化的请求都会触发。引入于 v2.1.198 |
| 14 | `doctor` | 为你的 Claude Code 配置做设置/健康检查。是唯一不受 `disableBundledSkills` 约束的内置技能——即使该设置开启也仍可键入调用。在 v2.1.205 中从内置命令重新归类为内置技能 |
| 15 | `review` | 对 GitHub pull request 做快速的单遍只读审查。需要多智能体深度审查请改用 `/code-review <level> <pr#>`。v2.1.186–v2.1.201 期间使用 `/code-review medium` 引擎；v2.1.202 回退为快速单遍审查。自 v2.1.108 起可通过 Skill 工具调用 |
| 16 | `security-review` | 审查当前 diff 中的安全漏洞并给出修复建议。传 `--fix` 可应用发现的问题，或传 `--comment` 将其以行内 GitHub PR 评论发布。自 v2.1.108 起可通过 Skill 工具调用 |
| 17 | `workflow-authoring` | 加载编写动态工作流脚本的参考资料：脚本 API、恢复（resume）行为、质量模式与实战示例。Claude 在写脚本前通常会自行加载它。仅在启用动态工作流时可用。需要 v2.1.248 |
| 18 | `skill-doctor` | 报告哪些已加载的技能从未被使用、各自占用多少上下文，方便你修剪它们。引入于 v2.1.261 |
| 19 | `update-config` | 通过 `settings.json` 配置 Claude Code 的运行框架——描述任意设置变更（允许某条命令、设置环境变量、添加钩子），Claude 会编辑对应的设置文件；主题或模型等简单选项请改用 `/config` |
| 20 | `slides` | 根据你的简报生成一份新的 Claude Slides artifact 演示文稿（如 `/slides a quarterly review for the sales team`） |
| 21 | `artifact-capabilities` | 加载已发布 artifact 可用运行时能力的参考资料，例如调用连接器或提供文件下载，包括你的账号拥有哪些能力。Claude 在构建用到某项能力的页面前通常会自行加载它。在 artifacts 可用的会话中可用 |
| 22 | `artifact-diagramming` | 加载面向 artifact 的图表绘制指南：何时一张图有帮助、该画什么，以及如何编写在明暗两种主题下都清晰易读的内联 SVG。当 artifact 中画图有帮助时，Claude 通常会自行加载它。需要 v2.1.221 及以上版本 |
| 23 | `claude-in-chrome` | 让 Claude 通过 Claude in Chrome 在你的浏览器中执行任务（测试页面、填写表单、读取控制台日志）。在启用 Chrome 集成时可用（如 `claude --chrome`） |
| 24 | `artifact-design` | 加载已发布 artifact 页面的设计指南与基础规范——布局、主题、尺寸与文风。Claude 在构建任何 artifact 前通常会自行加载它。引入于 v2.1.281 |
| 25 | `plugin-authoring` | 制作一个 mod——对 Claude 自身界面或行为的改动，例如一个实时窗格或面板、提示词上方的一条横带、状态栏、toast 通知、斜杠命令，或针对工具调用与提示词的钩子。用于制作、修改或调试 mod 或其钩子模块。需要 v2.1.287 及以上版本 |
| 26 | `ship` | 提交并推送你的工作，并打开 GitHub pull request（如果你的分支还没有），然后审查该改动。Claude 会在本会话中关注该 PR，并针对审查反馈与失败的检查推送修复。`/ship stop` 结束关注。用法：`/ship [level] [pr] [+bot]` |
| 27 | `steward` | 在本会话中关注你已打开的 GitHub pull request，并针对审查反馈与失败的检查推送修复，但没有 `/ship` 先行的初始审查。`/steward stop` 结束关注。别名：`/ship:steward`。用法：`/steward [pr] [+bot]` |
| 28 | `claude-approvals` | 编辑、解释或调优 Claude Approvals 策略文件或分类器。用法：`/claude-approvals [要更改或解释的内容]`。需要 v2.1.331 及以上版本 |
| 29 | `motion` | 根据你的简报生成一份新的 Claude Motion artifact 动画（如 `/motion an explainer of how our deploy pipeline works`）。仅在本地 Desktop 应用会话与 Anthropic 托管的云会话中可用；终端与 IDE 扩展中不可用。需要 Motion 模板可用的 Team 或 Enterprise 账号。需要 v2.1.323 及以上版本 |
| 30 | `whiteboard` | 根据你的简报生成一份新的 Claude Whiteboards artifact 白板（如 `/whiteboard a service map of the checkout flow`）。需要 artifacts 可用的会话且 Whiteboards 模板已启用；组织关闭该模板时会被隐藏。需要 v2.1.323 及以上版本 |
| 31 | `eval-builder` | 用你仓库过往的 bug 测试 `/code-review`，并根据结果调优 `REVIEW.md`，或测试 Claude Approvals 自定义分类器。需要登录 Claude 订阅账号，且需要 v2.1.346 及以上版本 |

另见：[官方技能仓库](https://github.com/anthropics/skills/tree/main/skills)（社区维护的可安装技能）。

---

## 资料来源

- [Claude Code Skills——官方文档](https://code.claude.com/docs/en/skills)
- [Monorepo 中的技能发现](/reports/claude-skills-for-larger-mono-repos)
- [Claude Code CHANGELOG](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
