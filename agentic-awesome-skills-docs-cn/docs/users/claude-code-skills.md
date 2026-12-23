# AAS Core 与 Claude Code

将 Claude Code 连接到本地 AAS 目录，让它检查你的项目并挑选技能，然后在安装任何内容之前审阅一份经过校验的选择。你无需事先把整个技能库复制进项目。

如果只是单个任务，可以[挑选一个入门技能](#claude-code-最佳入门技能)并[在安装前审查其文件](security-and-antivirus.md)。如果心中已有技术栈，可以[对比各分发方式](#直接安装与插件)。

> [!IMPORTANT]
> AAS Core 及其目录通过 GitHub Releases 分发。`aas_core` 的 npm 发布已永久停用。以下示例使用发布版本 `v23.1.0`。请在整个安装配置、选择与规划流程中保持该版本。

## 记录你的进度

- [ ] 步骤 1–2：预览并批准确切的配置；保存运行时完整性信息。
- [ ] 步骤 3：通过该客户端搜索并读取一个技能。
- [ ] 步骤 4：审阅所选 ID 并批准保存清单。
- [ ] 步骤 5：校验清单并检查计划。
- [ ] 步骤 6：审阅单独的安装预览、批准安装，并核验你的任务结果。

如果已经配置完成，可从步骤 3 开始。如果某一步失败，保留其报错信息，解决问题后从该步继续。整个流程中请保持同一个发布版本与目录身份。

## 开始之前

- 安装 Claude Code 并确认它能正常启动。
- 在你要处理的项目内打开一个 bash 或 zsh 终端，并在执行下文命令期间保持该终端开启。
- [准备 GitHub 发布版本检出](getting-started.md#准备-github-发布版本检出)，需要 Git 2.25+ 与 Node.js 22+。把检出的绝对路径保存在 `AAS_SOURCE` 中。检出准备好之后，AAS 配置与目录发现都在本地完成。

这套用户级安装配置使用 `~/.claude.json`，即 Claude Code 的用户级 MCP（Model Context Protocol，MCP）配置。如果你使用自定义配置位置，请把 `AAS_CONFIG` 设为该客户端实际读取的用户级 MCP JSON 文件。项目级 `.mcp.json` 与 Claude Desktop 属于不同的配置。

这些 shell 示例适用于 macOS 与 Linux。在原生 Windows 上，请使用 PowerShell 语法、Windows 绝对路径，以及相同的预览/批准步骤；参见 [Windows 安装配置](aas-core.md#原生-windows-与-codex)。不要把 bash 变量赋值粘贴进 PowerShell。

## 1. 预览 MCP 配置

设置路径并预览拟议的变更。先创建配置与缓存的父目录。预览本身不会写入宿主配置，也不会安装受管运行时。

<!-- aas-agent-setup:claude:preview -->
```bash
AAS_CONFIG="$HOME/.claude.json"
AAS_CACHE="$HOME/.cache/aas"
AAS_BACKUP="$HOME/.aas-mcp-backups"
mkdir -p "$(dirname "$AAS_CONFIG")" "$(dirname "$AAS_CACHE")"

node "$AAS_SOURCE/tools/bin/aas.js" mcp configure \
  --host claude --scope user --version 23.1.0 \
  --config "$AAS_CONFIG" --cache-root "$AAS_CACHE" \
  --backup-dir "$AAS_BACKUP"
```
<!-- /aas-agent-setup -->

留意 `status: "approvalRequired"`、`approvalDigest`、确切的运行时版本，以及拟议的受管 `aas` 配置段。确认配置与缓存路径正是你想要的。备份目录会在你批准替换既有配置时对其加以保护。如果预览返回错误，请先解决再继续。

## 2. 批准已检查的变更

把占位符替换为预览返回的实际 `approvalDigest`，然后带上批准参数运行同一条命令。其余参数保持不变。如果预览已过期，请重新预览并审阅新的摘要。

<!-- aas-agent-setup:claude:approve -->
```bash
AAS_APPROVAL="PASTE_THE_PREVIEW_APPROVAL_DIGEST"
node "$AAS_SOURCE/tools/bin/aas.js" mcp configure \
  --host claude --scope user --version 23.1.0 \
  --config "$AAS_CONFIG" --cache-root "$AAS_CACHE" \
  --backup-dir "$AAS_BACKUP" \
  --approve "$AAS_APPROVAL"
```
<!-- /aas-agent-setup -->

应看到 `status: "configured"` 或 `"alreadyConfigured"`。保存返回的 `runtime.integrity`，供下文的计划命令使用。AAS 会安装或校验一个按内容寻址的运行时，并编辑其受管的 MCP 配置段；它不会改动无关的宿主设置，并在替换既有文件时保留备份。

## 3. 在 Claude Code 中验证连接

在终端中运行 `claude mcp get aas`，然后打开一个全新的 Claude Code 会话并运行 `/mcp`。

确认 `aas` 已连接，并暴露出 `search_skills`、`get_skill`、`compose_stack` 与 `inspect_stack`。终端命令只显示配置；客户端中一次成功的工具调用才能证明连接可用。如果看不到 `aas`，请检查该客户端读取的是哪个配置路径并重启它。如果无法连接，请查看它报告的错误，而不是再添加一个服务器条目。

发送这段简短的连接检查：

```text
Use the local AAS MCP to search for systematic-debugging, then read that skill
with get_skill including its full content. Report its exact ID and catalog
version. Do not install anything or change project files.
```

你应该收到真实的工具结果和技能内容。目录仅仅存在于磁盘上并不够。

## 4. 获取你的首个项目选择

把你的任务和约束告诉 Claude Code，然后粘贴这段请求：

```text
Work autonomously. Inspect this project and identify its primary capability
areas. Evaluate architecture/runtime, languages/frameworks, domain behavior,
data/storage, integrations, testing/quality, security/privacy, user experience
and accessibility, deployment/operations, and maintenance; mark dimensions that
are not applicable. Search the complete AAS catalog for each applicable area,
paginate or refine the searches, and read and compare plausible candidates.
Choose non-redundant skill IDs that cover the applicable capabilities and report
catalog gaps. Do not optimize for the smallest stack. Use compose_stack with
these exact IDs, a project profile, and target claude:project to return a schema 2
manifest. Use inspect_stack and show me the result and selection rationale.
Do not install skills or write files yet.
```

成功的标志是：智能体读取了真实技能、返回了 `aas-stack.json`，并得到了有效的检查结果。由智能体做选择；Core 负责校验 ID、结构与目录身份。校验通过并不代表语义契合，也不代表可以安全落地。

审阅确切的 ID 与要求。在你批准保存该选择之后，让智能体把返回的清单原样写入本项目中的 `aas-stack.json`。MCP 只在内存中返回它；保存动作由客户端完成。不要使用来自其他发布版本的清单，也不要用示例清单顶替真实的工具结果。

## 5. 校验并预览项目计划

在同一个终端中，把完整性占位符替换为步骤 2 得到的 `runtime.integrity`。`AAS_PROJECT` 必须是包含你已审阅清单的既有项目目录的绝对路径。

<!-- aas-agent-setup:claude:plan -->
```bash
AAS_PROJECT="$PWD"
AAS_INTEGRITY="PASTE_RUNTIME_INTEGRITY_FROM_CONFIGURATION"

node "$AAS_SOURCE/tools/bin/aas.js" stack validate --manifest "$AAS_PROJECT/aas-stack.json"

node "$AAS_SOURCE/tools/bin/aas.js" stack plan \
  --manifest "$AAS_PROJECT/aas-stack.json" \
  --target claude:project --target-root "$AAS_PROJECT" \
  --cache-root "$AAS_CACHE" --runtime-integrity "$AAS_INTEGRITY" \
  --out "$AAS_PROJECT/aas-plan.json"
```
<!-- /aas-agent-setup -->

返回 `valid` 说明清单结构正确。对于导入或手工编辑过的技术栈，请在规划前[检查固定的目录与每个技能 ID](aas-core.md#校验并预览计划)。可用时使用 `stack validate --catalog`，或在 v23.0.0 上使用 MCP 的 `inspect_stack`。任一检查失败都要停下。

在 `stack plan` 返回 `planned` 之后，审阅 `aas-plan.json`，或者把它连同清单一起导入 [Workbench](https://aaskills.tech/workbench/)。规划只写入所需的计划产物，不改动目标技能。Core 的应用与恢复流程仍处于实验阶段。

## 6. 使用已审阅的技能

基于确切的所选 ID，准备独立的直接安装器试运行（dry run）：

<!-- aas-agent-setup:claude:install -->
```bash
node "$AAS_SOURCE/tools/bin/aas.js" stack install-preview \
  --manifest "$AAS_PROJECT/aas-stack.json" --cache-root "$AAS_CACHE" \
  --destination "$AAS_PROJECT/.claude/skills"
```
<!-- /aas-agent-setup -->

这条命令只返回一条安装命令，不会执行它。先用 `--dry-run` 运行返回的命令，核对目标目录、发布版本与所选 ID；如果你批准安装，再只移除 `--dry-run`。目标目录是本项目的 `.claude/skills` 目录。可以保留生成的目标目录，也可以改为你客户端实际读取的技能目录。直接安装器分发完整的技能包（bundle）；它不会应用 Core 的计划。

如有需要可重新打开客户端，让它把某个所选技能用在你最初的任务上。检查产出的测试、评审或工件。这才是第一次真正有用的使用，而不只是生成一份有效的清单。

[Core 参考](aas-core.md)解释了证据导出、高级配置与信任边界。当你已经明确想要哪些内容时，下文的直接安装与插件选项仍然可用。

## 直接安装与插件

使用 [GitHub 安装指南](getting-started.md#从-github-安装单个技能)来预览并安装所选技能。

### Claude Code 插件市场

```text
/plugin marketplace add sickn33/agentic-awesome-skills
/plugin install agentic-awesome-skills
```

Claude 市场插件是仓库的一个对插件安全的过滤分发版本。仍需可移植性加固或缺少显式安装配置元数据的技能在仓库中依然可用，但在就绪之前不会进入插件。

如果你想要更窄的入门面，也可以安装一个聚焦的技能包插件来替代根插件。参见[插件](plugins.md)与[技能包](bundles.md)。

### 验证安装

```bash
test -d .claude/skills || test -d ~/.claude/skills
```

## Claude Code 最佳入门技能

测试失败时，先检视 [systematic-debugging](https://aaskills.tech/skill/systematic-debugging/)。要做一个需求尚不清晰的新功能，先检视 [brainstorming](https://aaskills.tech/skill/brainstorming/)。给 Claude 一个具体的决策，并要求它出示证据。

| 项目情形 | 要检视的技能 | 给 Claude 的示例请求 |
| --- | --- | --- |
| 只有完整跑全套测试时才会失败的测试 | [systematic-debugging](https://aaskills.tech/skill/systematic-debugging/) | 对比单独运行与全量运行，找出最早改变共享状态的测试。保持文件不变。 |
| 同事改了一个 API 响应 | [code-review-checklist](https://aaskills.tech/skill/code-review-checklist/) | 追踪一个既有调用方。给出具体的兼容性问题，或说明你检查了什么。 |
| 补丁已就绪，等待本地检查 | [lint-and-validate](https://aaskills.tech/skill/lint-and-validate/) | 先检视脚本。报告已配置的只读检查，以及缺失的工具。 |

用[技能挑选指南](choosing-agent-skills.md)在同一任务上对比候选技能，或[对比 GitHub 上的 Claude Code 技能仓库](best-claude-code-skills-github.md)以跳出 AAS 目录。

## Claude Code 提示词示例

配置好 AAS Core 之后：

```text
Inspect this security-review project, search and read the complete AAS catalog, and choose the exact skill IDs you judge most useful. Use compose_stack with a project profile, show me the schema 2 aas-stack.json, inspect it, and preview the plan without applying it.
```

安装或启用所选技能之后，直接调用依然有效：

```text
Use @brainstorming to design a new billing workflow for my SaaS.
```

```text
Use @lint-and-validate on src/routes/api.ts and fix the issues you find.
```

```text
Use the pr-writer skill to draft a PR summary and checklist. Do not publish it.
```

## 下一步

- 从 [`aas-core.md`](aas-core.md) 开始，了解安装配置、信任边界与技术栈生命周期。
- 如果你想要基于角色的候选清单，从 [`bundles.md`](bundles.md) 开始。
- 如果你想要逐步执行的 playbook，使用 [`workflows.md`](workflows.md)。
- 如果你还在评估各个仓库，可在 [`best-claude-code-skills-github.md`](best-claude-code-skills-github.md) 中对比选项。
- 需要完整的安装矩阵时，回到主落地页 [`README.md`](../../README.md)。
