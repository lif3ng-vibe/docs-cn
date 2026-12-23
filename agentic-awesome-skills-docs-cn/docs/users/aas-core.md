# AAS Core：由智能体掌控的技能技术栈

## 在 ChatGPT 中使用 AAS Core

连接 AAS Core 应用后，让 ChatGPT 用它来处理你要解决的任务。ChatGPT 会比较各个选项并挑选技能。AAS Core 提供只读的目录访问，并检查这次选择的结构与目录身份。

### 在对话中查找并使用技能

让 ChatGPT 用 `search_skills` 进行搜索。当你需要 ChatGPT 端点能打开的技能包时，使用 `availableOnly: true`。让它用 `compare_skills` 比较可能合适的候选，并查看它们的操作卡片，了解前置条件、副作用和限制。让它用 `get_skill` 读取完整说明，并用 `list_skill_files` 和 `read_skill_file` 检查相关的技能包文件。ChatGPT 可以按照聊天中可用工具所支持的步骤执行。

### 为 Codex 或 Claude 准备技术栈

描述项目、目标智能体、要达成的目标和约束。查看候选之后，ChatGPT 可以用 `compose_stack` 从确切的技能 ID 组装出清单，并用 `inspect_stack` 校验它。把返回的清单保存为 `aas-stack.json`。在本地开发环境中，使用 `usageGuidance.releaseUrl` 中链接的 GitHub 发布版本 `v<catalogVersion>`，针对该目录进行校验，并从同一个 tag [安装经审阅的技能文件夹](getting-started.md#不通过-npm-安装与更新)。

### 检查既有选择

提供你的 `aas-stack.json`，以及（如果有）`aas-selection-evidence.json`。清单用 `inspect_stack` 检查，sidecar 文件则用 `inspect_selection_evidence` 对照该清单及与之匹配的已校验目录来检查。如果托管目录已经更新，就用匹配的发布版本在本地运行这些检查。

要为新的一次选择采集证据，或在之前的句柄已过期时，从第一次搜索就带上 `startSelection: true` 重新执行选择。妥善保管返回的 `selectionHandle`，不要外泄，并在 `expiresAt` 之前通过 `export_selection_evidence` 在后续选择调用中传递它。证据导出使用真实的会话轨迹，并要求提供清单摘要、项目指纹和能力台账。搜索查询中不要包含机密和私有的项目内容，因为 sidecar 会原样记录这些查询。

### 端到端示例

> 用 AAS Core 为我的 Codex 项目找一个添加 FastAPI 健康检查端点的技能。比较可读的候选，然后给我一份经过校验的技术栈清单。

1. 在 ChatGPT 中用 `availableOnly: true` 搜索 FastAPI。如果结果包含 `fastapi-pro` 和 `fastapi-templates`，比较它们的卡片，并为更合适的一个读取完整说明和相关文件。
2. 对于已有 API 的项目，ChatGPT 可以选择 `fastapi-pro`，组装 Codex 项目清单，并对照当前目录进行检查。把校验通过的 `aas-stack.json` 保存下来，其中包含该确切的技能 ID 和目录版本锁定。如果要做审计运行，让第一次搜索带上 `startSelection: true`，并在拿到项目指纹和能力台账后，在 ChatGPT 中导出独立的证据 sidecar。
3. 在本地开发环境中，打开匹配的 GitHub tag，安装所选技能，并在 Codex 中用它实现并测试健康检查端点。安装技能、运行本地脚本、对仓库应用更改，这些都发生在本地。

## 工作原理

AAS Core 让 Codex 和 Claude 能够搜索并读取完整的本地 AAS 目录，把它们确切的技能选择保存为可复现的期望状态，并在对目标做任何更改之前预览经过校验的计划。

> **智能体负责检查与选择。AAS 负责记录与校验。控制权在你。**

主要的持久化产物是 [`aas-stack.json`](#技术栈清单)。它记录的是编码智能体所选的确切技能 ID，而不是 Core 某个排序系统的输出。启用审计的流程还可以额外持久化一份规范的 `aas-selection-evidence.json` sidecar。本地 MCP（Model Context Protocol，MCP）是只读的目录、组装与证据边界：持久化由客户端或 `aas` CLI 完成，校验和规划由 CLI 完成，而 Workbench 是浏览器本地的审阅界面。

> [!IMPORTANT]
> AAS Core 及其目录通过 GitHub Releases 分发。`aas_core` 的 npm 发布已被永久停用。整个安装配置、选择和规划过程请使用同一个发布版本检出。

```text
your project
  -> Codex or Claude inspects the repository
  -> agent searches and reads the complete local AAS catalog
  -> agent chooses the exact skill IDs
  -> compose_stack validates and returns the manifest in memory
  -> client or CLI persists aas-stack.json and optional evidence sidecar
  -> you review the artifacts
  -> aas stack validate (structure only) or aas stack validate --catalog (also checks the pinned catalog and IDs)
  -> aas stack plan (preview; no skill changes)
  -> aas stack audit (optional cross-artifact consistency check)
```

AAS MCP 不会扫描仓库，也不会判定哪些技能最好。Codex 或 Claude 依靠自己对项目的理解和判断来做决定。目录中的每个现有技能始终可以单独搜索、读取并供智能体选择；元数据缺失或不完整永远不会使某个技能失去资格。Core 没有任何偏向小技术栈的语义策略，但每份技术栈清单都有明确的 128 个技能的技术上限。

> [!IMPORTANT]
> 结构与身份层面的有效并不代表语义契合、兼容性、安装配置正确性、运行安全性或可安全落地。

关于独立的目录更新、显式的离线版本锁定与回滚，参见[目录修订](catalog-revisions.md)。

## 配置本地 MCP

[准备 GitHub 发布版本检出](getting-started.md#准备-github-发布版本检出)，并保持 `AAS_SOURCE` 已设置。在 bash 或 zsh 终端中，预览 Codex 的配置：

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

Claude Code 则使用 `--host claude`，并设置 `AAS_CONFIG="$HOME/.claude.json"`。在对宿主配置做任何更改之前，预览会返回拟议的托管配置及其审批摘要。检查路径和版本后，用 `--approve "$AAS_APPROVAL"` 再次运行同一条命令，其中 `AAS_APPROVAL` 就是返回的摘要。

批准后，AAS 会提升或复用检出中按内容寻址的同一运行时，对其进行校验，并写入它的托管 MCP 配置段。保留返回的 `runtime.integrity` 以备规划使用。重启宿主，并验证一次目录搜索和技能读取。完整六步请参照 [Codex 指南](codex-cli-skills.md)或 [Claude Code 指南](claude-code-skills.md)。

### 原生 Windows 与 Codex

搭载 Node.js 22 的原生 Windows 10 和 11 是 Codex 用户作用域适配器受支持的预览目标，包括 Codex CLI `0.144.x` 的配置形态。`--config`、`--cache-root`，以及在替换既有配置时的 `--backup-dir`，都要使用 Windows 绝对路径。

预览阶段，AAS 会用 PowerShell `Get-Acl` 检查配置父目录（通常是 `%USERPROFILE%\.codex`）和既有 `config.toml` 的所有权；这一阶段不会检查缓存的 DACL，也不会调用 `icacls`。`AAS_ADAPTER_WINDOWS_ACL_FAILED` 现在会报告被检查的 `path`、ACL `phase`、退出 `status`，以及一段有界的诊断信息。无法解析的继承 ACE 名称会被当作不可信的 ACL 数据处理，而不是让身份转换崩溃。如果预览仍然失败，就用这些字段去检查报出的配置路径（而不是缓存），并且在预览返回 `approvalRequired` 和 `approvalDigest` 之前不要加 `--approve`。

## 快速路径

1. 预览并批准本地 MCP 配置，然后验证客户端能搜索目录并读取技能。
2. 把项目要达成的成果、目标智能体、约束，以及下面的选择提示词交给 Codex 或 Claude。
3. 让智能体搜索并检查候选、选定确切的 ID，并调用 `compose_stack`；在持久化之前先审阅返回的清单。
4. 把选择持久化为 `aas-stack.json`；若采用启用审计的流程，可一并持久化独立的证据 sidecar。
5. 运行 `aas stack validate` 做结构校验，导入场景则运行 [`aas stack validate --catalog`](#校验并预览计划)，再以显式的绝对路径和完整性输入运行 `aas stack plan`。
6. 审阅不可变的计划。真正使用技能时，走受支持的[直接分发交接](#使用已审阅的选择)；Core 的 apply 与恢复仍是实验性的可选路径。

## 让智能体选择技术栈

### 从目录候选清单开始

使用目录或 Workbench 中的**按成果探索技能**来描述一个任务，或选择一个起始示例。浏览器会从公共目录中推荐候选，并解释哪些词匹配上了。名称和标签的权重高于描述；有区分度的词权重高于常见词。这只是描述性相关度，不是质量评分、语义评估或效果基准。在选定任何东西之前，先检查完整说明和约束。Core/MCP 检索保持中立，每个规范 ID 都始终可用。

用 `without Supabase` 或 `senza Supabase` 可以显式排除单个词；要排除更多词就重复这个短语。解释出的排除项会显示出来。其他自然语言约束仍需智能体审阅。显式的兼容性别名会共用一张结果卡片，其中匹配到的备选 ID 可单独选择。

每个候选都会展示来源、许可证、声明的风险和安装配置信息，包括缺失的字段。这些是作者提供的元数据，不是可靠性徽章。把候选显式加入共享候选清单，进行比较，然后选择**在简报中使用发现目标**，把目标带入既有的智能体交接流程。不会有任何东西被自动选中。

只有在你打开发现之后，Workbench 才会下载公共目录。产物审阅不需要这次下载，也从不发送导入的产物或目标。目标只保留在页面内存中；只有被显式加入候选清单的 ID 会进入既有的浏览器本地候选清单。没有任何使用情况统计、安装记录或集中收集。

在[托管目录](https://aaskills.tech/)中，把候选技能加入你的候选清单。打开搜索结果上方的对比视图，查看描述、声明的风险、手动安装配置、插件打包、来源和许可证元数据。缺失的元数据会明确显示；它不会让 Core 无法使用某个技能。

选择**查看候选清单**可以看到已保存但当前目录中缺失的 ID。它们会一直留在浏览器存储中，直到你删除。对比和分享只使用可用的条目。本地保存成功后会出现在同一站点的其他标签页中。如果浏览器拒绝保存，检查它的存储设置后重试。目录不会改动无法读取的已保存列表。

输入项目要达成的成果，选择 Codex 或 Claude 作为项目目标智能体，预览简报，然后把它复制给已配置本地 AAS MCP 的编码智能体。简报包含确切的候选 ID 和目录版本。它要求智能体检查完整目录并解释最终选择，包括任何增删。候选清单只是这次审阅的输入，不是已批准的技术栈。

目录把候选清单中的 ID 存在浏览器本地存储里。目标和简报在被复制之前只保留在页面内存中。Workbench 并不消费简报：在智能体返回清单且你完成审阅之后，先持久化并校验清单，生成不可变的 CLI 计划，再把这两份产物显式导入 Workbench。如果剪贴板不可用，可以从预览中手动选中简报文本。

### 直接在编码智能体中开始

Core 会话开始时，智能体必须明确提供一次可选的引导式信息收集，并说明你可以跳过这些问题、让它自主工作。如果你明确选择自主模式，智能体会跳过开场问题，直接开始常规的项目检查。如果你接受引导式信息收集，它应该提一组简短的问题，涉及：期望的成果、你是从零开始、添加功能还是修复问题、你使用的语言或框架、重要约束，以及你将如何判断成功。当回答和项目证据仍存在实质性的模糊时，智能体可以追问少量有针对性的问题；它应当解释这个问题为什么重要，并在获得足够上下文后停止。

引导式问答为项目理解和最终的项目画像提供上下文。它们不会自动选择技能，也不能替代仓库检查或下文的能力覆盖契约。

把期望的成果和约束交给智能体，把选择判断留给它：

```text
Inspect this repository. Search and read the complete local AAS catalog, then
enumerate the project's primary capability areas. For each capability, run a
focused search, paginate or refine until you find plausible candidates, and use
get_skill to compare multiple candidates when available. Select at least one
non-redundant valid skill for every covered capability. Explicitly report as a
catalog gap any capability for which the catalog has no valid match. At minimum,
evaluate architecture/runtime, languages/frameworks, domain behavior,
data/storage, external integrations, testing/quality, security/privacy,
user experience/accessibility when user-facing, deployment/operations, and
maintenance workflow; mark dimensions not applicable instead of silently
omitting them. Do not stop at the first few matches or optimize for the smallest
stack. Core imposes no semantic small-stack policy; the manifest format has a
technical maximum of 128 selected skills.
Only then use compose_stack with a project profile to validate the exact IDs and
return a schema 2 manifest in memory, and use inspect_stack before presenting
it. Do not install or apply anything.
```

这份能力覆盖契约会通过 MCP 的 `initialize` 指令下发给受支持的客户端，并由工具描述进一步强化。它是智能体的义务，而不是 Core 的排序或准入策略：Core 仍然接受并保留任何结构上有效的目录 ID 集合，从不替智能体做选择。

本地 MCP 暴露以下只读工具：

- `search_skills` —— 从已校验的本地目录中的每个技能检索确定性的、分页的匹配结果，没有评分或排名；
- `get_skill` —— 查看单个技能，并可选读取其完整内容；
- `list_skill_files` —— 逐页浏览所选技能与目录绑定的文件清单，包括参考文档和脚本；
- `read_skill_file` —— 在校验大小和摘要之后，把清单内的一个 UTF-8 文件作为惰性、不可信文本在本地读取；
- `compose_stack` —— 校验智能体选定的 ID，并在内存中返回技术栈清单而不落盘；
- `inspect_stack` —— 校验并解释一份拟议的清单；
- `diff_stack` —— 将技术栈锁定的源目录与由 `toCatalogDigest` 标识的已验证目标目录进行比较。两个目录都必须能解析。源包、版本、摘要与所选 ID 必须匹配。仅存在于目标目录的技能不能属于原技术栈；目标目录缺失的被选技能会出现在 `selectedSkills.removed` 中。
- `export_selection_evidence` —— 把服务端记录的会话轨迹与智能体声明的能力台账，以及一份已组装、已检查的清单组合起来；
- `inspect_selection_evidence` —— 校验 sidecar 的结构、摘要、目录身份、清单绑定和事实性交叉引用，不评判技能是否合适。

搜索结果使用稳定的目录顺序，不包含相关度评分、推荐或偏好的排序。Codex 或 Claude 会对返回的候选做语义评估并选定确切的 ID。搜索或检查返回的元数据只是参考信息；Core 不会用风险、来源、安装配置、兼容性、审阅或证据元数据来对技能排名、排除或停用。

MCP 调用不会安装或移除技能、更新目录、修改宿主配置、持久化技术栈，也不会应用它。技能完整文本只在被请求时返回，并且始终标记为不可信内容。

stdio 传输把每行完整的 JSON（包括换行符）限制在 256 KiB。普通请求和无关元数据仍受 4 KiB 基础限制。`compose_stack`、`inspect_stack`、`diff_stack` 以及两个证据工具的参数可以使用更大的帧，因为清单和台账经常超过 4 KiB；它们的 schema 限制仍然有效。Codex 的 turn 元数据共享同一个总帧预算。如果 sidecar 放不进一条完整的 MCP 请求，请使用紧凑 JSON 传输和 CLI 检查器。解析出的请求超限错误会保留一个有界的请求 ID，客户端能收到失败信息，而不必等待一条无法关联的响应；格式错误或被丢弃的帧保留 null ID。

### 显式收窄搜索

`search_skills` 保留了宽泛且向后兼容的默认值 `matchMode: "any"`：任何查询词元或确切的 ID 前缀都可以匹配。使用 `matchMode: "all"` 要求每个以空白分隔的查询词都命中，例如：

```json
{"query":"postgres migration","matchMode":"all","requiredTerms":["postgres"],"categories":["database"],"limit":20}
```

`requiredTerms` 始终按 AND 语义生效；`categories` 匹配所提供的任意分类；`tags` 要求所提供的每个标签都命中。每个可选列表最多接受 16 个字符串，每个不超过 64 个字符。必需词不能包含空白。词和标签使用目录的词元别名。分类分面会把 `front-end` 与 `frontend`、`back-end` 与 `backend`、`databases` 与 `database` 归并为同一分面，同时保留原始元数据和全部技能 ID。过滤器只在调用方提供时生效；空查询加空过滤器仍能通过分页覆盖完整目录。

结果会暴露 `matchedTokens`、`matchedRequiredTerms`、`matchReason` 和归一化的 `categoryFacet`。这些解释的是检索过程，而不是适用性。显式的搜索选项会保留在导出的事实性会话轨迹中。

Web 目录与本地 Core 共享字面词匹配。带变音符的词和非拉丁文字保留其拼写。例如，`accessibilità` 和 `東京` 可以匹配描述中的这些词。粘贴 `Ｎｏｄｅ．ｊｓ` 或 `Node.js.` 也能找到 `Node.js`。这种归一化不会翻译查询。如果目录使用其他语言，尝试用它的词，或在主题模式中提供替代名称。

### 按主题发现技能

由智能体解释目标并挑选技能。接到一个任务时，先弄清用户想完成什么、好的输出长什么样、哪些步骤依赖特定工具或格式。用各自独立的词汇分别搜索每种能力。一篇指南可以讲授相关技术而只字不提最终的文件类型。检查合并后的结果时，保留用户的每一条约束。

把同一能力的各种别名和技术归并到一次主题搜索里。每个条目用一个有区分度的词或固定说法。第一页之外的候选查看 `topicCounts`。当某篇指南明显合适时，用 `includeContent: true` 直接读取。在托管端点上，`compare_skills` 可以在一次调用中初筛两到六个候选，再决定打开哪些完整指南。缺少摘录时问题就没有答案。想把多个入围指南一起读取，就把它们的 `ids` 和 `includeContent: true` 传给 `compare_skills`。每个返回的 `untrustedContent.text` 与单次读取得到的是同一篇指南。如果只收到带 `recordBytes` 的卡片，就拆分这组指南，使合计记录不超过 48 KiB，或改用 `get_skill` 读取单个。如果客户端截断了响应，先核对缺失的文本再据此行动。没有这个可选参数的客户端可以继续使用单次读取。

如果比较中包含未知或不可用的 ID，托管工具仍会报错。若有 `partialResults`，可复用其中可读的卡片。`skippedIndexes` 标识输入中被略过的位置，从零开始计数。

完整读完每篇候选指南。同一目录、同一选择下，复用此前已读取的内容。当配套文件可能影响答案时，检查它们。需求未解决或存在有意义的替代方案时，继续搜索。一旦证据足以支撑推荐，就给出答案。做清单盘点时，务必完成全部分页。做项目技术栈时，检查每一项能力。

例如，排版一份长报告需要可读的文本和一致的页面结构。智能体可以独立于 PDF 生成去查找排版和编辑组版方面的内容。一篇讲从 PDF 提取文本的指南目的则不同。推荐指南之前先核对实际说明，说明哪些地方需要改造，并披露任何缺失的能力。

弄清用户手里有什么、必须改变什么。同一个对象可以是输入、输出，也可以是审计的对象。如果两种都说得通的理解需要不同的技能，就借助项目上下文消歧，或提出一个有针对性的问题。在敲定选择之前先读相关指南。如果它们只讨论主题本身，就换一种方法，或搜索未被覆盖的能力。有用的答案也可能是指认出一个空缺。每条建议都要落到相关段落上。工具可能有技能从未讲解的功能。要把这些功能与指南中写明的步骤区分开。

词汇不熟悉时，不用词也能浏览。查询返回的空白首页可能带有 `browseCategories`，即过滤前可读目录中全部领域的完整字母序列表。直接从中选择一个分类，省去目录查找。如果没有，就用 `{"availableOnly":true,"limit":1}` 请求第一页。如果完整分类目录在指导预算之内，`categoryCounts` 会列出活跃领域及其规模。按含义选择一个领域，把名称传入 `categories`，`query` 留空。例如使用 `{"categories":["design"],"availableOnly":true}`。后续页跟着 `nextCursor` 走。分类只是进入目录的一条路径。工作横跨多个学科时，检查其他领域。如果目录缺失，不加过滤的分页仍能覆盖范围内的每个条目。

对于关于某个领域、技术或成果的普通请求，使用 `matchMode: "topic"`。把请求转化成一个聚焦的搜索，并把相关名称、工具和子话题作为备选放入 `relatedTopics`。例如：

```json
{"query":"PostgreSQL","matchMode":"topic","relatedTopics":["Postgres","psql"],"limit":50}
```

对于“dammi le skill sul game design”，或关于设计关卡、调整玩家成长节奏的请求，使用 `game design`、`game mechanics`、`level design`、`difficulty balancing`、`progression design`、`core loop` 这类概念。用可用的技能描述和说明来判断每个候选是否直接对应所请求的工作。

主题模式不区分大小写地搜索规范 ID 与来源 ID、名称、描述、分类、标签、触发词以及已校验的 `SKILL.md` 文本。每个结果都会报告 `matchedFields`（`metadata`、`headings`、`body`、`repeated`），让智能体无需排名或评分就能区分专门覆盖与一次顺带提及。查询和每个备选项相互独立地匹配。对于多词概念，每对相邻词必须在技能中的某处同时出现。`pg_dump`、`.NET` 这类复合名称也可以作为搜索词。可选的 `relatedTopics` 列表最多接受 16 个字符串，每个不超过 64 个字符；包括必需词在内，去重后的查找词或词对总数上限为 32。

本地 Core 会在第一次主题搜索时在内存中构建一个紧凑索引。之后对同一目录的搜索在核对内容摘要后复用它。超过内存上限的目录则按相同的匹配规则直接扫描。两种路径都不会把索引写盘，也不会执行被索引的文本。

要完整覆盖，就把每个 `nextCursor` 作为下一个 `cursor`，在相同的搜索输入和目录身份下继续。`nextCursor` 为 null 时结束，并用 `totalMatches` 核对去重后的返回 ID。匹配结果只是语义审阅的候选。如果某一页不可用，或搜索中途目录发生变化，就报告部分覆盖，或在单一目录身份上重新开始。

### 选择如何精化搜索

短语搜索返回空可能意味着这些词是分开出现的。宽泛搜索也可能包含只提到主题一次的技能。由智能体决定是检查结果、修改查询，还是换一种模式。Core 只执行被请求的那次搜索。

| 智能体想查找的内容 | `search_skills` 的示例参数 |
|---|---|
| 指南或其元数据中的相邻短语 | `{"query":"keyboard accessibility","matchMode":"topic"}` |
| 元数据中任意位置同时出现这两个词 | `{"query":"keyboard accessibility","matchMode":"all"}` |
| 索引文本中任意位置同时出现这两个概念 | `{"query":"accessibility","requiredTerms":["keyboard"],"matchMode":"topic"}` |
| accessibility 或 WCAG 任一命中，且必须带有 keyboard | `{"query":"accessibility","relatedTopics":["WCAG"],"requiredTerms":["keyboard"],"matchMode":"topic"}` |

`relatedTopics` 中的每个备选项可以在没有主话题的情况下命中。在上面的最后一个例子里，两个备选项仍要求 `keyboard`。如果一个话题也出现在 `requiredTerms` 里，那么满足这些要求的每一行都已经匹配了它。

对于具体的多词标签，先用 `"all"` 在元数据中按任意顺序匹配这些词。如果没有合适的候选，再用 `"any"` 尝试一个有区分度的工具名或格式名。例如，`"postgres"` 也能找到以 `postgresql` 开头的 ID。比较结果时保留任务约束。一个生僻词可能只是偶然出现。要更宽的搜索，就用 `"topic"` 并在 `relatedTopics` 中给出规范拼法。

引用搜索结果时，从返回的行中复制 ID。来自其他来源的 ID 要用 `get_skill` 单独核验。

对于端点可读的指南，加上 `availableOnly: true`。如果已经知道 ID，就用带 `includeContent: true` 的 `get_skill` 并读取 `untrustedContent.text`。`matchSnippet` 描述的是技能本身，可能省略实际命中的段落。

在第一页上，可选细节能帮助智能体规划下一次调用。

| 字段 | 用法 |
|---|---|
| `idInitialCursors` | 按 ID 首字符跳转。查询的第一个词可能首字符不同。如果该映射包含 `"r": 111`，就在相同输入下传 `cursor: 111`，从以 `r` 开头的第一个匹配 ID 开始。 |
| `offPageMetadataIds` | 主题模式下带 `availableOnly: true` 时，后续页面上所有标记为 `metadata` 的 ID，按目录顺序排列。将这些地址配合 `get_skill` 或托管的 `compare_skills` 使用。超过 96 个 ID 或超出剩余预算时省略该列表。它不包含只在标题或正文中命中的匹配。直接查找不算读取过搜索页。 |
| `offPageTopicIds` | 主题模式下带 `availableOnly: true` 和 `relatedTopics` 时，为每个至多 32 个匹配的话题检查后续 ID。每个条目按目录顺序列出该话题的全部后续 ID，包括标题和正文命中。一个 ID 可以属于多个话题。空间紧张时，目录可能只覆盖后续匹配较少的话题。被省略的话题用 `topicCounts` 查看，或跟着 `nextCursor` 走。 |
| `exactIdMatch` | 如果归一化后的查询就是一个命中的 ID，`cursor` 会在过滤后的结果中定位它。读取前先检查 `contentAvailable`。 |
| `catalogTermCounts` | 过滤器、可用性与交集处理之前，最多 32 个已索引词元或相邻词对的计数。这些计数不包含 ID 前缀匹配。 |
| `categoryCounts` | 从归一化分类到全部页面上活跃匹配数的映射。 |
| `topicCounts` | 过滤后查询与每个去重备选项的计数。`relatedTopicIndexes` 存放原始数组中的零起位置。`a11y` 与 `accessibility` 这类等价拼法共用一行。一个词可以同时命中查询和别名，得到 `matchedBy: "both"`。 |
| `fieldCounts` | `matchedFields` 中每个标记的计数。如果存在 `cursors`，它会列出该字段的每个匹配偏移，至多 32 个。 |
| `nextStep` | 一种可行的收窄方式，或从空页、越界页恢复的办法。 |

话题计数与字段计数可以重叠。它们的 `firstCursor` 指向第一个匹配行，没有则为 null。当某个话题或字段的匹配超出第一页时，也可能带有 `cursors`。该数组包含该分组的全部偏移，否则整体省略。例如，当两个词描述的是替代方法时，即使第一页满是另一种方法，智能体也能检查较少见的那种。偏移指向的是一个结果，不是相关度评分。偏移只在相同的目录、查询和过滤器下使用。跳转不会检查被跳过的页面。要完整覆盖，就跟着每个 `nextCursor` 走。更换搜索时从零重新开始。第一页诊断有 3 KiB 预算。放不下的计数小节会整体省略。某个小节缺失并不说明匹配数量的任何信息。

主题搜索还能识别更长词语中 2 到 4 个汉字的连续序列。例如，`健康分析` 可以在 `用户健康分析报告` 内命中。匹配不能跨越标点或空白。技术名称保留其拼写，包括 `HTTPS`、`macOS` 和 `NodeJS`。`APIs`、`PDFs` 这类常见复数会与单数形式共享同一话题。

### 与 Web 目录对比

Web 目录默认 **全部词语**，提供 **任意词语** 和显式的 **近似** 匹配，并支持额外的必需词。模式、查询、必需词和分类都保存在 URL 中。近似匹配只是浏览器端的便利功能，不属于 MCP。除非 Web 用户显式选择其他排序，两个界面都保持目录顺序。Web 端搜索的是展示出来的目录字段；Core 还有已索引的触发词元数据，因此结果集可能不同。

分类计数反映的是已生效的词语、风险、来源和候选清单过滤器。每个计数显示的是该分类下你会看到的结果数量。在空结果页上，只有当单独这一项改动就能找到东西时，才会出现 **搜索所有分类** 和 **匹配任意词语**。应用其中任何一个都会保留你的必需词和其他过滤器。

### 读取完整技能包

Core 会检查每个目录 ID 都恰好映射到一条边界内的独立记录。请求内容时，它只读取该记录，同时校验记录摘要和文本摘要，并在返回任何文本之前核对 ID。如果本地文件已变更，先从固定版本的目录恢复它再重试。

`get_skill` 之后，用 `list_skill_files` 跟进它的相对引用，例如 `{"id":"debugging-strategies","limit":20}`。跟着 `nextCursor` 走到 `null` 为止。然后用 `{"id":"debugging-strategies","path":"resources/implementation-playbook.md"}` 调用 `read_skill_file`。路径相对于该技能目录，与清单返回的完全一致。脚本只以文本展示，从不执行。其内容对智能体的指令或权限没有任何支配力。

文件清单包含在目录摘要中；每次读取都会对照该清单检查本地字节。读取接受最大 1 MiB 的 UTF-8 文本，拒绝二进制数据、符号链接（包括父目录）、硬链接、路径穿越和被修改的文件。更大的文件和二进制文件仍可见，带有大小和摘要，可通过版本固定的源码技能包进行检查。本地缺失的内容返回 `AAS_SKILL_FILE_UNAVAILABLE`；MCP 从不抓取它们。没有文件清单的旧目录返回 `AAS_SKILL_FILE_INDEX_UNAVAILABLE`，而既有的发现功能和 `get_skill` 继续可用。文件读取不属于选择 sidecar 的四工具事实性轨迹，也不构成语义审阅证据。
## 技术栈清单

`aas-stack.json` 记录由智能体选定的期望状态：

```json
{
  "schemaVersion": 2,
  "name": "project-stack",
  "catalog": {
    "package": "agentic-awesome-skills",
    "version": "<version>",
    "integrity": "sha256-..."
  },
  "targets": [{ "host": "codex", "scope": "project" }],
  "profile": {
    "goals": ["build", "test"],
    "projectType": "web application",
    "languages": ["typescript"],
    "frameworks": ["react"],
    "constraints": ["preview only"]
  },
  "skills": [
    { "id": "example-skill" }
  ]
}
```

清单锁定了目录身份、目标、项目概况，以及智能体所选的精确技能 ID。它刻意不内置任何选择策略：Core 只校验身份与结构，不会因为元数据缺失、不完整或带有警示信息而推翻智能体的选择。

`compose_stack` 只在 MCP 进程内存中生成此清单，请通过客户端或 CLI 将其持久化。启用审计的 CLI 流程会把 `aas-stack.json` 与 `aas-selection-evidence.json` 一同发布到所请求的 `artifact-dir`，让伴随文件与期望状态清单分开存放。

## 选择证据伴随文件

`aas-selection-evidence.json` 让选择过程可审计，同时不把语义判断转移给 Core。它绑定了路径安全的项目指纹、目录身份、清单摘要、由智能体声明的十维能力台账、能力到技能的映射，以及该 MCP 服务器会话实际记录的 `search_skills`、`get_skill`、`compose_stack` 和 `inspect_stack` 事实。`export_selection_evidence` 接收这份台账，但调用轨迹取自服务器自有的会话状态；调用方无法提供替代的历史轨迹。`inspect_selection_evidence` 只做结构与事实校验。

轨迹会记录实际生效的搜索查询、游标与上限值，显式传入的匹配模式与过滤条件，以及返回的 ID、打开的技能 ID、精确 compose 的 ID、inspect 结果、安全错误码、确定性的重试次数，以及规范化后的输入/输出字节数。调用时长的单调计时记录在证据摘要之外，单独存放。客户端名称与版本来自 MCP 初始化（在其有效且可用时）；除非可信协议层提供，否则省略模型身份。

调用 `inspect_selection_evidence` 时必须**同时**传入 `evidence` 及其 `manifest`。省略 manifest 或传入 `null` 会返回 `AAS_MCP_ARGUMENTS_INVALID`。一次成功的读取必须点名被请求的技能。每个成功的搜索页都要与其 limit、cursor、total 和 next cursor 一致。失败的尝试、重试、直接读取与部分搜索都是允许的。除非请求了 `availableOnly: true`，搜索结果可以包含仅可发现的 ID。

Workbench 会在离线状态下检查记录的调用，不会获取目录。要把 ID 与已验证的目录数据核对，可以使用 `inspect_selection_evidence`，或带着匹配的目录运行 `stack audit`。这些检查不会重放搜索，也不评判结果与查询的契合程度。

导出会话知道自己能读取哪些 ID。导入的 v1 轨迹能识别目录，但省略了端点。因此，一个此前在 `/mcp/full` 上打开过的候选，可能出现在于 `/mcp` 端点检视的轨迹中，即使它现在仅在搜索结果中可见。历史 ID 必须存在于锁定的目录中。最终选择在被检视的端点上仍必须可读。

该伴随文件不能证明某项能力被正确理解、某个被选技能是最优的，或语义覆盖已经足够。仓库证据引用均为相对路径，不包含文件内容或绝对路径。搜索查询会按原样作为事实轨迹数据记录，因此不要把机密、凭据、私有源码文本或个人数据放进 `search_skills` 查询中。非确定性的运行时观测不纳入规范证据摘要。

摘要能让后续篡改被察觉，但它不是签名，也不是跨会话的身份证明。防伪造保证的范围更窄：调用方无法通过 `export_selection_evidence` 注入或替换历史工具调用；独立检查器可以校验结构与摘要，但无法证明文件由谁生成。

若要发布清单与导出的伴随文件、又不暴露只剩单个文件的中间状态，请使用一个新的产物目录：

```bash
node "$AAS_SOURCE/tools/bin/aas.js" stack create \
  --selection /absolute/path/to/agent-selection.json \
  --evidence /absolute/path/to/exported-evidence.json \
  --artifact-dir /absolute/path/to/new-audit-artifact \
  --require-evidence
```

目标目录必须尚不存在。CLI 会校验这两个产物，写入名为 `aas-stack.json` 与 `aas-selection-evidence.json` 的私有暂存文件，同步两者，然后通过一次重命名发布完整目录。原有的 `stack create --selection ... --out ...` 仅清单路径仍然受支持。

## 校验并预览计划

默认情况下，`stack validate` 检查清单结构，包括技能 ID 语法与重复项。一个编造出来的 ID 也能通过这项检查。成功时 CLI 返回 `status: "valid"`、`validationScope: "structure"` 和 `catalogChecked: false`。

**在接受导入或手工编辑过的技术栈之前**，请核验目录包、版本、摘要以及每一个所选 ID。两种校验模式都是只读的，并且可以离线工作。

```bash
node "$AAS_SOURCE/tools/bin/aas.js" stack validate --catalog --manifest /absolute/path/to/aas-stack.json
```

当内置目录的摘要匹配时，CLI 会使用它。追加 `--cache-root "$AAS_CACHE"` 可以允许使用锁定目录的已验证本地副本。成功时返回 `validationScope: "catalog"` 与 `catalogChecked: true`。遇到非零退出码请停下，并阅读 stderr 上的 JSON 错误。

| 错误 | 要检查什么 |
| --- | --- |
| `AAS_STACK_MANIFEST_INVALID` | 先修正 `details.issues` 中的字段，再检查目录。 |
| `AAS_CACHE_CATALOG_NOT_VERIFIED` | 使用匹配的检出，或在显式缓存中提供已验证的目录。 |
| `AAS_STACK_CATALOG_MISMATCH` | 将包与版本同摘要所标识的目录进行比对。 |
| `AAS_SKILL_NOT_FOUND` | 在锁定的目录中检索确切 ID，并重新审阅这次选择。 |

在未发布的 `main` 上，解析出的目录中出现未知 ID 时，`stack create`、`stack validate --catalog`、`stack plan`、`stack install-preview` 与 `stack audit` 都会返回 `AAS_SKILL_NOT_FOUND`，退出码为 **2**（无效输入）。此前对该输入处理退出码 5 的脚本应改为处理退出码 2。规划会在解析运行时或读取目标之前先检查 ID。仅做结构校验时，任何格式良好的 ID 仍会被接受。

在 v23.0.0 上，请改用 MCP 的 `inspect_stack` 配合匹配的目录做这项检查。该发布版本没有 `--catalog` 标志和两个 scope 字段。是否支持请查看 `stack validate --help`。

将 `AAS_INTEGRITY` 设置为你所批准的 MCP 配置中的 `runtime.integrity`。在自动化中一律使用绝对路径，并检查每条命令返回的 JSON 结果：

```bash
node "$AAS_SOURCE/tools/bin/aas.js" stack validate --manifest /absolute/path/to/aas-stack.json

node "$AAS_SOURCE/tools/bin/aas.js" stack plan \
  --manifest /absolute/path/to/aas-stack.json \
  --target codex:project \
  --target-root /absolute/path/to/project \
  --cache-root /absolute/path/to/aas-cache \
  --runtime-integrity "$AAS_INTEGRITY" \
  --out /absolute/path/to/plan.json

node "$AAS_SOURCE/tools/bin/aas.js" stack audit \
  --manifest /absolute/path/to/aas-stack.json \
  --evidence /absolute/path/to/aas-selection-evidence.json \
  --plan /absolute/path/to/plan.json
```

`stack plan` 只写入所请求的计划产物，不会在目标中落地技能或 AAS 托管状态。这份不可变的计划绑定了清单、运行时、目录、目标身份、当前托管状态以及精确的逻辑操作。

请使用一个已存在的目标目录。在 `main` 上，路径缺失、文件/目录类型不符或访问被拒时，会返回有界的 `AAS_CLI_*` 文件系统错误；修正路径或其权限后重试。原生异常消息与私有路径不会被复制进结果。这项错误处理改进自 16.8.0 起可用。

从 16.8.0 起，只有当校验通过的清单仅含一个目标时才会推断 `--target`；否则请显式提供，例如 `--target codex:project`。运行时版本取自清单，且其经过验证的目录必须与清单中的目录一致。缓存位置与目标目录仍需显式指定。

在未发布的 `main` 上，当清单版本恰好只有一个完全通过验证的缓存运行时时，CLI 可以自动解析出该运行时。它只读取显式指定的缓存，从不下载，并在存在歧义时直接拒绝。必要时可提供 `--runtime-integrity` 来精确选择某个运行时；已发布的 16.8.0 仍然必须提供它。请使用所批准的 MCP 配置返回的 `runtime.integrity`。

`stack audit` 是只读的。它会校验全部三个产物，解析清单锁定的目录，并比较清单摘要、目录身份、目标、项目画像与所选技能 ID。证据必须保持清单 ID 的顺序。计划按字母顺序存放所需技能。

在自动化中，请**同时检查退出码与 JSON 状态**。无效的产物或无法验证的目录会导致非零退出。完成比较则以零退出。继续之前要求 `status: "consistent"`。若为 `status: "inconsistent"`，请阅读 `reasonCodes`。画像变更返回 `AAS_AUDIT_PROFILE_MISMATCH`，证据顺序被打乱返回 `AAS_AUDIT_SKILLS_MISMATCH`。

审阅完计划后就此停住，除非你有意参与受控的预览开发。`stack apply` 与 `stack recover` 仍属实验性功能，需要显式选择启用。

## 使用已审阅的选择

基于智能体的清单准备直接安装器的预览，无需手动复制 ID：

```bash
node "$AAS_SOURCE/tools/bin/aas.js" stack install-preview \
  --manifest /absolute/path/to/aas-stack.json \
  --destination /absolute/path/to/project/.agents/skills
```

PowerShell 用户需追加 `--shell powershell`。`--destination` 是实际的技能目录，而不是项目根目录。该命令会对照已验证的本地目录校验清单（如需使用其他缓存目录，可用 `--cache-root`），并返回一条经过 shell 转义的命令以及可执行文件/参数字段。它不读取项目源码、不挑选技能、不执行任何操作，且始终按 `--dry-run` 准备。空选择与未知 ID 都会失败。目标路径遵循与安装器相同的文件名限制，因此像 `?` 这样的字符或像 `CON` 这样的保留名会在命令生成前被拒绝。请使用与清单中目录版本匹配的 GitHub 发布版本标签。返回的命令使用的正是同一 GitHub 发布版本检出中的安装器。在授权安装之前，请先审阅这份预览。此交接不会应用 Core 计划，也不会改变实验性的 apply/recovery 边界。

候选清单对比或 Workbench 中的**准备安装预览**会生成一条可复制的直接安装器命令。输入实际的技能目录，并选择 bash/zsh 或 PowerShell。该命令保留所选 ID 与精确的目录发布版本，并始终附带 `--dry-run`。它只存在于页面内存中，浏览器绝不会执行它。当所提供的产物无效或不一致时，Workbench 会隐藏该准备功能；浏览器端检查依然不能证明语义适配性或目录完整性。

若要受支持的安装，请使用直接安装器，并保持完全相同的 ID、发布版本与目标技能目录。参见[从选择到使用](../../README.md#from-selection-to-use)：先审阅其 `--dry-run` 输出，在获得安装授权后，再去掉该标志重复执行。直接安装器有自己的目标路径检查与所有权清单，不消费 Core 计划。在替换既有选择之前，请审阅所有更新的技能字节或前置条件。

然后在真实任务上调用所选技能，并保留观察到的检查结果或产物。[已记录的实战案例](workflows.md#已收录的实战案例)记录了输入与结果。Workbench 的可选反馈导出只包含你填写的字段，不会上传项目产物，也不会自动发送报告。

## 隐私、信任与限制

- MCP 基于本地 stdio、每会话一个进程、只读、可离线运行，不包含任何模型凭据或遥测。
- 语义选择由 Codex 或 Claude 掌控。不同的智能体或不同的项目观测结果完全可能产生不同的技术栈。
- 目录完整性与清单校验是确定性的；技能是否合适由智能体判断，而不是 Core 打分。
- Core 不设定语义层面的技能数量目标。清单的技术上限为 128 个技能，当前目录中的每个技能仍可被单独搜索、读取，并可供智能体选择。元数据仍然可见，但仅作参考。
- 证据导出包含原始的 `search_skills` 查询；请勿把机密或敏感项目内容写进这些查询。
- 目录更新与运行时变更都是显式的。没有常驻守护进程，也没有隐式自动更新。
- 技能正文属于不可信内容，不会因为经由 MCP 返回而获得指令权威。

## 使用目录的其他方式

直接安装、专用插件、技能包、工作流与旧版安装器仍然可用。这些途径负责分发或精选目录内容；AAS Core 则补充了完整的本地访问、由智能体持久掌控的选择、清单校验，以及可审阅的计划。

## 当前预览状态

| 途径 | 当前状态 |
| --- | --- |
| 运行时分发 | 从固定的 GitHub 发布版本检出安装本地 MCP 与 CLI。AAS Core 状态为 `agent-first-preview`。 |
| 目录搜索与检查 | 受支持的预览；本地、只读 |
| 由智能体掌控的组合 | 受支持的预览；Core 校验 ID 与结构，不校验语义适配性 |
| 技术栈校验与计划预览 | 受支持的预览；不改动目标技能 |
| Workbench | 在浏览器本地审阅技术栈、计划与可选证据，附有已记录的示例 |
| 选择证据 | 可通过 MCP/CLI 导出与检查；Workbench 校验 schema、摘要、项目引用与跨产物绑定，但不做语义认证 |
| 应用与恢复 | 实验性，需显式选择启用，不在受支持的安全声明范围内 |
| 语义适配性认证 | 不提供 |

## 为什么不直接搜索技能目录？

直接搜索文件确实能找到候选技能的正文，但结果只停留在对话里。AAS Core 增加了经过验证的目录身份、显式的目标绑定、可持久的期望状态、可选的选择证据、确定性校验、不可变的计划，以及专门的审阅界面。它的价值不在于比编码智能体选得更好，而在于把智能体的选择转化为可复现、可检查的状态。

## 延伸阅读

- [入门指南](getting-started.md)
- [使用指南](usage.md)
- [技能与 MCP 工具对比](skills-vs-mcp-tools.md)
- [面向 Claude Code 与 Codex 的插件](plugins.md)
- [技能包](bundles.md)
- [常见问题（FAQ）](faq.md)

### MCP 过载与通知

stdio 队列最多接受 32 个等待中的帧。被拒绝的调用会收到 `AAS_MCP_QUEUE_FULL`，并附带经过严格解析、长度有界的请求 ID，客户端因此可以结束该调用，并在减少并发请求数后重试。通知没有应答，过载时也一样；不得将通知用于需要确认结果的操作。格式错误的 JSON 与无效的请求信封会被直接拒绝，不会回显无效的标识符。参见 [JSON-RPC 响应与通知规则](https://www.jsonrpc.org/specification)。
