# AAS Core 入门

**从一个真实任务和编码智能体能执行的可复用指令入手**。Agentic Awesome Skills 提供带有示例和资源的 `SKILL.md` playbook。AAS Core 会帮助 Codex 或 Claude 找到并阅读它们，然后记录它替你选择的技能，供你审阅。

例如，你可以让智能体调查一个失败的测试、解释原因、提出修复方案并重跑相关检查。先按照 [Codex 安装配置](codex-cli-skills.md) 或 [Claude Code 安装配置](claude-code-skills.md) 的步骤连接 Core。如果你使用 Cursor，则从它的[直接安装指南](cursor-skills.md)开始。

还在犹豫从哪个入手？可以[对比开发类技能](choosing-agent-skills.md)、[跟着营销示例走一遍](marketing-skills.md)，或者[体验面向 Codex 和 ChatGPT 的托管插件](https://aaskills.tech/plugins/aas-core/)。

> **产品边界**：技能选择由 Codex 或 Claude 主导。AAS Core 提供完整的本地目录访问、可复现的组合、校验与计划预览；应用与恢复仍属实验性功能。

> [!IMPORTANT]
> **AAS 分发方式**：AAS Core 及其目录通过 GitHub Releases 分发。`aas_core` 的 npm 发布已永久停用。

## 你的第一个结果

如果你正与同事一起评估技能，可以用一个共享的工作流[运行小型团队试点](https://aaskills.tech/teams/)，并就"什么样的结果算成功"达成一致。

[准备 GitHub 发布版本检出](#准备-github-发布版本检出)，选择 [Codex](codex-cli-skills.md) 或 [Claude Code](claude-code-skills.md)，然后按照该指南中的六个编号步骤操作。已经连接好了？从第 3 步开始，先验证连接再选择技能。

| 阶段 | 何时可以继续 |
| --- | --- |
| 连接（第 1–3 步） | 真实客户端的搜索与读取返回该技能和目录版本。 |
| 选择（第 4 步） | 你已经核对过确切的 ID、要求和选择理由。 |
| 预览（第 5 步） | 清单校验通过，并且你已经审阅过计划。 |
| 使用（第 6 步） | 你确认了独立的安装器预览，然后检查原始任务的结果。 |

请保留安装配置过程中返回的运行时完整性信息。任何一项检查失败都要停下，先解决其报告的错误再继续；复制来的配置并不能证明连接可用。

## 准备 GitHub 发布版本检出

需要 Git 2.25+ 和 Node.js 22+。在你将用于安装配置的终端里运行一次以下命令。如果你已有一个包含本地运行时设置的检出，请把 `AAS_SOURCE` 设为它的绝对路径，并在该目录下运行依赖安装命令。

想要可复现的安装配置，请选择一个带有基于检出运行时的 [GitHub 发布版本](https://github.com/sickn33/agentic-awesome-skills/releases)，并在下文用它的标签替代 `main`。保持 `main` 则会获得最新的已合并源码以及随附的发布版本目录。记录检出对应的 commit，核对你打算使用的修订，并在安装依赖之前审查相关文件。MCP 配置请使用该检出 `package.json` 中的版本。

```bash
AAS_SOURCE="$HOME/.local/share/aas-source"
git clone --depth 1 --branch main https://github.com/sickn33/agentic-awesome-skills.git "$AAS_SOURCE"
git -C "$AAS_SOURCE" rev-parse HEAD
npm --prefix "$AAS_SOURCE" ci --omit=dev --ignore-scripts
```

`npm ci --omit=dev --ignore-scripts` 会为该检出安装锁定的第三方运行时依赖。这些依赖装好后，AAS 会在本地基于检出配置并校验其托管运行时。后续命令请保持 `AAS_SOURCE` 在终端中处于已设置状态。

## 从 AAS Core 开始

要完成从首次技能选择到安装预览的完整安装配置，请按照 [Codex 安装配置](codex-cli-skills.md) 或 [Claude Code 安装配置](claude-code-skills.md) 操作。

在 23.1.0 发布版本中，`node "$AAS_SOURCE/tools/bin/aas.js" stack install-preview --manifest <file> --destination <skill-directory>` 会基于智能体选定的 ID 准备一次直接安装器的试运行（dry run）。它不会执行安装，也不会挑选技能；目标名称必须满足安装器的文件名限制。参见[清单交接](aas-core.md#使用已审阅的选择)。

在本地 AAS Core 安装配置中，Codex 或 Claude 会检查你的项目，通过本地只读的 AAS MCP 搜索并读取完整目录，选定确切的技能 ID，然后用 `compose_stack` 提议生成一份 `aas-stack.json`。在你使用 `aas` CLI 校验清单并预览计划之前，先审阅这些 ID。

```text
project -> agent -> full local catalog -> agent selection -> compose_stack -> aas-stack.json
        -> human review -> validate -> plan preview
```

先从权威的 [AAS Core 指南](aas-core.md)开始，配置 MCP 并跑通该流程。然后按照[从选择到使用](../../README.md#from-selection-to-use)预览对这些确切 ID 的直接安装。Core 计划是一份供审阅的产物；直接安装器在复制文件之前会提供自己的预览。下文介绍的直接安装器、插件、技能包和手动调用技能仍是实用的备选方式，尤其适合没有原生 AAS MCP 适配器的宿主智能体。

> **安装配置后想要更多示例**？请继续阅读[完整使用指南](usage.md)。

---

## 什么是"技能"？

AI 智能体（如 **Claude Code**、**Gemini**、**Cursor**）很聪明，但缺乏关于你所用工具的具体知识。
**技能**是可复用的 Markdown 流程，包含针对具体任务的指令、示例和限制。智能体仍需检查该流程是否适合你的项目，并验证其输出。

一个有用的首个结果是：把一次已审阅的选择应用到一个真实任务上，并留下可观察、可复用的检查或产物。

---

## 替代路径：直接分发技能与入门包

不必为仓库的规模感到慌张，你不需要一次性用上所有东西。
我们精选了**入门包**（Starter Packs），让你立刻跑起来。

入门包按角色对技能分组，帮助你挑选一组聚焦的技能来安装。

如果你更希望为 **Claude Code**、**Codex** 或其他兼容 Agent Plugins 的客户端做打包安装，请使用 [plugins.md](plugins.md) 中介绍的插件分发方式。

### 不通过 npm 安装与更新

#### 从 GitHub 安装单个技能

安装 [GitHub CLI](https://cli.github.com/) 并用 `gh auth login` 登录。所使用的版本需提供 `gh skill install`。以下命令为 Codex 预览并安装 `brainstorming` 技能：

```sh
gh skill preview sickn33/agentic-awesome-skills skills/brainstorming/SKILL.md@v23.1.0
gh skill install sickn33/agentic-awesome-skills skills/brainstorming/SKILL.md --agent codex --scope user --pin v23.1.0
```

使用该技能在 GitHub 上的 `SKILL.md` 精确路径。激活之前，先审阅其指令和配套文件。把 `--agent` 改成你的宿主，例如 `claude-code`、`cursor` 或 `gemini-cli`。运行 `gh skill install --help` 查看完整列表。在你的项目目录中使用 `--scope project` 做项目级安装，或用 `--dir <directory>` 指定自定义路径。在 Antigravity 上，建议从小范围选择开始，以免上下文过载。

#### 如果 GitHub CLI 找不到技能

即使精确路径报告目录缺失，该技能也可能存在于所选标签中。[仓库内容 API](https://docs.github.com/en/rest/repos/contents#get-repository-content) 每个目录最多列出 1,000 个条目。按名称搜索也可能失败，并报错"repository tree … is too large for full discovery"。

在 [GitHub Releases](https://github.com/sickn33/agentic-awesome-skills/releases) 中打开确切的所选标签，下载 **Source code (zip)**，并打开解压后的根目录。审阅整个 `skills/little-canary` 文件夹，包括 `SKILL.md` 和许可证。如果 GitHub CLI 支持 `--from-local`，先把副本暂存到智能体技能文件夹之外的新目录：

```sh
gh skill install ./skills/little-canary little-canary --from-local --dir ../aas-review
```

对于其他技能，替换为其文件夹路径及其 frontmatter 中的 `name`。把已审阅的技能文件夹复制给你的智能体之前，先检查暂存的文件。GitHub CLI 会把本地源路径记录进安装后的 frontmatter。这份副本没有固定的远程发布版本。要更新它，请用新的发布版本和新的暂存目录重复上述本地步骤。

#### 更新技能或从 npm 迁移

在 [GitHub Releases](https://github.com/sickn33/agentic-awesome-skills/releases/latest) 中找到新标签。先在新标签上预览，再用该标签和相同目标位置重复安装。`gh skill update` 会跳过已固定的技能，因此请用安装命令来更改固定版本。

对于之前用 npm 安装的技能，把 `--dir` 指向现有的技能根目录。确认覆盖之前，先备份智能体技能目录之外的所有本地改动。如果终端无法交互式询问，只有在审阅过替换内容并确认目标位置之后，才添加 `--force`。可以先在独立的技能目录中暂存一份副本，再替换已安装的那份。

#### 下载仓库或更新 Git 克隆

要获取特定发布版本，打开 [GitHub Releases](https://github.com/sickn33/agentic-awesome-skills/releases/latest) 并下载 **Source code (zip)**。解压到智能体技能目录之外。只把已审阅的技能文件夹从 `skills/` 复制到智能体的技能目录中，每个文件夹及其配套文件要放在一起。要更新，先备份本地改动，再下载新的发布版本并替换所选文件夹。如果你已经克隆过某个发布版本标签，请为新的标签单独建一个检出，或直接下载它的 ZIP。

如果检出要跟随 `main` 上最新已合入的源码变更，使用 Git：

```sh
git clone --depth 1 --branch main https://github.com/sickn33/agentic-awesome-skills.git ./agentic-awesome-skills
```

从其上级目录更新该检出：

```sh
git -C ./agentic-awesome-skills pull --ff-only
```

把更新后的技能文件夹复制进智能体目录之前，先审阅改动。更新检出更新的是仓库文件；复制到别处的技能，只有在你替换那些副本时才会更新。

#### 使用 GitHub 检出中的安装器

要做按条件筛选的多技能安装，先[准备 GitHub 发布版本检出](#准备-github-发布版本检出)，然后运行安装器：

```bash
node "$AAS_SOURCE/tools/bin/install.js" --tag v23.1.0 --codex --skills brainstorming --dry-run
```

使用其他安装器示例时，请保持 `AAS_SOURCE` 在终端中处于已设置状态。将标签和 commit 与对应的 GitHub Release 核对。安装器会直接拉取 Git 标签，因此在去掉 `--dry-run` 重复执行命令之前，请先审阅所选文件和目标位置。

#### 目录更新后恢复文件

检出安装器会替换所选目录，并移除未选中的托管条目。请把个人技能放在单独的目录中。被替换目录内的本地改动会**被归档，而不是被合并**。为暂存和旧版本预留空间。在更新完成之前，先关闭编辑器并避免并发的重叠安装。

安装器默认拒绝移动 Git 检出。对于旧的 AAS 克隆，先用 `--dry-run` 确认目标位置。只有当你确实打算移动某个克隆时，才用显式的 `--path` 和 `--migrate-clone` 重复安装。链接的 worktree 必须留在原处，请为它们选择单独的技能目录。

对于名为 `skills` 的目标，在它旁边找到输出中打印的 `skills.aas-history-*/recovery` 目录。将 `originals/<relative path>` 与你的新文件比对，有选择地恢复个人改动。被迁移的 Git 检出位于 `previous-clone` 之下。更新失败还可能在 `interrupted` 或 `partial-clone` 下留下较新的存档。归档请保持私密，它们永远不会被自动过期清理。只有在核对自己的改动并关闭所有还开着旧文件的编辑器之后，才删除它们。

在检出中使用离线辅助工具列出归档，并把其中一个分区导出到**新的私密同级目录**。归档名称和分区名称以列表输出的为准。导出内容是用于比对的普通文件，可执行权限已被移除。未经检查，绝不要运行恢复出来的文件。链接和特殊文件会中止导出。该辅助工具不会改动目标和归档本身。

```sh
node tools/bin/recover.js doctor "/path/to/skills"
node tools/bin/recover.js list "/path/to/skills"
node tools/bin/recover.js export "/path/to/skills" skills.aas-history-ABC123 originals
```

对安装目录运行 `doctor`，而不是对提供技能的仓库运行。它会读取清单，并检查托管目录和内容非空的指南文件。非零退出码表示扫描失败或发现问题，例如存在锁、归档不完整或缺少指南。它不会检查文件内容、识别本地改动，也不会做任何修复。缺少 recovery 文件夹的不完整 history 目录会单独列出，且不影响导出其他备份。在用原始选择配合安装器的 `--dry-run` 之前，先比对导出的文件并备份你自己的改动。

如果 `skills.aas-update-lock` 仍然存在，先确认没有安装器在运行。把目标目录和锁目录复制到一个私密位置，检查锁内部同样的 recovery 路径。如果存在，`plan.json` 会列出替换项以及以 base64 编码的上一份清单。在把被遗弃的锁移开之前，先在一个全新目录中核对两个版本。绝不要盲目地用旧内容覆盖较新的存档。该锁只用于在本地的单个目标上协调此安装器，无法保证跨目录的原子可见性，也无法用于磁盘故障后的恢复。

### 2. 选择你的角色定位

找到与你的角色匹配的技能包（参见 [bundles.md](bundles.md)）：

| 角色 | 技能包 | 示例任务 |
| --- | --- | --- |
| Web 开发者 | `AAS Web App Builder` | 设计前端、改进无障碍性并评审 React 模式 |
| 应用开发者 | `AAS Secure App Builder` | 评审 API 安全与身份验证 |
| 产品经理 | `AAS AI Product & Evaluation Ops` | 规划实验并衡量产品成果 |
| 通用开发 | `Essentials` | 规划工作、调试问题并运行检查 |

---

## 技能包 vs 工作流

技能包和工作流解决的是不同的问题：

- **技能包** = 按角色精选的组合（选什么）。
- **工作流** = 分步执行的 playbook（怎么执行）。

先从 [bundles.md](bundles.md) 中的技能包入手，需要引导式执行时再运行 [workflows.md](workflows.md) 中的工作流。

示例：

> "用 **@antigravity-workflows** 为我的项目想法运行 `ship-saas-mvp`。"

---

## 如何使用技能

安装之后，像平常一样跟你的 AI 对话即可。

### 示例 1：规划一个功能（**Essentials**）

> "用 **@concise-planning** 规划一个新的登录流程。"

**会发生什么**：智能体会把请求转化为一份简短、可执行的计划。

### 示例 2：检查你的代码（**Essentials**）

> "对这个文件运行 **@lint-and-validate** 并修复错误。"

**会发生什么**：AI 会遵循技能中定义的严格 lint 规则来清理你的代码。

### 示例 3：安全审计（**AAS Secure App Builder**）

> "用 **@api-security-best-practices** 审查我的 API 端点。"

**会发生什么**：AI 会依据 OWASP 标准审计你的代码。

---

## 🔌 支持的工具

| 工具            | 状态          | 路径                                                                  |
| :-------------- | :-------------- | :-------------------------------------------------------------------- |
| **Claude Code** | ✅ 完整支持 | `.claude/skills/` 或通过 `/plugin marketplace add sickn33/agentic-awesome-skills` 安装 |
| **Gemini CLI**  | ✅ 完整支持 | `.gemini/skills/`                                                     |
| **Codex** | ✅ 完整支持 | `gh skill install ... --agent codex` 或查看[插件选项](plugins.md#codex-插件面) |
| **Kiro CLI**    | ✅ 完整支持 | 全局：`~/.kiro/skills/` · 工作区：`.kiro/skills/`                |
| **Kiro IDE**    | ✅ 完整支持 | 全局：`~/.kiro/skills/` · 工作区：`.kiro/skills/`                |
| **Antigravity** | ✅ 原生支持 | 全局：`~/.agents/skills/` · 工作区：`.agent/skills/` |
| **Antigravity CLI (`agy`)** | ✅ 完整支持 | 全局 slash 命令目录：`~/.gemini/antigravity-cli/skills/<skill>/SKILL.md` |
| **Cursor**      | ✅ 原生支持 | `.cursor/skills/`                                                     |
| **OpenCode**    | ✅ 完整支持 | `.agents/skills/`（建议用 `--risk`、`--category` 或 `--tags` 做精简安装） |
| **AdaL CLI**    | ✅ 完整支持 | `.adal/skills/`                                                       |
| **Copilot**     | ✅ 原生支持（预览版） | 在项目或用户范围运行 `gh skill install ... --agent github-copilot` |

---

## 信任与安全

我们对技能进行了分级，让你清楚自己运行的是什么：

- ⚪ **unknown**：旧版/未分级内容，仍需维护者甄别处理。
- 🟢 **none**：纯文本/推理类指导。
- 🔵 **safe**：只读或低风险的操作指导。
- 🟠 **critical**：会改变状态或影响部署的指导。
- 🔴 **offensive**：渗透测试/红队指导，带有明确的"仅限授权使用"警告。

社区 PR 仍可能提交 `risk: unknown`，但维护者现在会借助覆盖全仓库的审计/报告工具来审核并逐步对齐这些标签。高风险指导在发布版本之前会经过额外评审，并辅以覆盖全仓库的 `security:docs` 扫描。

_完整列表请查看[技能目录](../../CATALOG.md)。_

---

## 常见问题

如果你更愿意用插件方式安装，而不是把技能复制进工具目录，请从 [plugins.md](plugins.md) 开始。

对于 Claude Code，使用：

```text
/plugin marketplace add sickn33/agentic-awesome-skills
/plugin install agentic-awesome-skills
```

对于 Codex，请[比较托管版 AAS Core 插件与仓库技能包](plugins.md#codex-插件面)。

对于实现了 Agent Plugins 1.0 的客户端，请使用生成状态标注为 `Agent Plugins 1.0 portable` 的专用技能包。其目录包含标准根文件 `plugin.json` 和可直接发现的 `skills/`；安装本身按该客户端的说明进行。

**问：我需要安装每一个技能吗？**
答：不需要。使用 AAS Core 时，让智能体检查项目并从完整目录中选定确切的 ID。在传统的直接安装路径上，你可以安装整个库，而宿主只读取被调用或相关的技能。[bundles.md](bundles.md) 中的**入门包**仍然是由人工精选的发现辅助。

**问：我可以创建自己的技能吗？**
答：可以！使用 **@skill-creator** 技能来构建你自己的技能。

**问：Windows 上的 Antigravity 陷入截断崩溃循环怎么办？**
答：按照 [windows-truncation-recovery.md](windows-truncation-recovery.md) 中的恢复步骤操作。它说明了需要备份和清理哪些 Antigravity 存储文件夹，并包含一个改编自 [issue #274](https://github.com/sickn33/agentic-awesome-skills/issues/274) 的可选批处理辅助脚本。

**问：激活的技能太多导致 Linux 或 macOS 上的 Antigravity 过载怎么办？**
答：使用 [agent-overload-recovery.md](agent-overload-recovery.md) 中的激活流程。它展示了如何从克隆的仓库运行 `scripts/activate-skills.sh`，这样你可以把完整库归档保存，只在生效的 Antigravity 目录中激活所需的技能包或技能。

**问：输入 `/` 时 `agy` 不显示已安装的技能怎么办？**
答：Antigravity CLI 从 `~/.gemini/antigravity-cli/skills/<skill>/SKILL.md` 读取技能目录。在 [GitHub CLI 命令](#从-github-安装单个技能)中用 `--agent antigravity-cli` 安装你选定的技能。重启 `agy`，然后打开 `/skills` 或输入具体的 slash 命令，例如 `/brainstorming`。

**问：OpenCode 或其他 `.agents/skills` 宿主在全量安装后变得不稳定怎么办？**
答：从目录中挑选一小部分技能，然后对每个确切的技能使用 [GitHub CLI 命令](#从-github-安装单个技能)。整套技能保持使用同一个发布版本标签。

**问：这是免费的吗？**
答：是的。原创代码和工具采用 MIT 许可证，原创文档/非代码文字内容采用 CC BY 4.0。参见 [../../LICENSE](../../LICENSE) 和 [../../LICENSE-CONTENT](../../LICENSE-CONTENT)。

---

## 后续步骤

需要先看某个工具的入门指引？

- [Claude Code 技能](claude-code-skills.md)
- [面向兼容智能体客户端的插件](plugins.md)
- [Cursor 技能](cursor-skills.md)
- [Codex CLI 技能](codex-cli-skills.md)
- [Gemini CLI 技能](gemini-cli-skills.md)

1. [配置并使用 AAS Core](aas-core.md)
2. [浏览技能包](bundles.md)
3. [查看真实案例](../contributors/examples.md)
4. [贡献一个技能](../../CONTRIBUTING.md)

## 从已退役的插件包迁移

查阅[插件迁移指南](plugin-migration.md)，通过你的宿主安装并验证替代方案，然后停用旧的插件包以避免重复激活。激活辅助工具能识别旧的技能包 ID；市场不会自动重定向它们。请使用与你所用发布版本相匹配的指南。
