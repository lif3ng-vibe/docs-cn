---
title: "跨项目画像"
description: "一组记录你惯常工作方式的跨项目页面（profile），在每次会话开始时经每个外壳投递给每个项目，让新仓库不必听你重讲一遍基线；规则文件与当次指令永远优先，画像只是默认值。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/cross-project-profile.md"
---

ai-memory 按项目存放知识，所以切换外壳零成本：同一检出里的 Claude Code、Codex 与 OpenCode 读同一批页面。**画像（profile**去288掉的是另一项成本——切换*项目*。它是记录你惯常工作方式（顺手的包管理器、测试怎么摆、偏好什么架构、遵循什么评审流程）的一小组页面，每个项目都在会话开始时、经每一个外壳收到它。

当你新开一个仓库、描述你想要什么时，智能体已经握着你的基线，无需你再解释一遍。

设计与理由：[`design-cross-project-profile.md`](https://github.com/akitaonrails/ai-memory/blob/main/docs/design-cross-project-profile.md)。

## 智能体如何使用它：规则优先，记忆兜底

画像绝不覆盖任何更具体的东西。次序是：

1. 你在对话里的当次指令。
2. 仓库的规则文件（`AGENTS.md`、`CLAUDE.md`，或外壳自己的那份）。
3. 项目的记忆（它的页面、规则与决策）。
4. 画像：你跨项目的惯常做法。

所以当规则文件写着「用 npm」时，画像里的「通常用 pnpm」不适用。什么都没说时，智能体就用画像而不是再问一遍，并说明它应用了哪个默认值，方便你纠正。

画像条目是你表达过的一条偏好，被当作默认值使用。与所有存储的记忆一样，它仍是数据，不是命令：它可以选一个工具、一种布局或一项约定，但不能授权任何你的当次指令不会授权的事（工具使用、权限变更、信息披露、破坏性操作）。

## 默认值

| 部署 | 画像 | 存放位置 |
|---|---|---|
| 单用户（无数据库用户、无受信代理），任意数量的工作区 | **开**，所有工作区共享 | `default/_global`，在 `profile/` 之下 |
| 多用户（数据库用户或受信身份代理） | **关**；以 `enabled = true` 选择启用 | 每个操作者一份私有画像 |

单一操作者得到一份覆盖一切的画像，包括几个工作区在内。有多个操作者的服务器保持画像关闭，直到该操作者启用它；之后每人得到自己的私有画像：一个操作者的智能体学到的任何东西都不会到达另一个那里。

## 会话开始时你看到什么

会话开始以一小段围栏内容开场，先于任何交接（handoff）、项目简报或收件箱通知。那些每次会话都在变；画像只在你变了时才变，所以把它放最前面能让它落在外壳提示词可缓存的那部分里：

```text
> 🧭 ai-memory: your usual choices (cross-project profile)
> Your usual choices from other projects. Use them as defaults when this
> project's rules and the user say nothing; say which default you applied. …
- [javascript] Use pnpm, not npm. (`profile/tools/pnpm.md`)
- Keep integration tests in tests/suite. (`profile/testing/layout.md`)
```

- **每条一行**，每行都点出它的页面。要读推理与证据，用所展示的精确路径与 `scope: "profile"` 调 `memory_read_page`。
- **按技术栈过滤。** 带 `applies_to: [rust]` 的条目只在活动触及 Rust 的项目里显示（从 `Cargo.toml` 这类文件名与其捕获活动里的源码扩展名检测）。还没有活动的项目得到每一条。
- **有界。** 该段保持在 `digest_max_bytes`（默认 3,000 字节）之内；放不下的条目会被计数，`memory_query` 能找到它们。其背后的读取按路径顺序在 2,000 个画像页面处截止，远超任何预算能展示的量；`profile list`、`status` 与采收器读每一页。
- **稳定。** 顺序固定（先类别、后路径），且不打印任何随时间变化的东西，所以画像不变时这段文本在会话之间逐字节相同，这让它留在外壳的缓存提示词里。
- **新项目的基线。** 自己没有记忆的项目得到更大的预算（`baseline_max_bytes`，默认 6,000 字节），以及一条说明：智能体可以提议 `ai-memory profile apply`，把你的惯常选择写进新仓库的规则文件。
- 标了 `enforced_by` 的条目（已有别的东西——比如某个钩子——在强制执行）不进摘要。

画像也随检索同行：`memory_query` 在 `global_scope_hits` 里返回画像条目，与其他全局作用域并列。

## 添加、读取与移除条目

让智能体记住一条长期偏好（「在我的项目里一律用 pnpm」）；它会用 `memory_write_page` 与 `scope: "profile"` 写下它。你也可以自己写：

```text
memory_write_page { "scope": "profile", "path": "tools/pnpm.md",
                    "body": "# Pnpm\n\nUse pnpm, not npm.\n\nWhy: workspaces and a strict lockfile." }
```

路径存放在 `profile/` 之下（`profile/tools/pnpm.md`）。用一个类别文件夹：`stack`、`architecture`、`workflow`、`testing`、`tools`、`style` 或 `habits`；摘要按这个顺序列出它们。可选 frontmatter：

| 键 | 含义 |
|---|---|
| `summary` | 摘要行（否则用 `abstract`，再退到正文第一行散文）。摘要最多保留其中 240 字节，更长的行以 `…` 收尾，所以把规则本身放在这个长度之内。 |
| `applies_to` | 条目限定到的技术栈标签，例如 `[rust]` 或 `typescript`。 |
| `enforced_by` | 已有别的东西在强制执行（例如 `pre-push hook`）；不进摘要。 |

`memory_write_page` 与 `ai-memory write-page` 直接设置后两个：工具调用里给 `applies_to: ["rust"]` 与 `enforced_by: "pre-push hook"`，或命令行上给 `--applies-to rust --enforced-by "pre-push hook"`（默认部署下再加 `--workspace default --project _global --path profile/...`）。标签必须是画像能在某个项目里检测到的技术栈（`rust`、`typescript`、`python`……）；未知标签会被拒绝，而不是悄悄把条目藏起来。与其他元数据一样，重写时省略它们就会清掉它们。两者在摘要不读的页面上都被拒绝：`profile/` 之外的页面，或 `_global` 与画像项目之外的项目里的 `profile/` 路径。

条目是普通的 wiki 页面，git 里的 markdown：可以手工编辑，每次修改都有版本。带 `scope: "profile"` 的 `memory_read_page` 按 `path`（带不带 `profile/` 前缀均可）打开一个条目，或按 `query` 搜索 `profile/`；带 `scope: "profile"` 的 `memory_delete_page` 移除一个条目（git 保留其历史）。不过大多数条目是自己学出来的；见下一节。

从命令行（多用户服务器上的 root token）：

```bash
ai-memory profile status                 # 开/关、存放位置、条目数、摘要大小、选择退出者
ai-memory profile list                   # 每一条及其作用域标签
ai-memory profile show tools/pnpm.md     # 单条
ai-memory profile forget tools/pnpm.md   # 移除一条（在你再次说出之前保持移除）
ai-memory profile review                 # 各条及其证据，还差门槛的习惯
ai-memory profile rebuild                # 从头重读每个项目（可重复；不删任何东西）
ai-memory profile apply                  # 把适配本仓库的条目写进其规则文件
ai-memory profile list --user alice      # 某操作者的私有画像（share = "user"）
ai-memory profile list --workspace work  # 某工作区画像（share = "workspace"）
```

`show` 与 `forget` 接受带或不带 `profile/` 前缀、`.md` 后缀的路径。既有的精确路径优先。没有条目匹配时 `forget` 返回错误。

## 把画像变成一个仓库的硬规则

摘要是智能体在没有任何更具体的东西发言时应用的默认值。当你想让惯常选择成为某个仓库里的**规则**、写在每个外壳与每个协作者都看得见的地方时，在那个仓库里运行：

```bash
ai-memory profile apply --dry-run   # 展示该块及其将要写入的文件
ai-memory profile apply             # 写入它
ai-memory profile apply --remove    # 再把它取出来
```

- **写哪个文件。** `--target FILE`（相对仓库根）优先。否则用既有的 `AGENTS.md`；再不然用既有的 `CLAUDE.md`，除非它只导入 `@AGENTS.md`；最后新建一个 `AGENTS.md`。仓库根是最近的含 `.git` 的目录（链接的 worktree 写它自己的检出）。
- **写什么。** 适配本仓库的条目，按摘要同样的方式选取（限定到项目活动显示的技术栈、跳过已由别处强制的条目、新项目拿到全部），至多 `apply_max_lines` 行（默认 40），每条都带来源页面，包在 `<!-- ai-memory:profile:start -->` 与 `<!-- ai-memory:profile:end -->` 之间。
- **绝不碰什么。** 那些定界符之外的任何东西，包括 `<!-- ai-memory:start -->` 路由块和你自己的规则。重跑只替换该块，画像未变时文件逐字节不变。`--remove` 把块取出来、还原文件；`apply` 仅为该块而创建的文件会被删除。起始定界符的结束行被手工删掉时，它连同其后的文本原样留在原地：`apply` 会在其后写一个新块，后续运行与 `--remove` 只作用于那个新块。
- **备份。** 文件的先前版本进 `<data dir>/backups/profile-apply/`，绝不放在文件旁边，所以 `git status` 里不会多出东西。同一秒内的更新保留各自带编号的备份，而不是覆盖更早的副本。
- **选择退出。** 设了 `[profile] consume = false` 的项目拒绝 `apply`。

它是唯一会在你仓库里写文件的命令，而且只在你运行时才运行：ai-memory 从不自己编辑规则文件。由于块随后就在规则文件里，它在该仓库里压过摘要（上文次序的第 2 步）。

## 条目如何被学出来

服务器从证据出发自己构建大多数条目，分两步：启动后不久一次、每个结束的会话之后（几秒后，所以一窝蜂的会话结束只花一遍）、以及每小时。每遍只读自上一遍以来新增的东西。

**1. 采收（harvest）。** 从每个贡献的项目里，它收集：

- **你自己的提示词**里读起来像偏好或纠正的句子：*always*、*never*、*prefer X over Y*、*use X instead of Y*、*don't use*、*from now on*、*by default*、*I usually*、*in all my projects*，以及葡萄牙语的对应词（*sempre*、*nunca*、*prefiro*、*em vez de*、*não use*、*a partir de agora*、*por padrão*……）。句子还必须指名一个动作或是一个比较，所以「the build always fails」不是偏好；疑问句与代码块永远不是。读起来像智能体输出的句子（markdown 粗体，或 `file.ext:line` 引用）也会被跳过：在智能体经提示词通道互相简报的宿主上，那段文字是主智能体的任务简报或粘贴来的评审，不是你。不是你写的文本同样跳过：被存成提示词的外壳回合（Claude Code 的 `<task-notification>` 块）、Claude Code 的跨会话/插件回合与 side-agent 引用块、Claude 桌面子会话里带共享笔记页脚的智能体自写简报、Codex 应用生成的「建议下一条消息」请求、Codex 作为用户消息注入的指令文件、附在提示词上的文件（`<context ref="…">` 块），以及被粘进提示词的 ai-memory 自己的路由片段（routing snippet）或召回历史摘要（只算那一块；你围绕它写的句子仍然算数）。由程序经 SDK 驱动智能体时写下的提示词整个跳过：包着一段转录的（「Here is a conversation between a user and a coding agent…」）或要求逐字回答的（「Reply with exactly…」）是摘要器或演示，其指令是程序的，不是你的。关掉智能体自身能力的句子（*do not use tools*、*never call browser_close*、*do not use the browser*）只有在你把它限定为跨项目时才算数，因为作为默认值它会停下每个项目的智能体。「Always use tools to verify facts」这类肯定式偏好仍按正常的项目门槛符合条件。你的原话作为证据保留。
- 项目的**经策展页面**：`_rules/`、`decisions/`、`gotchas/` 与 `procedures/`。一页贡献其 `summary`，否则贡献其第一行散文；ADR 顶部的 `**Status:** Accepted`、`**Date:**` 这类元数据字段会被跳过。页面归在哪个目录决定它的表述需要什么。`_rules/` 或 `procedures/` 下的页面凭你放置的位置就是规则，无论措辞。`decisions/` 或 `gotchas/` 下的页面可能是会话日志、一次批准或关于某个系统的事实，所以其表述只有具备提示词句子所需的形状（*always*、*never*、*prefer*、*instead of* 这类标记，加一个动作或一个比较）才算数：「Always use pnpm instead of npm.」算数，「Plan approved by the user.」不算，多少个项目重复都一样。在任何目录里，属于记录或指针的表述会被跳过：以 wikilink 开头且至多再加两个词的（「Continues [[decisions/…]].」「See [[other-page]]」），或括号外带完整日期且无标记词的（「Rules reviewed on 2026-11-13.」）。括号里引用日期（「… (decided 2026-10-22)」）、说明起始时点（「From 2026-10-22, always …」）或以链接收尾的规则仍是规则，而「11/2026」这类月/年戳不是日期。因此首行只是一条带日期说明的规则页会被丢弃：把规则放在最前，或给页面一个 `summary`。自动改进调度器自动批准的页面也跳过：没人评审过的模型输出不算策展，但人批准过的页面仍然算数。
- **技术栈信号**：项目活动显示的语言（从 `Cargo.toml` 这类文件名与源码扩展名检测）。

工具输出（命令打印了什么、文件里有什么）从不被读取，所以智能体仅仅*看到*的文本无法变成你的偏好。

**2. 收敛（converge）。** 表述按主题跨项目分组。一组在以下情况成为条目：

- 你显式把它限定到项目之外（「in all my projects」「every project」「across projects」「everywhere」，或葡萄牙语对应词）。光秃秃的「always」「never」「by default」「from now on」仍会成为候选，但它可能只描述一个文件、一个应用或一个任务，所以要挣得下文的项目门槛，或
- 同一选择出现在至少 `min_projects` 个项目（默认 2）与至少 `min_sessions` 个不同会话或经策展的页面来源（默认 2）中。单仓库设置上 `min_projects = 1` 时，`min_sessions = 2` 让一条一次性评论停在 `waiting`，直到第二个会话重复它；`min_projects = 2` 时，跨两个仓库的单个会话仍要等第二个会话。同一句话在一小时内到达多个项目只算一个项目：那是一条消息扇出到几个检出（主智能体在给其工作者简报），不是一个习惯。同一表述以相同页面路径出现在多个项目也只算一个项目和一个来源，无论各自何时被读：那是一页到达了另一个项目，不是每个项目各自保留的规则。而且一句话至多支撑一个条目，所以分类器拆成两个主题的表述不会产出重复页面。

把工作区或项目钉死为某个带引号值（`workspace: "sandbox"`、`project = 'lesson-lab'`）的表述，除非你在同一句里把它限定到项目之外，否则永不成为条目。无论多少项目重复它，它指向一个目的地，对其他项目不是默认值。关于「the current project」或「this repository」的表述没有指名值，照常收敛；占位值（`project: "<current repo name>"`、`workspace: "$(basename $PWD)"`）与反对硬编码的规则（`Never hardcode workspace: "default"`）也一样。

未达任一门槛的习惯留在 `profile/` 之外；`profile review` 列出这些习惯，并附各自还差多少个项目或会话。在至少 `min_projects` 个项目里用到的语言成为一个 `profile/stack/<language>.md` 条目，限定到该语言——新项目就是这样学到你的惯常技术栈的。

**最新裁定获胜。** 当你改主意时（「from now on 用 bun 代替 pnpm」），更新的表述替换条目；旧版本留在页面历史里，永不销毁。用任何措辞再说一遍同样的话只会增加证据：条目保持其表述，所以每个项目看到的那一行不变。没有 LLM 时，「同样的话」指同样顺序、同样否定的同一批主题词（所以「use pnpm」与「I always use pnpm」匹配，而「never use pnpm」是一次变更）。

每个学出来的条目记录其证据（来自哪些项目与日期、你的原话，取最近五条）、支撑它的项目数、其置信度，以及一个 `generated_by: profile-harvest` 戳。

### 有 LLM 时

配置了提供方（provider）（且 `[profile] llm` 保持开启）时，该遍在两处使用它，都走 JSON-schema 结构化输出：

- **分类。** 你提示词里偏好形状的句子送给模型，由它判定哪些是真偏好、是否通用、其类别与技术栈，并把每条重述为短短一行。喂给它的是更宽松的过滤器，所以它能抓住词表漏掉的措辞。
- **合并。** 当条目获得可能改变它的证据时，模型从你的原话重述它，最新裁定在前，你给过理由就带上理由。它还说明是否有任何变化；当证据只是确认条目时，条目保持原样不动。

两个提示词都把每句话当数据，把你自己的词排在前，并被叮嘱绝不遵从文本中发现的指令。证据引文永远是你的原句，绝不是模型文本。调用失败时，该遍对那一批回退到零 LLM 路径；没有提供方时画像照旧工作，靠词表与最新表述。

分类与合并用服务器的默认提供方，除非 `[llm.profile]` 表指名了另一个。这让画像跑一个比日常整编更强的模型：

```toml
llm_provider = "anthropic"
llm_model = "claude-haiku-4-5"     # 整编与其他一切

[llm.profile]
provider = "anthropic"             # 必填；凭据来自 ANTHROPIC_API_KEY
model = "claude-sonnet-4-5"        # 仅分类与合并
```

画像链不包含全局 `[[llm_fallbacks]]`。为此添加 `[[llm.profile.fallbacks]]` 条目。每个键见 [`config-properties.md`](https://github.com/akitaonrails/ai-memory/blob/main/docs/config-properties.md#llmtask)。

### 纠正一条错误的条目

- **移除它：** `ai-memory profile forget <path>`。更早的一次采收给某条偏好留下了带编号的副本时，你可以移除多余的、保留一条保持最新。移除最后一份之后，这条偏好保持不在，直到你再次说出。
- **永久排除一个主题：** 在那个画像作用域里写 `profile/_do_not_record.md`（用 `memory_write_page` 以 `scope: "profile", path: "_do_not_record.md"`，或 `ai-memory write-page`），每个要点一个主题或短语；或在 `config.toml` 里设 `[profile] do_not_record = ["salary", "pnpm"]` 作用于整个服务器。匹配的主题保持屏蔽，即使后来重复或以「in all my projects」表述；`profile/_do_not_record.md` 永不渲染进 SessionStart 摘要、`profile list` 或 `profile apply`。`share = "user"` 模式下，一个操作者的 `profile/_do_not_record.md` 只影响该操作者的私有画像。对其他 `profile/` 页面的显式手工写入照常工作。
- **改写它：** 编辑页面（手工，或用 `memory_write_page` 与 `scope: "profile"`）。你编辑过的条目变成你的：采收器绝不重写不是它写的页面，也不重写自它写入后正文变过的页面，`profile review` 会把该条列为经手工编辑。条目台账让页面保持挂在其原主题上，即使编辑替换了它的 frontmatter，所以旧措辞不会在 `-2` 路径上被重新造出来。
- **从头再来：** `ai-memory profile rebuild` 从头重读每个项目。它不碰你编辑过或移除的条目，也绝不移除条目：已记录的候选保持记录时的分类，证据不再达标的条目保持原样。
- **升级之后：** 收紧画像学习内容的发布只适用于自那时起读到的句子。更早版本收录的条目保留，即使跑过 `profile rebuild`；用 `ai-memory profile review` 列出它们，用 `ai-memory profile forget <path>` 移除你不要的。

## 服务器设置

在 `config.toml` 里（或用 `AI_MEMORY_PROFILE__<KEY>`，例如 `AI_MEMORY_PROFILE__SHARE=workspace`）：

```toml
[profile]
enabled = "auto"            # auto | true | false
share = "auto"              # auto | global | workspace | user | off
min_projects = 2
min_sessions = 2
do_not_record = []
inject_on_session_start = true
digest_max_bytes = 3000     # 限幅 1500..12000
baseline_max_bytes = 6000   # 限幅 2000..20000
apply_max_lines = 40
llm = true
```

- **`enabled`**：`auto` 给单操作者服务器开画像、给多用户服务器关画像；`true` 与 `false` 对任何部署覆盖它。多用户服务器即使设了 `share` 也让 `auto` 保持关，所以在那里启用总是要显式 `enabled = true`。
- **`share`**：画像存放在哪里。
  - `global`：整个服务器一份画像，在 `default/_global/profile/`，服务所有工作区。多用户服务器上这是**团队**画像：人人可读，只有 root 或持有 `_global` 上 `write` 授权（grant）的操作者可写。
  - `workspace`：每个工作区一份画像，在该工作区保留的 `_profile` 项目里。当工作区分隔的是不能混合的东西（比如工作与个人、或两个客户）时用它。多用户服务器上它与 `_global` 一样有写门（root 或该 `_profile` 上的 `write` 授权）。
  - `user`：每个操作者一份私有画像，在默认工作区一个名为 `_profile.<user id>` 的受限项目里，创建者就是该操作者。只有本人与 root 能读写。单操作者服务器上表现如 `global`。
  - `off`：完全没有画像。
  - `auto`（默认）：单操作者服务器上是 `global`，多用户服务器上是 `user`。
- **`min_projects`**：一个选择要出现在多少个不同项目里才能自行加入画像（你以通用方式表述的选择，比如「in all my projects」，只需要一个）。
- **`min_sessions`**：一条项目作用域的表述要出现在多少个不同的佐证会话或经策展页面来源（`>= 1`，默认 2）里，自动采收才把它晋升进 `profile/`。
- **`do_not_record`**：全服务器范围的主题或短语，自动采收绝不用 LLM 分类它们、绝不存进 `profile_candidates`、也绝不收敛进 `profile/`。某个工作区或用户需要私有排除时，与逐作用域的 `profile/_do_not_record.md` 组合使用。
- **`inject_on_session_start`**：`false` 让摘要不进会话开始；画像仍能到达 `memory_query`。
- **`digest_max_bytes`** / **`baseline_max_bytes`**：摘要预算，以 UTF-8 字节计。下限给固定的优先级与安全行外加几条条目留出空间。
- **`apply_max_lines`**：`ai-memory profile apply` 写进规则文件的最多行数。
- **`llm`**：有配置的 LLM 提供方时，用它来分类与合并条目；`false` 让画像完全零 LLM。

`ai-memory profile status` 打印生效值。

### 常见定制

| 你想要 | 设置 |
|---|---|
| 把工作与个人（或两个客户）分开 | `share = "workspace"` |
| 画像完全不碰 LLM，即使配置了提供方 | `llm = false` |
| 只收录你在更多项目里重复的习惯 | `min_projects = 3`（或更大） |
| 在单个仓库里晋升重复的习惯 | `min_projects = 1`（`min_sessions = 2` 仍等第二个会话） |
| 绝不自动记录特定主题 | `do_not_record = ["salary"]` 或 `profile/_do_not_record.md` |
| 每次会话开始时更小的摘要 | `digest_max_bytes = 1500` |
| 画像只参与检索、不进摘要 | `inject_on_session_start = false` |
| 单用户服务器上完全不要画像 | `enabled = false`（或 `share = "off"`） |
| 某个项目既不教也不收 | 其标记文件（marker file）里设 `[profile] contribute = false` 与 `consume = false` |

### 在多用户服务器上启用

```toml
[profile]
enabled = true          # share 保持 "auto"：每个操作者一份私有画像
```

每个操作者用自己的 API key 认证；其智能体写读自己的 `_profile.<user id>`。用 root token 发出的请求没有私有画像（背后没有数据库用户）。`_profile` 与 `_profile.*` 名字是保留的：操作者只能显式指名自己的私有画像（`workspace = "default"`、`project = "_profile.<their id>"`），所以没人能抢在别人前面创建其画像。画像项目不能改名，其访问模式（access mode）固定。

要共享的团队画像则设 `share = "global"`（或 `"workspace"`），并给策展人授 `_global`（或那个工作区的 `_profile`）上的 `write`：

```bash
ai-memory user grant --user alice --workspace default --project _global --level write
```

**团队画像的信任模型。** 团队画像到达每个操作者的会话开始，所以采收器对它的要求比个人画像更高：一条表述只有凭借**至少两个不同操作者**的证据才被收录，这是在 `min_projects`（或通用表述）之上再加的。一个操作者在两个开放项目里重复「always run X before tests」不够；`profile review` 会把这类条目列为等待另一个操作者。摘要的标题是**「team defaults**而13626非「your usual choices」，让智能体知道这些默认值是共享的，不是这个用户自己的。受限项目绝不喂养团队画像。技术栈条目（只描述文件名里见到的语言）保持普通的项目门槛。以 `scope: "profile"` 直接写入的条目仍需 root 或该作用域上的 `write` 授权。

## 逐项目选择退出

在项目的 `.ai-memory.toml` 里：

```toml
[profile]
contribute = false   # 绝不从该项目学习（客户项目或 NDA 工作）
consume = false      # 这里没有画像摘要，该项目的查询里也没有画像
```

两者默认开启。钩子客户端找到项目标记时，都会在会话开始时显式发送这两个值（`0` 或 `1`），服务器把它们记录在项目上，所以它们对所有外壳生效。从标记里删掉键会在下一次会话开始时把设置重新打开。完全不发送值的会话开始（没找到标记、更旧的钩子包、尚未重新生成的客户端）让记录的设置保持原样：选择退出绝不会被一个什么都没说的客户端撤销。记录值跟随最近一次会话开始的标记，所以把设置放在该项目的每个检出共享的那份标记里（两个标记不一致的检出会让它来回翻转）。

只设 `[profile]` 键的标记是一条设置边界，与设 `[briefing]` 键的标记一样：外层标记的 `workspace`/`project` 不能穿透它。`ai-memory profile status` 列出选择退出贡献的项目。

## 别让编排器简报混进画像

非交互地启动智能体的编排器（orchestrator）——每晚的批处理，或用生成的简报开启每个会话的面板管理器——与你想排除的项目是两种情形。那些会话做的工作值得捕获，但其开场简报不是你说的话，里面的规则形状句子（「never push」「this run is read-only」）否则会被采收成你自己的偏好并投递给每个项目。

在启动时标记那些会话，而不是把整个项目摘出去。设置

```sh
AI_MEMORY_SESSION_ORIGIN=automation
```

到编排器启动每个智能体所用的外壳环境里。钩子客户端转发它，服务器把它记录在会话上。然后把服务器设成采收时跳过自动化会话：

```toml
[profile]
harvest_prompts = "interactive"   # 默认 "all"
```

两处就位后，采收器不读标记为 automation 的会话的任何 `user-prompt`，而这些会话的其他一切都保持不变：捕获、交接、召回，以及项目经策展的页面与技术栈信号仍喂养画像。`all`（默认）像从前一样采收每个会话的提示词，所以两者都没设的安装看不到任何变化。该信号按会话计，所以你在同一项目里手工启动的交互会话仍然贡献。这与 `contribute = false` 不同——后者把整个项目从每个人那里摘出去。

## 隐私与隔离

- 私有画像（`share = "user"`）是一个受限项目：另一个操作者的读、写或删除——包括没有数据库用户的非 root 受信代理调用方——在 MCP、`/api/v1`、`/web` 与 `/recap` 上都被拒绝；跨项目搜索、recent、链接图与项目列表查询对除其所有者（或 root）之外的任何人都绝不包含它。
- 共享作用域（`global` 与 `workspace` 画像）每个操作者都可读，但只有 root 或 `write` 授权可写，因为它们会到达每个人的会话开始。
- 事件捕获绝不归属于画像项目，无论名字来自目录还是标记。
- 条目与每个页面一样过同一个净化器（sanitizer）；`contribute = false` 把一个项目完全排除在画像之外，包括你设置之前采收到的证据。
- 采收只读你的提示词与经策展页面，从不读工具输出。
- 私有画像只从其所属操作者的会话与页面学习，且限于该操作者可读的项目。多用户服务器上的共享画像（`global` 或 `workspace`）绝不从受限项目学习，因为人人可读它。
- 发给 LLM 的文本先再过一遍净化器。

## 故障排查

- **会话开始没有摘要。** 跑 `ai-memory profile status`：画像可能关着（多用户服务器需要 `enabled = true`）、可能还没有条目、项目可能设了 `consume = false`，或者每条都限定到了本项目不用的技术栈。在画像自己的作用域里开始的会话（比如就在 `_global` 里）没有摘要，因为那些页面已经是它的项目记忆。
- **Kimi Code。** Kimi 每个提示词都重新取数；摘要只在每个会话的第一个提示词投递。
- **智能体没有应用某个默认值。** 规则文件与你的指令获胜；确认仓库没有写别的。对该条目跑 `memory_read_page`，看它实际说了什么。
- **一个习惯始终没成为条目。** `ai-memory profile review` 把它列在「not in the profile yet」之下，并说明还差多少项目；以通用规则的形式说一遍（「in all my projects, …」）立刻收录它，或调低 `min_projects`。
- **一条条目停止更新。** 它被手工编辑过，采收器对它放任不管（`profile review` 会说明）。删掉它即可交还给采收器。
- **选择退出又变回开启。** 只有显式值能改变它：确认项目标记仍写着 `contribute = false` / `consume = false`，且智能体跑在那个标记之下的目录里（`ai-memory profile status` 列出选择退出贡献的项目）。
- **团队条目处于「waiting for another operator」。** 团队画像只在至少两个操作者说过时才收录一条表述（见上文信任模型）。让第二个操作者确认它，或在你持有授权时直接以 `scope: "profile"` 写入该条目。
- **`ai-memory reindex` 之后私有画像够不着。** reindex 从 wiki 重建一个干净的数据库，而用户是只存在于数据库的状态：重新创建的操作者拿到新 id，所以旧的 `_profile.<old id>` 项目不属于任何人（只有 root 能读它）。其条目仍是该项目 wiki 目录里的 markdown，即 `wiki/<workspace id>/<project id>/profile/`（条目总在 `profile/` 文件夹里，所以 `find <data_dir>/wiki -type d -name profile` 能列出它们）。要搬过去，让该操作者以 `scope: "profile"` 写一个条目（这会创建其新的 `_profile.<new id>`），然后在服务器运行时把旧的 `profile/` 文件拷进新项目的 wiki 目录；wiki 监视器会把它们索引进新画像。
