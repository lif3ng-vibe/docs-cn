# 常见问题（FAQ）

**有疑问**？很多人和你一样！这里汇总了关于 Agentic Awesome Skills 的最常见问题解答。

---

从发布版本检出出发，`node "$AAS_SOURCE/tools/bin/aas.js" stack install-preview --manifest <file> --destination <skill-directory>` 会基于智能体选定的 ID 准备一次直接安装器的试运行（dry run）。它不会执行安装，也不会挑选技能；目标名称必须满足安装器的文件名限制。参见[清单交接](aas-core.md#使用已审阅的选择)。

> 请先阅读 [GitHub 安装指南](getting-started.md#不通过-npm-安装与更新)。要使用下文的安装器命令，请先[准备源码检出](getting-started.md#使用-github-检出中的安装器)。

## 一般问题

### Antigravity Awesome Skills 和 Agentic Awesome Skills 是同一个项目吗？

是同一个项目。Antigravity Awesome Skills 已更名为 Agentic Awesome Skills（AAS）。一些目录中仍会同时出现两个名称。请确认来源指向 [sickn33/agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills)，并使用 [aaskills.tech](https://aaskills.tech/) 获取当前目录。你只需要安装一次。若需要特定版本，更新前请先比对[发布标签](https://github.com/sickn33/agentic-awesome-skills/releases)与技能文件。

### 什么是 AAS Core？

AAS Core 是带版本管理的控制平面，为 Codex 或 Claude 提供完整的本地目录访问能力，并把智能体的精确选择转化为可复现的项目技术栈。智能体检视仓库、检索并阅读技能、选定精确的 ID，然后调用 `compose_stack` 提出 `aas-stack.json`。`aas` CLI 随后校验清单并预览一份不可变计划。

AAS Core 是产品本体；获批的 `aas-stack.json` 和不可变计划是它的持久产物。技能与目录提供内容和证据，MCP（Model Context Protocol，MCP）与 CLI 是接口，Workbench 是审阅界面，插件、技能包、工作流和安装器则在 Core 周边提供精选或分发能力。从 [AAS Core](aas-core.md) 开始。

### AAS Core 已完全通过认证吗？

Core 支持完整的本地目录检索与检视、由智能体主导的选择、可复现的组合、清单校验以及计划预览。事务化的应用/恢复安全性仍不在受支持声明范围内。

`stack apply` 和 `stack recover` 仍属实验性功能，默认关闭，不构成受支持的预览安全声明。推荐的公开流程在审阅完 `stack validate` 和 `stack plan` 的输出后即告结束。

### 审阅计划后如何使用这些技能？

使用受支持的直接安装器，传入相同的精确 ID、锁定的发布版本和预期目录。先审阅 `--dry-run` 的输出，待安装获得授权后再去掉该参数重复执行。它使用自己的归属格式，不消费 Core 计划。[从选择到使用](../../README.md#from-selection-to-use)给出了完整示例；[已记录的实战案例](workflows.md#已收录的实战案例)展示了实测结果与边界。

在 `main` 分支上，当校验通过的清单恰好只有一个目标时，`stack plan` 会自动推断 `--target`；有多个目标时则需要显式指定。运行时版本已经直接来自清单。缓存路径、目标目录和 npm 完整性校验仍需显式给出，且运行时的目录必须与清单中的目录一致。不存在省略某个参数就允许写入目标的情况。这些改进尚未随发布版本发布。

### AAS 会上传我的仓库或使用其他模型吗？

不会。智能体使用它常规的本地能力来检视项目。AAS MCP 只暴露完整的内置或经校验的本地目录，并校验智能体选定的 ID；它不会扫描仓库、给技能排序，也不强制执行选择策略。MCP 走本地 stdio、只读、可离线运行，不包含任何模型凭据或遥测。

### “技能”到底是什么？

技能是专门的指令文件，教 AI 助手如何处理特定任务。可以把它们看作你的 AI 可以按需加载的专家知识模块。
**一个简单的类比**：就像你可能会咨询不同的专家（律师、医生、机械师）一样，这些技能能让你的 AI 在需要时成为不同领域的专家。

### 需要安装每一个技能吗？

**不需要**。使用 AAS Core 时，让智能体检视项目，并从[完整目录](https://aaskills.tech/core/)中选定精确的技能。在宽泛的直接安装下，所有技能可能都已存在于本地，但宿主只会加载它实际调用的技能。

直接安装器对其他宿主保留了历史上默认安装全量目录的行为，但 Antigravity 必须给出精确选择、元数据过滤条件，或显式同意 `--all`，因为它的监视目录可能把宿主压垮。可以用 `audit --skills <ids>` 在不执行的前提下读取一次精确选择及其附带文件，然后在安装前用同样的 `--skills` 选择配合 `--dry-run` 演练一遍。

想要一个固定的起点时，可以把[入门包（Starter Packs）](bundles.md)当作人工精选的预设。

如果想让 **Claude Code** 或 **Codex** 的安装面更小，请使用 [plugins.md](plugins.md) 中记录的全新插件发行形式，而不是整库安装。

### 技能包和工作流有什么区别？

- **技能包**是按角色或领域归类的精选推荐。
- **工作流**是面向具体成果、按顺序执行的 playbook。

当你在决定*该纳入哪些技能*时，用技能包；当你需要*逐步执行*时，用工作流。

从这里开始：

- [bundles.md](bundles.md)
- [workflows.md](workflows.md)

### 技能、AAS MCP 和 CLI 有什么区别？

- **技能**是可复用的 `SKILL.md` playbook，引导 AI 助手完成一个工作流。
- **AAS MCP** 是面向 AAS Core 的本地只读发现与组合接口。它暴露目录中的每个技能、读取请求的内容、校验智能体选定的 ID，并支持检查或对比清单。
- **`aas` CLI** 管理显式的生命周期操作，例如目录状态/更新、MCP 配置、技术栈校验、计划和诊断。

其他 MCP 服务器可能开放对 API、服务、数据库或托管系统的访问。AAS MCP 的边界更窄：它不会通过工具调用执行安装、应用、更新目录、扫描仓库或修改配置。

想看更详细的解释，请阅读 [skills-vs-mcp-tools.md](skills-vs-mcp-tools.md)。

### 哪些 AI 工具支持这些技能？

- ✅ **Claude Code**（Anthropic CLI）
- ✅ **Gemini CLI**（Google）
- ✅ **Codex CLI**（OpenAI）
- ✅ **Cursor**（AI IDE）
- ✅ **Antigravity IDE**
- ✅ **OpenCode**
- ✅ **Kiro CLI**（Amazon）
- ✅ **Kiro IDE**（Amazon）
- ✅ **AdaL CLI**
- ⚠️ **GitHub Copilot**（通过复制粘贴部分支持）

### 这些技能可以免费使用吗？

**可以**。原始代码与工具采用 MIT 许可证，原创文档/非代码文字内容采用 CC BY 4.0 许可证。

- ✅ 个人使用免费
- ✅ 商业使用免费
- ✅ 可以修改它们

署名与第三方许可详情见 [../../LICENSE](../../LICENSE)、[../../LICENSE-CONTENT](../../LICENSE-CONTENT) 和 [../sources/sources.md](../sources/sources.md)。

### 这些技能如何避免撑爆模型上下文？

某些宿主工具（例如基于 Jetski/Cortex + Gemini 构建的自定义智能体）可能会想把**每个 `SKILL.md` 文件都拼接进同一条系统提示词**。  
这**不是**本仓库设计的用法；如果把整个仓库拼进一条提示词，几乎肯定会撑爆模型的上下文窗口。

正确的做法是：

- 以 `skills_index.json` 作为发现的**权威数组格式清单**；
- 需要时使用 `data/` 下的兼容镜像 `data/skills_index.json`；
- 读取前先对照 `SKILLS_ROOT` 校验每个发现的 `path`；并且
- **只在技能被调用时**才加载对应的 `SKILL.md` 文件（例如在对话中通过 `@skill-id`）。

清单契约参考：

- [`schemas/skills-index.v1.schema.json`](../../schemas/skills-index.v1.schema.json)
- [`discovery-manifest.md`](discovery-manifest.md)

具体示例（含伪代码）见：

- [`docs/integrations/jetski-cortex.md`](../integrations/jetski-cortex.md)

### 技能可以离线使用吗？

技能文件本身存储在你的电脑本地，但 AI 助手要正常工作仍需联网。

### 托管的 Web 应用会向仓库回写任何内容吗？

不会。公开站点是一次静态的 GitHub Pages 部署。

- 维护者的 `Sync Skills` 流程仅用于本地开发，不是公开的生产端点。
- 浏览器中的保存/星标交互目前有意设计为本地优先。在项目拥有真正的后端契约之前，请把它们视为浏览器本地状态，而不是共享的仓库写入。

---

## 安全与信任

### 风险标签是什么意思？

我们对技能做了分级，让你清楚自己正在运行什么。这些取值直接对应每个 `SKILL.md` frontmatter 中的 `risk:` 字段：

- ⚪ **`unknown`**：遗留或未分级内容。使用前请人工审阅该技能。
- 🟢 **`none`**：纯参考或规划内容——没有 shell 命令、没有修改操作、不访问网络。
- 🔵 **`safe`**：非破坏性指导，例如只读命令、规划、代码评审与分析。
- 🟠 **`critical`**：会修改文件、丢弃数据、使用网络扫描器或执行破坏性操作的技能。**请谨慎使用**。
- 🔴 **`offensive`**：以安全为导向的攻击性技术（渗透测试、漏洞利用）。**仅限授权使用**——务必确认目标在授权范围内。

### 这些技能会入侵我的电脑吗？

Markdown 文件不是运行中的进程，但把它当成“只是文本”并不是充分的安全模型。一个被加载的技能可以指示智能体运行命令、使用凭据、访问网络或修改文件。仅凭安装并不能证明发生过这些行为；执行日志和由此产生的系统变更才是证据。使用前请审阅确切的技能及其每一个附带文件，把智能体权限收敛到最小，并要求对重大操作进行确认。参见[安全、信任与杀毒软件告警](security-and-antivirus.md)。

---

## 安装与配置

### 如何开始使用 AAS Core？

先准备好 [GitHub 发布版本检出](getting-started.md#准备-github-发布版本检出)，再按照 [Codex](codex-cli-skills.md) 或 [Claude Code](claude-code-skills.md) 指南配置本地 MCP、验证连接并预览技术栈。AAS Core 及其目录通过 GitHub Releases 分发，`aas_core` 的 npm 发布已永久停用。如果你已经明确需要哪个技能，也可以[直接安装它](getting-started.md#从-github-安装单个技能)。

### 技能应该安装在哪里？

取决于你的安装方式：

- **使用安装器 CLI**（`node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0`）：默认目标是 `~/.agents/skills/`，即 Antigravity 的全局技能库。由于完整目录存在时 Antigravity 可能过载，安装器在克隆或改动该目标之前，要求提供 `--skills`、元数据过滤条件，或显式同意 `--all`。
- **使用工具专用参数**：`--claude`、`--cursor`、`--gemini`、`--codex`、`--kiro` 或 `--antigravity` 会自动指向对应工具的路径。
- **手动克隆或自定义工作区路径**：对 Antigravity/自定义环境而言，`.agent/skills/` 仍然是不错的通用工作区约定。

请使用[安装指南](getting-started.md#不通过-npm-安装与更新)中给出的确切 GitHub 发布版本标签。

**使用 git clone**：

```bash
git clone --depth 1 --branch v16.7.0 https://github.com/sickn33/agentic-awesome-skills.git ./aas-review-16.7.0
git -C ./aas-review-16.7.0 rev-parse HEAD
```

审查用检出请放在活跃技能目录之外；v16.7.0 对应提交 `c91abcfb9c52ac8a7c1292cc0326f459106cde1d`。对于直接技能分发，`main` 分支上的安装器要求 Git 2.25+，并在完成发布版本身份校验后，使用浅层部分克隆加稀疏检出来获取完整的规范技能树。该优化尚未发布；16.7.0 仍使用完整的临时检出。参见[存储方式对比](../maintainers/distribution-efficiency.md)。如果你需要完整的仓库历史，或计划在同一检出中做贡献，手动 `git clone` 依然合适。对于希望获得项目级智能体选择与可复现状态的 Codex 或 Claude 用户，请从 AAS Core 入手，而不是把整库安装当作主要产品路径。

对 Antigravity 来说，让一台配置了只读 AAS Core MCP 的 Codex 或 Claude 智能体检视项目并选定精确 ID，然后用 `node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --antigravity --skills <ids> --dry-run` 预演所选集合。ID 由智能体挑选，AAS MCP 只做校验、不执行安装。要安装完整目录，必须显式使用 `node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --antigravity --all` 覆盖，因为它可能耗尽上下文或触发截断崩溃循环。

**各工具专用路径**：

- Claude Code：`.claude/skills/`
- Gemini CLI：`.gemini/skills/`
- Codex CLI：`.codex/skills/`
- Cursor：`.cursor/skills/` 或项目根目录

**Claude Code 插件市场替代方案**：

```text
/plugin marketplace add sickn33/agentic-awesome-skills
/plugin install agentic-awesome-skills
```

本仓库现在包含 `.claude-plugin/marketplace.json` 和 `.claude-plugin/plugin.json`，Claude Code 因此可以通过插件市场安装同一套技能树。

**Codex 插件替代方案**：

本仓库还为 Codex 提供了仓库级插件元数据：

- `.agents/plugins/marketplace.json`
- `plugins/agentic-awesome-skills/.codex-plugin/plugin.json`

该路径暴露了新的 plugin-safe Codex 根插件，以及生成的技能包插件。完整解释见 [plugins.md](plugins.md)。

**Portable Agent Plugins 替代方案**：

跨宿主安全的专项技能包还会在技能包根目录包含一个标准的 Agent Plugins 1.0 `plugin.json`。兼容的客户端会从相邻的 `skills/` 目录发现其中包含的技能。当技能包不满足可移植的扁平布局门槛时，AAS 会省略该根清单；各宿主专属的整库根目录仍保持独立。

### 为什么我在托管网站上看不到 `Sync Skills`？

因为公开站点是静态的 GitHub Pages 目录，不是维护者控制面。

`Sync Skills` 只面向 Vite 开发服务器之后的本地维护者/开发运行，除非本地环境显式启用，否则它一直处于隐藏状态。

### `Public catalog mode` 是什么意思？

它表示你正在查看的是已发布的静态目录构建。

在该模式下：

- 目录浏览和技能详情页正常工作
- 仅开发环境可用的 `/api/refresh-skills` 行为不可用
- 一切需要后端或可变服务器状态的功能都被有意禁用，或降级为仅本地行为

### 保存/星标是全局的还是仅限本地？

目前它们只保存在你的浏览器本地。

配置之后，应用可能显示可选的只读社区计数，但点击保存/星标不会创建共享的服务端投票。在项目提供带防滥用控制的真正后端写入契约之前，请把保存视为个人本地书签信号。

### `plugin-safe` 是什么意思？

plugin-safe（插件安全）表示已发布的 Claude Code 和 Codex 插件只包含已达到打包分发标准的技能子集。Agent Plugins 可移植性是更严格的包级声明：技能包还必须具备标准的根清单，以及可直接发现的直接子级技能目录。

技能如果还需要以下事项，就可能暂时只保留在仓库中：

- 可移植性清理
- 明确的安装配置元数据
- 面向插件生态的进一步加固

因此，**完整技能库**比 **plugin-safe** 插件子集更大是正常现象。仓库始终是完整的唯一事实来源；插件发布的只是经过加固的子集。

### 在 Windows 上可用吗？

**可以**。使用与其他平台相同的标准安装流程：

```bash
node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --antigravity --skills brainstorming --dry-run
```

如果你有一个在已移除的符号链接变通方案时期创建的旧克隆，请重新安装到全新目录，或用精确选择重跑安装器。

在 AAS Core MCP 配置方面，搭载 Node.js 22 的原生 Windows 10 和 11 是受支持的预览目标。预览失败并出现 `AAS_ADAPTER_WINDOWS_ACL_FAILED` 时，问题指向用 PowerShell `Get-Acl` 检查的 Codex/Claude 配置目录或文件，而不是 AAS 缓存，也不是 `icacls`。请阅读返回的 `path`、`phase`、`status` 和受限诊断信息；修正指明的配置路径归属问题后重跑预览。在生成审批摘要之前，切勿添加 `--approve`。参见 [AAS Core Windows 注意事项](aas-core.md#原生-windows-与-codex)。

### 在 Windows 上遇到截断或上下文崩溃循环，如何恢复？

如果 Antigravity 或基于 Jetski/Cortex 的宿主反复重启后总是陷入：

> `TrajectoryChatConverter: could not convert a single message before hitting truncation`

请使用专门的 Windows 恢复指南：

- [`windows-truncation-recovery.md`](windows-truncation-recovery.md)

其中包括：

- 损坏的 Local Storage / Session Storage / IndexedDB 状态的手动清理步骤
- 需要优先备份的 Antigravity Windows 默认路径
- 一个改编自 [issue #274](https://github.com/sickn33/agentic-awesome-skills/issues/274) 的可选批处理脚本

### 在 Linux 或 macOS 上遇到上下文过载，该怎么办？

如果只有完整的技能库处于激活状态时 Antigravity 才不稳定，请改用激活流程，而不是一次性暴露所有技能：

- [agent-overload-recovery.md](agent-overload-recovery.md)

该指南演示如何从本仓库的克隆副本运行 `scripts/activate-skills.sh`，让 `~/.agents/skills` 中只保留你需要的技能包或技能 ID 处于激活状态。

### 我在 OpenCode 中使用 `.agents/skills`，需要安装整个库吗？

通常不需要。对 OpenCode 以及其他从 `.agents/skills` 读取技能的宿主，先用精简安装起步，不要直接复制整库：

```bash
node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --path .agents/skills --category development,backend --risk safe,none
```

可以用 `--tags` 进一步收窄，或在取值末尾加 `-` 表示排除：

```bash
node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --path .agents/skills --tags debugging,typescript-
```

要管理一个可复现的精确集合，并以不写入的方式检查每次安装、更新或移除：

```bash
node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --path .agents/skills --skills frontend-design,backend-dev-guidelines --dry-run
```

在批准安装之前，先对照 GitHub Releases 核对标签和提交。

审阅完计划后再移除 `--dry-run`。

要以可视化方式审阅 Core 技术栈清单或不可变计划，请使用托管的 [Skill Workbench](https://aaskills.tech/workbench)。它在浏览器内存中导入 JSON 并检查受支持工件的结构；它不会组装技术栈、生成安装命令、访问文件系统，也不会安装技能。

过滤规则如下：

- 同一参数内以逗号分隔的取值之间是 OR 关系
- 排除项在取值末尾加 `-`，例如 `legal-`
- `--risk`、`--category` 和 `--tags` 之间是 AND 关系
- `--skills` 接受确切的名称、ID 或嵌套路径；未知或有歧义的取值会直接判定失败
- 精确选择与元数据过滤之间是 AND 关系

这样可以让已安装的技能集合更小，降低 OpenCode 这类运行时出现上下文过载的概率。

### OpenCode 在 Windows 上因 Bun 崩溃，或添加大量技能后反复进入压缩循环，该怎么办？

把这两个问题分开对待：

- **启动时的二进制崩溃**（`bun.exe` 段错误）：这通常是 OpenCode 运行时的问题，而不是技能内容的问题。请先验证 OpenCode 在不加载本仓库时能否正常运行。
- **加载大量技能后的压缩/摘要循环**：这通常是一次激活太多技能导致的上下文过载。

可行的缓解措施：

1. 先在 `.agents/skills` 做精简安装：

```bash
node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --path .agents/skills --category development,backend --risk safe,none
```

2. 在基础流程稳定之前，避免加载大型 autonomy/conductor 风格的技能。
3. 逐步添加技能，每加一个就重新测试一次。
4. 如果循环仍持续，请按照过载恢复指南处理：[agent-overload-recovery.md](agent-overload-recovery.md)

### Gemini CLI 几轮后卡住，或提示 “This is taking a bit longer, we're still on it”，该怎么办？

先做一个快速隔离排查：

1. 全新开一个 Gemini CLI 会话。
2. 在完全不带技能的情况下试一条提示词。
3. 只带一个小技能（例如 `brainstorming`）重试同一任务。
4. 暂时把激活的技能集合缩减到 2-5 个，然后重试。

如何解读结果：

- 如果纯净的 Gemini CLI 在不带任何技能时也卡住，问题多半出在 Gemini CLI/运行时一侧，而不是本仓库。
- 如果纯净的 Gemini 正常，只有在有技能时或几轮之后才卡住，可能原因是会话/上下文膨胀。

这种情况下：

- 把激活集合缩到更小
- 更频繁地开新会话
- 使用过载指南：[agent-overload-recovery.md](agent-overload-recovery.md)

### 如何更新技能？

进入你的技能目录并拉取最新变更：

```bash
cd .agent/skills
git pull origin main
```

---

## 使用技能

> **💡 完整指南与示例参见 [usage.md](usage.md)**

### 如何调用一个技能？

使用 `@` 符号加上技能名称：

```bash
@brainstorming help me design a todo app
```

### 可以调用整个技能包吗，比如 `@Essentials` 或 `/web-wizard`？

不行。技能包是精选的技能列表，不是可以独立调用的超级技能。

你可以通过以下两种方式之一来使用它们：

- 从技能包中挑选单个技能并直接调用
- 如果想要市场范围的子集，安装专属的 Claude Code 或 Codex 技能包插件
- 如果只想让该技能包的技能在 Antigravity 中处于激活状态，使用激活脚本

示例：

```bash
./scripts/activate-skills.sh --clear Essentials
./scripts/activate-skills.sh --clear "Web Wizard"
```

### 可以同时使用多个技能吗？

**可以**！你可以调用多个技能：

```bash
@brainstorming help me design this, then use @writing-plans to create a task list.
```

### 如何知道该用哪个技能？

使用 AAS Core 时，先描述项目成果与约束，然后让智能体检索并阅读完整目录、选定精确 ID 并调用 `compose_stack`。在接受技术栈之前，先审阅智能体的理由和提出的 ID。

手动发现的话：

1. **浏览目录**：查看 [技能目录](../../CATALOG.md)。
2. **搜索**：`ls skills/ | grep "keyword"`。
3. **使用预设**：从 [技能包](bundles.md) 开始。

---

## 故障排查

### 我的 AI 助手识别不了技能

**可能的原因**：

1. **安装路径不对**：查看你所用工具的文档。试试 `.agent/skills/`。
2. **需要重启**：安装后重启你的 AI/IDE。
3. **拼写错误**：你是不是把 `@brainstorming` 打成了 `@brain-storming`？

### 技能给出的建议不正确或已过时

请[提交 issue](https://github.com/sickn33/agentic-awesome-skills/issues)！内容包括：

- 哪个技能
- 出了什么问题
- 预期应该是什么结果

---

## 参与贡献

### 我是开源新手，可以参与贡献吗？

**当然可以**！我们欢迎新手。

- 修正错别字
- 补充示例
- 改进文档
  具体做法见 [CONTRIBUTING.md](../../CONTRIBUTING.md)。

### 我的 PR 未通过 “Quality Bar” 检查，为什么？

仓库强制执行自动化质量控制。你的技能可能缺少：

1. 有效的 `description`。
2. 清晰的用法说明或示例。
3. PR 描述中应有的 PR 模板清单。

推送前先在本地运行 `npm run validate`，并确保使用默认模板打开 PR，这样 Quality Bar 清单才会出现。

### 我的 PR 未通过 “security docs” 检查，该怎么办？

在本地运行安全文档门禁并处理发现的问题：

```bash
npm run security:docs
```

常见修复方式：

- 把 `curl ... | bash`、`wget ... | sh`、`irm ... | iex` 这类高风险示例换成更安全的替代形式。
- 删除或遮蔽类似令牌的命令行示例。
- 如果高风险内容是有意为之，通过以下方式添加明确说明：

```markdown
<!-- security-allowlist: reason and scope -->
```

### 我的 PR 触发了 `skill-review` 自动检查，这是什么？

从 v8.0.0 起，GitHub 会在任何新增或修改 `SKILL.md` 文件的 PR 上自动运行 `skill-review` 工作流。它按质量基准审阅你的技能，并标记常见问题——缺少章节、触发条件模糊或命令模式有风险。该工作流现在使用 Tessl Review；当 GitHub 不向 fork PR 提供仓库 secrets 时，可能需要维护者人工审阅。成功的审阅与变更的技能内容绑定，因此无关的推送和基分支刷新会复用结果，不消耗更多 Tessl 额度。如果月度额度不可用，工作流会请求维护者按精确 commit 头进行人工审阅，而不是返回虚假的自动通过。

**如果它报告了问题**：

1. 在 PR 上打开 **Checks** 标签页，阅读 `skill-review` 任务的输出。
2. 处理所有**可操作**的问题（缺少 “When to Use”、触发条件不清晰、命中安全拦截模式）。
3. 向同一分支推送新提交——检查会自动重跑。

你不需要关闭再重新打开 PR。提示性或纯风格的问题不会阻塞合并。

### 社区 PR 需要包含 `CATALOG.md`、`skills_index.json` 这类生成文件吗？

**不需要**。社区 PR 应保持**仅含源文件**。

**不要**包含以下这类生成的注册表工件：

- `CATALOG.md`
- `skills_index.json`
- `data/*.json`

合并后维护者会在 `main` 上重新生成并规范化这些文件。如果你改动了文档、工作流或基础设施，请在本地改跑 `npm run validate:references` 和 `npm test`。

### 可以更新 “Official”（官方）技能吗？

查看 `skills/<skill-id>/SKILL.md` 中的来源元数据和子树说明。技能源自某个厂商并不意味着存在共享的 `skills/official/` 目录。请保留署名与许可信息；当变更需要与上游同步时，先开一个 issue。

---

## 实用技巧

- 在动手构建任何新东西之前，先用 `@brainstorming`
- 卡在 bug 上时使用 `@systematic-debugging`
- 想要更好的代码质量，试试 `@test-driven-development`
- 探索 `@skill-creator` 来制作你自己的技能

**还有疑问**？[发起讨论](https://github.com/sickn33/agentic-awesome-skills/discussions)，我们会帮你解决！🙌

## 为什么我的旧插件包不再列出？

相互重叠的技能包会被合并到每个任务的一个目标位置。参见[替换对照表](plugin-migration.md)。已安装的副本不会被自动删除：请先安装并验证其替代品，再停用旧技能包。旧 ID 仍作为激活查找别名保留，而不是可安装的重复插件。源码变更会在下一个发布版本到达各安装位置。
