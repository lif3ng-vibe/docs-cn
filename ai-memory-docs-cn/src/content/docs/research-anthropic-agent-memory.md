---
title: "Anthropic「智能体记忆的组成要素」调研报告"
description: "对 Anthropic 文章《The components of agent memory》的完整调研：其记忆层级与做梦（dreaming）评测、Claude Code 官方原生记忆模型、本仓库记录的对照审计，以及层级到 ai-memory 的映射。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/research-anthropic-agent-memory.md"
---


> 主要来源：Anthropic，《The components of agent memory》，作者 Lance Martin，发布于 2026-11-06，<https://www.anthropic.com/research/components-of-agent-memory>。2026-11-14 完整读过，包括插图数据——它们在插图的替代文字（alt text）里、不在正文中。关于 Claude Code 自身的记忆，该报告使用文章所链接的官方页面 <https://code.claude.com/docs/en/memory>，同日以 markdown 抓取（`/docs/en/memory.md`）；读过其中关于 CLAUDE.md 加载、imports、AGENTS.md、auto memory、`/memory` 与故障排查的章节。该页面未显示最后更新日期。§2 里的两个 Managed Agents 页面也以同样方式抓取。
>
> 范围：§1 文章说了什么，§2 依官方文档而论的 Claude Code 原生记忆，§3 对本仓库所记录内容的审计，§4 把文章的记忆层级映射到 ai-memory，§5 留待日后评审的开放设计问题，§6 资料来源。这里没有任何内容构成设计决策。

## 1. 文章说了什么

### 定义与范围

文章把智能体记忆定义为 Claude 从经验（与用户的交互和被指派的任务）中获得、并在会话之间保留下来的知识，作为它日后可以读取的上下文。三样东西不在范围内：权重变化、单次对话内的上下文内学习（in-context learning），以及压缩（compaction）——文章把它描述为 Claude 的摘要取代较早的回合，让工作得以在新的上下文窗口里继续。

它的框架是人类记忆的类比。海马体快速捕获经验，睡眠与休息期间的离线重放把它们中的一部分整编为长期知识。对智能体而言，转录（transcripts）扮演捕获的角色，而对它们做的一次离线反思环节——称为**做梦**（dreaming）——扮演整编的角色。文章把 Letta 与 UC Berkeley 的 sleep-time compute 论文（arXiv:2504.13171）当作这一思路的先例。

### 记忆层级

图 1 在一次会话与下一次会话之间画了四层，自底向上：

1. **转录**（transcripts）：一份可检索的事件日志。
2. **记忆笔记**（memory notes）：Claude 在会话期间写下的显著观察（observation），要么在会话日志里打标签，要么写进一个存储，比如一个笔记文件夹。
3. **记忆表征**（memory representations）：例如一个 wiki，即 Claude 就某一主题撰写并维护、彼此链接的页面。文章在这里链接了 Karpathy 的 LLM-wiki gist——正是本项目实现的同一模式（见 [`research-karpathy-llm-wiki.md`](/research-karpathy-llm-wiki/)）。
4. **注入上下文**（injected context）：每次会话都会加载的内容。

做梦读取转录并把内容向上移动到每一层，也在相邻的上层之间双向移动。文章其余部分是一组评测——那张图里的每条箭头一个评测。

### 按组件分列的发现

所有评测都用 Anthropic 自己的外壳（harness）、模型与语料。文章点名的有：为 CL-Bench 跑分与 Mt. Moon 做梦跑分使用带持久化记忆目录的 Claude Managed Agents。方括号里的数字来自插图替代文字。

**记忆即预测**（CL-Bench 1.0 数据库任务）：把一条规则写下来，就是预测它还会再次重要。每个问题都在全新会话里运行，只带着一份延续下来的持久化记忆目录。模型各代在学习闭环是否闭合上表现不同（记录失败、形成理论、测试它们、保留一条经过验证的规则）。Sonnet 4.6 把未经测试的猜测散落在各个文件里。Opus 4.7 整编成一份参考并把已核实的事实打了标记。Sonnet 5 把分级的答案标为已确认并写下更正。Opus 5 第一个闭合了闭环：条目里有一条规则、支持它的证据、以及对陷阱的警告。Opus 5.5 与 Sonnet 5.5 也都闭合了。[平均奖励，无状态 vs 记忆存储：Opus 5.5 0.655 → 0.838；Sonnet 5.5 0.644 → 0.833；Opus 5 0.564 → 0.828；Opus 4.7 0.383 → 0.700；Sonnet 5 0.306 → 0.610；Sonnet 4.6 0.330 → 0.364。]

**显著度**（Pokémon Red，约 10,000 步）：Sonnet 3.7 几乎保存了一切：225 个文件夹里的 413 个文件、一枚徽章，还一度花 17 步创建 6 个文件又删掉 9 个文件而没有任何游戏动作。Fable 5 保存了两个文件夹里的 9 个文件外加一个顶层 `global.md`（10 个文件、约 43K 字符，对照 Sonnet 3.7 的约 978K），并赢得了四枚徽章。文章得出的教训：环境每回合都展示的东西是冗余、不值得存的，而策略、计划与经过测试的规则只有智能体写下来才存在。Fable 5 的 `global.md` 起到了仪表盘的作用（当前目标、计划、它自己使用记忆的规则）。Opus 5.5 维护了一个小而不断重写的「目标与下一步」文件夹，并通关了游戏。

**转向**（steering）：告诉 Claude 记忆是干什么用的，比告诉它怎么用更有效。在 CL-Bench 上，只说存在一个记忆文件夹，对 Opus 4.7 与 Opus 5 就已足够。一条固定规则「只记录失败」抹掉了它们的大部分增益 [记忆增益变化：Opus 5 −0.234，Opus 4.7 −0.150，Sonnet 4.6 −0.020]。转向对较老的模型帮助最大：提示 Sonnet 4.6 先读记忆、再测试它的理论，几乎把它的分数翻倍 [0.364 → 0.641]。Sonnet 5 每 10 次里有 9 次在无人提示的情况下先读记忆，Sonnet 4.6 则不到一半。对前沿模型，Anthropic 的默认指引是：当有人要求、或某件事明显值得记住时创建笔记，其余交给模型自行判断。

**做梦对照转录修正笔记**（Mt. Moon）：会话里写下的笔记从一开始就可能是错的，也可能漂移，而后来的会话读到它并信了它。一条错误的笔记把一个地标放到了洞穴的错误一侧。带着原始笔记，智能体三次从单向岩壁上摔下去，说它会停止打转，被外壳（harness）告知继续，然后回退了一个城镇。做梦环节对照会话转录——它充当真值来源（ground truth）——检查了这条笔记并重写了它。[修正后的运行在第 1,935 个动作（共 3,000 个）到达 Cerulean City。原始记忆运行与无记忆运行都没到达。]

**做梦构建表征**（wiki）：在一个约 350,000 个内部文件（约 420M token）的 Stainless 语料与 25 个问题上，Opus 5 智能体在 128 个做梦会话里构建了一个互相链接的 wiki，由一份共享日志协调：探索文件、撰写或修正页面、合并重复、对照来源核查主张。仅用 wiki 的回答在评分标准里的占比从 13% 升到 48%。wiki 加检索从 54% 升到 61%，对照单独检索持平的 53%，并且每个问题省下约 20,000 token。[示例 wiki 从 103 个页面、766 条链接长到 222 个页面、12,893 条链接。图表 x 轴以做梦 token 标注（2M 到 128M），而正文说的是会话。]

**wiki 在哪里有用、在哪里没用**（merger 问题，Harvey LAB）：一组单独的 24 个 merger 问题放在 LAB 简报任务旁边。在这组问题上——超过一半需要多份文档、许多需要判断或计算——wiki 得分 87%，对照单独检索在这些条目上的 73%。在一个大多数评分标准都落在单份文档里的任务上，wiki 没有显示出明显增益。在另一个任务上，wiki 长得比它的来源还大 [10 份文档、115 KB → 68 个页面、255 条链接、203 KB、1.77 倍，有些页面没有链接]。文章把那个 wiki 比作博尔赫斯《论科学的精确性》里那张画得跟帝国一样大的地图。

**晋升到注入上下文**：做梦可以把笔记浮到最上层，让外壳在每次会话开始时加载它们，于是 Claude 无需检索、也不必知道有东西可检索。文章说这一步必须谨慎：注入的笔记消耗 token，一条错误的笔记会到达每一个会话，而加载一条笔记并不保证 Claude 会照着行动（它引用了 Claude Code 文档的警告：更长的指令文件会降低依从度）。做梦在这一层的大部分工作因此是把这一层保持得小：把细节向下移动、留下链接。

**目标导向的做梦**（合同条款）：几个智能体并发地写同一份共享的 `provisions.md` 并互相覆盖：57 条评分事实里 41 条幸存（72%）。一个反思循环重写了构建指令：每个合同一页、每页一个写手、条款逐字引用。之后 57 条里 57 条幸存。

**跨会话补缺**：一个会话只能看到自己的上下文。第二个做梦环节发现了九条指向一个不存在页面的链接，把它们重新指向同一份文档的既有页面，并新增三个页面（包括一个索引）[38 条条目与 225 条链接 → 41 与 278]。

### 文章留下的开放问题

- **何时写入**：会话内写入在源头捕获显著度（salience），但会从任务上分走注意力。做梦把创建挪到后台，但它的产出不能马上可用。
- **保持记忆新鲜**：做梦能修正错误或漂移的笔记，但消耗算力，所以持续核查每一条记忆可能不现实。文章建议把做梦聚焦在可能变化的信息上，或按记忆被访问的频率调整它的节奏。
- **转录检索作为地基**，wiki 之类的表征叠在其上。表征需要算力来保持自身免于累积的错误与幻觉。

### 文章对 Claude Code 的专门论述

文章对 Claude Code 提出两点主张。auto memory 以同样的方式保持其注入层的小体积，由 Claude 在会话期间维护它，且只加载 `MEMORY.md` 的前 200 行或 25 KB——其页眉充当一份「Claude 知道什么、到哪里找」的索引。Claude Code 文档警告更长的指令文件会降低依从度。§2 里的其他一切来自文档页面。

## 2. Claude Code 原生记忆：官方模型

来自 <https://code.claude.com/docs/en/memory>：

- **两套系统，每个会话都加载，都是上下文而非强制配置**。CLAUDE.md 文件（由用户撰写；managed-policy、user、project 与 local 作用域；从根目录拼接至 cwd；子目录文件与按路径限定的 `.claude/rules/` 按需加载；`@` import 至多四跳；目标为每个文件 200 行以内）与 auto memory（由 Claude 撰写）。需要硬性强制时，文档指向 PreToolUse 钩子与 managed settings。
- **auto memory** 在本地会话默认开启，在自托管环境会话中默认关闭（Claude Tag 除外）。可以用 `/memory` 开关（`autoMemoryEnabled`）按项目关闭，或用 `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` 关闭。页面未指明引入版本。
- **笔记类型**：frontmatter `type` 为 `user`、`feedback`、`project` 或 `reference`。Claude 会跳过它能从代码推导出的内容、以及 CLAUDE.md 已经说了的内容，并且不会每个会话都保存点什么。显式的「记住 X」请求进入 auto memory。带 frontmatter 的写入会得到一个 `modified` ISO 8601 时间戳。
- **布局**：`~/.claude/projects/<project>/memory/` 存放一份 `MEMORY.md` 索引（每条记忆一行）外加每条记忆一个主题文件。`<project>` 从 git 仓库派生，所以 worktree 与子目录共享同一个目录；在 git 之外则用项目根。`autoMemoryDirectory`（任何设置作用域，绝对路径或 `~/`）可以搬迁它；`CLAUDE_CONFIG_DIR` 旁边的 `CLAUDE_CODE_PROJECT_DIR_NAME`（v2.1.234+）让该配置目录下的每个项目共享一个目录。
- **加载**：会话开始时加载 `MEMORY.md` 的前 200 行或 25 KB（以先到者为准）。主题文件用普通文件工具按需读取。写入之后，Claude Code 会对照两个上限检查索引，在接近上限时提醒 Claude 缩短它，超出时返回一个错误要求它重写索引——因为超过限制的内容在下一次加载时会被丢弃。
- **本地性**：限于一台机器；不跨机器或云环境共享。转录清理（`cleanupPeriodDays`）从不删除记忆文件。
- **子智能体**：主对话的 auto memory 不会加载进子智能体，fork 除外（fork 继承父级）。子智能体可以在一个单独目录里维护自己的 auto memory（子智能体的 `memory` 字段）。
- **压缩**：`/compact` 之后，项目根的 CLAUDE.md 会从磁盘重读并重新注入。嵌套的 CLAUDE.md 文件与按路径限定的规则按需重新加载。只在对话里给过的指令可能丢失。

文章所依赖的两个相关 Anthropic 平台特性，供参考（来自 <https://platform.claude.com/docs/en/managed-agents/memory> 与 <https://platform.claude.com/docs/en/managed-agents/dreams>，两者均为 beta 或 research preview）：Managed Agents 的**记忆存储**（memory store）是一组按工作区（workspace）限定作用域的文本文档，挂载在 `/mnt/memory/` 之下，带 `content_sha256` 乐观并发与每次变更一个不可变版本。一个**做梦**（dream）读取一个存储外加 1 到 100 份会话转录，写出一个*新的*存储；输入存储永不被修改，输出经评审之后被使用或丢弃。两者都服务于构建在 Managed Agents API 之上的智能体，不接入既有的编码外壳，所以它们在 [`comparison.md`](/comparison/) 的阵营表里没有一行。它们的两个机制在 ai-memory 里有对应物：哈希前置条件的写入类似 `expected_page_id`；一个写出新存储以待评审的做梦，类似做梦环节的「取代但保留来源」规则与自动改进（auto-improve）的待评审队列。

## 3. 本仓库所记录内容的审计

裁决：**确认**（与主要来源相符）**已6788更正**（在本次变更中修正）**未6805核实**（主要来源无法定夺）**一6823致**（文章没有论及该主张，但它的发现与其相符）。

清单来自在 README、`docs/` 与 `crates/` 里搜索 auto memory、`MEMORY.md`、native、built-in、harness-local memory，以及 CLAUDE.md / AGENTS.md 加载规则。发布日志与变更日志里的提及未做审计。

| 仓库里的主张 | 位置 | 裁决 | 主要来源 |
|-|-|-|-|
| auto memory 每个会话加载 `MEMORY.md` 的「前 200 行」 | `research-2026-landscape.md` §3，平台段落 | **已更正**：是前 200 行*或* 25 KB，以先到者为准；主题文件按需读取 | 文档「How it works」；文章 |
| v2.1.59 起发布即默认开启 | 同一段落；§6 引用两篇第三方博客 | **未核实**：官方页面未指明版本。保留、标注为第三方，并把官方页面加进 §6 | 文档 |
| 布局 `~/.claude/projects/<project>/memory` | §6 来源 | **确认** | 文档「Storage location」 |
| 限单机、无同步 | landscape §3；`comparison.md` 阵营表与迁移注记 | **确认** | 文档：限单机，不跨机器或云环境共享 |
| 按仓库划分作用域 | 同上 | **确认**：按 git 仓库为键，跨 worktree 与子目录共享 | 文档 |
| 单智能体 | 同上 | **确认**，但有一个细节：没有任何东西到达另一个外壳，子智能体也拿不到主记忆（fork 例外；子智能体可以另存一份） | 文档「How it works」 |
| 「除读文件外没有搜索」 | landscape §3 | **确认**：主题文件用标准文件工具按需读取；文档没有描述任何搜索索引 | 文档 |
| 「每台笔记本一份 `MEMORY.md`」 | `comparison.md`「Coming from Claude Code's built-in memory」；`README.md` 对比表 | 两处均**已更正**：一份索引文件外加带类型的主题文件，按仓库划分、限单机 | 文档 |
| 「真检索」作为差异点；「出色的零配置单外壳记忆」 | `competitive-parity.md` 裁决行；landscape 2026-10-18 增量 | **确认** | 文档 |
| auto memory 「脱离且静默」地运行，像自动补跑（backfill）一样 | `design-boot-backfill.md`，两处 | **已更正**（移除了该比较）：auto memory 在会话内写入，UI 显示「Saved N memories」/「Recalled N memories」 | 文档「How it works」 |
| Claude Code 2.1.277+ 只在 cwd 或上层不存在 `CLAUDE.md`、`.claude/CLAUDE.md` 或 `CLAUDE.local.md` 时才读 `AGENTS.md`；裸 `@AGENTS.md` import 覆盖更老版本、被禁用的内置插件、`claude-md` 设置与个人的 `CLAUDE.local.md` | `AGENTS.md` 路由块；`ai_memory_core` 路由片段（routing snippet） | **确认** | 文档「AGENTS.md」 |
| `doctor` 按仓库根找到存储；自定义 `autoMemoryDirectory` 无法从转录里发现 | `doctor.rs:399-403`；`transcript.rs` `native_memory_dir`；`cookbook.md` 故障排查 | 对仓库键控与 `autoMemoryDirectory` 均**确认****未8542核实**：`CLAUDE_CODE_PROJECT_DIR_NAME` 也会移动存储，`doctor` 没有对它建模，cookbook 也没有提到它（开放问题 Q7） | 文档「Storage location」 |
| sleep-time compute 「相关性较低」且「按形态已经做过」 | `research-2026-landscape.md` §4 | **已更正**：文章把它当作核心整编机制，而它最强的结果（对照转录修正一条笔记）只被 ai-memory 的环节部分覆盖（§4） | 文章 |
| 拒绝双向 `MEMORY.md` 桥、采用单向导入 | `competitive-parity.md` | **一致**，且印证其观点：注入到顶层的错误笔记会到达每一个会话 | 文章 |
| Letta 的 `MEMORY.md` 索引作为可借鉴的想法 | `competitive-parity.md`「Step up, borrow, ignore」 | **一致**：文章为 auto memory 描述了同样的小索引、细节在下的模式 | 文章；文档 |

## 4. 层级映射到 ai-memory

| 文章的层或箭头 | ai-memory 今天 | 位置 |
|-|-|-|
| 转录（可检索的事件日志） | 净化后有界的**观察**（observation）：提示词与压缩摘要封顶 16 KiB，工具与通知摘录封顶 2 KB。可通过 `observations_fts`、观察证据流、裸回退与 `memory_read_session_observations` 检索。`backfill` 导入原生转录。按设计不是完整转录（不变量 6）。`[decay] observation_retention_days` 可以不可逆地修剪它们，默认关闭 | `ARCHITECTURE.md` 捕获上限；`config-properties.md` `[decay]` |
| 会话内写入的记忆笔记 | 刻意收窄：只有当用户明确要求时，智能体才写一个持久页面（路由在 `AGENTS.md` 与 MCP 指令里）。钩子代之以自动捕获，而不是让智能体自己选择。交接（handoff）是唯一一种常规的智能体所写笔记：收尾时写入、被下一个会话认领一次 | `AGENTS.md` 长期记忆块；`session-management.md` |
| 表征（wiki） | wiki *就是*那个表征：git 里的 markdown、`[[links]]`、反向链接、跨项目链接图。会话结束的整编把观察变成页面；自动改进读取观察与会话页面来提议页面编辑 | `ARCHITECTURE.md`；`auto-improvement-loop.md` |
| 注入上下文 | SessionStart 交接与跨项目画像（profile）摘要。项目简报（pinned、`_rules/`、`_slots/`）按仓库选择启用，装进 `[briefing] max_chars`（默认 4000，钳制 1500 到 20000），带 L0/L1 摘录与装不下的内容的路径指针 | `ARCHITECTURE.md`「Session-start project brief」；`marker-file.md`；`design-tiered-session-brief.md` |
| 做梦：转录 → 笔记（修正） | **部分支持，且只向前**。新会话的观察可以修正既有页面：自动改进可以从它评审的会话里修补 `_rules/` 与 `procedures/` 页面，整编只在观察与不变量槽位矛盾时更新它，经验环节（experience pass）标记与已记录决策矛盾的近期会话（它读的是会话页面，不是观察）。没有任何东西稍后回头重读既有页面背后的观察。`[dream]` 环节（选择启用，默认关）只用这些页面本身重写*冷页面*簇；`page_evidence` 记录哪些页面参与了合并 | `auto_improve.rs` patch 模式；`consolidator.rs` 槽位规则；`experience.rs` 提示词；`dream.rs` 模块文档；`design-memory-aging.md` B2 |
| 做梦：→ 表征 | 整编（每会话）、自动改进（每会话）、经验环节（横跨最近 N 个会话页面，选择启用） | `experience.md`；`auto-improvement-loop.md` |
| 做梦：→ 注入上下文（晋升） | 自动改进可以提议 `_rules/` 与 `procedures/` 页面，背后是一个可选的可执行评测门（eval gate）；晋升进简报按路径、pin 或 `_slots/` 进行。`memory_lint` 会为读起来像持久规则的页面发出 `rule_suggestion` 发现。晋升进 `AGENTS.md` 本身是一个设计提案、未实现，并且指出了与文章相同的陷阱：一个共享的、总是加载的预算，随着它增大依从度下降 | `auto-improvement-loop.md`；`auto-improve-eval-gates.md`；`design-rules-promotion.md` |
| 补缺（断链） | `memory_lint` 报告 `broken_link`、`duplicate`、`contradiction`、`stale` 发现。它报告它们；它不修复它们 | `crates/ai-memory-consolidate/src/lint.rs` |
| 并发写手丢失事实 | 不变量 16：一个分歧的并发写入是取代而非破坏；`expected_page_id` 比较写入与 `apply_batch_if` 拒绝过期写入并返回当前版本 | `AGENTS.md` 不变量 16；`ARCHITECTURE.md` `memory_write_page` |
| wiki 长得比来源大 | 没有任何东西度量 wiki 大小与捕获量之比。遗忘清扫（forget sweep）、降层（tier-down）与冷簇去重按年龄与相似度约束增长 | `design-memory-aging.md` |

文章的结果与若干既有选择一致。这些数字来自 Anthropic 自己的任务，说明不了 ai-memory 表现如何。

- 页面优于事实，检索垫底。文章最好的结果组合了 wiki 与检索，而 wiki 在多文档问题上帮助最大。这正是本项目遵循的 Karpathy 模式，页面旁边配着 FTS5 与 RRF 检索。
- 一个小的、指向下层的注入层。简报的摘录优先打包、路径指针与默认 4000 字符预算，遵循与 auto memory 的 200 行或 25 KB 索引相同的规则。
- 丢失的写入。合同条款的失败正是不变量 16 与比较写入存在的理由。ai-memory 让落败的版本保持可达，而不是依赖每文件一个写手。修复的另一半——逐字引用条款而不是摘要——对应整编的选择启用逐字残留（verbatim residue）（[`design-verbatim-residue.md`](/design-verbatim-residue/)），它保留提示词投影本来会丢掉的逐字 token。
- 真值来源与派生记忆分开保存。观察与页面分开存储并保持可查询，这正是文章的修正环节所需要的基底。

文章的三个结果指出 ai-memory 尚未去往的方向：

- 对照日志修正。文章最清晰的做梦结果是把一条笔记对照转录核查。ai-memory 向前修正：当新会话的观察与页面矛盾时。它有更早的观察、以及从页面指向产出它的会话的 `page_evidence` 链接，但没有环节回头重读它们来复核既有页面。
- 写入显著度。ai-memory 把智能体所写记忆收窄到明确要求，其余依赖自动捕获加 LLM 环节。文章对前沿模型的指引是当被要求*或*某事明显值得记住时写入，而且它发现固定的显著度规则会削减更强模型的增益。ai-memory 的规则决定持久写入去往哪里、由谁触发，没有「只记录 X」的过滤器，所以该发现不能直接迁移——尽管这正是文章与路由分歧最大的地方。
- 修复。第二个做梦环节重新指向断链并新增了索引；`memory_lint` 报告同样的问题、却把修复留给别人。

## 5. 待评审的开放设计问题

- **Q1. 转录扎根的验证**。是否应该有一个环节（能零 LLM 就零 LLM，否则 LLM 可选）把高价值页面（`_rules/`、`gotchas/`、`procedures/`、决策）对照其 `page_evidence` 会话中的观察重新核查，并经既有审批路径提出更正？文章建议按访问频率与变化可能性调度，而不是全量清扫。访问计数已经存在（`page_access`，每条读取路径都会累加；`design-memory-aging.md` 桶 C），所以节奏的输入已经有了。
- **Q2. 修剪真值来源**。如果观察成为验证来源，`observation_retention_days` 是否应该保留 pinned、规则或仍被频繁阅读的页面背后的观察？
- **Q3. 写入显著度**。「只在明确要求时才做持久写入」对前沿模型仍然正确吗？还是路由应该允许「明显值得记住」的写入进入一个可评审的位置？这与不变量 16、不受信任记忆边界与自动改进审批路径相权衡，任何变更之前都需要召回评测的证据。
- **Q4. 简报依从度。** 文章与文档都说加载不等于行动。有没有办法度量一条注入的 `_rules/` 页面是否改变了行为——比如通过 `memory_feedback` 信号或自动改进评审器（reviewer）——从而让简报预算既按大小也按使用来调？
- **Q5. 表征臃肿**。`memory_lint` 或简报是否应该报告一个项目的 wiki 大小与其捕获观察量之比，以抓住一个长得比来源还大的 wiki？
- **Q6. lint 修复**。`broken_link` 发现是否应该携带一个建议的重新指向，经自动改进审批路径应用——就像文章的第二个环节修复它们那样？
- **Q7. `CLAUDE_CODE_PROJECT_DIR_NAME`**。`doctor` 把 auto-memory 存储定位为为仓库根记录的一份转录的兄弟目录。当该变量与 `CLAUDE_CONFIG_DIR` 一起设置时，每个项目共享一个存储。`doctor` 是否正确报告了这一点？cookbook 是否应该在 `autoMemoryDirectory` 旁边提到它？
- **Q8. 度量学习闭环**。CL-Bench 度量记忆是否在跨全新会话时提高任务奖励。ai-memory 公开的数字是检索基准（LongMemEval-S）。是否值得在 `evals/` 里加一个闭环基准来度量自动改进与经验环节？

## 6. 资料来源

- Anthropic，「The components of agent memory」，2026-11-06，<https://www.anthropic.com/research/components-of-agent-memory>，及其插图替代文字（读于 2026-11-14）。
- Claude Code 文档，「How Claude remembers your project」，<https://code.claude.com/docs/en/memory>（读于 2026-11-14；未显示日期）。
- Claude Managed Agents 文档：memory stores，<https://platform.claude.com/docs/en/managed-agents/memory>；dreams，<https://platform.claude.com/docs/en/managed-agents/dreams>（读于 2026-11-14）。
- 文章链接、未为本报告阅读：CL-Bench 1.0（<https://continual-learning-bench.com/news/cl-bench-1-0/>）、Harvey LAB（<https://github.com/harveyai/harvey-labs>）、sleep-time compute（arXiv:2504.13171）、Anthropic 的 dreaming cookbook 与 `managed-agents/knowledge-wiki` quickstart。
