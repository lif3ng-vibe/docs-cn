---
title: "标记文件（marker file）：`.ai-memory.toml`"
description: "声明智能体的 cwd 属于哪个 workspace（以及可选的哪个 project），不依赖目录的 basename。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/marker-file.md"
---


声明智能体的 `cwd` 属于哪个 workspace（以及可选的哪个 project），不依赖目录的 basename。

## 为什么需要

ai-memory 用 `(workspace, project)` 给每个 wiki 页面划命名空间。默认 `workspace = "default"`；有效的 `upstream`/`origin` 远端给出规范的、不含主机的仓库路径项目名，只有没有有效远端的检出才用 `project = basename($cwd)`。这对 `~/projects/<repo>` 里的独立开发者够用，但这个标记文件为之而生的场景就吃不开了：

- **多客户咨询**：`~/projects/<client>/<repo>`——每个客户应落进专属 workspace，而不是 "default"。
- **工作 / 个人 / 开源分离**：想按生活语境隔离的独立开发者。
- **Mono 仓库**：想让所有包共享一个项目（而不是每个包一个 basename 桶）——或者每个包各自一个项目，随你。

标记文件让你无需 fork ai-memory 或逐目录跑 CLI 命令就能声明这些映射。

静态客户端（static client）也把标记当作显式作用域参数的、由仓库持有的来源。要安全并发使用，同时声明 `workspace` 与 `project`：托管路由会让静态客户端在每次项目作用域的工具调用上都传这一对，因为它们无法附带真实的生命周期钩子会话 id。没有标记覆盖时，静态客户端从规范化的 `upstream`、其次 `origin` 远端派生项目，把不含主机的完整路径按标准安全名映射拼接起来；只有没有有效远端的检出才用其目录 basename。会话感知桥保持自动的当前项目路由。无会话的 `ai-memory mcp-bridge --no-session-id` 会对未点名作用域的调用自行应用这一派生，从其启动目录出发（见 [`auto-scope.md`](/auto-scope/)）。

## 放在哪

`.ai-memory.toml` 放在 `cwd` 的**任何允许祖先**目录。生命周期钩子从 `cwd` 向上走到 `$HOME`（未设 `$HOME` 则走到 `/`），用找到的**第一个**标记。cwd 在 `$HOME` 之外时，走到最近的检出根（`.git` 文件或目录）为止；检出之外只检查 cwd 本身。更近的标记覆盖更远的。找到标记时，钩子脚本也转发当前 `cwd` 与规范化的远端身份，让只有 workspace 的标记解析出规范的仓库路径项目名；`basename(cwd)` 只在没有有效远端时保留。远端在其能规范化且服务器接受结果时有效：路径含空白或空段、或超过 512 字节，会让服务器忽略它，钩子捕获与 CLI 命令便都改用目录名。只有第一个能规范化的远端作数；被拒绝的 `upstream` 不会回退到 `origin`。

只含 `[capture]` 节的标记（见下方[捕获排除](#捕获排除capture-exclusions)）对这次向上行走是**透明**的：`workspace`、`project`、`project_strategy` 与其他转发的设置（`drop_subagent_captures`、`[recall] default_global` 与 `extra_scopes`、`[briefing]`、`[profile]`、`[retrieval] default_result_limit`、`[retrieval] min_relevance`、`[handoff]`、`[recovery]`、`[messaging]` 与 `[workstream]` 键）从声明了其中至少一项的最近祖先标记解析，跳过任何只声明 `[capture]` 的更近标记。因此，仅为把某些路径排除出捕获而加的子目录标记，不再把该子树的作用域重置回 `default` / basename。`[capture]`/`ignore_paths` 本身不受此影响，永远取自最近的标记，哪怕是只管捕获的那个。

标记路径由 POSIX/PowerShell 钩子脚本与生成的 OpenCode / OMP / Pi / OpenClaw TypeScript 集成共享。所有情况下，钩子捕获与交接查找都向服务器发送相同的查询参数（按适用与否）：`cwd`、`workspace`、`project`、`project_strategy`、`drop_subagent`、`default_global`、`briefing`、`briefing_budget`、`profile_contribute`、`profile_consume`、`default_result_limit`、`min_relevance`、`extra_scopes`、`briefing_extra_scopes`、`handoff`、`recovery`、`ws_attach`、`ws_select` 与 `ws_idle`；无标记时交接查找也发送 `cwd`，让默认 `project = basename(cwd)` 路由一致工作。每个客户端在检出具有仓库身份（repository identity）时也发送 `identity` / `identity_src`（见[仓库身份（Repository identity）](#仓库身份repository-identity)），有无标记都发，并在每个远端身份旁附带显式的 `identity_style=path|host_path`。当前客户端在没有标记/主目录路由覆盖它时发送 `path`；服务器端省略仍按遗留 `host_path` 处理，以兼容旧客户端。标记的 `project` 仍是规范请求名。其经验证的 `aliases` 在钩子与交接请求上都作为一个百分号编码的 JSON 数组 `aliases` 查询值传递，除非检出给出了规范化的带主机 git 远端身份，否则被忽略。

## 交互式创建标记

在检出内的任何位置运行这条命令，在当前 worktree 根创建一个标记：

```bash
ai-memory project init
```

该命令询问 `workspace` 与 `project`。每个默认值都是 CLI 与钩子已经为该检出解析出的作用域：继承标记的值，否则从规范化的 `upstream`、其次 `origin` 远端派生的项目（`github.com/acme/api` → `default` / `acme-api`），再否则根目录名。接受默认值因此就把记忆已所在的作用域钉住了。不在 Git 里时，标记写到当前目录。

名字不得包含 `/`、`\`、空白或控制字符。该命令需要交互式终端，从不覆盖既有标记，只写 `workspace` 与 `project`，所以其余每个键都保持默认，直到你亲手添加。在仓库里，提交这个文件，让每个检出与 worktree 都按同一方式路由。

## Schema

```toml
# 必需。
workspace = "movvia"

# 可选。存在时，强制本标记树内的每个 cwd 都 project = "pe-portais"。
# 省略它则使用规范的远端路径，没有有效远端时回退到 basename(cwd)。
project = "pe-portais"

# 可选。设为 "repo-root" 时，为没有远端的项目从主 git 仓库根派生
# 项目名，使关联 worktree 与子目录共享一个项目。`project`
# 存在时被忽略。
project_strategy = "repo-root"

# 可选。钉住本检出的仓库身份：无论目录叫什么、检出在哪里，
# 其捕获都按这个键路由。位次高于 `project` 与 git 远端。用于
# 没有远端、又不能与所有同名目录相撞的目录，用于应共享同一份
# 记忆的两个检出，或用于值得单独立项目的 monorepo 子目录。
# 按大小写折叠。见下方「仓库身份（Repository identity）」。
identity = "acme/platform"

# 可选。默认的 "path" 以整个仓库路径去掉主机来命名有远端支撑的
# 项目（github.com/acme/api 即 "acme-api"）。设为 "host_path"
# 保留 v3 之前的目录/切分命名行为。既有身份键控的项目只能经一次
# 经授权的捕获/写入就地晋升。见下方「按仓库路径命名项目」。
identity_style = "host_path"

# 可选。本仓库在本 workspace 里的曾用名。至多 16 条，每条至多
# 128 UTF-8 字节且匹配 ^[A-Za-z0-9][A-Za-z0-9._-]*$。首尾空白会被
# 裁掉，重复项保留第一次出现的位置。带主机的 upstream/origin 身份
# 必须匹配已存项目的身份；否则别名被拒。读取使用既有 UUID、
# 不改名。钩子捕获只有在获得写授权后才把该 UUID 改名为上方的规范
# `project`。别名只是本地路由提示，不被持久化，绝不选择另一个
# workspace，并在 v3 双键兼容窗口之后仍受支持。
aliases = ["former-name", "old-worktree-name"]

# 可选。让本项目选择启用 drop_subagent_captures：设为 "true" 后服务器
# 接受但不存储本项目的子智能体会话捕获。多智能体外壳把一个目标扇出
# 到许多子智能体会话，其逐事件捕获可能淹没小实例；把选择启用限定在
# 这里，让丢弃不影响同一服务器上的其他项目。默认关闭（缺失 / "false"）。
drop_subagent_captures = "true"

# 可选。把本仓库的默认记忆召回拓宽到所有项目：本树内会话的无作用域
# `memory_query` 表现为 `global=true`，无作用域的 `memory_recent` 返回
# 所有项目最近的页面（每个命中标注 workspace + project）。面向经常
# 需要兄弟项目上下文的 meta 仓库。显式参数永远优先——传了
# `workspace`/`project`/`scopes`/`global` 就在那一调用上覆盖它。
# 默认关闭。注意：激活期间，无作用域查询返回跨项目的 `global_hits`
# 而非项目 `hits` + `global_scope_hits`（`_global` 偏好页仍出现在
# 全局结果里，带标注）。
[recall]
default_global = "true"

# 可选。本仓库还读取的共享项目，写成一条带引号、逗号分隔的
# "workspace/project" 字符串（标记解析器逐行读取，TOML 数组或多行值
# 不会被读到）。本树内的单项目 `memory_query`——无论项目是隐含还是
# 用 `workspace`+`project` 点名——还会搜索每个调用者（CALLER）可读的
# 列出项目，走与项目自身页面相同的排序；那些命中标注 `scope: "extra"`
# 及其 `workspace` 与 `project`。不存在的名字、或调用者没有 Read 授权
# 的名字，被无错跳过且不说明是哪个，所以过期的列表不会弄坏查询。
# 显式 `scopes`、`global=true` 与 `as_of` 忽略该列表。至多 25 条；
# 畸形条目被丢弃（服务器记录数量），其余保留。每个钩子客户端在会话
# 启动时转发它，只有会话的调用者对项目有 Write 权时才记录到项目上；
# 移除该键即清空列表。用它承载一个组织的共享上下文项目，代替
# `default_global`——后者只用关键词排序搜索所有项目。
extra_scopes = "default/org-context, default/org-deploy"

# 可选。在会话开始时（以及上下文清除后——Claude Code 在 /clear 时重触发
# SessionStart）注入编译好的项目简报：会话启动的交接取数同时返回本项目
# 的 pinned / `_rules/` / `_slots/` wiki 页面加最近更新的页面标题，让
# 智能体带着架构上下文起步而不是重新探索代码库。追加在任何待处理交接
# 之后，且与交接不同、不会被消费——每次选择启用的会话启动都重新组合。
# 只有会话启动钩子会把 stdout 注入为上下文的智能体受益（Claude Code、
# Codex、OpenCode……）。默认关闭：简报在每次会话启动都花 token，所以
# 按仓库选择启用。Kimi Code 注意：kimi 丢弃 SessionStart 钩子 stdout，
# 所以那里的简报改在会话的第一条用户提示词投递（每会话一次，与 Claude
# 相同）。其本地投递标记只为选择启用的仓库创建且有界于最新 512 个
# 会话；v1 不支持 /clear 后重新简报。
[briefing]
inject_on_session_start = "true"

# 可选。整份简报的字符预算（约 4 字符每 token），页眉页脚算在内。每个
# 核心页面先得到一段短摘录（其 frontmatter `abstract:` 或 `summary:`，
# 否则其开头的散文）；剩余预算把页面加深为更长摘录、再到整段正文，
# pinned 与 `_slots/` 页面优先，其余按最便宜的正文优先。正文要么整段
# 显示、要么不显示，比其摘录更短的正文总是整段显示。同一目录
# （`_rules/`、`gotchas/`、`decisions/`、`procedures/`）里四条或更多
# 非 pinned 摘录共享一个标题。预算盖不住的页面按路径列出，智能体可
# `memory_read_page` 它们，连路径都装不下时退化为条数。把页面 pin 住
# 可以让它优先获得深度。安全提示与不受信历史标记绝不用来换内容。
# 服务端钳制到 [1500, 20000]；默认 4000。
max_chars = 4000

# 可选。在每个启动的 `claude-code` 子智能体（`SubagentStart`）那里递上
# 同一份简报，让被委托的任务也带着项目的规则与槽位开始。独立于
# `inject_on_session_start`；由 `max_chars` 约束，并受该智能体 10,000
# 字符的钩子上下文上限封顶。它来自只读的 `GET /brief`——绝不读取或
# 认领交接——所以子智能体拿不到其父会话的接力棒；没有该路由的服务器
# 应答 404，子智能体无简报启动。默认关闭：每个子智能体都要为简报付
# token，所以按仓库选择启用。
inject_on_subagent_start = "true"

# 可选。把会话调用者可读的 `[recall] extra_scopes` 项目的 pinned 与
# `_rules/` 页面加进简报，放在一个带自己的不受信内容围栏的「共享项目」
# 节里。该节至多占 `max_chars` 的四分之一，且只有它用掉的部分才从这个
# 项目的份额里扣；装不下的页面按条数计。最小预算的四分之一装不下带
# 围栏的节，所以开启时把 `max_chars` 调大（3000 或更多）。共享项目的
# 槽位与最近页面绝不包含。默认关闭。
include_extra_scopes = "true"

# 可选。覆盖本项目在会话启动时的交接投递。只有显式的 false / "no" /
# "off" / "0" 会把它关掉；`true` 会把它重新打开，即使服务器的
# `[handoff] deliver_on_session_start` 是 false。会话结束时交接照常
# 创建，也保持开放（智能体仍可用 `memory_handoff_accept` 拿一条），
# 停掉的只是自动投递。简报、画像摘要与会话开始时的其他一切不变。
[handoff]
deliver_on_session_start = false

# 可选。覆盖会话启动时未完会话恢复快照的投递。只有显式的 false / "no" /
# "off" / "0" 会把它关掉；`true` 会把它重新打开，即使服务器的 `[recovery]
# deliver_on_session_start` 是 false。它同时抑制快照的补跑标记。源会话
# 保持开放，其生命周期不变。独立于 [handoff]：交接、托管上下文、简报、
# 画像摘要与收件箱通知都不变。
[recovery]
deliver_on_session_start = false

# 可选。在计数或收件箱名字变化期间，让 Claude Code 在每条用户提示词上
# 看到只含计数的待处理收件箱通知，而不是只在会话启动时看到。通知绝不
# 携带消息文本；智能体仍自己弹出并审阅消息。只设置 [messaging] 的标记
# 是一个设置边界。默认关闭。
[messaging]
inbox_notice_on_prompt = "true"

# 可选。跨项目画像（docs/cross-project-profile.md）：你在其他项目里的
# 惯常选择，在会话启动时作为本仓库规则文件之下的默认值投递。两个键
# 默认都开。`contribute = false` 让本项目不进画像（客户或 NDA 项目）；
# `consume = false` 让画像摘要不进其会话启动、画像不进其查询。每个
# 钩子客户端在会话启动时转发并记录到项目上，所以移除一个键就把该设置
# 变回开启。带引号或裸写；只有显式的 false / "no" / "off" / "0"
# 会把键关掉。
[profile]
contribute = false
consume = false

# 可选。调用未给显式 `limit` 时本项目 `memory_query` 的默认结果数
# （1..=100）。每个钩子客户端在会话启动时转发并记录到项目；移除该键
# 先清回全局 `[retrieval] default_result_limit`，再退到内建 10。显式的
# 逐调用 `limit` 永远优先。越界的值被忽略。
#
# 可选。调用未给显式 `min_relevance` 时本项目 `memory_query` 的默认
# 相关度下限（0.0..=1.0）：得分低于它的命中在数量上限之前被排除。
# 以相同方式转发与记录；移除该键先清回全局 `[retrieval] min_relevance`，
# 再退到无下限。逐调用的 `min_relevance` 永远优先，越界的值被忽略。
# 它需要配置了重排器——解析出下限却没有可用重排器的查询被拒绝。
[retrieval]
default_result_limit = 25
min_relevance = 0.2

# 可选。让直连的 Claude Code 启动（Claude Desktop 应用、IDE 扩展、
# Remote Control）经生命周期钩子接入托管工作流（docs/managed-workstreams.md），
# 无需 `ai-memory run`。默认关闭；存在 `AI_MEMORY_RUN_ID` 包装租约时被
# 忽略。`select` 可选 `"newest"`（默认；忙时开一个新的 `attach-<id>`
# 工作流而不是抢占）、`"new"` 或指名的工作流；`lease_idle_secs`
# 钳制到 60..=86400。
[workstream]
attach_direct_launches = true
select = "newest"
lease_idle_secs = 900
```

`workspace` 与 `project` 的**命名规则**：服务器按原样存储两个名字，不校验其字符。但请坚持小写 ASCII 字母、数字、点、连字符与下划线（`^[a-z0-9][a-z0-9._-]*$`）：这样的名字在 URL、shell 与工具参数里都无需加引号。钩子客户端对仓库标记声明的任何名字都做 URL 编码。下方的操作者主目录路由映射更严格：`route_workspace` 或 `route_project` 越出该模式会让整张映射失效。名字绝不会变成文件系统路径，因为 wiki 把每个项目存在 `<data_dir>/wiki/<workspace_id>/<project_id>/` 之下。`../x` 这样的名字只是一个奇怪的标签，不是路径。

`aliases` 要么全有、要么全无，并刻意使用原生 Rust、POSIX shell、PowerShell 与生成的 TypeScript 共享的一个可移植子集：一行上恰好一条根级声明，内容是一个 JSON 兼容、不含转义的字符串数组。重复声明、放进表里、多行数组、注释/尾部杂物、尾逗号、形似路径/含控制字符的取值、非字符串、超长取值与超量列表都让钩子与交接路由失败关闭，且不回显其内容。缺失或空列表不产生任何作用。规范 `project` 已能解析时仍然胜出。否则每个本地别名命中都必须去重到唯一一个携带该检出确切带主机远端身份的项目；身份不同或命中多个项目则失败关闭。别名查找绝不搜索另一个 workspace，且只有 `project` 等于从该确切远端身份派生的规范路径风格名时，捕获才可以改名。

### 操作者主目录路由

精确的操作者主目录标记（`$AI_MEMORY_HOME/.ai-memory.toml`，否则 `$HOME/.ai-memory.toml`，Windows 上可移植回退是 `%USERPROFILE%`）可以在不放逐仓库标记的情况下路由许多互不相关的检出：

```toml
[routes.identity."github.com/acme/api"]
route_workspace = "oss"
route_project = "acme-api"
route_identity_style = "path"
route_aliases = ["main"]

[routes.path."~/src/api"]
route_workspace = "oss"
route_project = "acme-api"
route_aliases = ["old-api"]
```

身份选择器必须是确切的、规范化的带主机远端身份；不含主机的 `acme/api` 选择器无效。路径选择器必须绝对或 `~/` 相对。它们按词法归一化、不解析符号链接，支持 POSIX、Windows 驱动器与 UNC 根，并按路径组件匹配：`/team-b` 不匹配 `/team-bb`。`~/` 选择器可以在 HOME 内归一化（例如 `~/a/../b`），但任何 `..` 会逃到 HOME 之上时被拒绝；绝对选择器保留词法根钳制。最长路径匹配胜出，而确切的身份匹配赢过所有路径匹配。可达的非主目录本地设置标记赢过所有主目录路由。没有路由匹配时，主目录标记里的既有根级设置仍是回退，接着是默认的远端路径身份、再是安装/cwd 回退；显式 CLI 作用域永远胜出。匹配到的路由只替换根级的 `workspace`、`project`、`identity`、`identity_style`、`aliases` 与 `project_strategy` 路由字段。根级 `server`、`drop_subagent_captures`、`[recall]`、`[briefing]`、`[profile]`、`[handoff]`、`[recovery]` 与 `[messaging]` 设置仍然生效。

主目录路由映射有界于 64 条路由、64 KiB 文件、每选择器 512 UTF-8 字节、每标量值 512 UTF-8 字节。其可移植文法只允许确切的 `[routes.identity."selector"]` 与 `[routes.path."selector"]` 表头，后跟每个受支持 `route_*` 字段的一次声明。workspace 与 project 必填；style 与 aliases 可选。aliases 必须是正常 `MarkerAliases` 限制下的单行 JSON 兼容字符串数组。两种路由类型下的重复原始选择器、归一化后的重复路径、相等的归一化身份、重复字段、多行数组、尾逗号、转义、畸形选择器或字段、未知路由键、无效 style 与无效 aliases 都让整张路由映射失效，而不是挑一个项目。可识别的路由语法包括 `[routes`、`routes =`、`routes.` 与孤立的 `route_*` 声明；不含这些形式的畸形根级设置保持历史逐行解析器行为。无效或超大的映射绝不回退到根主目录作用域：没有完整显式 workspace/project 对的命令失败，而钩子接受生命周期调用、但在暂存或网络之前丢弃它。路由 aliases 使用与本地标记别名相同的界限与文法，且只在发现了带主机 git 远端并 `project_src=marker` 时才转发。`route_*` 子名是刻意的：更老的逐行客户端会忽略它们，而不是把路由字段当成根级设置。可移植客户端用 `HOME`、其次 `USERPROFILE`；原生 CLI/钩子先认 `AI_MEMORY_HOME`。Docker 包装器传递宿主 cwd，所以路径路由按宿主命名空间而不是 `/work` 比较，尽管远端发现可能回退到挂载的检出。

`project_strategy` 只接受 `repo-root`（或 `repo_root`）。未知取值被忽略，行为同默认 `basename(cwd)` 策略。

`[profile] contribute` 与 `consume` 默认开，除非取值显式为假（`false` / `0` / `no` / `off`，带引号或裸写）。只设 `[profile]` 键的标记是一个设置边界（settings boundary），就像只设 `[briefing]` 键的标记一样。

`[handoff] deliver_on_session_start` 在两个方向上都覆盖服务器级 `[handoff] deliver_on_session_start`，两者都没设时默认开。客户端在会话启动取数上转发声明的值（为假时 `handoff=0`，否则 `handoff=1`，带引号或裸写）。确切为空的带引号值视为缺失、什么都不发；只有空白的值算已声明。`false` 让服务器什么都不读、什么都不认领、也不为该项目添加交接或连续性提示；`true` 在服务器默认 `false` 之下恢复投递。只设 `[handoff]` 的标记是一个设置边界，就像设了 `[briefing]` 或 `[profile]` 键的标记一样。用于自动交接大多是噪音的项目，例如由例行程序与 webhook 驱动的机器人舰队。旧钩子文件只发 `0`，所以想把投递重新打开的项目需要 [install.md](/install/#更新后的钩子文件) 描述的钩子更新。

`[recovery] deliver_on_session_start` 以同样的方式覆盖服务器级 `[recovery] deliver_on_session_start`。客户端为假时转发 `recovery=0`、否则转发 `recovery=1`；空值规则相同。`0` 只抑制未完会话恢复快照及其补跑标记，`1` 在服务器默认 `false` 之下恢复它。源会话保持开放，交接、托管上下文、简报、画像摘要与收件箱通知照常投递。只设 `[recovery]` 的标记是一个设置边界。用于长寿命并行会话的项目——那种布局下另一个会话的恢复快照通常是噪音。重新选择启用时同样适用 `[handoff]` 那条旧钩子的告警。

`[recall] default_global` 作用于智能体的无作用域 `memory_query` 与 `memory_recent` 调用。`memory_query` 上，显式 `global: false` 保留解析出的项目，即使标记启用了全局召回。显式 `workspace` + `project` 或 `scopes` 也覆盖标记。带 `as_of` 的查询读取当前项目在那个时刻的状态，显式 `global=true` 与 `as_of` 同用会被拒绝。`ai-memory search` 与 `ai-memory recent` 终端命令不读它：这些命令保持当前项目作用域，只有传 `--global` 才覆盖所有项目（见 [`usage.md`](/usage/) 的「Search from the terminal」「Recent pages from the terminal」两节）。

`default_global`、`inject_on_session_start`、`inject_on_subagent_start` 与 `inbox_notice_on_prompt` 接受真值（`true` / `1` / `yes` / `on`，带引号或裸写；节式键宽松解析）；其他取值视为缺失。`max_chars` 是普通整数。

会话启动简报是**项目作用域**的：它只从会话解析出的 `(workspace, project)` 取材。跨项目知识改经**画像摘要**（profile digest）到达会话——简报之后一个独立的带围栏小节（见 `docs/cross-project-profile.md`）：画像条目作为默认值投递，智能体在用户与仓库规则文件都没说话时应用它们。无论默认值怎么说都必须在本仓库成立的一条硬规则，仍应放进智能体自己的规则文件（`CLAUDE.md` / `AGENTS.md`），它优先于记忆。见 `docs/usage.md` 的「Rules, memory and the profile」指引。其他 `_global` 页面仍可按需经 `memory_query` 取用——它把它们并集返回。

`drop_subagent_captures` 接受真值字符串（`"true"` / `"1"` / `"yes"` / `"on"`）；其他取值或缺失时，本项目的子智能体捕获照常存储。顶层（非子智能体）会话无论如何总是存储，包括以 `--agent` 启动的 Claude Code 会话：单是 `agent_type` 描述所选智能体，非空 `agent_id` 才标识子智能体。Claude Code、Codex、Qwen Code、Kimi Code 与 CodeBuddy 在父会话的 `session_id` 之下上报子智能体，所以只丢弃子智能体自己的事件（携带 `agent_id` 的事件，加 `SubagentStart`/`SubagentStop`），父会话自己的提示词、Stop、SessionEnd 与摘要保留。Cline 把 `agent_id` 放在每个事件上，根智能体的也不例外，所以一个 Cline 事件只有携带非空 `parent_agent_id` 时才是子智能体的，也只丢弃那些事件。Grok 的 `subagentType` 标记仍用于识别子智能体捕获。OMP 扩展把子智能体会话的每个事件都带 `agent_id` 上报，所以整个子智能体会话被丢弃，而顾问的工具调用留在其服务的会话里。这是刻意按项目设的：没有服务器级全局开关，所以在共享实例上让一个吵闹的项目选择启用，绝不会甩掉其他项目的子智能体捕获。

## 允许清单模式：标记作为选择启用（Allowlist mode）

默认情况下本文件是可选的——没有它的仓库仍会被捕获，标记只是*收窄*拿走的内容。安装时可以反转这一点：

```bash
ai-memory install-hooks --apply --capture-mode allowlist
```

在允许清单模式下，`.ai-memory.toml` 的存在**就是**选择启用。没有它的仓库完全不发出生命周期事件——提示词、工具调用与会话边界一概没有——在钩子进程里丢弃，在任何东西到达本地暂存或网络之前。不需要额外的键：既有标记已经让其仓库选择启用，无论它还配置了什么。

这改变了忘掉此文件的代价。默认下，忘掉意味着一个你可能没打算捕获的仓库被捕获；允许清单模式下，忘掉意味着一个你可能想要的仓库保持沉默。挑一个其失败你更愿意解释的方向。

该模式按安装存储而非按智能体，之后的裸 `install-hooks --apply`（含升级刷新）保持它不变。

它由原生 `ai-memory hook` 命令与生成的 TypeScript 集成（`pi`、`omp`、`opencode`、`opencode2`、`openclaw`）双重强制执行；每一方都把所选模式固化进去，并在任何 POST 之前带上同一道标记存在门。只有裸的脚本回退路径（`AI_MEMORY_HOOK_PLATFORM` 覆盖、Docker 宿主包装器、`setup-agent` 片段）不经任何一个强制点直接 POST 到服务器，所以允许清单模式不对它们设门。

## 把捕获路由到另一台服务器（`server`）

一台机器可以把钩子捕获投递给不止一台 ai-memory 服务器，例如你服务的每个组织都自建一台时。在本地给每台服务器登记一个名字，然后让仓库的标记挑一个：

```bash
ai-memory server add team-a --url https://memory-a.example.com --root ~/work/team-a --auth-token-stdin
ai-memory server add team-b --url https://memory-b.example.com --root ~/work/team-b --auth-token-stdin
ai-memory server list      # 名字、URL、根目录、以及是否已存 token；绝不显示 token
```

```toml
# ~/work/team-b/.ai-memory.toml
workspace = "team-b"
server = "team-b"          # 一个 profile 的名字，绝不是 URL
```

profile 存放在 `<data_dir>/servers.toml`；每个 token 单独存在 `<data_dir>/auth-tokens/<name>`，仅属主可读。标记、渲染出的钩子配置与进程命令行都绝不包含某个 profile 的 URL 或 token。没有 `server` 键的仓库继续使用 `install-hooks` 配置的服务器，与之前完全一样。`ai-memory uninstall` 把存储的 token 连同读取它们的钩子一起移除、保留注册表，所以之后的重装会把每个 profile 列成 `token: missing`，直到你重新存一个。

标记是仓库内容，所以要当它不受信任：它只能在**你**登记的服务器之中挑选。存在多个 profile 时，每个都必须声明 `--root` 目录，标记落在某个 profile 的根之外就不能选它。这正是阻止一个克隆来的仓库点名另一个团队 profile 的机制。

每种失败都失败关闭。点名的 profile 未知、没有 token、落在其根之外、需要它没有的根、或 `servers.toml` 畸形时，钩子对该事件**什么都不发**：不暂存任何东西、不取任何交接，并向钩子 stderr 发一行警告。它绝不回退到安装默认，因为那会把一个团队的捕获投到另一个团队的服务器上。

在你运行它们的检出上生效的命令走同一条路由，从而到达你的钩子捕获的那台服务器：`run`、`resume`、`continue`、`show`、`workstreams`、`workstream-search`、`rename-workstream`、`doctor`、`search`、`recent`、`read-page`、`write-page`、`delete-page`、`restore-page`、`handoffs`、`message`、`pending-writes`、`profile`、`lint`、`check-diff`、`forget-sweep`、`curator`、`auto-improve`、`auto-improve-report`、`embed`、`bootstrap`、`backfill`、`repair-backfill-timestamps`、`repair-split`、`finalize-session`、`rename-project`、`move-project`、`merge-project`、`move-session`、`purge-project` 与 `purge-session`（含不带 `--confirm` 的预览）。它们用 profile 的 URL 与存储的 token，绝不用你配置里的 bearer；profile 解析不了时，它们以与钩子相同的理由失败关闭。它们把 profile 的根与你 shell 口中的目录（`PWD`，当它与进程工作目录相同时）比对——智能体外壳向钩子上报目录用的也是这个——所以经符号链接到达的检出、或 macOS 的 `/var`（实际是 `/private/var`）对两者路由一致。环境里的 `AI_MEMORY_SERVER_URL` 仍对一次调用胜出，`AI_MEMORY_IGNORE_MARKER=1` 像跳过作用域一样跳过标记。安装级命令（`status`、`list-projects`、`backup`、`user`、`api-key`、`project access`、`setup` 与其他管理命令）继续使用配置好的服务器。`run --jail` 拒绝 profile 路由的检出，因为被监禁的运行读不到 profile 的 token；为那次启动改设 `AI_MEMORY_SERVER_URL` 与最小权限的 `AI_MEMORY_AUTH_TOKEN`。

与其他键不同，路由沿树向下继承。由声明了 `server` 的最近标记决定，所以只设 `workspace`、或只设 `[capture]` 的嵌套标记保留其祖先的 profile。嵌套标记可以选另一个 profile，但仅当那个 profile 的根容纳它时。`$HOME` 之外搜索不在检出根停止，所以仓库之上的组织级标记（`/srv/work/team-b/`）仍能路由它。`$HOME` 之内与其他键一样停在 `$HOME`。注意允许清单模式保持自己的最近标记规则：`$HOME` 之外，唯一标记是那个组织级标记的仓库会被路由但不被选择启用，所以允许清单模式下它在自己拥有标记之前什么都不发。

选择在形状上也失败关闭：

- 未加引号或空的 `server =` 是一个通不过名字校验的选择，绝不是无声的「没有选择」。
- UTF-8 BOM 或游离的非 UTF-8 字节藏不住这个键。
- 向上路径上读不了的标记被拒绝（`rejected-unreadable-marker`），因为它可能声明了一个 profile。
- payload 不带 `cwd` 的事件改由钩子进程的工作目录路由，而不是落到安装默认。

对既有 profile 重跑 `ai-memory server add`，省略 `--root` 时保留其根，所以轮换 token 不能解除该限制。改 profile 的 `--url` 而不给新 token 会先丢弃旧 token：token 属于签发它的那台服务器，所以 profile 拒绝事件，直到你为新 URL 添加一个。`[servers.<name>]` 表与内联 `servers = { ... }` 表都能被这些命令读取与更新。

对一个目录核查决策而不发送任何东西：

```bash
echo '{"cwd":"'"$PWD"'"}' | ai-memory hook --event user-prompt-submit --agent claude-code \
  --server-url http://127.0.0.1:49374 --check-capture
```

`server_resolution` 是 `install-default`、`marker`，或 `rejected-unknown-profile`、`rejected-no-token`、`rejected-outside-roots`、`rejected-roots-required`、`rejected-invalid-profile-name`、`rejected-unreadable-marker`、`rejected-invalid-registry` 之一。`server_profile` 点名 profile；不打印任何 URL、路径或 token。

**受支持的集成。** 原生 `ai-memory hook` 命令路由 profile，包括会话启动交接取数、之后排放的暂存事件，以及一次性的启动补跑。生成的 OpenCode 插件（`opencode` 与 `opencode2`）让 profile 仓库经那个原生钩子路由：其事件与会话启动交接被捕获到 profile 的服务器上，用 profile 自己的 token，绝不是安装默认。插件把它从标记里读到的 profile 名作为 `ai-memory hook --expected-profile` 传入，原生二进制从目录重新解析路由，除非恰好是该 profile 否则不捕获任何东西，所以走岔的向上行走或缺失的二进制是丢弃而不是回退。其他生成的集成（`omp`、`pi`、`openclaw`）暂不路由：标记选了 profile 的仓库从它们那里什么都不发、也不取交接。脚本钩子（`AI_MEMORY_HOOK_PLATFORM` 覆盖、Docker 宿主包装器与 `setup-agent` 片段用的 `.sh` 与 `.ps1` 包）同样不能路由，也同样丢弃被路由仓库的事件与交接取数。早于这一变更的客户端忽略该键、投递到其安装默认，所以在共享标记上加 `server` 之前先升级每个客户端。

**已知限制。**

- **同一数据目录混用新旧二进制。** 暂存事件把其 profile 记在一个更老二进制不认识的字段里。老的 `ai-memory` 排放同一个暂存时，会把 profile 事件当安装默认事件处理：它可能用安装 token 重试一条被拒的，或把一条发往已死环回端口的重发给 `config.toml` 里的服务器。共享同一数据目录的每个安装都要升级。
- **MCP。** profile 路由钩子捕获与上面列出的检出命令，`ai-memory run` 及其托管运行台账包括在内。MCP 服务器入口（含 `ai-memory mcp-bridge`）仍与其配置时的服务器对话，所以在被路由的仓库里它到达的是安装默认。给那个仓库的 MCP 客户端用一个逐仓库的 `.mcp.json` 指向它自己的服务器。
- **OpenCode 的被路由交接。** 原生钩子只认领一次交接，所以它认领了 profile 仓库的交接、OpenCode 插件还没注入就崩溃时，那份交接丢失（与原生会话启动路径已有的窗口相同）。插件也不捕获被路由的同 profile `session.moved`：其会话启动由交接路径拥有，而交接路径不会在会话中途搬移时运行。跨 profile 搬移与之前一样不受支持。

profile 只用静态 token。OIDC `auth.json` 留在安装默认一侧，绝不递给 profile 的服务器。

**一台服务器，多个身份。** 两个 profile 可以共享一个 URL、只差 token。在按用户限制项目的共享服务器上（#708），这让每个仓库以有权访问它的那个账号认证：

```bash
ai-memory server add team-a --url https://memory.example.com --root ~/work/team-a --auth-token-stdin   # team-a 账号
ai-memory server add team-b --url https://memory.example.com --root ~/work/team-b --auth-token-stdin   # team-b 账号
```

不同 profile 的事件绝不共享一个请求，每个 profile 的重试只用它自己的 token。

## 捕获排除（Capture exclusions）

用下面这个确切的按仓库形状 `[capture]` 加 `ignore_paths = [...]`，让匹配路径下的已识别文件工具与 shell 工具活动不进捕获：

```toml
[capture]
ignore_paths = ["private/**", "~/personal-notes/**"]
```

> **`ignore_paths` 对 shell 命令与未知工具是尽力而为的过滤器。** 文件工具按其显式路径字段匹配，但 shell 命令只被词法地读取，匹配器没有列出的工具则完全不被读取。下面列出的[缺口](#capture-exclusion-residuals)仍然存在：shell 变量（`$VAR`）、命令中的 `cd`、符号链接、对父目录的递归搜索、未知工具，以及命令从文件或 heredoc 读入的脚本。敏感项目请用**允许清单捕获模式**（`install-hooks --capture-mode allowlist`，见上文）并让那个仓库不放标记。那个模式才是严格保证：无标记仓库的任何东西都完全不被捕获。

把决策记录保存在树里的仓库（一个 ADR 目录、一个 [Keep the Why](https://github.com/oliver-zehentleitner/keep-the-why) 的 `context/` 树）也属于这里：`ignore_paths = ["docs/adr/**"]` 或 `["context/**"]`。那份记录归仓库所有；没有这个排除，智能体对它的读取会被捕获，整编还会把它编进不随仓库走的 wiki 页面，记录一旦被新版本取代，这份副本马上就过期了（见 [`usage.md`](/usage/) 的「Repo-native decision records」一节）。

**最近的** `.ai-memory.toml` 是权威；标记的节不合并。缺 `[capture]` 节或 `ignore_paths = []` 视为未激活、保持现有行为。`[capture]` 只接受 `ignore_paths`：未知键、无效的类型/glob/根、不可读的标记、或超过 64 KiB 的标记，都会让整个捕获策略失效而不是部分应用。表的任何 TOML 写法都行（`[ capture ]`、`["capture"]`，或顶层点号式 `capture.ignore_paths = [...]`），而 TOML 拼不出普通表的形状（内联 `capture = { ignore_paths = [...] }`、`[[capture]]`、`[capture.x]` 子表、第二个 `[capture]`）都无效。原生钩子与生成的 TypeScript 集成对每种写法给出相同判定。

模式匹配整个词法归一化的路径，不是子串。只用 `*`、`?`、`**`；相对模式以标记目录为根，相对的文件工具路径从事件实际 `cwd` 解析，`~/` 展开到家目录。当智能体外壳按命令运行目录之外的另一个目录路由事件（workspace 根，或 Codex 会话的目录）时，相对参数从两者都解析，取更严格的判定。所有平台都用正斜杠。POSIX 匹配区分大小写；Windows 驱动器/UNC 匹配 ASCII 不区分大小写。上限：128 个模式、每模式 1,024 字符、32 个直接候选与每候选 4,096 字符、100 万次有界模式/候选比较。

与 `.gitignore` 不同，`**/` 匹配一个或多个目录、绝不匹配零个：`**/.env` 匹配 `sub/.env`，不匹配标记目录里的 `.env`；`docs/**/x.md` 不匹配 `docs/x.md`。两个都要时就把两种形式都列上（`[".env", "**/.env"]`）。结尾的 `/**` 确实匹配目录本身（`secrets/**` 覆盖 `secrets`）。

对夹具验证过的直接文件工具，ai-memory 只读取显式路径字段与有文档记载的多文件调用直接数组。任一候选匹配时，整个事件在到达暂存、队列、网络、传输日志或服务器存储之前被**本地丢弃**。策略激活时，已识别的搜索/列表工具被保守丢弃；缺失或畸形的已识别文件候选、不支持的已识别 schema、或无效策略（对文件、搜索/列表与 shell 工具都一样）变成**仅元数据**形式。该形式只含有界的路由/工具/决策元数据，绝不含路径、模式、参数、输出、错误、标题或嵌套 payload。读取早前调用所启动命令之输出的工具（Claude Code 的 `BashOutput` 与 `TaskOutput`、Codex 的 `write_stdin`、Hermes 与 OpenClaw 的 `process`、GitHub Copilot CLI 的 `read_bash`/`write_bash` 及其 PowerShell 孪生）在策略激活或无效时变成仅元数据，因为没有任何东西能证明它们读取的命令避开了每一条被忽略的路径。同理，读取智能体外壳为早前工具保存的输出文件的文件或 shell 工具，在策略激活或无效时也是仅元数据：Claude Code 保存的大结果（`~/.claude/projects/<project>/<session>/tool-results/…`）与后台任务输出（`<tmp>/claude-<uid>/<project>/<session>/tasks/<id>.output`）、OpenCode 的截断输出（`<data>/opencode/tool-output/…`）与 Pi 的（`<tmp>/pi-bash-<id>.log`）。可能匹配这类文件的 glob 也算数（`cat ~/.claude/projects/*/*/tool-results/*`）：glob 的每一段都契合它与之共享匹配的某个目录或文件名，且至少一个契合段必须逐字拼出该名字独特文本的一部分（`claude`、`projects`、`tool-results`、`tasks`、`.output`、`opencode`、`tool-output`、`pi-bash-`），至少连续三个字符：`tool-res*` 与 `/tmp/pi-*` 算数，而 `ls src/*`、`tail -n 50 log/*.log` 与 `cat /tmp/*.log`（其通配符正站在 `pi-bash-` 该在的位置）只是普通 glob。其余未知工具保持现有行为。GitHub Copilot CLI 运行时的 `view`、`create` 与 `str_replace_editor` 名字是文件工具，从其 `path` 参数读取。

Gemini CLI 的 `read_many_files` 是文件工具，其 `include` 条目（旧版本叫 `paths`）是 Gemini 大小写不敏感展开的 glob，`**` 可达任意深度。ai-memory 读取每一条目，任何一条点名被忽略路径、或可能展开成一条时，整个调用被丢弃，与 Gemini 一致地大小写不敏感匹配：`docs/adr/**` 之下 `docs/adr/x.md`、`docs/*/x.md`、`docs/**` 与 `**/*.md` 都被丢弃，而 `src/**/*.rs` 与根级 `*.md` 不会。`**` 之后的 `..` 两种读法都查，因为 `**` 既能匹配零个目录也能匹配多个。Gemini 递归读取点名目录的条目，而匹配器分不清目录与文件，所以可能包含被忽略路径的条目也丢弃调用：`docs/adr/**` 之下 `docs`、`.` 与 `docs/` 被丢弃，而 `src` 与 `README.md` 不会。其 `exclude` 列表绝不减去被忽略路径。使用匹配器无法求值的 glob 语法（`[…]`、`{…}`、`(…)`、`!`）的条目让调用**仅元数据**。

OMP 的 `read` 与 `write` 可以经 `path` 的后缀点名一个文件：行选择器（`notes.txt:450-455`、`:-5`、`:raw`）、归档成员（`vault.zip:notes/a.md`）、SQLite 表或行（`app.db:users:42`）、可执行视图（`bin:main`）、视频时间或查询（`data.json?q=.items`）。全名对应的文件存在时 OMP 读它，否则读后缀之前的部分，所以 ai-memory 也匹配 `:` 或 `?` 之前路径的每一段：`secrets.env:1-20` 与 `key.pem:1-40` 在 `secrets.env` 与 `*.pem` 之下像裸名一样被丢弃，`vault.zip:notes/a.md` 在 `vault.zip` 之下被丢弃。Windows 驱动器或设备前缀（`C:`、`\\?\`）不终结任何一段，而超过 32 段的路径是**仅元数据**。

两个外壳还会在打开文件前改写文件工具路径，ai-memory 也匹配改写后的路径。OMP 的 `read`、`write` 与 `edit` 丢掉路径前游离的前导 `:`（`:/repo/secrets.env`、`:./key.pem`）以及绝对路径或 `~` 前的前导 `@`（`@/repo/secrets.env`）。Pi 的丢掉任何前导 `@`（`@secrets.env`）。两者都把 `file://` URL 读作其点名的路径。在生成的扩展里，以 `:` 开头的路径是**仅元数据**，因为扩展无法给它定位。

已识别的 shell 工具（`Bash`、`PowerShell`、`shell`、`exec`、`execute_bash`、`terminal`、Gemini CLI 的 `run_shell_command`……）没有路径字段，所以命令行按词法切分成词，切法与 POSIX shell 的引号与分词规则一致，不展开、不执行任何东西。Codex 的 shell 调用（含其 `exec_command` 路径）以 `Bash` 到达钩子，命令在 `tool_input.command` 里。以参数向量给出的命令把每个元素当作一个词（带空格的路径整体保留，至多 256 字符），同时每个元素自身也再切分。含不止一个词的词再按同样方式切分，无论它是参数向量元素、带引号的脚本（`bash -c '…'`、`sh -c "…"`），还是双引号里的命令替换（`"$(…)"` 或反引号），所以脚本像任何命令行一样被读取，最深四层引号；嵌套更深的脚本是**仅元数据**。带引号的消息提到被忽略路径（`git commit -m "…docs/adr/…"`）时也照样丢弃事件。ANSI-C 字符串（`$'…'`）被解码，普通字母前的反斜杠被去掉，单引号之外的反斜杠-换行把两行接起来，与 shell 的行为一致。带参数默认值的词（`${X:-docs/x.md}`，也包括 `:=`、`:+` 与不带 `:` 的形式）也带着操作数在原位被读取。在 `PowerShell` 工具之下或 Windows 宿主上，命令还被按剥掉 PowerShell 反引号与 cmd 脱字符（caret）转义的方式读取。每个非旗标（flag）参数，加 `--flag=value`、`NAME=value` 或 PowerShell `-Param:value` 词的取值，加粘在短旗标上的取值（`-fdocs/x.md`），加任意大小写的 `file:` URL 的本地路径（在其 `?` 查询或 `#` 片段处截断，然后解码 ASCII 百分号转义），都像文件工具路径一样解析：工具有自己的 `workdir` 参数（Gemini CLI 的 `dir_path`、Antigravity 的 `Cwd`）时从它解析，否则从事件的 `cwd` 解析。`~/`（与 PowerShell 的 `~\`）是家目录，`~+` 是工作目录。`~-`、`~N` 或 `~name` 之下的参数（上一个目录、目录栈、别的账号的家目录）点名的是只有运行中 shell 才知道的目录，所以策略激活时该命令是**仅元数据**。只有 shell 会展开的波浪号才算数：带引号的（`git commit -m "fix ~approx"`、`grep '~[a-z]+'`）、参数向量元素里的、或带引号消息里的是字面量；`sh -c` 跑的脚本或命令替换里的则被读取。PowerShell 自己解析 `~`，所以在 `PowerShell` 工具之下或 Windows 宿主上每个波浪号都算数。嵌套超过四层的参数默认值让命令**仅元数据**，默认值里的反斜杠转义（`${X:-d\ocs/x.md}`）按 shell 的读法读取。git 对象名里的路径（`HEAD:docs/x.md`、`:docs/x.md`）从 `cwd` 与标记目录两处解析，因为 git 从仓库根读它。任一处匹配模式时整个事件被**丢弃**，与匹配的文件读取完全一样。含 `*` 或 `?` 的参数在其 glob 能够到模式的目录时也匹配：`cat docs/*/0001.md` 在 `docs/adr/**` 之下被丢弃，仓库根的 `cat *.md` 不会。zsh 与 bash 的 `globstar` 下 `**` 既可匹配零个目录也可匹配多个，所以其后的 `..` 两种读法都查。5.2 之前的 bash（macOS 自带 3.2）还让以点开头的模式匹配 `..` 条目，所以可能如此的目录段（点后跟 `*`、`?` 或容点的类）也被当作 `..` 读取。超出匹配预算的命令被丢弃。没有任何参数直接匹配的命令在使用匹配器不求值的语法时是**仅元数据**：未加引号的花括号展开（`docs/{adr,x}/1.md`、`{1..3}`）、方括号类（`docs/ad[r]/1.md`，含以 `]` 开头的）、zsh glob 组或 extglob（`docs/(a|b)/1.md`、`@(…)`），或 ANSI-C 字符串里的数字或控制转义。对 `sh -c`（也越过 shell 选项及其取值，如 `bash -o pipefail -c`）、`su -c`、`script -c`、`eval` 或命令替换所跑脚本里的这些语法同样成立，但在带引号的消息或模式里不成立（`git log --format='%h {a,b}'`）。带引号或转义的花括号与方括号、`${…}`、`{}`、`[ -f x ]`、`$(…)`、`<(…)` 与 `( … )` 子 shell 不受影响；粘着括号的词（`f()`、`(a|b)x`）也算 glob 组。内联解释器代码（`python3 -c`、`node -e`、`ruby -e`、`perl -e`、`php -r`、`lua -e`、`Rscript -e`、`osascript -e`、`deno eval`，也含带取值选项之后的，如 `python3 -W ignore -c`）在策略激活时是**仅元数据**，除非其某个词直接点名被忽略路径——那会丢弃它：代码可以在运行时拼出路径（`'docs/' + name`），所以词法匹配排除不了任何东西。Hermes Agent 的 `execute_code` 工具运行给它的程序源码，出于同样理由在策略激活时仅元数据。运行脚本文件或模块（`python3 -m pytest`、`node build.js`）不受影响。长于 1 MiB 的 shell 命令（1,048,576 字符，按参数向量元素求和）完全不被读取：策略激活时仅元数据，其标记查找（见下）算作不可证明，这让它在没有标记的目录里也是仅元数据。变量、命令替换、`cd` 状态与完全不带路径的命令（`rg TODO`、`git diff`）不被跟随，所以其输出仍被捕获。无效策略让 shell 命令**仅元数据**，与文件工具一样，因为坏掉的标记无法证明其参数避开了每一条被忽略路径；命令读不了时也如此。macOS 的默认文件系统忽略大小写，其上原生钩子与生成的集成对文件工具与 shell 路径做大小写无关匹配（`NOTES/X.md` 匹配 `notes/**`，`ÄRGER/x.md` 匹配 `ärger/**`），并像其文件系统那样把分解重音当组合字母；其他 POSIX 宿主区分大小写比较，Windows 路径总是忽略 ASCII 大小写。

Claude Code 2.1.269 及以后还能在 `tool_response.bashEditDiff` 里上报 `Bash` 命令改过的文件（其 `changedFiles` 与每个 diff 的 `filePath`；见 [Claude Code 的钩子参考](https://code.claude.com/docs/en/hooks)里的 Bash 工具）。这些路径像文件工具路径一样匹配，所以不点名被忽略路径、但改写了它的命令（`make gen`、`npm run codegen`）被**丢弃**，连同其输出与被忽略文件的 diff。不是该形状的列表，或点名超过 Claude Code 所发 200 个文件的列表，在策略激活时让调用**仅元数据**。Claude Code 只在某些权限模式或带其 `bashEditDiffEnabled` 设置时写这份列表，漏掉 Git 忽略的文件，并自称尽力而为，所以它没列出的改动不被匹配。

Windows 会话（事件的 `cwd` 是驱动器或 UNC 路径）里，文件工具路径、shell 参数与 `workdir` 按照要打开的 Windows 文件来读，所以被忽略文件的其他拼法也匹配其模式：Git Bash、MSYS2 与 Cygwin 的 `/c/Users/me/repo/x` 与 `/cygdrive/c/...` 即 `C:\Users\me\repo\x`；不带驱动器的有根路径（`/repo/x`、`\repo\x`）在 `cwd` 的驱动器上；`\\?\`、`\\.\` 与 `\??\` 前缀以及本地管理共享（administrative share，`\\localhost\C$\...`、`\\127.0.0.1\C$\...`）点名的是驱动器本身；备用数据流（alternate data stream）后缀（`private.md::$DATA`、`private.md:stream`）与每段结尾的点与空格（`private.md.`、`secrets. \x`）被剥掉。其他任何设备路径（`\\.\pipe\x`）让文件工具仅元数据。原生工具从 `cwd` 驱动器的根读 `/c/x`（`D:\repo` 之下即 `D:\c\x`），而不是像 Git Bash 那样，所以两种读法都会检查，任一匹配即丢弃调用。`cwd`、标记目录与绝对模式按同样方式读，所以从 `\\?\C:\repo`、`\\?\UNC\server\share\repo` 或 `\\localhost\C$\repo` 启动的会话把 `docs/private/**` 与 `C:\repo\docs\private\a.md` 匹配，而拼作 `\\?\C:\repo\docs\private\**` 的模式从 `C:\repo` 起也能匹配它。PowerShell 与 cmd 不用反斜杠转义，所以 shell 命令还被按保留每个反斜杠的方式读取：`Get-Content \\server\share\x`，裸写或双引号，点名的都是 UNC 路径。PowerShell 的提供方前缀先被剥掉：`FileSystem::C:\repo\x` 与 `Microsoft.PowerShell.Core\FileSystem::C:\repo\x`（任意大小写）点名 `C:\repo\x`。匹配器无法定位的 shell 参数或 `workdir` 让命令仅元数据：驱动器相对路径（`C:docs\x`，或光秃的 `C:`）——Windows 从那个驱动器自己的当前目录解析它——以及不点名驱动器或共享的设备路径（`\\?\GLOBALROOT\Device\...`、`\\.\HarddiskVolume3\...`、`\\?\Volume{...}\...`）。`/s` 这类旗标、URL 与普通路径仍可定位。Windows 标记装不下 POSIX 绝对模式（`/c/repo/docs/**`、`/docs/**`）：没有哪个 Windows 候选能匹配它，所以标记无效并失败关闭；把它写成相对标记的、或带驱动器的（`C:/repo/docs/**`）。POSIX 会话里这些一概不适用——`/c/x`、结尾的点或冒号都是名字的一部分。

一个检出的排除在其任何调用来源处都保护其文件。对每个文件工具目标（`apply_patch` 是其 `*** Add File:`、`*** Update File:`、`*** Delete File:` 与 `*** Move to:` 头点名的文件，按 Codex 的读法在跳过前导空白后读取）、搜索/列表工具的每个目录、文件与形似路径的 glob 参数（Grep、Glob、LS、`grep_search`、`glob`、`list_directory`、`search_file_content`、带 `file_glob` 过滤器的 Hermes `search_files`，及其他智能体的对应物；grep 的 `pattern` 是正则表达式，不读取）、每个拼出路径的 shell 参数（含分隔符的，经 `~/` 展开后）加上工具的 `workdir`，以及 Claude Code shell 调用列为已改的每个文件，原生钩子与生成的集成按与事件自身相同的词法行走找出治理那个位置的标记，当它是另一个检出的（或事件目录没有标记）时也应用那个标记的策略：从兄弟检出 `cat ../other/secrets.env` 或 Grep `../other/secrets.env`、或从无标记目录发起 Hermes 终端调用，在 `other` 忽略 `secrets.env` 时被丢弃（搜索触及带激活策略的检出即被丢弃，与在其自己的检出里一样），那里的标记坏了则调用仅元数据。每个目录只查一次，一次查找对一个目录学到的东西服务其下每个其他位置，所以深树里的许多路径每个目录只花一次检查。点名超过 4,096 个路径位置或 16 个其他标记的调用仅元数据，目标读不了或解析不了的文件工具也是。这些查找与下文 glob 行走共享预算（50 ms，至多 16,384 次文件检查）；glob 的前导目录在其下的行走之前被查找。事件自身检出之外的位置先查，在那里预算耗尽让调用仅元数据；自身检出之内事件自身的策略已经生效，所以在那里耗尽即结束查找、调用保持其处置。

目录名里带 glob 语法的位置（`cat ../*/secrets.env`、从父目录 `cat */secrets.env`、`../{a,b}/x`、`../[ab]/x`）从其字面前导目录查找。前导目录落在事件自身检出（放 `.git` 的目录）之外时，glob 可能经过的每个目录都查一下有没有自己的标记：`*`/`?` 段列出名字匹配它的子目录（忽略 ASCII 大小写），类、花括号或组段列出所有子目录，`**` 列出除事件自身检出之外的整棵子树，所以 `ls ../**/README.md` 不会列出它运行所在的检出。前导目录在事件自身检出之内的 glob 不被行走，所以 monorepo 里 `cat packages/*/package.json` 无论有多少包都不花钱。你家目录之上或之处的 `.git`（dotfiles 仓库）或文件系统根的 `.git` 不让那个目录成为这些规则里的自身检出，所以从 `~/Projects` 发的 `cat */secrets.env` 仍对照它触及的各检出检查。符号链接从不跟随。行走至多读 32,768 个目录条目、至多访问 256 个目录、每次调用至多 50 ms；越过任一界限调用即仅元数据，能离开其前导目录的 glob 语法也是：跨分隔符的花括号或组、`..` 或 `~` 备选项、拼出一个的花括号展开、或老 bash 会展开成 `..` 的花括号构建目录名（`.{*,x}/`）。shell 参数里 shell 不展开的 `(` 或 `{` 是文本，不是 glob 语法：引号里或转义的（`awk '{print $1/2}'`、`jq '(.a // "x")'`、`echo 'a/{b'`），或无 shell 运行的参数向量元素里的。仍然列出备选项的带引号花括号（`rg -g '{a/x,b}'`）也按每个备选项查一次，因为 glob 自己参数的程序会展开它们。大到列不出来的花括号展开（超过 64 词）只有在其碎片能拼出这种词时才算离开；整数与字母序列拼不出，所以 `touch test/file{1..200}.txt` 与 `cat data/{a..h}{1..9}.csv` 像任何其他 glob 一样被行走。`**` 之后的 `..`，与老 bash 可展开成 `..` 的点 glob 目录段（`.*`、`.?`、`.[[:punct:]]` 这种类，或 `.@(.)`、`.+(.)` 这样的 extglob），两种读法都查；zsh glob 组与 ANSI-C 数字转义按 shell 展开它的方式查，双引号脚本里也一样（`bash -c "cat \$'…'"`、`eval "…"`）——其 `$` 前的反斜杠被外层 shell 去掉。更老的服务器丢弃这些仅元数据的 shell 与输出读取器事件，所以先升级服务器再升级客户端。在传输之前排除内容之所以要紧，是因为排除后就无法再到达观察/FTS、会话页、交接、评审请求、提案或日志。

这是词法捕获边界，**不是完整的 DLP**。它不解析符号链接、junction、bind mount 或 Windows 8.3 别名。shell 命令只按词法匹配（见上），补丁只读其文件头；提示词、助手文本、通知与引用内容不可按路径归因。一个文件的内容在另一个路径下的副本也不会被回链到它。上文列出的外壳输出文件在策略之下被回读为仅元数据；想把这些回读完全丢掉，往 `ignore_paths` 里加例如 `"~/.claude/projects/**/tool-results/**"`（对每个文件都生效，不只是被忽略的那些）。显式加上每个相关的可见别名，不要指望这个功能检测到私有内容的每一种被提及方式。

<a id="capture-exclusion-residuals"></a>这些缺口是词法匹配固有的，保持敞开：

- shell 变量（`$VAR`）不被展开，命令替换的输出不可知（其自身的词会被读取）；
- 命令里的 `cd` 不被跟随（工具自己的 `workdir` 会被）；
- 符号链接按设计不解析；
- 经 shell 对父目录的递归搜索（`grep -r x docs`、`rg x`）不点名被忽略路径，所以其输出保留；
- 从文件读的脚本（`bash run.sh`、`python3 tool.py`）不被读取，喂给解释器的 heredoc（`python3 - <<EOF`）只按其拼出的词读取；
- git 从仓库根解析 `REV:path`，仓库根由标记目录与 `cwd` 近似，工具自己的目录选项（`git -C dir`、`make -C dir`）不被跟随；
- 匹配器没有列出的脚本运行器与解释器（带 `getline` 的 `awk`、`watch`、`flock … -c`、`su user -c`）只按其拼出的词读取：那里点名的被忽略路径仍丢弃事件，但其内的花括号展开或内联代码不被识别；
- 裸词点名另一个检出的目录（`grep -r x other`）不为那个检出的标记做查找，只有拼出路径分隔符的参数才查；对字面目录的递归搜索（`path` 为 `..` 的 Grep）不走进其下的各检出，前导目录在事件自身检出之内的 glob 不被行走，所以嵌套其内的检出只有点名它的路径才能到达，glob 也不穿过符号链接目录；紧挨 glob 语法的参数展开（`${X}/*/x`）不被行走；保存在上文默认位置之外的外壳输出文件（名字缺 `claude` 的 Claude Code 配置目录）被当普通文件读取；
- 保存输出 glob 只有逐字拼出输出文件独特名字的连续三个字符才算数，所以没有这种字面串的 glob（`/tmp/p?-b*`）按普通 glob 读取；要求字面文本正是 `cat /tmp/*.log` 与 `tail log/*.log` 保持普通的原因；
- 自身检出在命令跑完后才定，所以创建 `.git` 的命令（`touch .git; cat */x`）让自己的目录成为自身检出、其 glob 不被行走；家目录之上或之处的 `.git` 绝不算数，其他目录里的算数；
- 嵌在自身检出之内的标记只在查找预算尚存时被找到（最浅的路径先查）；预算用尽后余下路径由事件自身的策略治理；
- 粘在短旗标上的取值只在旗标第一个字母之后读取，不在旗标簇之后（`-rf…`），且 `file:` URL 的非 ASCII 百分号转义不被解码；
- OMP 与 Pi 以匹配器不跟随的方式解析文件工具路径：两者都在打开前展开 `~` 并归一化 Unicode 空格，Windows 上的 Pi 把 Git Bash 的 `/c/x` 读成 `C:\x`，OMP 把不点名任何文件的 `read` 路径在逗号、分号或空白处切成多个文件，所以 `ignore_paths` 只看到拼写的路径、其 `:` 或 `?` 之前的各段，以及上文的 `:`、`@` 与 `file://` 改写；
- Windows 会话里拼作 `/c/x` 的 shell 工具 `workdir` 只按 Git Bash 的读法（`C:\x`）读取，所以从它解析的参数错过了原生工具的读法（`D:` 上 `cwd` 之下的 `D:\c\x`）；拼成那样的文件工具路径或 shell 参数则两种读法都读；
- 生成的 TypeScript 集成与原生钩子一样严格检查 `[capture]` 表，并拒绝文件任何位置上的标记结构错误（既非表头也非键/值对的行、没闭合的数组或内联表），但不校验其他取值的 TOML（未加引号的 `x = nope`、另一张表里的重复键），所以这类错误只在原生钩子里让策略失效；
- Windows 上只有 `localhost` 与 `127.0.0.1` 被读作本机：管理共享的另一个环回或主机别名（`\\127.0.0.2\c$`、`\\127.1\c$`、`\\<hostname>\c$`）或 `\\wsl$\...` 路径按其拼写的 UNC 路径匹配，而不是按它到达的驱动器（管理共享通常需要提权进程）；
- Windows 匹配只折叠 ASCII 大小写，所以在非 ASCII 字母大小写上有差（`É` 与 `é`）的模式与路径在 Windows 上不匹配；
- Windows 会话里，同一命令还持有一个可定位路径、其 POSIX shell 读法（每个反斜杠转义下一个字符）能拼出它时，驱动器相对参数算已定位——Git Bash 就是把 `C:\repo\x` 读成 `C:repox` 的；形如 `X:y` 的无害词（`sed s:a:b:`）或 `\\.\NUL`、`\\.\pipe\x` 这类设备路径让 Windows 命令仅元数据；
- 匹配器没有列出的工具保持现有行为。

内容绝不能被捕获的项目，用允许清单捕获模式（见上文）并让那个仓库不放标记。

### 受支持的集成与刷新

捕获策略 v1 由原生 `ai-memory hook` 命令（含原生 POSIX/Windows 钩子命令）与生成的 OpenCode、OMP、Pi、OpenClaw 集成强制执行，包括上文的词法 shell 命令匹配。该路径受支持时，本地安装器默认用原生命令。Linux/macOS Docker 包装器的普通 `install-hooks` 路径用的是其经校验和验证的原生宿主客户端，也受支持。遗留的 `.sh`/`.ps1` 钩子、显式兼容覆盖与纯远程/手工 Docker 脚本包**不**强制执行。升级后重装钩子或刷新/重装生成的插件；既有钩子/插件保持其原行为。安装器的能力输出描述所选集成。

新客户端对旧服务器保持安全，因为剥离与丢弃发生在客户端。旧客户端对新服务器保持旧行为，无法强制执行仅宿主的标记策略；服务器无法警告它从未见过的策略。该策略不增加 MCP 工具、不增加数据库迁移。

### 本地检查一个决策

`ai-memory hook --event ... --agent ... --check-capture` 从 stdin 读一个 JSON payload，不做任何暂存、队列、排放、网络或交接工作。它只打印有界的决策元数据（协议版本、策略状态、工具族、路径数、处置、提取状态），绝不含路径、模式或 payload 内容：

```bash
printf '%s\n' '{"session_id":"demo","cwd":"/example/workspace","tool_name":"Edit","tool_input":{"path":"docs/example.md"}}' \
  | ai-memory hook --event post-tool-use --agent claude-code \
      --server-url http://127.0.0.1:49374 --check-capture
```

同一检查还报告净化后的 `scope` 提示（`workspace`、`project`、`project_src`、`project_strategy`、`identity`、`identity_src`、`identity_style`、`server_may_remap`）与 `scope_resolution`。这些是本地提示，不是服务器查找：检查不创建项目，且可能报告服务器之后会重映射的服务器派生坐标。部分标记作用域失败关闭。`event_admits_capture` 报告生命周期资格。外部生产者用 `policy_admits_capture`——它还检查排除与服务器 profile 解析，同时忽略 `AI_MEMORY_CAPTURE_OWNER`。既有的 `admits_capture` 字段仍报告原生捕获准入。每个作用域提示限 512 字节。超大的名字被省略（`null`）、报告 `scope_resolution: "unavailable"` 并拒绝生产者准入；原生路由不变。原生钩子能为只声明 `workspace` 的标记派生项目。生产者预检更严格：声明两个名字，或提供 `repo-root` 让两者都能本地解析。缺 cwd 也返回不可用作用域并拒绝生产者准入。

正常捕获契约刻意收窄：受支持的 Claude Code、OpenCode、Pi、OMP 与 Antigravity 工具事件只保留规范工具族、其有文档 schema 证明存在时的智能体提供已验证调用 ID、以及 PostToolUse 结果类别。`PreToolUse` 绝不保留命令、参数、路径、输入体或任意工具名。MCP 调用留在 `unknown` 族里，没有输入或输出。Claude Code、Codex 或 Hermes Agent 提供 `mcp__<server>__<tool>`，或 Antigravity CLI 在其 `call_mcp_tool` 包装里提供 `ServerName` 与 `ToolName` 时，它们可以保留 `mcp_server` 与 `mcp_tool`。等价的前缀名必须落在 64 个 ASCII 字母、数字、`_` 或 `-` 之内。`PostToolUse` 追加其既有的工具响应/错误摘录，并把完整渲染体钳制在 2,000 个 UTF-8 安全字节。Antigravity 的成功文件编辑事件回退到 `toolCall.args` 里有界的替换或写入内容字段，因为其钩子 payload 不含输出字段；失败的编辑保留错误。该回退仅限 Antigravity，且随任何被捕获排除拒绝的事件一起丢弃。不支持的工具信封不获得 PreToolUse 体，关联只靠匹配智能体提供的调用 ID。用户提示词存储其提示词文本（Claude Code 钩子以 `--no-capture-prompts` 安装时除外），通知存储其消息/文本，压缩后存储其摘要；其他事件体除非显式支持目前为空。Stop/助手消息捕获默认关闭且从不持久化；只有安装指南描述的显式双重选择启用（客户端 `install-hooks --capture-assistant` 加服务器 `capture_assistant`）才可用，摘录双侧净化并有界。它不受本标记文件门控——助手文本不可按路径归因，`.ai-memory.toml` 无法收窄它。元数据头是封闭的；PostToolUse 的响应/错误摘录保持既有的有界内容捕获。捕获排除只在路径有已证明 schema 的地方评估，所以不声称过滤那些其他体。

## 四个典型示例

### 多客户

```
~/projects/movvia/.ai-memory.toml     → workspace = "movvia"
~/projects/cliente-x/.ai-memory.toml  → workspace = "cliente-x"
~/personal/.ai-memory.toml            → workspace = "personal"
```

结果：

- `~/projects/movvia/pe-api-core` → workspace = `movvia`，project = `pe-api-core`
- `~/projects/cliente-x/api`      → workspace = `cliente-x`，project = `api`
- `~/personal/blog`               → workspace = `personal`，project = `blog`

### 分组包的 mono 仓库

```
~/projects/movvia/.ai-memory.toml              → workspace = "movvia"
~/projects/movvia/pe-portais/.ai-memory.toml   → workspace = "movvia"
                                                  project   = "pe-portais"
```

结果：

- `~/projects/movvia/pe/pe-api-core`        → workspace = `movvia`，project = `pe-api-core`
- `~/projects/movvia/pe-portais/apps/web`   → workspace = `movvia`，project = `pe-portais`
  （更近的标记胜出）

### Git worktree / 仓库根身份

```
~/projects/.ai-memory.toml → workspace        = "oss"
                            → project_strategy = "repo-root"
```

结果：

- `~/projects/ai-memory`                → workspace = `oss`，project = `ai-memory`
- `~/projects/ai-memory/crates/cli`     → workspace = `oss`，project = `ai-memory`
- `~/projects/ai-memory-feature-branch` → workspace = `oss`，project = `ai-memory`

若标记在主检出内（例如 `~/projects/ai-memory/.ai-memory.toml`），把它拷贝或提交进每个树外 worktree，或如上在 worktree 父目录之上放一个共享标记。

没有 `project_strategy = "repo-root"` 时，有效远端仍给每个 worktree 默认的规范仓库路径名。只有没有远端的路径才按其当前目录 basename 解析。

解析发生在宿主侧：生命周期钩子与生成的 TypeScript 插件沿 worktree 的 commondir 指针（`git rev-parse --git-common-dir`，原生钩子则用同样的 Rust/libgit2 辅助）走到主仓库，把解析出的名字作为显式 `project` 发送。这意味着即使 worktree 目录在主仓库树**之外**（有些工具把 worktree 放在单独目录，worktree 自己没有 `.ai-memory.toml` 祖先）、即使服务器跑在看不到宿主检出的容器里，它也能工作。把标记放在 worktree 向上路径的任何位置——通常一个 `~/.ai-memory.toml` 即可——来选择该策略。

### 仓库身份（Repository identity）

有远端支撑的项目现在默认从其规范化的仓库路径取名，而没有远端的目录仍用其 basename。目录名会相撞：两个不相关的仓库都检出成 `api/` 时，否则会共享一个项目。在带逐项目授权的服务器上（#708）这意味着一份授权，所以每个客户端都为检出解析一个**仓库身份**（repository identity）并随每个事件发送。第一个能产出身份的梯级获胜：

1. 标记里的 `identity = "…"`；
2. 标记里的 `project = "…"`；
3. `upstream` git 远端，其次 `origin`，规范化（`git@github.com:Acme/API.git` → `github.com/acme/api`）；
4. 目录名。

只有梯级 1 与 3 改变路由。声明的 `project` 像往常一样按名字路由，因为声明压过远端：标记里点了自己项目的 fork 绝不会被归档到它 fork 自的仓库之下。光秃的目录名与以前完全一样路由。按身份路由的是带远端的未声明检出，或带显式 `identity` 的检出：

- 已携带该身份的项目获胜，无论它叫什么：都克隆自 `github.com/acme/api` 的 `~/work/api` 与 `~/dev/acme-api` 是同一个项目。
- 有那个名字、还没有身份的既有项目，被第一个可写的捕获**就地认领**（claim in place），所以升级不搬任何记忆。关联 worktree（`git worktree add`）认领以其主检出目录命名的项目，所以哪个检出先捕获都无所谓。服务器从 worktree 的 git 元数据找到主检出，所以这需要一台能读到检出的服务器。
- 名字已属于不同身份时，新仓库得到自己的项目，从其属主取名（`github.com/orgb/api` → `orgb-api`，然后 `orgb-api-2`……）。

远端在宿主上规范化，所以远端 URL 里内嵌的凭据从不离开这台机器。其他远端名（`fork`、`mine`）被刻意忽略：它们因人而异，会让同一个仓库为每个人得到不同身份。

#### 按仓库路径命名项目（`identity_style`）

默认下，带有效 `upstream` 或 `origin` 远端的未声明检出，以远端的整个仓库路径去掉主机取名（#1033）：

```toml
identity_style = "host_path"   # 显式的 v3 之前兼容选择退出
```

默认 `path` 风格下，从远端创建的项目以整个仓库路径去掉主机取名、`/` 写成 `-`（`git@github.com:acme/api.git` → `acme-api`，`https://gitlab.com/acme/group/api.git` → `acme-group-api`），所以每个 worktree 与克隆对名字达成一致。只有名字变了：捕获仍按完整身份路由（`github.com/acme/api`），风格只随远端身份一起走。声明的 `project` 或 `identity` 保留自己的名字。

- **既有项目保留其 UUID。** 按规范路径名或 v2 basename 的读取是只查找的，从不改名。经规范路径名的一次经授权默认风格捕获或显式写入，在单个事务里只晋升 `projects.name`；页面、会话、授权、交接与每个其他依赖行都仍挂在同一个 UUID 上。v2 basename 在整个 v3 期间保持可读。
- **另一个 forge 绝不被合并进来。** 路径名已被另一个仓库占有时（典型的是另一个 forge 上的同一路径，`github.com/acme/api` 之后来了 `gitlab.com/acme/api`），后来者回退到没有该风格时它会得到的名字。
- 本地标记别名与操作者主目录身份/路径路由保持其对默认值的既定优先级，仍可用于迁移或刻意的重映射。
- 静态 CLI/MCP 客户端仍只传 `workspace` + `project`。没有标记/主目录路由覆盖时，瘦 CLI 派生规范路径名；其他静态客户端应从 `upstream`、其次 `origin` 用同一个名字。有效远端赢过 `project_strategy = "repo-root"`；该策略只在没有有效远端时适用。在无歧义期间，它们可以用规范路径名（`acme-api`）或 v2 basename（`api`）。多个 forge 共享的不含主机的键失败关闭。
- `ai-memory doctor` 把生效的本地标记与规范化的仓库证据，与服务器只读的坐标诊断合在一起。它报告精确/规范/遗留兼容性、缺失或歧义状态、改名资格与相撞理由。它只解析一次路由标记，CLI 作用域旗标优先于标记名字，且只报告安全的标记状态/来源类别；无效的标记 TOML 被忽略且不回显其内容，原始标记路径从不渲染，远端凭据从不离开客户端。歧义结果可以为上下文点名首选的身份键控候选 UUID/当前名，但绝不是唯一解析或有改名资格的结果。
- UUID 键控的项目 `_meta.md` 持久化可选的 `identity`、`identity_source`、`canonical_name` 与 `legacy_name` 字段。一次干净的 `reindex` 恢复原 UUID/名字，并从验证过的身份重算索引键。没有这些字段的旧清单仍有效，重建一个无身份项目。

### 单一 workspace，无逐仓库覆盖

```
~/.ai-memory.toml → workspace = "home"
```

`$HOME` 下的每个 cwd 都落进 workspace `home`；有效远端用其规范路径名，没有远端的仓库用 `project = basename(cwd)`。想彻底脱离 `default` 桶时有用。

## 迁移既有项目

已在 workspace `default` 下创建的项目留在原地。用 CLI 把它挪到别的 workspace：

```sh
ai-memory move-project \
    --from-workspace default --project foo \
    --to-workspace movvia --confirm
```

## 安装级默认（无标记）

`project_strategy = "repo-root"` 通常放在标记里，意味着每个仓库（或其上）都要放一个 `.ai-memory.toml`。想让整个安装**不**用逐仓库标记也获得同样的仓库根解析，就在安装时把它固化进生成的钩子：

```sh
ai-memory install-hooks --apply --agent claude-code --project-strategy repo-root
```

该安装的每个会话随后都从主 git 仓库根解析项目——跑了 `mkdir sub && cd sub` 并待在那里的智能体，不再把会话的剩余部分分叉进一个叫 `sub` 的幽灵项目。

这是**安装时配置**，写进智能体的钩子命令（以及生成的 OpenCode / OMP / Pi / OpenClaw 插件）——与它旁边的 `AI_MEMORY_AUTH_TOKEN` / `AI_MEMORY_HOOK_URL` 同等地位，*不是*用户设置的运行时覆盖（后者在 #16 被刻意否决）。该标志接受 `basename`（新安装默认——不固化任何东西）或 `repo-root`。之后不带该标志的 `install-hooks --apply` 保留已固化进 ai-memory 钩子的值；显式传 `--project-strategy basename` 可移除。

优先级不变：标记里显式的 `project_strategy` 或 `project` 仍然胜过安装默认。

## 会话中途导航：`[routing] mid_session`

上面的一切决定会话从哪*开始*。长会话也会移动：智能体 `cd` 进临时目录，或进兄弟检出 grep 参考资料。`config.toml` 里的 `[routing] mid_session` 决定这些会话中途事件如何归因。它是服务器端运行时配置，不是标记键。

```toml
[routing]
mid_session = "follow-cwd"   # 默认
# mid_session = "sticky"
```

- **`follow-cwd`**（默认，历史行为）按每个会话中途事件自己的 cwd 重新解析。`cd` 进兄弟检出后，那些观察记录进那个检出的项目，所以一个会话的原始记录拆到两个项目，而其会话行与编译页留在第一个。
- **`sticky`** 让会话的项目粘住，不管智能体逛到哪。这与系统其余部分已在用的模型一致：`sessions.project_id` 只存一个值，整编按 `session_id` 读并在会话的项目里写一页。当一个智能体会话意味着一个项目时选它。

两种模式下都成立的两条保证：

- **标记仍然胜出。** 命名了项目的 `.ai-memory.toml` 是刻意的重定作用域而非漂移，所以永不被推翻。钩子告诉服务器它发的是哪种覆盖（`project_src=marker` 还是 `project_src=repo-root`），这正是 `sticky` 能推翻派生名同时尊重声明名的原因。早于 v1.27 的客户端不发来源信息，其覆盖保持权威。
- **宽锚点绝不粘住。** 根在 `/` 或 `$HOME` 的会话不是有意义的锚点，所以绝不捕获其下的事件——否则一个在 `$HOME` 里随手开的杂散会话会把所有项目折进一个桶。

两种模式下会话创建事件都不受影响：在普通非 git 目录开 会话仍以该目录命名项目。

一些外壳上报的 cwd 不是工具运行的地方：子智能体在另一个检出里用文件工具时保留其父会话的 cwd，Hermes Agent 总是上报自己的进程目录（通常是 `~`），而每个工具调用经 `workdir` 或 `path` 点名其仓库。原生 `ai-memory hook` 命令在应用 `follow-cwd` 或 `sticky` 之前先补偿：当每个路径都证明同一仓库或标记边界时，工具调用的绝对位置（夹具支撑的文件工具的目标路径、搜索/列表工具的显式 `path`，或 shell 命令的结构化 `workdir`）路由该事件。目的地的标记决定允许清单准入，其捕获策略与 `server` profile 都生效，所以跨项目调用用不了来源仓库的凭据。来源的排除仍然约束：payload cwd 自己的 `ignore_paths` 会丢弃该事件时（模式可以点名其检出之外的路径，命令也可以在 `workdir` 指向别处时点名一个源文件），事件不被改道，由那个排除丢弃。相对路径与 workdir、跨项目混合调用、未知 schema、以及可识别仓库/标记之外的绝对路径保持 payload cwd。自由格式的 shell 命令文本绝不被重新解释为项目路由指令；只有结构化的 `workdir` 字段算数。这只改裸观察归因；会话行与其编译会话页留在会话开始的项目里。

在那次查找之前，Hermes 网关事件取 Hermes 为其会话记录的目录（如果有）（见 [install.md](/install/#hermes-gateway-sessions)）。任何其他 Hermes 事件取 `TERMINAL_CWD`（会话的 `terminal.cwd`）顶替进程目录。多路复用的 Hermes 网关只导出其默认 profile 的 `terminal.cwd`，所以指名 profile 的网关事件改按该 profile 自己 Hermes 家目录里的标记路由——`<Hermes home>/profiles/<name>/.ai-memory.toml`（网关设了 `HERMES_HOME` 时在其下，否则平台默认）。它是一个普通本地标记：`workspace`、`project`、`[capture]` 与 `server` 都生效。没有它时事件保持网关的目录。见 [install.md](/install/#hermes-agentnous-research)。

Codex 0.166 及以后在会话目录里运行钩子的同时，把工具调用的 `workdir` 作为事件 `cwd` 上报（openai/codex #57198、#57203）。因此，上报的 `cwd` 不落在任何仓库、任何标记之下的 Codex 工具事件改按钩子自己的工作目录路由，所以在 `/tmp/x` 里跑的命令留在会话里，而不是点名一个 `x` 项目。检出之内的 `workdir`——会话的或别的——保持上报的 `cwd` 并遵循上文规则。原生钩子把替换盖进事件；脚本包从事件解析它们发送的标记与仓库身份，服务器按那些路由。

独立于此设置，`project_strategy = "repo-root"` 下，cwd 在任何 git 仓库*和*任何标记之外的会话中途事件（智能体临时目录、`/tmp`、数据目录）已经继承会话的项目，而不是造出叫 `scratchpad` 或 `data` 的幽灵项目。宿主钩子自己解析仓库根，所以缺失的覆盖已经证明该 cwd 什么也没解析到。

### 项目变化时重新简报：`[routing] brief_on_project_change`

`mid_session` 决定游走会话的观察*记录在哪*，但会话简报——pinned 页、`_rules/`、`_slots/`——只在会话启动时注入一次，面向起始 cwd 解析到的项目。一个从上一级开始（比如 `~/projects`，没有标记）、随后在 `~/projects/acme/site`（有自己的标记）里工作的会话，永远看不到那个项目的规则。

`[routing] brief_on_project_change = true`（默认 `false`）为 Claude Code 堵上这个缺口。当一条提示词的 cwd **经标记**解析到会话自己的项目之外的项目，且该项目本会话还没被简报过时，服务器返回其核心简报——与会话启动注入的同一批 pinned、`_rules/` 与 `_slots/` 页面，同一预算之内——作为那条提示词的附加上下文。

```toml
[routing]
brief_on_project_change = false   # 默认；true 选择启用
```

它刻意收窄：

- **只认标记。** 按 git 根或目录名解析的光秃 cwd 绝不重新简报，与 `mid_session` 对重定作用域的规则相同。只有点名了项目的 `.ai-memory.toml` 才算数（`project_src=marker`）。
- **只认不同项目。** 留在会话自己项目里的提示词什么都不问。
- **每会话每项目一次。** 服务器记录一个会话已被简报进过哪些项目（有界、存内存、12 小时 TTL）；丢失那份记录只会重复一次简报，绝不会跳过第一次。
- **仅 Claude Code。** 它搭 Claude Code 的 `UserPromptSubmit`；跑同一套钩子设置的 Cursor payload 被排除。

选择启用、与会话不同的判定与每项目一次的记录都在服务器上。钩子只在一条提示词的标记路由相对其上次问过的发生了变化时才问，所以待在原地的会话不发额外请求。

## 谁读标记

两个入口都读，自 v1.20 起：

- **生命周期钩子**在每次事件上把标记的字段转发给服务器，让会话捕获落进声明的作用域。
- **客户端 CLI 命令**在调用服务器之前本地解析 `(workspace, project)`：`run`、`bootstrap`、`search`、`read-page`、`write-page`、`lint`、`check-diff`、`curator`、`embed`、`pending-writes`、`forget-sweep`、`auto-improve`、`purge-project`、`rename-project`、`move-project`、`merge-project` 与 `move-session --from-project`（源侧）等。

[Hermes 记忆提供方插件](/companion-crates/)像钩子一样读取标记的路由字段，外加主目录路由。它忽略 `[capture]` 节，因为它发送提示词与会话事件、不发工具事件；标记设了 `server` 的仓库它什么都不存。

v1.20 之前只有钩子读它。于是声明了 `workspace = "acme"` 的检出，捕获落进 `acme`，而每个 CLI 命令解析进 `default`——同一个仓库拆在两个作用域，`ai-memory run` 的托管工作流还站在了错的那一边。

每个字段独立解析：

1. 显式标志（`--workspace` / `--project`）。
2. 最近的标记：显式的 `workspace`/`project`/`identity`；否则有效 `upstream`/`origin` 远端的规范路径名胜出，即使设了 `project_strategy = "repo-root"`。只有不存在有效远端时，该策略才选主仓库根。
3. 回退：workspace `default` 与当前 cwd basename。没有显式策略时，git 子目录并不意味着仓库根。

第 2 档决定字段时，命令向 stderr 打一行，给出解析出的作用域、标记决定了哪一半（或两半）、以及做决定的标记：

```console
$ ai-memory search "scope resolver"
ai-memory: scope acme/api (workspace + project from /Users/dev/projects/acme/.ai-memory.toml)
```

`AI_MEMORY_IGNORE_MARKER=1` 让一次调用跳过第 2 档，不改不删标记就恢复 v1.20 之前的解析。它只作用于**客户端命令**——生命周期钩子仍在每次事件上转发标记的字段，所以带着它跑的调用会解析进与周围会话捕获不同的作用域。把它用于一次性读取，不要当作给仓库记忆搬家的办法。

`ai-memory serve` 被刻意排除：服务器没有调用方 cwd 可向上走，其 `--workspace` / `--project` 是钩子事件不带可用值时固化的回退。

## 标记文件不做的事

- 不支持 glob 模式。只按字面祖先向上走。
- 不合并祖先标记。最近的胜出。（`server` 是唯一从声明它的最近标记继承的键；见上文。）
- 不自动迁移 `default` workspace 的项目。
- 不自动做仓库根折叠。worktree 与子目录只在显式设置 `project_strategy = "repo-root"` 时共享项目（按标记，或安装级固化；见上文）。
- 标记里不放 URL 或 token。`server = "<name>"` 选择一个用 `ai-memory server add` 在本地登记的服务器 profile；它引入不了新目的地，也带不了凭据。其余仍用既有环境变量（`AI_MEMORY_AUTH_TOKEN`、`AI_MEMORY_HOOK_URL`）。（仓库根*默认*仍可不带标记经 `install-hooks --project-strategy repo-root` 固化进安装，但那是安装时配置，不是用户在 shell 里设置的运行时覆盖。）
- 不越出信任边界。向上走停在 `$HOME`；之外的检出停在其检出根、需要标记在检出内。`$HOME` 之外的非 git 目录需要标记在其确切 cwd。

## 故障排查

**我的标记没被读到。** 依次检查：

1. 文件名确切是 `.ai-memory.toml`（注意前导点）。
2. 文件在 cwd 的**祖先**目录——不是兄弟、不是后代。
3. 没有更近的标记盖过它。跑 `find ~/projects -maxdepth 5 -name '.ai-memory.toml'` 看树里所有标记。
4. workspace / project 取值符合上面的正则（小写字母数字、点、连字符、下划线）。
5. 用了 `project_strategy` 的话，它确切是 `repo-root`。

钩子脚本设计上即发即忘，所以成功时不记日志。想看实际发送了什么，手工跑一次钩子脚本：

```sh
printf '{"cwd":"%s"}' "$PWD" \
  | sh ~/.local/share/ai-memory/hooks/claude-code/post-tool-use.sh
```

标记被读到时，curl 行（`set -x` 或服务器日志里可见）的 URL 会包含 `&workspace=...`。
