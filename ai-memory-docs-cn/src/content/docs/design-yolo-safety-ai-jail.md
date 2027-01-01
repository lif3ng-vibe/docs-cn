---
title: "设计：更安全的 `--yolo` 与 ai-jail 集成"
description: "已接受（release/2.5）：`--yolo` 在解除智能体安全提示前先警告、在 ai-jail 可用时提议入狱运行，并对 Claude 强制 `bypassPermissions` 覆盖 settings 的 `defaultMode`。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-yolo-safety-ai-jail.md"
---


状态：已接受（release/2.5）。跟踪 2.5 特性：让 `ai-memory run … --yolo` 在解除智能体安全提示之前先给出警告，在 ai-jail 可用时提议把会话放进 [ai-jail](https://github.com/akitaonrails/ai-jail) 内运行，并且对 Claude Code 还会强制 `bypassPermissions` 覆盖 settings 的 `defaultMode`（截至 3.4.2 是单独选择启用的「true yolo」）。

## 动机

`--yolo` 映射到各智能体外壳的危险模式旗标（`apply_yolo`；Claude → `--dangerously-skip-permissions`）。这是一把上了膛的脚枪：它不带任何确认地运行每一次工具调用。三个缺口：

1. **无警告**。用户敲下 `--yolo`，智能体立即无人监督，既没有提醒这意味着什么，也没有退出的办法。
2. **没有沙箱引导**。ai-jail 的存在正是为了关住一个无人监督的智能体，但两者之间毫无连接：用户得自己记得敲 `ai-jail ai-memory run …`。
3. **Claude 仍会暂停**。即便有 `--dangerously-skip-permissions`，Claude Code 仍会对显式 `permissions.ask` 规则和它自己的命令安全检查弹窗（例如「Contains brace with quote character (expansion obfuscation)」），因此「无人值守」的 yolo 运行可能卡住。Anthropic 在「Actions no mode auto-approves」之下记录了这些：没有任何权限模式（包括 `bypassPermissions`）会跳过它们。

## 非目标

- 改变默认（非 `--yolo`）行为。这里的一切都以 `--yolo` 为门控，唯一的例外是显式 `--jail` 旗标（第 5 节）——那是用户主动要求入狱运行时敲的。
- 修改 ai-jail。检测用的是 ai-jail *既有的*可观察表面（见「已在 ai-jail 内」）。不需要 companion 仓库的任何改动。
- 在任何非交互路径上弹窗。警告/提议只出现在真实 TTY 上（钩子、CI、分离与管道运行不受影响）。

## 四个部分

### 1. Yolo 警告提示（所有操作系统）

在 `apply_yolo` 于 `run.rs` 中运行之前，当请求了 `--yolo` **且**会话是交互式的（`stdin` 与 `stderr` 都是终端，即原生会话选择器已经使用的同一道门**且1402**尚未身处 ai-jail 内时：

```
⚠  --yolo runs every tool call with no confirmation. An agent can delete
   files, run any command, and reach the network unsupervised.
   Proceed? [Y/n]
```

简短、一眼可读，`Enter` = 是。`n`/`no` 在智能体启动之前中止（退出码非零，什么都没启动）。EOF/空 ⇒ 是（默认值），因为裸按 `Enter` 是常见情形。它从不在非 TTY 路径触发，因此脚本、钩子与 CI 照常工作。

### 2. ai-jail 检测与提议（Linux/macOS）

提议只在「接受之后真的能工作」时出现（`usable_ai_jail`）：Linux 或 macOS，ai-jail 二进制在 `PATH` 上（兜底 `~/.local/bin/ai-jail`）**且**有可用的沙箱后端候选（Linux 上是 `bwrap`，含 `BWRAP_BIN`；macOS 上是 `sandbox-exec`）。随后一次不可执行的 `ai-jail --dry-run` 预检（preflight）在提议展示之前应用 ai-jail 自己的后端信任与本地配置检查。它在 Windows 上从不出现——那里不支持 ai-jail，即便碰巧有个叫 `ai-jail` 的文件在 `PATH` 上。ai-jail 不可用时根本没有提问；运行在第 1 节警告之后直接进行。重执行运行本次检查解析出的确切路径，绝不写成裸 `ai-jail` 再经 `PATH` 重新查找（后者曾漏掉只在 `~/.local/bin` 的安装，而用户其实已经接受了提议）。

可用且尚未入狱时，提示多出第二个问题：

```
ai-jail is installed. Re-run this session inside it? [Y/n]
```

答「是」时，ai-memory 在 ai-jail 之下重执行自身，而不是直接启动智能体：

```
ai-jail --network --agent-state --no-save-config \
        --env AI_MEMORY_SERVER_URL --env AI_MEMORY_HOOK_URL \
        --env ANTHROPIC_API_KEY --env CLAUDE_CODE_OAUTH_TOKEN \
        --env CLAUDE_CONFIG_DIR --env … \
        -- <current_exe> run <harness> … --yolo
```

- **`--` 置于被包装命令之前**。ai-jail 拒绝让自身的旗标出现在命令之后，因为它分不清 `ai-jail cmd --network` 是给沙箱还是给子进程。`ai-memory run` 与 ai-jail 共享旗标名（`--env` 等），因此没有分隔符时，转发的 `run claude --env GH_TOKEN=…` 会中止启动。`--` 之后 ai-jail 原样把一切传给被包装命令（自 ai-jail 2.4.2 起）。更早发行的守卫会忽略 `--`（尽管其报错文本暗示支持），因此在那里冲突的转发旗标仍然失败。ai-memory 无条件发出该分隔符，作为文档化的契约。
- **重执行（re-exec）**，而非嵌套生成：`std::env::current_exe()` + 原始 `args_os()`。ai-jail 原样转发被包装的 argv，并且已经解析 `ai-memory run <harness>`（它把 `ai-memory` 二进制与原生智能体外壳都保持在其私有 home 下可见），因此嵌套启动可行。
- **`--network`（而非 `--allow-host`）**。ai-jail 只在网络*关闭*时才加 `--unshare-net`（`bwrap.rs`：`if !network_enabled { push("--unshare-net") }`），因此 `--network` 共享宿主网络命名空间，宿主侧的 ai-memory 服务器 `127.0.0.1:49374`——托管运行与智能体的钩子都需要它——可达。过滤式的 `--allow-host` 使用带 CONNECT 代理的私有 netns，且只对*外部*主机生效，因此会切断环回服务器；我们有意不用它。这是软保护（完整出站），可以接受：智能体无论如何都需要出站网络来访问自己的模型 API，而没有网络的智能体毫无用处。
- **环境变量透传**。ai-jail 默认清空环境并重加一个最小允许清单，因此 `AI_MEMORY_*`、`CLAUDE_CONFIG_DIR` 与提供方 token **不会**被继承。ai-memory 用 `--env NAME` 转发它自己设置的那些（服务器/钩子 URL、它已经串联的 token 变量）。只转发当前环境中确实设置了的名字，外加外层运行从配置解析出的路由值：显式或由绑定派生的 `server_url`，以及非空 `base_path`。从 `config.toml` 或 `[auth].bearer_token_file` 读到的 bearer 则不同：把它复制进环境会把服务器 root 权限暴露给智能体外壳。入狱启动会拒绝该情形，并要求最小权限的 `AI_MEMORY_AUTH_TOKEN` 或不设狱运行。操作者提供的环境 token 本就在子进程边界之内，原样转发。

  入狱重执行还以关闭自动接线（auto-wire）的状态运行（`AI_MEMORY_RUN_AUTOWIRE=false`），任何发现自己在 ai-jail 内的 `ai-memory run` 也是如此，包括手工启动的 jail。先用不设狱的 `ai-memory run <harness>`（或 `ai-memory setup`）为每个智能体外壳接线一次。
- **`--no-save-config`**，让 ai-jail 永不把这些旗标写进项目 `.ai-jail`（第 5 节）。
- **`--agent-state`**，让智能体外壳自己的登录/凭据跨私有 home 持久保留。

如果用户拒绝 ai-jail 提议但确认了 `--yolo`，运行不设狱进行（用户的选择，已经警告过）。

### 3. 已在 ai-jail 内（跳过警告，避免双重包装）

ai-jail **不**导出专用的哨兵环境变量，我们也选择不加一个（保持两个项目解耦）。检测使用 ai-jail 既有的可观察表面，按操作系统：

- **Linux**：ai-jail 总是设置全新的 UTS 命名空间，主机名为 `ai-sandbox`（`bwrap.rs`，无条件）。读 `/proc/sys/kernel/hostname`（或 `uname`/`gethostname`）并比较。可靠。
- **macOS**：seatbelt 没有 UTS 命名空间，主机名不变。ai-jail 在两种后端上都强制 `PS1` 以 `(jail) ` 开头；在 macOS 上这就是可用信号。较弱（shell 可以覆盖 `PS1`），但它只会*抑制*警告：假阴性只是在狱内再显示一次警告，安全；假阳性不太可能，因为 ai-memory 由 ai-jail 直接 exec，而不是经会重置 `PS1` 的交互式 shell。
- **Windows**：不支持 ai-jail，因此这里总是返回「未入狱」；ai-jail 提议从不展示。

检测为已入狱时，警告与 ai-jail 提议都被跳过、运行直接进行，因此敲 `ai-jail ai-memory run … --yolo` 的用户不会遇到额外摩擦。
### 4. Claude 的 `--yolo` 强制 `bypassPermissions`（所有操作系统）

在 Claude 智能体外壳上，`--yolo` 会在 `--dangerously-skip-permissions` 旁向 Claude argv 加上 `--settings '{"permissions":{"defaultMode":"bypassPermissions"}}'`（`apply_yolo`）。CLI 旗标优先级高于用户与项目 settings，因此那里的 `defaultMode`（例如 `auto` 或 `acceptEdits`）无法收窄这次运行。其他智能体外壳只得到各自的危险模式旗标。

它有意**不**声称做到的事，对照 Claude Code 2.1.280 及其文档核实：

- 它无法消音显式 `ask` 规则。Claude Code 在每个权限模式下都执行 `ask` 与 `deny` 规则，且 `--settings` 的权限数组与用户/项目/本地作用域取*并集*而非替换，因此那里的空 `ask` 数组是空操作（更早的发行版曾注入一个）。想不带这些暂停地运行，请从自己的 settings 里删掉 `ask` 规则；`deny` 规则从不暂停（它们直接阻断），保留它们不产生任何打断。
- 它无法跳过 Claude Code 内建的命令安全检查。
- 更早的发行版还设置了三个 `CLAUDE_CODE_DISABLE_*RM*` 环境变量。Claude Code 一个都不读（它们不在其二进制与环境变量参考中），因此被移除，而不是留着暗示一种从未存在的保护。

截至 3.4.2，这在 `--yolo` 之上是一个单独的选择启用项：旗标 `--true-yolo` 或配置 `claude_true_yolo`。两个只对 Claude 才有区别的开关，造成的困惑多于保护，因此 3.4.3 把它并入 `--yolo`。安全故事不变：额外项只在每个 `--yolo` 都会经过的第 1 节警告与确认、以及第 2 节 ai-jail 提议之后生效，它补上的是用户已确认为无人监督的运行中 settings `defaultMode` 留下的缺口。沙箱仍是任何 `--yolo` 运行的推荐去处。

被退役的写法继续可用，现有别名与脚本不会坏：

- `--true-yolo` 是 `run`、`show`、`continue` 与 `resume` 上 `--yolo` 的隐藏别名，在 `run` 之后任何位置都被识别（包括原生参数之后——clap 会把它留在原生 argv 里），且从不转发给智能体外壳。入狱重执行收到原始 argv，因此在那里也能解析。在终端里，`ai-memory run` 会打印一行说明它与 `--yolo` 现在相同。
- `claude_true_yolo` 配置键（与 `AI_MEMORY_CLAUDE_TRUE_YOLO`）仍会加载并被忽略。为真时 `ai-memory run` 打印一行终端提示，要求移除它。直接删键本会是静默的（顶层键不严格），这会把行为变化藏起来，瞒过唯一设置它的那个操作者。

### 5. 选择狱中暴露什么：`--jail`、`--no-jail` 与清单

ai-jail 默认把凭据与宿主设备关在外面，并通过布尔开关（`--X` / `--no-X`）逐个暴露。一个够不到 `gh`、AWS CLI 或 SSH 密钥的入狱智能体常常完不成任务，因此由用户挑选狱中挂载什么——从 CLI 或交互式清单，按 Enter 做友好之事。

**CLI**。`ai-memory run` 上的两个包装旗标（也在原生参数之后识别，同 `--yolo`；两者都绝不抵达智能体外壳）：

| 形式 | 含义 |
|---|---|
| `--jail` | 立即在 ai-jail 内重跑，不出「要在其中重跑吗？」的提问也不出清单，用下文智能默认。 |
| `--jail=github,aws,no-mise` | 同上，但恰好用列出的开关；`no-X` 强制关掉一项（`--no-X`），本宿主清单展示而清单未点名的每一行也都被强制关掉。 |
| `--jail=all` / `--jail=none` | 本宿主展示的每一行都开 / 每一行都关。清单从左到右应用，因此 `all,no-docker` 可行。 |
| `--no-jail` | 绝不在 ai-jail 内重跑；`--yolo` 警告仍然显示。与 `--jail` 冲突。 |

`--jail` 需要 `=` 才能接清单（`require_equals`），因此 `ai-memory run --jail claude` 会把 `claude` 留作智能体外壳。它带不带 `--yolo` 都可用，非交互运行也可用；脚本正是这样拿到入狱运行的。宿主上 ai-jail 不可用时（第 2 节），它报错失败而不是静默地不设狱运行。显式 `--jail` 在托管运行准备*之前*重执行，因此不会有租约（lease）在狱外开启又被取消。在 ai-jail 内（第 3 节）两个旗标都被忽略：不嵌套、不报错。

`ai-memory run` 上有意**没有**裸 `--github` 式旗标。它们会与同名的外壳原生旗标相撞（Claude Code 有自己的 `--worktree`），而智能体外壳名之后的包装旗标会从原生 argv 中剥掉：一个本来给 Claude 的裸 `--worktree` 会被悄悄夺走。单一的命名空间化 `--jail=` 清单没有这种相撞。

**开关**。该表（`ai-memory-workstream/src/jail.rs` 中的 `JAIL_TOGGLES`）：

| 开关 | 类型 | 清单 | 智能默认（Enter / 裸 `--jail`） |
|---|---|---|---|
| `github`（`~/.config/gh`，自 ai-jail 2.15 起还有活跃的 `gh` token，含 keyring） | 凭据 | 目录存在时 | 存在即开 |
| `aws`（`~/.aws`） | 凭据 | 存在时 | 存在即开 |
| `kube`（`~/.kube`） | 凭据 | 存在时 | 存在即开 |
| `gcloud`（`~/.config/gcloud`） | 凭据 | 存在时 | 存在即开 |
| `docker-config`（`~/.docker/config.json`） | 凭据 | 存在时 | 存在即开 |
| `ssh`（`~/.ssh` 只读 + `SSH_AUTH_SOCK`） | 凭据 | `~/.ssh` 存在或设置了 agent socket 时 | 仅当对 `origin` 的 `git push` 走 SSH（`git@host:…`、`~/.ssh/config` 别名 `host:…`、`ssh://…`）时开，从推送 URL 读取，因此带 SSH `pushurl`/`pushInsteadOf` 的 HTTPS 取回 URL 也算 |
| `worktree` | 能力 | 仅在链接的 git worktree 中 | 那里开 |
| `docker`（socket——⚠ 授予宿主 root） | 能力 | 总是 | 关 |
| `gpu`、`display` | 能力 | 仅 Linux | 关 |
| `pictures`、`tailscale` | 能力 | 总是 | 关 |
| `audio`、`x11`、`host-shm`、`terminal-passthrough`、`update-check`、`mise`、`toolchains` | 能力 | 从不（仅 `--jail=`） | 不传递 |
| `protect-git-metadata`（拒绝写 `.git/hooks`、`.git/config`、`config.worktree` 与 `.gitmodules`；对象、refs、`HEAD` 与 index 保持可写） | 限制 | 从不（仅 `--jail=`，且只能打开） | 不传递 |

为什么是这些默认：每个凭据都在存在时预勾选，因为在这台机器上留着 `gh` 或 AWS 凭据的用户几乎总是希望智能体能用上它们，而一个只在路径存在时才显示的勾选框从不挂载任何东西。凭据行检查 ai-jail 挂载的确切路径。不查询 `GH_CONFIG_DIR`，因为 ai-jail 2.5.0 无条件挂载 `~/.config/gh`。远端为 HTTPS 时 SSH 显示但不勾选，因为只有 SSH `origin` 才让 `git push` 需要它。`worktree` 在链接 worktree 中预勾选——那里若不把其元数据挂成可写，智能体无法提交。宿主能力保持关闭：它们扩大沙箱，而常规任务并不需要。

`protect-git-metadata` 是唯一一个收回访问的开关，而 ai-memory 只会打开它。清单与显式清单都会为它们留空的行发出 `--no-X`，因此限制不能是一行：一个未勾选的框会关掉用户在自己 ai-jail 配置里启用的保护。`--jail=protect-git-metadata` 传递 `--protect-git-metadata`，`--jail=no-protect-git-metadata` 与下文「从不提供」的安全开关一样被拒绝。`all` 与 `none` 只覆盖清单行，因此都不碰它。

**语义：显式选择是精确的**。ai-jail 自己的配置也能启用开关：受信任的全局 `~/.ai-jail` 可能打开比如 `docker`。因此每当用户做出选择，ai-memory 都显式陈述每个可见行，而 ai-jail 的 CLI 旗标覆盖其配置：

- **交互式清单**：用户看到的每一行都按标记传递：勾选 `--X`，未勾选 `--no-X`（`marked_choices`）。未勾选的 `[ ] Docker socket` 即使 `~/.ai-jail` 启用了它也保持关闭；清单所见即所得。
- **`--jail=LIST`，含 `none`**：先按顺序传递点名的条目（后者胜出），再对本宿主可见而清单未点名的每一行发 `--no-X`。「恰好点名的东西」对任何 ai-jail 配置都成立，`none` 意味着清单行一个不开。不可见的行从不被强制：缺席的凭据无论如何都不挂载，CLI 专用开关除非点名否则不进调用。
- **裸 `--jail`**：用户没有做选择，因此只启用智能默认行（`checked_choices`），其余不发任何东西；那些仍由用户自己的 ai-jail 配置决定。

选定的开关在 `--network --agent-state --no-save-config --env …` 基线之后、`--` 分隔符之前发出。

**项目 `.ai-jail` 取代清单**。ai-jail 只从调用目录读项目配置，而重执行从 ai-memory 继承该目录。那里存在普通文件 `.ai-jail` 时：

| | 无项目 `.ai-jail` | 有项目 `.ai-jail` |
|---|---|---|
| 接受提议（无旗标） | 清单；每行按标记传递 | 无清单、无开关：文件按原样加载 |
| 裸 `--jail` | 智能默认行开；其余交给 ai-jail 配置 | 无开关：文件按原样加载 |
| `--jail=LIST` | 恰好该清单；未点名的可见行 `--no-X` | 同样精确的清单，叠加在文件之上（ai-jail 中 CLI 旗标覆盖配置） |

项目文件不可信，因为它住在智能体正在工作的仓库里。ai-jail 允许它禁用能力，但绝不启用凭据、`docker`、`agent_state` 之类，因此 ai-memory 也不得代它预勾选任何东西，且不可信的仓库不得操纵清单。只探测文件的存在（`JailHostFacts::project_config`）；其内容从不读取或解析。不查询全局 `~/.ai-jail`：ai-jail 为其状态栏偏好而写它，所以多数用户都有。要在项目 `.ai-jail` 旁边自动挂载凭据，请在受信任的全局 `~/.ai-jail` 中启用它们，或传 `--jail=github,…`，因为项目文件无法启用它们。

**为什么每次重执行都传 `--no-save-config`**。每次普通运行（非 `--dry-run`、非 lockdown、未禁用保存）ai-jail 都会把自己的 CLI 旗标合并进项目配置并把 `.ai-jail` 写回。没有这个旗标，第一次入狱运行会把 ai-memory 的瞬态旗标（`--network`、`--agent-state`、勾选的凭据）持久化进用户的仓库；之后每次运行都会发现项目文件、跳过清单，并静默丢失项目文件无法启用的凭据挂载，而 ai-jail 还会警告项目文件的 `agent_state` 被忽略，因为它削弱基线沙箱。`--no-save-config` 与 `--network` / `--agent-state` 并排坐在基线里、`--` 之前，由同一套 `--help` 检测守卫（2.4.1 与 2.5.0 都有）。它是保留的：`--jail=save-config` 被拒绝。

**清单**。两个旗标都没有且没有项目 `.ai-jail` 时，用户接受第 2 节提议之后，本宿主可见的行连同标记一起列出：

```
🔒 ai-jail: what the agent can reach (Enter keeps the marks)
   your choices from 2026-11-05 · new: worktree
  [x] 1) GitHub CLI credentials     🔑 gh config and its token, read-only · found on this machine
  [x] 2) SSH keys + agent           🔑 ~/.ssh read-only + SSH_AUTH_SOCK; needed for git over SSH · origin pushes over SSH
  [x] 3) Linked worktree metadata   writable, so the agent can commit here · needed to commit here new
  [ ] 4) Docker socket              ⚠ grants host root
  📁 Extra folders: ai-jail (ro)
  numbers flip · f folders · all · none · reset · Enter go
>
```

每一行在智能默认勾选它时说明推荐理由（`checklist_reason`）。终端上标记与风险着色：勾选框绿色、凭据注记标 🔑、Docker socket 红色。无终端、`NO_COLOR` 或 `TERM=dumb` 时为纯文本，标记与图标仍承载含义。

Enter（或 EOF）按标记接受；行号（空格或逗号）翻转行并重绘清单；`all` / `none` 设置每一行；`reset` 恢复推荐标记并清空额外文件夹；`f` 打开下文的文件夹选择器。无法识别的回答什么都不改、重新提示；第三次则中止启动，而不是猜测挂载什么。随后一行摘要点名狱中会得到什么，按凭据、能力、用户自己的 `no-X` 条目与额外文件夹分组，再补一句「清单中其余全关」给显式选择遗漏的行。没有可见行时跳过清单。读取器接收注入的 `BufRead`/`Write` 与选择器回调，因此其语法无需 TTY 即可单元测试。

**记住的回答**。被接受的清单按检出保存在 `<data_dir>/jail-choices.json`，以 worktree 指纹为键，下一次提议从它出发：Enter 保留上次的回答，页眉说明它们是何时保存的。已存回答从未覆盖的行（更新的 ai-jail、之后出现的凭据）保留其推荐并标记 `new`。不再提供的已存开关，或已消失或不再符合文件夹规则的已存文件夹，改列在「不再提供」之下而不是被静默丢弃。该文件住在 ai-memory 的数据目录、绝不进仓库，理由与 ai-memory 传 `--no-save-config` 相同：项目 `.ai-jail` 只能收窄 ai-jail 打开的东西，保存在那里的回答会被忽略或跳过清单，而仓库不得给自己授予凭据或挂载。保存失败会被报告，回答只适用于当次运行。显式 `--jail=…` 运行与项目 `.ai-jail` 运行既不读也不写它。

**额外文件夹**。`--jail-map DIR` 与 `--jail-rw-map DIR`（可重复）把一个文件夹挂成只读或读写，例如智能体应该研究的兄弟项目。它们变成 ai-jail 的 `--map` / `--rw-map`（2.15），像其他沙箱旗标一样放在 `--` 之前。清单中 `f` 打开一个从检出父目录开始的选择器：输入按模糊匹配过滤、git 仓库排前、Space 选择（只读）、Ctrl+W 在只读与读写之间切换所选文件夹、Tab 或 → 进入文件夹、← 上行，以 `/` 或 `~` 开头的查询是带 Tab 补全的路径。选中的文件夹与其他回答一起记住。

每个文件夹——无论来自旗标、选择器还是已存回答——都先过 `validate_extra_folder`。相对路径相对检出解析，`~/` 相对 home。拒绝并显示原因：

- 路径缺失或是文件；
- 检出本身或检出内的文件夹（已经挂载）；
- `/` 与 home；
- 任何是、位于或包含 `~/.ssh`、`~/.gnupg`、`~/.aws`、`~/.kube`、`~/.config/gh`、`~/.config/gcloud`、`~/.docker`、`~/.local/share/ai-memory` 或所配置数据目录的文件夹——入狱智能体在那里可能改写自己的记忆与 token。

规则在词法路径上检查一遍、再在解析后的路径上检查一遍，因此进入 `~/.ssh` 的符号链接也被拒绝，而 ai-jail 挂载的是词法路径。被拒的旗标文件夹在一切开始之前就止住启动。最终不设狱的运行上的文件夹旗标（无 `--jail`、提议被拒，或无 `--jail` 的非交互运行）是报错而非忽略，并说明如何拿到 jail。没有 `--map` / `--rw-map` 的 ai-jail 会隐藏 `f` 并拒绝这些旗标，提示「update ai-jail or drop --jail-map」。在 ai-jail 内这些旗标同 `--jail` 一样被忽略：转发的 argv 仍带着它们，而文件夹已经挂载。

**下一行运行**。交互式清单之后，启动器把逐字重复其选择的 `ai-memory run` 命令行交给入狱运行（`AI_MEMORY_JAIL_NEXT_RUN`，用 `--env` 转发），入狱运行退出时打印它：

```
Next time, start with the same jail choices:
  ai-memory run --yolo --jail=github,ssh --jail-map /home/u/Projects/ai-jail claude
```

它点名 `--yolo`（以退役的 `--true-yolo` 敲下的启动也一样）、`--no-autowire`、`--workspace`、`--project`、`--profile`、`--env-file`、作为精确 `--jail=` 清单的已启用开关（或 `--jail=none`）、文件夹与智能体外壳。一次性的部分不进：resume 选择器、原生参数（可能装着提示词）与 `--env` 值（可能装着秘密；该行改为附加提醒注释）。运行后切换菜单（`managed-workstreams.md` 第 2 节）为下一个智能体外壳保留所有这些：它在同一个狱里运行。

无论该行说什么，入狱运行从不自动接线：ai-jail 内的启动自动接线关闭，所以先以不设狱的 `ai-memory run <harness>`（或 `ai-memory setup`）为每个外壳接线一次，再入狱。

**决策表**（`run.rs` 中的 `jail_decision`）：

| | 已入狱 | `--no-jail` | `--jail[=…]` | 两者皆无 |
|---|---|---|---|---|
| `--yolo` 警告（仅交互） | 无 | 有 | 有 | 有 |
| ai-jail | 无（不嵌套） | 绝不 | 立即重执行；不可用则报错 | 交互且可用时提议 + 清单（有项目 `.ai-jail` 时无清单） |

**版本要求**。ai-jail 拒绝未知旗标，因此 ai-memory 只传递*已安装*的 ai-jail 支持的旗标。它运行一次 `<ai-jail> --help`，只有精确 token `--X` 出现（token 按空白与 `/` 切分；绝不子串匹配，所以 `--docker` 与 `--docker-config` 保持区分）才视为支持。不支持的开关从清单隐藏；`--jail=` 里显式点名一个是报错并点名引入它的发行版。凭据挂载（`github`、`aws`、`kube`、`gcloud`、`docker-config`）与 `toolchains` 需要 ai-jail **2.5.0**，`protect-git-metadata` 需要 **3.8.0**，其余在 2.4.1。

**从不提供**。`--jail=` 拒绝安全开关与 ai-memory 自己拥有的旗标，提示「not available through ai-memory; run ai-jail directly」：`private-home`、`lockdown`、`landlock`、`seccomp`、`rlimits`、`systemd-user`、`inherit-env`、`macos-host-ipc`、`browser`、审计日志旗标（每个都削弱或重配沙箱本身），以及 `network` / `agent-state` / `save-config`（由 ai-memory 设置，第 2 节）。限制的 `no-` 写法（`no-protect-git-metadata`）同样被拒绝，因为它会把沙箱削弱到用户自己的 ai-jail 配置之下。需要它们的人直接运行 ai-jail。

**安全注记**。

- 挂进无人监督（`--yolo`）智能体的凭据对它可用：只读阻止它改文件，不阻止它使用其中的 token。预勾选在场的凭据，是拿这种暴露换取一个能干活的入狱智能体；清单逐一展示，`--jail=none` 或取消勾选即退出。
- `docker` 授予宿主上的实际 root；它绝不默认开启，注记也这么说。
- 重执行只转发已设置的环境变量名加上从配置解析的路由值（第 2 节）。它绝不把配置文件里的 bearer 变成环境变量，开关旗标不携带值或秘密。

### 6. ai-jail 3.0.1+：包装器契约

ai-jail 3.0.0 把策略移出检出（`~/.config/ai-jail`），为已知智能体外壳运行自己的首次运行评审，并把不受限网络视为 OPEN。ai-memory 的旗标式启动在那里仍然可用，但用户会看到两份清单，ai-memory 打开全量网络，而 ai-jail 得从 ai-memory 的 argv 猜智能体外壳（一个它不认识的包装旗标，比如 `--jail-map`，会让它放弃）。ai-jail 3.0.1 增加了包装器契约（[WRAPPER_INTEGRATION.md](https://github.com/akitaonrails/ai-jail/blob/v3.0.1/docs/WRAPPER_INTEGRATION.md)），ai-memory 用了其中一部分（#2020）。

**何时**。已安装 ai-jail 的 `--help` 列出 `--harness`、`ai-jail capabilities --json` 报告带 `harness_flag` 与 `status_json` 的 schema 1，且该智能体外壳有 ai-jail 预设（`ai_jail_harness_name`：Copilot 与 Command Code 没有）。从不向更旧的 ai-jail 询问 `capabilities`——那会按这个名字沙箱化一条命令。显式 `--jail` 配自动外壳时保持旗标启动，因为服务器在重执行决策之后才挑选外壳。否则启动走第 2/第 5 节那条路。

**启动**。`ai-jail --harness H <reach> --agent-state --no-save-config --env NAME… <toggles> <folders> -- ai-memory run …`。每一部分都是命令行授权（grant），ai-jail 不经提示即应用：

- *没有请求文件*。契约的 `--request-file` 先试过再弃用：ai-jail 对每个请求单独问一次是/否，八个转发变量意味着智能体启动前八次弹窗。同样的名字以 `--env NAME` 传递则无需弹窗。ai-jail 自己的首次运行评审（网络、凭据、SSH）仍是用户做决定的唯一场所。
- *只传外壳自己的键*。`harness_env_names` 传递每一个已设置的 ai-memory 路由名、仅 Claude 的 `CLAUDE_CONFIG_DIR`，以及该外壳读取的提供方键：Claude 得到 Anthropic 的，Codex 得到 OpenAI 的，Antigravity 得到 Gemini/Google 的。Grok 与 Kimi 从 ai-memory 这里一个都拿不到，因为 ai-jail 自己用 `--agent-state` 转发 `XAI_API_KEY` 与 `MOONSHOT_API_KEY`。多提供方外壳（OpenCode、Pi、Crush、Omp、Kiro）保留每一个已设置的键。新增提供方键进入 `FORWARDED_ENV_NAMES` 而未分类时会有测试失败。
- *够到服务器*。位于 `localhost` 或 `127.0.0.0/8` 的服务器得到 `--forward-port PORT`：狱内环回上的那一个宿主端口，网络保持过滤。任何其他服务器保持 `--network`，在 ai-jail 评审中标为 OPEN：ai-jail 的过滤器只有经其 HTTP 代理才够到 LAN 与远程服务，而 ai-memory 的钩子客户端有意绕过代理（第 2 节）。`[::1]` 不被 `--forward-port` 桥接，因此也保持 `--network`。
- *`--no-save-config` 保留*。没有它，ai-jail 会把启动的限制性旗标（一个未勾选的 `--no-ssh`）存成永久项目约束，其评审中稍后的批准也无法解除。评审自己的批准无论如何都会保存。

**预检**。对确切的启动 argv 运行 `status --json`。`backend_unavailable` 阻塞项引用 ai-jail 原文止住启动；`missing_approved_env`、`directory_drift` 与 `changed_ssh_key` 止住启动并引用 ai-jail 加 `ai-jail configure H`。其他任何情况（包括首次运行）都启动：ai-jail 在终端里举行自己的评审，没有终端时以受限默认加命令行授权运行一次，这正是其指南对自动化的要求。状态不可读也照样启动，把任何拒绝留给 ai-jail。

**清单**。ai-jail 的评审掌管凭据、SSH 与网络，因此 ai-memory 的界面只展示额外文件夹（`f`、`reset`、Enter）。记住的开关回答为日后回退到旗标的启动保留，下一行运行则是裸 `--jail` 加文件夹。

**测试**。`jail_contract.rs` 覆盖能力解析（缺任何部分都回退）、外壳名对照 ai-jail 接受清单、逐外壳变量名、服务器可达性、argv 组装与拒绝码。`yolo_ai_jail.rs` 运行真实安装的 ai-jail（`PATH` 上的 3.0.1+）：它以 `--dry-run` 接受启动，且其状态无待决请求、不写任何东西。`jail_toggles_e2e.rs` 用构建出的二进制对着假的 ai-jail 3.0.1 驱动启动 argv（Claude 狱中无其他提供方的键）、无终端的首次运行、偏差止步与预设回退。

## 操作系统支持矩阵

| 关注点 | Linux | macOS | Windows |
|---|---|---|---|
| ai-jail 可用 | bwrap | seatbelt | 不支持 → 无提议 |
| 已入狱检测 | 主机名 `ai-sandbox` | `PS1` `(jail) ` | 总是「否」 |
| `--network` 环回可达 | 共享网络命名空间 | profile 允许 | 不适用 |
| 警告提示 | ✓ | ✓ | ✓ |
| Claude `bypassPermissions` settings | ✓ | ✓ | ✓ |

## 代码形态

- `ai-memory-workstream/src/jail.rs`（新）：纯函数、按操作系统感知、依赖注入的检测 + 命令构造：`usable_ai_jail(os, lookup)`、`inside_ai_jail(env, hostname)`、`build_ai_jail_invocation(exe, args, env_names)`。纯函数使 OS 分支与 argv/env 组装无需沙箱即可单元测试。
- `ai-memory-cli/src/commands/run.rs`：交互式提示 + 编排（门控 → 警告 → 提议 → 重执行或继续），复用既有 `is_terminal` 门控与 `confirm` 风格的读取器。
- `ai-memory-cli/src/config.rs`：`claude_true_yolo: bool`，自 3.4.3 起弃用并忽略（第 4 节）。
- 第 5 节：开关表、`--help` 支持检测（`JailSupport`）、宿主事实（`JailHostFacts`，由 `inspect_repository` 的 `origin_push_url` / `linked_worktree` 喂入）、`jail_checklist` 与 `parse_jail_toggles` 都住在 `jail.rs`；`run.rs` 拥有 `--jail`/`--no-jail` 解析、`jail_decision` 表与清单读取器。
- `ai-memory-workstream/src/harness.rs`：`apply_yolo` 把 Claude 的 `--settings` 加在 `--dangerously-skip-permissions` 旁。

## 安全考量

- 警告/提议是 **TTY 门控**的；没有任何新提示抵达钩子、CI、分离或管道路径（与交互锁及原生选择器门控同款）。
- 重执行只转发已设置的环境名和从配置解析出的非秘密路由值。它不引入新的秘密表面，也不记录 token 值。
- Claude 的 `bypassPermissions` settings 只搭 `--yolo` 的车，藏在同样的警告与 ai-jail 提议之后；不带 `--yolo` 的运行永远得不到它们。
- 检测失败向安全一侧 fail open：如果我们说不出自己是否已入狱，就显示警告（绝不静默跳过）。

## 测试

- `jail.rs` 单元测试：已安装/未安装（注入查找）、按操作系统的狱内/狱外（注入 env + 主机名）、调用组装（旗标、`--env` 只对已设置的名字、current-exe + argv 转发）。
- `run.rs`：无 TTY 时提示门关闭；拒绝在启动前中止；已入狱跳过提示；找不到 ai-jail 时无提议。
- `harness.rs`：`apply_yolo` 为 Claude 加 `--settings` 参数、只加一次、对其他外壳绝不加。
- CHANGELOG `### Added`（minor）；支持矩阵与 cookbook 页在同一次变更中更新。
- 第 5 节：`jail.rs` 单元测试覆盖清单解析、对照 2.4.1/2.5.0 帮助文本的支持检测，以及带注入 `$HOME` 的每一个智能默认；`run.rs` 测试覆盖决策表、经真实 clap 解析的旗标剥离与清单语法。`tests/suite/yolo_ai_jail.rs` 把真实安装的 ai-jail 宣告的每个开关喂给 `ai-jail --dry-run`；`tests/suite/jail_toggles_e2e.rs` 以假的 `ai-jail`/`bwrap`/`claude` 与 mock 服务器运行构建出的二进制（包括提议 + 清单与 `--yolo --no-jail` 的 PTY 运行）。
