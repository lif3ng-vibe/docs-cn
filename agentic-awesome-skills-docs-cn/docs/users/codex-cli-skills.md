# 可在项目中安装和使用的 Codex 技能

Codex 技能为你的智能体提供一套可复用的任务流程，适用于规划变更或调试测试等场景。每个技能存放在一个文件夹中，内含一个 `SKILL.md` 文件，并可附带脚本和示例。

- **已经知道需要哪个技能**？[安装一个技能](#直接安装与插件)，先在小任务上试用。
- **想要一组相关技能**？[对比 Codex 插件](plugins.md)，挑选一套合适的组合。
- **想让 Codex 为你的代码库挑选技能**？[安装配置本地 AAS Core](#在-codex-中使用-aas-core)，在安装任何东西之前先审阅它的选择。
- **还在对比技能**？[为你的任务匹配一个入门技能](#codex-cli-入门技能推荐)。

## 直接安装与插件

先进入一个已安装并登录 [GitHub CLI](https://cli.github.com/) 的 Git 仓库。预览 [concise-planning](https://aaskills.tech/skill/concise-planning/) 的指令内容，这个技能会把功能需求整理成一份检查清单。

```bash
gh skill preview sickn33/agentic-awesome-skills skills/concise-planning/SKILL.md@v23.1.0
```

先审阅这些文件和所有脚本。确认无误后，为本项目安装同一个发布版本。

```bash
gh skill install sickn33/agentic-awesome-skills skills/concise-planning/SKILL.md --agent codex --scope project --pin v23.1.0
```

### 验证安装结果

检查仓库中是否存在 `.agents/skills/concise-planning/SKILL.md`。在该项目中打开一个新的 Codex 会话。在 Codex CLI 中运行 `/skills` 并选择该技能，或者用 `$` 加技能名来调用。

```text
$concise-planning Plan a CSV export for the orders table. Include a test
for commas inside a field. Give me the checklist before editing files.
```

在 Codex 应用中，用同样的请求让 Codex 使用 concise-planning 技能。检查计划是否涵盖引号处理、一个使用 `Rome, Italy` 这类取值的测试，以及如何验证导出结果。如果找不到该技能，检查项目根目录并重启 Codex。发现机制与作用域详见 [Codex 技能文档](https://learn.chatgpt.com/docs/build-skills)。

## 在 Codex 中使用 AAS Core

若要使用托管发现，请[安装面向 Codex 与 ChatGPT 的官方 AAS Core 插件](https://chatgpt.com/plugins/plugin_asdk_app_6ae34d602f74819183e75f3190913fd3)。[AAS Core 插件指南](https://aaskills.tech/plugins/aas-core/)提供了一个示例提示词，并解释了为什么有些技能仅支持发现。以下步骤则配置完整的本地目录。

> [!IMPORTANT]
> AAS Core 及其目录通过 GitHub Releases 分发。`aas_core` 的 npm 发布已永久停用。以下示例均使用发布版本 `v23.1.0`。请在整个安装配置、选择与规划过程中保持该版本不变。

## 跟踪进度

- [ ] 第 1–2 步：预览并批准确切的配置；保存运行时完整性信息。
- [ ] 第 3 步：通过该客户端搜索并读取一个技能。
- [ ] 第 4 步：审阅所选 ID，并批准保存清单。
- [ ] 第 5 步：校验清单并检查计划。
- [ ] 第 6 步：审阅独立的安装预览，批准安装，并验证你的任务结果。

如果已经配置完成，可从第 3 步开始。某一步失败时，保留其报错信息，解决问题后从该步继续。整个流程中请始终使用同一个发布版本和目录标识。

## 开始之前

- 安装 Codex，并确认它能正常启动。
- 在你要操作的项目内打开一个 bash 或 zsh 终端，并在执行后续命令期间保持它开启。
- [准备 GitHub 发布版本检出](getting-started.md#准备-github-发布版本检出)，需要 Git 2.25+ 和 Node.js 22+。把检出的绝对路径记录在 `AAS_SOURCE` 中。检出准备好之后，AAS 配置与目录发现即可在本地进行。

Codex 默认配置文件是 `~/.codex/config.toml`。如果你使用自定义的 `CODEX_HOME`，请改为把 `AAS_CONFIG` 设为该目录下 `config.toml` 的绝对路径。

这些 shell 示例适用于 macOS 和 Linux。在原生 Windows 上，请使用 PowerShell 语法、Windows 绝对路径以及同样的预览/批准步骤，参见 [Windows 安装配置](aas-core.md#原生-windows-与-codex)。不要把 bash 变量赋值粘贴进 PowerShell。

## 1. 预览 MCP 配置

设置路径并预览拟议变更。先创建配置与缓存的父目录。预览本身不会写入宿主配置，也不会安装受管运行时。

<!-- aas-agent-setup:codex:preview -->
```bash
AAS_CONFIG="$HOME/.codex/config.toml"
AAS_CACHE="$HOME/.cache/aas"
AAS_BACKUP="$HOME/.aas-mcp-backups"
mkdir -p "$(dirname "$AAS_CONFIG")" "$(dirname "$AAS_CACHE")"

node "$AAS_SOURCE/tools/bin/aas.js" mcp configure \
  --host codex --scope user --version 23.1.0 \
  --config "$AAS_CONFIG" --cache-root "$AAS_CACHE" \
  --backup-dir "$AAS_BACKUP"
```
<!-- /aas-agent-setup -->

确认输出中包含 `status: "approvalRequired"`、`approvalDigest`、确切的运行时版本以及拟新增的受管 `aas` 配置段。检查配置路径与缓存路径是否与你的预期一致。备份目录会在你批准替换时保护既有配置。如果预览返回错误，请先解决再继续。

## 2. 批准你已审阅的变更

把占位符替换为预览返回的实际 `approvalDigest`，然后带批准参数运行同一条命令。其余参数保持不变。如果预览已过期，请重新预览并审阅新的摘要。

<!-- aas-agent-setup:codex:approve -->
```bash
AAS_APPROVAL="PASTE_THE_PREVIEW_APPROVAL_DIGEST"
node "$AAS_SOURCE/tools/bin/aas.js" mcp configure \
  --host codex --scope user --version 23.1.0 \
  --config "$AAS_CONFIG" --cache-root "$AAS_CACHE" \
  --backup-dir "$AAS_BACKUP" \
  --approve "$AAS_APPROVAL"
```
<!-- /aas-agent-setup -->

应看到 `status: "configured"` 或 `"alreadyConfigured"`。保留返回的 `runtime.integrity`，供下面的计划命令使用。AAS 会安装或校验一个按内容寻址的运行时，并编辑其受管 MCP 配置段；它不会改动无关的宿主设置，并在替换既有文件时保留备份。

## 3. 在 Codex 中验证连接

在终端运行 `codex mcp get aas`，然后打开一个全新的 Codex 会话并运行 `/mcp`。

确认 `aas` 已连接，并暴露了 `search_skills`、`get_skill`、`compose_stack` 和 `inspect_stack`。终端命令只能显示配置；客户端中一次成功的工具调用才能证明连接可用。如果看不到 `aas`，检查客户端使用的配置路径并重启它。如果无法连接，请排查它报告的错误，而不是再添加一个服务器条目。

发送这段简短的连接检查：

```text
Use the local AAS MCP to search for systematic-debugging, then read that skill
with get_skill including its full content. Report its exact ID and catalog
version. Do not install anything or change project files.
```

你应该收到真实的工具结果和技能内容。目录仅仅存在于磁盘上并不够。

## 4. 获得你的第一个项目选择

把你的任务和约束告诉 Codex，然后粘贴这段请求：

```text
Work autonomously. Inspect this project and identify its primary capability
areas. Evaluate architecture/runtime, languages/frameworks, domain behavior,
data/storage, integrations, testing/quality, security/privacy, user experience
and accessibility, deployment/operations, and maintenance; mark dimensions that
are not applicable. Search the complete AAS catalog for each applicable area,
paginate or refine the searches, and read and compare plausible candidates.
Choose non-redundant skill IDs that cover the applicable capabilities and report
catalog gaps. Do not optimize for the smallest stack. Use compose_stack with
these exact IDs, a project profile, and target codex:project to return a schema 2
manifest. Use inspect_stack and show me the result and selection rationale.
Do not install skills or write files yet.
```

成功的标志是：智能体读取了真实技能、返回了 `aas-stack.json`，并取得了有效的检查结果。由智能体做选择，Core 负责校验 ID、结构与目录标识。校验通过并不代表语义上契合或可以安全应用。

审阅确切的 ID 与要求。在你批准保存该选择后，让智能体把返回的清单原样写入本项目的 `aas-stack.json`。MCP（Model Context Protocol，MCP）只在内存中返回清单，保存由客户端完成。不要使用来自其他发布版本的清单，也不要用示例清单代替真实的工具结果。

## 5. 校验并预览项目计划

在同一个终端里，把完整性占位符替换为第 2 步返回的 `runtime.integrity`。`AAS_PROJECT` 必须是包含你已审阅清单的那个项目目录的绝对路径。

<!-- aas-agent-setup:codex:plan -->
```bash
AAS_PROJECT="$PWD"
AAS_INTEGRITY="PASTE_RUNTIME_INTEGRITY_FROM_CONFIGURATION"

node "$AAS_SOURCE/tools/bin/aas.js" stack validate --manifest "$AAS_PROJECT/aas-stack.json"

node "$AAS_SOURCE/tools/bin/aas.js" stack plan \
  --manifest "$AAS_PROJECT/aas-stack.json" \
  --target codex:project --target-root "$AAS_PROJECT" \
  --cache-root "$AAS_CACHE" --runtime-integrity "$AAS_INTEGRITY" \
  --out "$AAS_PROJECT/aas-plan.json"
```
<!-- /aas-agent-setup -->

返回 `valid` 说明清单结构正确。对于导入或手工编辑过的技术栈，请在规划前[检查固定的目录与每个技能 ID](aas-core.md#校验并预览计划)。可用时使用 `stack validate --catalog`，或在 v23.0.0 上使用 MCP 的 `inspect_stack`。任一检查失败都要停下。

在 `stack plan` 返回 `planned` 之后，审阅 `aas-plan.json`，或把它连同清单一起导入 [Workbench](https://aaskills.tech/workbench/)。规划只写入所请求的计划产物，不会改动目标技能。Core 的应用与恢复功能仍属实验性。

## 6. 使用已审阅的技能

用这些确切的所选 ID，准备独立的直接安装器试运行：

<!-- aas-agent-setup:codex:install -->
```bash
node "$AAS_SOURCE/tools/bin/aas.js" stack install-preview \
  --manifest "$AAS_PROJECT/aas-stack.json" --cache-root "$AAS_CACHE" \
  --destination "$AAS_PROJECT/.agents/skills"
```
<!-- /aas-agent-setup -->

这条命令只返回一条安装命令，并不会执行它。先带 `--dry-run` 运行返回的命令，审阅目标目录、发布版本和所选 ID；如果你批准安装，再仅移除 `--dry-run`。目标目录是本项目的 `.agents/skills` 目录。可以保留生成的目标目录，也可以改用你的客户端实际读取的技能目录。直接安装器分发完整的技能包，它不会执行 Core 的计划。

必要时重新打开客户端，让它用一个所选技能处理你的原始任务。检查由此产生的测试、审阅或产物。这才是第一次真正有用的使用，而不只是产出一份有效的清单。

[Core 参考](aas-core.md)说明了证据导出、高级配置与信任边界。

## Codex CLI 入门技能推荐

挑选能解决项目下一个决策的 Codex 技能。对上文的 CSV 示例而言，一份有用的计划和一个通过的测试回答的是不同的问题。

| 你的需求 | 要检视的技能 | 如何检查它的产出 |
| --- | --- | --- |
| 理清导出需求 | [brainstorming](https://aaskills.tech/skill/brainstorming/) | 确认谁打开 CSV、用哪个程序、分隔符是什么。 |
| 为已商定的功能制定计划 | [concise-planning](https://aaskills.tech/skill/concise-planning/) | 检查计划是否覆盖引号处理、兼容性与测试。 |
| 保护预期行为 | [test-driven-development](https://aaskills.tech/skill/test-driven-development/) | 验证一次往返能保证 `Rome, Italy` 仍是同一个字段。 |
| 本地检查补丁 | [lint-and-validate](https://aaskills.tech/skill/lint-and-validate/) | 要求给出实际的检查命令、退出结果以及被跳过的检查。 |

如果既有导出已经在丢数据，先从[调试对比](choosing-agent-skills.md)入手隔离故障。检查全部通过后，[pr-writer](https://aaskills.tech/skill/pr-writer/) 可以借助 GitHub CLI 协助准备拉取请求。发布仍需单独批准。

## Codex CLI 提示词示例

配置好 AAS Core 之后：

```text
Inspect this parser project, search and read the complete AAS catalog, and choose the exact skill IDs you judge most useful for designing and testing the change. Use compose_stack with a project profile, show me the schema 2 aas-stack.json, inspect it, and preview the plan; do not apply it.
```

安装或激活某个所选技能后，直接调用依然有效：

```text
Use $concise-planning to break this feature request into an implementation checklist.
```

```text
Use $test-driven-development to add tests before changing this parser.
```

```text
Use $pr-writer to draft a pull request summary and checklist. Do not publish it.
```

## 接下来做什么

- 从 [`aas-core.md`](aas-core.md) 开始，了解安装配置、信任边界与技术栈生命周期。
- 如果想要一个在宽泛技能库与精选技能库之间做取舍的框架，请阅读[面向编码智能体的 AI 技能](ai-agent-skills.md)。
- 阅读 [Codex 插件与 Claude Code 技能包](plugins.md)，对比各种安装方式。
- 当你需要针对常见工程目标的逐步执行模式时，请使用 [`workflows.md`](workflows.md)。
- 返回 [`README.md`](../../README.md) 查看完整兼容性矩阵。
