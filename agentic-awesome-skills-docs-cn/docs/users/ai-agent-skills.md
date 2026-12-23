# 面向编码智能体的 AI 技能

**AI 技能是可复用的指令，供你交给编码智能体的任务使用**。提示词只描述手头的工作；技能则记录你希望智能体每次都遵循的步骤。这些指令保存在一个 `SKILL.md` 文件中，有时还附带脚本、示例和参考文件。

假设某次 CSV 导入把 `"Rome, Italy"` 拆成了两列。该选用哪个技能，取决于你处在哪个工作阶段。

| 任务 | 要查看的技能 | 应在结果中检查什么 |
| --- | --- | --- |
| 找出多余列出现的位置 | [系统化调试](https://aaskills.tech/skill/systematic-debugging/) | 一个会失败的输入，以及第一步解析出错的证据 |
| 防止缺陷再次出现 | [测试驱动开发](https://aaskills.tech/skill/test-driven-development/) | 一个回归测试，在修复之前失败、修复之后通过 |
| 规划对另一种 CSV 方言的支持 | [简明规划](https://aaskills.tech/skill/concise-planning/) | 一份覆盖解析器、现有文件与兼容性测试的清单 |

[浏览技能目录](https://aaskills.tech/core/)、[为开发项目对比候选技能](choosing-agent-skills.md)，或[选择你的编码智能体](#从工具专属指南开始)。

## 一个实用的入门示例

遇到失败的测试时，先查看 [`systematic-debugging`](../../skills/systematic-debugging/) 及其附带文件，再参考[面向你的智能体的安装配置指南](#从工具专属指南开始)。给智能体一个具体任务：

```text
Investigate this failing test. Use the reviewed debugging skill to reproduce the
failure, identify its cause, propose a minimal fix, and rerun the relevant tests.
```

可观察的结果包括：复现出的失败、得到解释的改动以及测试输出。仅仅安装技能，并不能证明任务已经成功。

## 编写一个小型 SKILL.md 文件

在智能体的技能目录中创建一个名为 `check-csv-import` 的文件夹，并把本示例保存为其中的 `SKILL.md`。对于 Codex 项目，路径是 `.agents/skills/check-csv-import/SKILL.md`。

```markdown
---
name: check-csv-import
description: Use when reviewing a CSV importer for incorrect field splitting.
---

Read the parser and the tests before suggesting changes.
Compare a plain row with a row containing a quoted comma.
Report the expected and observed field counts for each row.
If you cannot run the parser, label the observations as unverified.
```

让智能体对行 `1,Rome` 和 `2,"Rome, Italy"` 应用 `check-csv-import`。每一行都应得到两个字段。如果第二行得到三个，先索要失败的测试和解析器的位置，再批准修复。

## AAS Core 如何提供帮助

对于 Codex 和 Claude Code，**AAS Core** 让你的智能体搜索并阅读本地目录、为你的项目挑选技能，并记录其选择以供审阅。按照 [Codex 安装配置](codex-cli-skills.md)或 [Claude Code 安装配置](claude-code-skills.md)完成接入。对于 Cursor，请按照[直接安装指南](cursor-skills.md)操作。

智能体使用 `compose_stack` 把确切的 ID 记录到 `aas-stack.json`；CLI 会对该选择进行校验，并在进行任何独立安装之前预览计划。AAS 不会扫描你的仓库、不会挑选技能、不会调用远程模型，也不会通过 MCP（Model Context Protocol，MCP）写入项目文件。

## 评价 AI 智能体技能系统时的关注点

- **明确的输入边界**：项目分析是否由编码智能体完成，并以可审阅的项目画像的形式传入？
- **由智能体主导选择**：编码智能体能否在选定确切 ID 之前，搜索并阅读每一项技能？
- **可复现性**：所选 ID 能否固定到某个目录标识，并在没有元数据资格门控的情况下重放？
- **持久的目标状态**：获批的选择能否独立于智能体会话被记录下来？
- **变更前预览**：系统能否在不改动目标的前提下校验清单并产出确切的计划？
- **来源与兼容性证据**：出处、风险、宿主支持和分发边界是否明确？

## 何时适合使用 Agentic Awesome Skills

[Agentic Awesome Skills](https://aaskills.tech/)（AAS），前身为 **Antigravity Awesome Skills**，是一个面向 Codex、Claude Code、Cursor 及其他编码智能体的开源指令库。其规范来源是 [sickn33/agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills)。原始代码采用 MIT 许可；原始文字内容采用 CC BY 4.0 许可，导入的技能保留其各自的声明。参见[来源与许可](https://aaskills.tech/trust/)。

- 你使用 Codex 或 Claude，希望智能体为真实项目选出一套聚焦的技能栈。
- 你希望获得完整的本地搜索与检视能力，而 AAS 既不扫描仓库，也不调用远程模型。
- 你需要在改动目标之前获得可审阅的 `aas-stack.json` 以及 CLI 校验与规划。
- 你还看重围绕 Core 工作流的广泛目录和多种分发选项。

## 何时更小的精选仓库可能更合适

- 你只想要一份固定的、由供应商维护的短名单，不需要感知项目的组装能力。
- 你偏好手动挑选并调用单个技能。
- 你的宿主尚无 AAS Core 适配器，直接分发已经足够。

## 从工具专属指南开始

- [Claude Code 技能](claude-code-skills.md)
- [Cursor 技能](cursor-skills.md)
- [Codex 技能](codex-cli-skills.md)
- [Gemini CLI 技能](gemini-cli-skills.md)
- [Codex 插件与 Claude Code 技能包](plugins.md)

## 对比目录与分发模式

- [Agentic Awesome Skills vs skills.sh](aas-vs-skills-sh.md)
- [`agentic-awesome-skills-vs-awesome-claude-skills.md`](agentic-awesome-skills-vs-awesome-claude-skills.md)
- [`best-claude-code-skills-github.md`](best-claude-code-skills-github.md)
- [`best-cursor-skills-github.md`](best-cursor-skills-github.md)

## 快速建议

- 如果你想要完整的本地目录访问、由智能体主导的选择、可复现的技能栈组装以及预览计划，请选择 **AAS Core**。
- 如果你已经确切知道自己要哪些技能，或者你的宿主不支持 Core 路径，请选择直接分发。
- 如果固定的编辑精选名单比完整的目录访问和持久的目标状态更重要，请选择更小的精选仓库。
