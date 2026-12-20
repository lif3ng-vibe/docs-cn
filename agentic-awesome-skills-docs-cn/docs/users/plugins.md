# Codex 插件：技能发现与安装

Codex 插件可以把你的智能体连接到某项服务，或者为它提供一组技能。在 Agentic Awesome Skills 中，如何选择取决于你想让 Codex 做什么。

| 目标 | 从这里开始 | 你能得到什么 |
| --- | --- | --- |
| 查找并比较技能 | [面向 Codex 与 ChatGPT 的 AAS Core](https://aaskills.tech/plugins/aas-core/) | 对托管目录的只读访问 |
| 使用多个相关技能 | [安装 Codex 技能包](#codex-插件面) | 面向某个工作流的技能集合 |
| 使用某个特定技能 | [安装单个 Codex 技能](codex-cli-skills.md#直接安装与插件) | 一个自带 `SKILL.md` 的项目文件夹 |
| 使用 Claude Code | [Claude Code 插件市场](#claude-code-插件面) | 一个根插件，或一个面向 Claude Code 的聚焦技能包 |

## Codex 插件面

### 使用 AAS Core 搜索目录

[打开官方 AAS Core 插件](https://chatgpt.com/plugins/plugin_asdk_app_6ae34d602f74819183e75f3190913fd3)并按安装提示操作。开启一个新对话，试试下面这个请求。

```text
Use AAS Core to compare systematic-debugging and test-driven-development
for a failing CSV import. Show the difference in their first steps and
flag any instructions you could not read.
```

AAS Core 可以搜索并比较技能。有些条目只暴露自己的描述。托管服务无法在你的项目中安装文件。要想组合使用这些技能，请查看[可用技能包](https://aaskills.tech/plugins/)。

### 在 Codex CLI 中安装 Essentials 技能包

**Essentials** 技能包包含示例中用到的两个技能。请先审阅[技能包文件](../../plugins/aasb-essentials/)以及你打算加入的源内容。在支持插件市场的终端中，注册 AAS 插件市场的这个发布版本。

```bash
codex plugin marketplace add sickn33/agentic-awesome-skills --ref v22.8.0
```

1. 在 Codex CLI 中打开 `/plugins`，找到 **Agentic Awesome Skills**。
2. 选择 **Essentials**（`aasb-essentials`），审阅权限后选择 **安装**。
3. 开启一个新会话。检查已启用的插件，并让 Codex 先用 systematic-debugging 复现一个失败的测试，然后再提出修改。

添加插件市场只是让其中的插件可供安装。如果你看不到某个技能包，请参考 [Codex 插件指南](https://learn.chatgpt.com/docs/plugins)检查插件市场与你的工作区策略。在工作区允许的情况下，你也可以[安装单个技能](codex-cli-skills.md)。

## 本仓库中的插件是什么

在 Agentic Awesome Skills 中，插件是技能的一种打包好、可安装的分发形态，外加宿主工具通过其插件或插件市场流程暴露这份分发所需的元数据。

当你想要以下效果时，插件会很有用：

- 以插件市场风格安装，而不是把文件复制进 `.claude/skills/` 或 `.agents/skills/`
- 为团队或角色提供更窄的安装面
- 为插件生态提供更安全的默认分发方式
- 一个稳定的工作流包，未来可以纳入技能、应用集成、MCP（Model Context Protocol，MCP）配置、钩子和资产

插件**不是**另一种内容格式。它们分发的仍然是 `SKILL.md` playbook。区别在于打包方式、安装面和过滤。

## AAS Core 编排与分发面对比

对 Codex 和 Claude Code 而言，当你想让智能体基于目录证据做选择时，请从 [AAS Core](aas-core.md) 开始。Core 暴露只读的本地 MCP 工具，并把校验、规划与经批准的变更保留在 CLI 中。

在想要的技术栈明确之后，插件和直接安装是两种受支持的分发面。它们不会取代 Core，Core 也不是另一个插件技能包。

## 完整库安装与插件安装对比

### 完整库安装

[准备 GitHub 发布版本检出](getting-started.md#准备-github-发布版本检出)，以查看完整目录。在把技能复制到智能体目录之前，先审阅你需要的文件。

在以下情况选择完整库：

- 可获得的最大目录
- 仅存在于仓库中、仍在为插件分发做加固的技能
- 对已安装目录树的直接文件系统控制

### 插件安装

当你想要精选、可安装的分发时，可以使用插件市场、仓库本地元数据或可移植包：

- **Claude Code** 使用 `.claude-plugin/marketplace.json` 与 `.claude-plugin/plugin.json`
- **Codex** 使用 `.agents/plugins/marketplace.json` 与 `plugins/agentic-awesome-skills/.codex-plugin/plugin.json`
- **Agent Plugins 客户端**加载专用技能包的根 `plugin.json`，并从固定的 `skills/` 目录发现其中的技能

在以下情况选择插件路线：

- 对插件市场友好的安装方式
- 更干净的入门面
- 默认启用 plugin-safe 过滤
- 按领域安装，例如 `AAS Web App Builder`、`AAS Security Engineer` 或 `AAS Data Analytics & Business Intelligence`

## plugin-safe 是什么意思？

并非仓库中的每个技能都立即适合随插件发布。

plugin-safe 表示已发布的插件会排除仍需加固、可移植性清理或显式安装配置元数据的技能。在实践中，plugin-safe 过滤会避免分发依赖以下内容的技能：

- 特定宿主的本地路径
- 未声明的手动安装步骤
- 在完整仓库中可以接受、但对插件市场分发来说过于脆弱的假设

这正是**完整库**可能比 **plugin-safe** 子集更大的原因。这种差异是预料之中且有意为之的。

关键规则是：

- 仓库始终是完整库的唯一事实来源
- 插件发布的只是已加固、可用于插件市场式安装的子集

## 根插件与专用插件

仓库现在提供两种插件形态。

### 根插件

根插件是面向各宿主的宽泛可安装分发：

- **Claude Code 根插件**：通过 Claude 插件市场入口安装 plugin-safe 的 AAS 库
- **Codex 根插件**：通过 Codex 插件面暴露 plugin-safe 的 AAS 库

当你想要最广的 plugin-safe 安装又不想挑选专用技能包时，请使用根插件。把它视为面向高级用户的广度优先选项，而不是对大多数用户而言的最佳默认选择。

### 专用插件

专用插件是从同一个仓库生成的、更小且按角色或工作流划分的分发。当用户能明确说出想让 Claude Code、Codex 或其他受支持技能宿主帮忙完成的工作时，它们是推荐的默认选择。例如：

- `AAS Web App Builder`
- `AAS Security Engineer`
- `AAS Data Analytics & Business Intelligence`
- `AAS Documents & Presentations`
- `AAS Agent & MCP Builder`

在以下情况选择专用插件：

- 更轻量的起点
- 面向特定团队的插件安装
- 精选子集，而不是宽泛的根插件
- 定位清晰的插件，例如构建 Web 应用、审计安全、维护 OSS 仓库、自动化文档或创作增长内容

## 可移植 Agent Plugins 面

[Agent Plugins 规范](https://agent-plugins.org/specification)为 Agent Skills 与 MCP 服务器配置定义了一个共享的包基线。可移植 AAS 技能包具有如下结构：

```text
plugins/agentic-bundle-<bundle-id>/
├── plugin.json
└── skills/
    └── <skill-id>/
        └── SKILL.md
```

根 `plugin.json` 遵循规范的 `1.0.0` schema。它有意不复制 Codex 所用的宿主特定 `skills` 或 `interface` 字段：Agent Plugins 从固定位置发现组件，其清单 schema 是封闭的。

只有当技能包中的每个技能对两个既有宿主目标都是 plugin-safe，且可以表示为 `skills/` 下唯一的直接子级时，AAS 才会生成这份可移植清单。规范的限定路径会在生成的包中拉平，且不改变其指令正文；basename 冲突则会让打包门禁判定失败。AAS 特有的 frontmatter（如来源与风险）会以字符串值保留在标准 `metadata` 字段下，而不会泄漏为非标准的顶层键。任何条件不满足时，生成器都会省略 `plugin.json`，而不是做出虚假的可移植性声明。[技能包](bundles.md)中每个技能包的状态展示的就是这个结果。

这些包目前**只含技能**。它们不打包 AAS Core 的 MCP 服务器、凭据、钩子或可移植的 `mcp.json`。安装与启用仍是由客户端负责的生态环节，因此请按你所用[兼容客户端](https://agent-plugins.org/compatible-clients)的说明操作，并将其指向目标 `plugins/agentic-bundle-*` 目录。

`AAS Agent & MCP Builder` 是首个进入公共目录的旗舰插件。它在版本控制中的[提交档案](../plugin-submissions/aas-agent-mcp-builder/)包含上架文案、公开的策略与支持 URL、起步提示词，以及评审者可复现的正向与负向评估。档案就绪并不意味着插件已经公开：OpenAI Platform 评审与已认证发布者的最终发布动作仍是两个独立步骤。

宽泛的 Codex 与 Claude 根插件仍是宿主特定的，因为两者过滤后的技能集合并不相同。它们有意不带根 Agent Plugins 清单。当跨客户端打包很重要时，请选择可移植的专用技能包。

## Claude Code 插件面

Claude Code 使用仓库根部的 `.claude-plugin` 元数据。

相关文件：

- `.claude-plugin/marketplace.json`
- `.claude-plugin/plugin.json`

典型安装流程：

```text
/plugin marketplace add sickn33/agentic-awesome-skills
/plugin install agentic-awesome-skills
```

Claude Code 技能包插件也通过同一份插件市场元数据发布，因此如果你愿意，可以安装一个聚焦的技能包来替代根插件。

## 该如何选择？

在以下情况优先选择 **AAS Core**：

- 你想让 Codex 或 Claude 搜索完整目录，并精确保留其选择
- 你想在任何变更之前获得可审阅的 `aas-stack.json` 与预览计划
- 你想把只读的 MCP 发现与需审批的 CLI 操作分开

在以下情况选择**完整库**：

- 你想要最大的目录
- 你能接受直接安装到技能目录
- 你想要尚未随插件发布、仅存在于仓库中的技能

在以下情况选择**根插件**：

- 你想要宽泛、可安装的 plugin-safe 分发
- 你偏好插件市场式安装
- 你是想要宽泛 plugin-safe 目录的高级用户

在以下情况选择**专用插件**：

- 你想要更小的、按角色划分的安装
- 你正在围绕某个领域为团队做上手引导
- 你想要插件的便利，但不需要根插件的广度
- 你想让插件本身传达清晰的工作、受众与工作流
- 你想要一个兼容的 Agent Plugins 客户端无需宿主特定清单字段即可加载的包目录

托管的[专用插件落地页](https://aaskills.tech/plugins/)是快速对比当前 AAS 插件技能包的最快方式。

## 相关指南

- [AAS Core](aas-core.md)
- [入门指南](getting-started.md)
- [常见问题（FAQ）](faq.md)
- [Claude Code 技能](claude-code-skills.md)
- [Codex 技能](codex-cli-skills.md)
- [技能包](bundles.md)
- [专用插件路线图](specialized-plugin-roadmap.md)
- [使用指南](usage.md)
- [AAS Agent & MCP Builder 提交档案](../plugin-submissions/aas-agent-mcp-builder/)

## 整合后的产品组合

要替换相互重叠的历史技能包，请使用[插件迁移指南](plugin-migration.md)。已退役的 ID 只是激活时的查找别名，并非重复的插件市场插件，也不会触发宿主自动迁移。
