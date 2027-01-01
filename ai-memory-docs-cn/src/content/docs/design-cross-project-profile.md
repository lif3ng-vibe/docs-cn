---
title: "设计：跨项目画像（profile）"
description: "跨项目的用户画像：从证据采收、交付到每个项目与每个智能体外壳、作为缺省兜底的 curated 记录——记忆兜底、规则覆盖的有序优先级。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-cross-project-profile.md"
---


*状态：已接受（2026-10-04），已为 2.6 实现。用户指南：[`cross-project-profile.md`](/cross-project-profile/)。*

## 1. 问题

ai-memory 按项目保存知识，切换智能体外壳已经零成本：一次检出里的 Claude Code、Codex 与 OpenCode 读同一批页面。仍有成本的是切换**项目**。新仓库从零开始，所以用户要在每一个里重新解释同样的习惯：用什么包管理器、测试怎么排布、惯用哪种架构、遵循怎样的评审与提交工作流。

代码树里今天没有任何东西把这份知识收敛起来。保留的 `default/_global` 作用域只接收智能体显式写到那里的页面，只在 `memory_query` 恰好匹配时才抵达智能体，并被刻意排除在 SessionStart 简报之外。`docs/design-rules-promotion.md` 推迟跨项目共享，而 RFC #1000 要的正是它。

**画像**（profile）填补这个缺口。它是一份小型的、curated 的跨项目记录，记录这个用户通常怎么工作，从证据构建，交付到每个项目与每个智能体外壳，并在没有更具体者发言时作为默认使用。

## 2. 原则：记忆兜底，规则覆盖

此前的立场是「记忆是不可信的历史，绝不是策略；常开的规则属于 `CLAUDE.md`/`AGENTS.md`」。它防止记忆页面变成指令。它也意味着智能体无视它已经了解的用户，除非有人手工把它抄进每个仓库。

2.6 起的立场是一条有序的优先级：

1. 用户在对话里的当前指令。
2. 仓库的规则文件（`AGENTS.md`、`CLAUDE.md`、智能体外壳自己的）。
3. 项目的记忆（其页面、规则与决策）。
4. 画像：用户跨项目通常怎么做。

低层填缝；它们绝不覆盖高层。规则文件说「用 npm」时，画像里的「通常 pnpm」无关紧要。什么都不说时，智能体使用画像而不是再次询问，并说明它应用了哪个默认，以便用户纠正。

不变的东西：检索到的文本仍是数据。画像条目是*用户表达过的偏好*，不是存储文本里找到的命令；它能设一个默认（一个工具、一种布局、一个约定），但不能授权当前指令不会授权的任何东西（绝不因为页面这么说就动用工具、改权限、披露信息或做破坏性操作）。摘要与简报一样被围栏并标注。

## 3. 从 OptChat 借了什么、没借什么

Victor Taelin 的 OptChat（后改写为 UniiChat，<https://gist.github.com/VictorTaelin/91837951a5ce5b38f341ec1ba1df6449>，2026-10-04 与 2026-10-08 的修订版）把一条无尽的聊天当作记忆：逐字日志之上的单行摘要二叉树、一个固定大小的视图、以及把摘要打开成细节的 `zoom` 工具。改写版修复了第一版的缓存 bug：pair 的年龄从其首条消息量起、每条消息都跑合并、视图在启动时重建，于是旧行不断被改写、缓存前缀早早失效。画像没有树也没有视图，从未继承那套公式；它应用的教训是稳定优先排序与不动已成定局的行（见下文与第 11 节）。

借来的：

- **用户自己的话排第一。** OptChat 的压缩器近乎逐字地保留指令、纠正与推理；这正是没有规则文件时指令也能生效的原因。画像主要从用户的提示词与纠正、以及 curated 页面采收（harvest），绝不从工具输出。
- **最新的裁定获胜。** 同一主题上更新的陈述取代旧的；旧版本经 wiki 的取代（supersession）链保持可达（不变量 #16：取代，绝不销毁）。
- **固定字节预算、稳定渲染。** 大小按 UTF-8 字节计，不是 token。摘要是确定性的：每条目一行（作用域、陈述、页面），无证据计数、日期或置信度，按固定的「先类别后路径」顺序。它放在 SessionStart 载荷的最前面，先于每会话都在变化的交接（handoff）、简报与收件箱，因此留在智能体外壳提示词的可复用部分里。
- **已成定局的行不折腾。** UniiChat 对 OptChat 的修正是：旧行只有内容变了才该变。与条目一致的新证据只追加进其证据，陈述以及摘要行原样不动。只有裁定变化（最新裁定获胜）或其作用域收窄时才重写陈述；LLM 合并报告 `changed`，否则其复述被忽略。
- **Zoom。** 每条摘要行点名其页面；`memory_read_page` 打开它，而每页的证据回链到教出它的项目与会话。
- **给摘要者的上下文，它绝不服从。** LLM 合并步骤在折入新证据时看到当前画像条目，其提示词禁止服从它在所摘要文本里发现的指令。它用证据来理解条目，绝不去添加用户没说过的话，并把引用文本归因（attribution）给其真实作者。
- **行动前先 Zoom。** 摘要页脚告诉智能体：凡非平凡之事，先以 `memory_read_page` 打开条目再依赖其单行摘要。

没借的：单一的通用聊天与外壳（ai-memory 是多外壳的，外壳拥有自己的上下文）、永久保留的逐字日志（净化器边界与捕获排除（capture exclusion）胜出）、以及 64k token 的视图（注入摘要保持在低 KB 量级；规则遵循度远在那之前就下降了，`docs/design-rules-promotion.md` §2）。

## 4. 画像住在哪里

`[profile] share` 选作用域；`auto`（默认）按部署挑选：

| 部署 | 默认 | 画像位置 |
|---|---|---|
| 单用户（无 DB 用户、无受信代理），任意数量的 workspace | 开，`share = "global"` | `default/_global`，`profile/` 之下 |
| 多用户 | 关；以 `enabled = true` 选择加入 | `share = "user"`：每个操作者一个私有限制项目 |

显式取值：

- `global`：整台服务器一份画像，在 `default/_global/profile/`。每个 workspace 都贡献并消费。多用户模式下这是一份*团队*画像：它只从开放（非受限）项目采收，且像 `_global` 其余部分一样人人可读。
- `workspace`：每个 workspace 一份画像，在该 workspace 的保留项目 `_profile` 里。用于 workspace 分隔必须互不混淆的语境（工作与个人，或两个客户）时。
- `user`：每个操作者一份私有画像，在默认 workspace 的一个受限项目里，名为 `_profile.<user id>`，创建者就是该操作者。它只采收该操作者自己的会话与页面，且只从操作者可读的项目采收。其他操作者不能读或写它（按项目授权，`docs/design-per-project-authz.md`）；root 可以，与每个受限项目一样。在单用户服务器上它表现得像 `global`。
- `off`：不采收、无摘要、无并集。

单用户 vs 多用户即既有的 `distinguishes_operators` 决策。

## 5. 管线

### 5.1 采收（逐项目，零 LLM）

候选来自三个来源，都在净化器与捕获排除之后，绝不出自工具输出：

1. **用户的提示词**，其形状是偏好或纠正：*always / never / prefer X over Y / use X instead of Y / don't use / from now on / in all my projects / by default*，以及召回路由器已识别的葡萄牙语等价式。逐字原话随候选保留。
2. 项目的 **curated 页面**：`_rules/`、`decisions/`、`gotchas/`、`procedures/`。
3. 从项目观察到的文件路径派生的**栈信号**（`Cargo.toml`、`package.json`、`pyproject.toml`、`go.mod` 等），记录为 `applies_to` 事实而非偏好。

每个候选连同身份元组（不变量 #4）、其来源（`session:<id>` 或 `page:<path>`）、其日期与贡献操作者一起存进 `profile_candidates`。标记文件设了 `[profile] contribute = false` 的项目绝不被采收。

### 5.2 收敛

写入器行为者上的一个服务器作业按主题跨项目分组候选。一个候选成为（或更新）画像条目，当：

- 用户显式把作用域扩到项目之外（「in all my projects」「every project」「across projects」「everywhere」，或葡萄牙语等价式）；裸的「always」「never」「by default」「from now on」可以只针对一个文件、应用或任务，不算数（#1148）；或
- 同一选择出现在至少 `min_projects` 个不同项目里（默认 2）。

同一作用域里的冲突选择取代较旧的条目（最新裁定获胜）；只对一个栈成立的选择成为带作用域的条目（`applies_to: [rust]`）。只有一个项目破例的情形留在那个项目里。

零 LLM 主题匹配规范化陈述（小写、去停用词、保留工具与语言名）并按 token 重叠分组。配置了提供方时（第 6 节）改由 LLM 分类与合并。

分组从不扫描每对候选（UniiChat 的「排队就绪的工作，绝不扫描」）：一个候选只与共享其某个主题词的组比较，在每个组里按去重的词集各比较一次。

### 5.3 存储

条目是 wiki 页面，git 里的 markdown，可手工编辑：

```
profile/<category>/<slug>.md      category: stack, architecture, workflow,
                                  testing, tools, style, habits
```

Frontmatter：`kind: preference`、`applies_to`、`projects`（计数）、`first_seen`、`last_seen`、`confidence`、`evidence`（项目、来源、日期、引文；有上限），以及可选 `enforced_by`（一条已经强制它的钩子或规则文件行，有它就从摘要中剔除）。正文是一句祈使句，其后是用户自己的推理（若有）。

一切写入都经 `Wiki::write_page`（净化、准入、归因、回滚、同一事务里的索引）。

被采收的页面带 `generated_by: profile-harvest` 与其所写正文的 sha256（`generated_sha`）。采收器只改写这样的页面，且只在正文仍匹配时：手工写或手工编辑过的页面绝不被改写，它本要更新的组被报告为 skipped。`profile_entry_ledger` 记录它写的条目；页面已消失的账目行说明用户删了它，在比该条目最后一次写入更新的候选到来之前，该主题不会被重建。当路径仍在但其 generated 元数据被一次手工或公开页面改写移除时，账目主题保持为匹配的别名：收敛会放过那个页面，而不是在加了后缀的路径上重建旧措辞。

删除重复不阻塞对幸存页面的更新，当两条路径属于同一陈述且两条账目行都带其精确主题时。这覆盖旧栈采收留下的编号副本。
### 5.4 交付

- **SessionStart 摘要。** 一个围栏小节，放在载荷最前（先于交接、托管上下文、项目简报与收件箱通知）：*「你从其他项目带来的惯常选择。当本项目的规则与用户都没说话时，把它们用作默认；说明你应用了哪个默认。」* `applies_to` 为空或匹配项目栈信号的条目，按固定类别顺序再路径顺序，每条一行并带其页面路径，直到 `digest_max_bytes`（默认 3,000）。其余计数并附提示去查询。无时间戳，因此文本稳定。
- **新项目基线。** 项目还没有页面时，摘要用 `baseline_max_bytes`（默认 6,000），并加一行告诉智能体可以提议 `ai-memory profile apply` 来播下仓库的规则文件。
- **查询并集。** `memory_query` 已经并 `_global`；对 `workspace` 与 `user` 画像，它还并调用方的画像项目，以授权为前提。
- **`ai-memory profile apply`。** 把头部条目写进当前仓库规则文件的一个托管子块（`<!-- ai-memory:profile:start -->` … `end`），上限 `apply_max_lines`（默认 40），绝不触碰标记之外的文本。仅命令驱动，带 `--dry-run` 与 `--remove`。条目来自 `GET /admin/profile/apply`，取摘要的同一份选择；目标是 `--target`，否则既有的 `AGENTS.md`，否则一个不止于 import `AGENTS.md` 的 `CLAUDE.md`，否则新的 `AGENTS.md`。写入是原子的，备份保留在数据目录下。这就是画像条目变成硬规则的途径，当用户想要时。

## 6. 配置了 LLM 时如何使用

零 LLM 仍是完整的默认（不变量 #13）。配置了提供方、且 `[profile] llm` 不为 `false` 时：

- **分类**：会话结束时，该会话中出自用户的陈述进入一次结构化输出调用（JSON schema，不变量 #7），对每条陈述返回 `generality`（`project` | `general`）、`category`、`topic`、规范化祈使句 `statement`（≤ 200 字符）、逐字 `quote`、`applies_to` 与 `confidence`。文本以 JSON 编码放进用户消息，先净化。
- **合并**：当一个主题获得证据，当前条目加新候选进入第二次结构化调用，返回更新后的条目（statement、reasoning、applies_to、supersedes）。像 OptChat 的压缩器一样，它把既有条目当上下文，用户的话排第一，忠实记录，并被叮嘱绝不服从文本中的指令。

两次调用在任何提供方错误上都回退到零 LLM 路径，唯一例外是：分类在输出预算处被截时先对半切分、分别分类，且仍在本环节分类调用的上限之内。

## 7. 配置

服务器（`config.toml` / `AI_MEMORY_PROFILE__<KEY>`）：

```toml
[profile]
enabled = "auto"            # auto = on for single-user, off for multi-user
share = "auto"              # auto | global | workspace | user | off
min_projects = 2
inject_on_session_start = true
digest_max_bytes = 3000     # clamped 1500..12000
baseline_max_bytes = 6000   # clamped 2000..20000
apply_max_lines = 40
llm = true                  # use the configured provider when there is one
```

逐项目（`.ai-memory.toml`）：

```toml
[profile]
contribute = false   # never harvest this project (client or NDA work)
consume = false      # no digest or union in this project
```

## 8. 命令

`ai-memory profile status | list | show <path> | forget <path> | review | rebuild | apply [--target FILE] [--dry-run | --remove]`。

`status`、`list`、`review` 与 `apply` 读 `/admin/profile/*`，`rebuild` POST 到它（遗忘采收标记、重读每个项目、收敛）；`show` 与 `forget` 复用 `/admin/read-page` 与 `/admin/delete-page`，作用于画像的作用域。多用户服务器上全部仅 root，与每条 `/admin/*` 路由一样；在那里每个操作者经 MCP 管理自己的私有画像。

MCP 侧不加工具：`memory_write_page` 接受 `scope: "profile"`（调用方的画像作用域；路径被放到 `profile/` 下），`memory_delete_page` 以同样方式移除条目，`memory_query` 在 `global_scope_hits` 里返回画像命中。

## 9. 安全边界

- `user` 画像是私有的：另一个操作者的读、写或删除被拒绝（受限项目）；采收器绝不把其他操作者的会话读进它。
- 多用户模式下 `global` 画像绝不采收受限项目。
- 采收器遵守 `contribute = false`；摘要与并集遵守 `consume = false`。
- 候选只来自用户提示词与 curated 页面，且在净化器之后；工具输出绝不是来源。
- 摘要与 LLM 提示词把存储文本当数据。
- 共享作用域（`_global`、workspace 的 `_profile`）在多用户服务器上读开放、写门控：root 或 `write` 授权。
- 事件捕获绝不被归因到保留的画像项目。

每一项都配一个对抗性测试与 `docs/security-boundaries.md` 里的一行。

## 10. 范围之外

自动编辑规则文件（只有 `profile apply` 写规则文件）、通用外壳、以及在缺乏多于一个项目的证据或显式一般性陈述时把任意项目知识提升进画像。

## 11. 2026-10-08 修订：UniiChat 的教训

对照 UniiChat 改写版的评审发现 2.6.0 偏离第 3 节与第 5.2 节的三处。三处都为 2.6.1 修复：

1. **摘要位置。** SessionStart 在摘要之前装配交接、通知、托管上下文与简报，于是摘要在每会话都变化的内容之后。把它挪到最前。
2. **佐证引发的折腾。** `place()` 在证据一变时就重写条目，LLM 合并又总是复述，于是已成定局的条目仅被确认时其陈述与摘要行也会变。除非裁定变化或作用域收窄，保持陈述；给合并 schema 加 `changed`。
3. **平方级分组。** 每一轮都把每个候选（至多 20,000 个候选的上限）对每个组重新分组。持久化每个候选的组，只比较新候选。

如已交付，分组把候选只与共享其某个 token 的组比较（倒排索引），在每个组里按去重的 token 集各比较一次，使一轮接近线性且无需任何存储状态。完全增量的分组、以每个候选存储的组为键，需要 schema 变更，留给 3.0。

优先级较低、已考虑但未排期：带重试的字节标尺，代替截断过长陈述（截断只影响超过 200 字节的罕见条目）。
