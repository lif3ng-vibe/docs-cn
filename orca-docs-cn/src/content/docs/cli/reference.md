---
title: "CLI 参考"
description: "从 shell 驱动 Orca 的命令、选择器与适合智能体的使用模式。"
source: "https://orca.dev/docs/cli/reference"
---

`orca` CLI 与运行中的 Orca 运行时通信。当 shell 脚本或智能体需要检查 worktree、启动终端、打开文件、自动化内置浏览器，或把进度回报给 Orca 时使用它。

## 验证运行时

先在 [Settings → General → Orca CLI](/settings) 中注册 CLI，再确认它能连上 Orca。

> **在 Linux 上命令是 orca-ide** GNOME 桌面自带的屏幕阅读器 GNOME Orca 已经占用了 `/usr/bin/orca`，因此 Orca 的 Linux CLI 安装为 `orca-ide`。不要用 `command -v orca` 检查它：在 GNOME 桌面上它会成功并解析到屏幕阅读器，而不是 Orca。本页通篇写作 `orca`——在 Linux 上请读作 `orca-ide`。参见[安装 → Linux](/install#linux)。

在 macOS 和 Windows 上：

```
command -v orca
orca status --json
```

在 Linux 上：

```
command -v orca-ide
orca-ide status --json
```

如果 Orca 尚未运行：

```
orca open --json
orca status --json
```

`orca open` 启动 Orca，但不会从你正在使用的应用那里抢走键盘焦点。如果已有 Orca 窗口打开，它什么都不做。

当结果要交给其他工具解析时使用 `--json`；人类可读输出用于终端快速检查。

## 选择器

大多数命令接受选择器，而不要求完整的长 ID：

```
orca repo show --repo id:<repoId> --json
orca worktree show --worktree active --json
orca worktree show --worktree path:/abs/path/to/worktree --json
orca worktree show --worktree branch:feature-name --json
orca worktree show --worktree issue:123 --json
```

`active` 和 `current` 会根据 shell 的当前目录或终端上下文解析出所在的 Orca 托管 worktree。可能运行在目标 worktree 之外的脚本请使用显式选择器。对于远程运行时，优先使用完整的服务器端选择器，例如 `id:<repoId>::<absolute-worktree-path>` 或 `path:<absolute-server-path>`，因为本地 shell 的当前目录在运行时主机上未必存在。

## 选择主机

列出当前 Orca 主机可以指向的每一台机器及各自的选择器：

```
orca host list --json
```

结果包含本机、已注册的 [SSH 目标](/ssh)以及已配对的[远程 Orca 服务器](/remote-servers)。本机用 `--host local`，SSH 目标用 `--host ssh:<target-id>`，已配对的服务器用 `--environment <server-name>`。目标连接后，SSH 行会包含探测到的远程平台（`linux`、`darwin` 或 `win32`）；较旧或未连接的目标报告 `platform unknown`。它们还包含 `connected`，以及在已知时的 SSH 生命周期 `connectionStatus`。如果你把机器名用在了错误的选择器上，Orca 会报告匹配到的机器以及应该使用的标志，而不是返回空结果。

已配对 Windows 服务器自己的 WSL 主机也会列出，显示为名为 `<distro> on <server>` 的 `wsl` 行。用其行打印的选择器指向它：`--environment relayed-wsl:<server-id>:<host-id>`——调用会发往那台服务器，再由它中继到自己的 WSL 主机，与桌面应用打开它的方式相同。`orca host list` 只读取每台服务器的主机列表，因此绝不会启动已停止的 distro。行的 `state` 可为 `ready`、`idle`、`stopped`、`needs-update` 或 `unavailable`。`idle` 主机是因闲置而被停止的主机，点名它的命令会唤醒它。`orca status --environment relayed-wsl:…` 只读取状态，因此会把闲置主机报告为 idle 或 stopped，并让它保持休眠。在 shell 里设置 `ORCA_ENVIRONMENT=relayed-wsl:…` 会为在该 shell 中运行的每条 `orca` 命令指定该主机，因此每条命令都会在主机闲置时唤醒它。只想让部分命令到达它时，改为在这些命令上传 `--environment`。只有运行 WSL 主机的那台计算机才能启动它，因此对已停止主机的调用会失败并给出应在哪台计算机上启动它的名字。`relayedWslUnknown` 会列出因不可达而无法读取其 WSL 主机的服务器。会打开桌面窗口的命令（如 `orca worktree activate`）会拒绝中继的 WSL 主机。

`--host` 也接受 `name` 列显示的裸名称，两个轴上都适用——`--host trader-local` 与 `--host ssh:ssh-1783599077486-fyasux` 到达同一台机器。只有名称唯一时才能解析：被两个 SSH 目标、两台已配对服务器、或各一台占用的名称会被拒绝，错误会为每个候选项给出 id 形式——SSH 目标用 `--host ssh:<target-id>`，已配对服务器用 `--host runtime:<environment-id>`。请用它们来消除歧义，因为 `--environment <server-name>` 无法区分同名服务器。

用 `orca host list` 打印的 id 移除已保存的 SSH 目标：

```
orca host rm --host ssh:<target-id> --json
```

它以与 Settings 相同的方式移除目标，因此被动导入的 `~/.ssh/config` 不会在下次启动时把别名加回来。因为它会删除数据，所以只接受 `ssh:<target-id>` 形式，不接受裸名称。它会拒绝 `--host local`、已配对的服务器（请用 `orca environment rm`），以及本 Orca 主机没有的 id。

## 运行时命令

```
orca open --json
orca status --json
orca serve --port 6768 --bind 100.64.1.20 --pairing-address 100.64.1.20 --json
orca serve --supervise --json
orca serve service install --port 6768 --dry-run
orca serve service status --json
orca serve service uninstall --json
orca serve restore resume --json
```

`orca serve` 在前台启动运行时服务器，不打开桌面窗口。用于[远程 Orca 服务器](/remote-servers)或无头环境，按 `Ctrl-C` 停止。它接受来自 localhost、LAN 与 Tailscale 地址的客户端；加 `--allow-public` 可同时接受公网地址。

用 `--bind <literal-ip>` 选择监听接口；`--pairing-address` 改变向客户端通告的地址。

`orca serve --supervise` 面向服务管理器：服务器停止时不再退出，而是以递增的延迟自行重启，在更新替换应用期间等待，并在反复失败后放弃。`orca serve service install` 会为当前用户写一个 LaunchAgent（macOS）或 systemd 用户单元（Linux），为该配置运行 `orca serve --supervise --no-pairing`；`orca serve service status` 报告它是否在运行，`orca serve service uninstall` 停止并移除它。`orca serve restore resume` 清除对自动终端恢复的暂停，并列出较旧客户端请求过的恢复。这些在 Windows 上都暂不可用，且服务与监督命令要求本机已安装 Orca 应用。参见 [远程服务器](/remote-servers#orca-serve-作为服务)。

## 仓库

```
orca repo list --json
orca repo add --path /abs/path/to/repo --json
orca repo add --path /abs/path/to/folder --kind folder --json
orca repo show --repo id:<repoId> --json
orca repo set-base-ref --repo id:<repoId> --ref origin/main --json
orca repo search-refs --repo id:<repoId> --query main --limit 10 --json
orca repo hide --repo id:<repoId> --json
orca repo unhide --repo id:<repoId> --json
```

在批量创建 worktree 之前先设置仓库的基准引用（base ref），让新任务默认从正确的位置分叉。

`repo hide` 把项目从侧边栏、项目选择器和工作区切换器中移出，但不停止任何东西：它的终端、智能体和自动化继续运行，`repo list` 仍会列出它并带上 `hiddenAt`，点名它的命令也继续工作。隐藏只作用于某台主机上该项目的那份副本；当项目配置在多台主机上时，加 `--host <host>` 选择隐藏哪一份。在已配对的 Orca 服务器上，该设置保存在服务器上，因此在那里隐藏项目会对所有连接到它的人生效。`repo unhide`，或侧边栏底部的 Hidden projects（隐藏项目）列表，可以重新显示它。

`repo add` 默认为 `--kind git`。用 `--kind folder` 可以把一个普通目录——包括包含多个独立 Git 仓库的 repo-tool 根目录——作为没有 Git worktree 和源代码管理的文件夹工作区打开。配合 `--environment` 时，使用该 Orca 服务器上的绝对路径。

## 会话搜索

在所选 Orca 主机上从 shell 搜索已建立索引的智能体转录：

```
orca search "rate limit" --scope conversation --limit 20 --json
orca search "migration" --agent codex --since 2026-08-01T00:00:00Z --sort newest --json
orca search --index-status --json
```

多词查询要加引号，或使用 `--query "<text>"` 传入。`--scope conversation` 与 `--scope all`（默认）搜索用户与助手回合（不含工具输出）。`--fresh` 在搜索前刷新索引；`--limit`、`--cursor`、`--agent`、`--path`、`--since`（带时区偏移的 ISO 8601 时间戳）与 `--sort relevance|newest` 用于收窄或翻页结果。`--index-status` 只报告索引状态而不执行查询。搜索只在单一主机上进行——默认为本机，也可用 `--environment <selector>` 指向已配对的服务器。

## Worktree

```
orca worktree list --repo id:<repoId> --json
orca worktree ps --json
orca worktree current --json
orca worktree show --worktree active --json
orca worktree create --repo id:<repoId> --name fix-login --json
orca worktree create --name child-task --agent codex --prompt "Investigate the flaky login test" --json
orca worktree set --worktree active --comment "reproduced failure; testing token refresh fix" --json
orca worktree set --worktree active --workspace-status in-review --unread --json
orca worktree rm --worktree id:<worktreeId> --force --json
```

当 `worktree create` 在某个 Orca 托管 worktree 内部执行时，只要能推断出关系，Orca 就会把新 worktree 记录为子级。想显式指定就加 `--parent-worktree active`；新工作独立时用 `--no-parent`。

传 `--branch DAT-111-fix-login` 可以自己命名 Git 分支，而不是套用配置好的分支前缀。`--name` 仍设置工作区名，`--base-branch` 设置起始引用。如果该分支已存在且无法复用，或工作区路径已被占用，Orca 会给两者追加数字后缀，与新建工作区输入框中的行为一致，因此 `--name task --branch exact` 可能产生分支 `exact-2`，即使 `exact` 本身空闲。

`worktree set --unread` 会把未读圆点放到侧边栏的工作区上，与智能体完成时 Orca 显示的是同一个；`--read` 清除它。

当 Git 在其路径上列出了一个检出、或无法完成检查时，`worktree rm` 会以退出码 1 保留该工作区；此时 `--json` 仍报告 `removed: false` 与 `replacementCheckoutAtPath: true`。

`worktree rm` 也可以从它要移除的工作区内的终端或智能体会话中执行。Orca 先运行自己的检查（archive 钩子、未提交更改），以 `removing: true` 和 `stopsCaller: true` 应答，然后才停止该工作区的终端与智能体会话（包括调用者自身）并移除它。这些检查的拒绝仍能送达调用者，且不会停止任何东西。应答之后的失败——例如不带 `--force` 就停不下来的终端、Git 拒绝删除、或伴随清理出错——只会进入 Orca 日志，可能让工作区原地保留或处于半移除状态。过旧、无法先应答的 Orca 会改为直接拒绝，什么也不移除。

智能体启动标志：

```
orca worktree create --name review-api --agent claude --setup run --json
orca worktree create --name quick-check --agent codex --prompt "Summarize the diff" --setup skip --json
orca worktree create --name hidden-setup --setup inherit --json
```

`--agent` 会在第一个终端里启动所选智能体。`--prompt` 向该智能体发送初始工作。`--setup run|skip|inherit` 控制仓库 setup 钩子；`inherit` 遵循仓库策略。

用既有的工作区元数据关联 issue 和评审：

```
orca worktree create --repo id:<repoId> --name review-task --pr 123 --json
orca worktree create --repo id:<repoId> --name gitlab-task --gitlab-issue 42 --gitlab-mr 77 --json
orca worktree set --worktree active --gitlab-issue '#42' --gitlab-mr '!77' --json
orca worktree set --worktree active --gitlab-issue https://gitlab.example.com/group/project/-/work_items/42 --json
orca worktree set --worktree active --pr null --gitlab-mr null --json
```

`--pr` 是 GitHub pull request 编号。`--gitlab-issue` 接受 issue 编号或 `#42`；`--gitlab-mr` 接受 merge request 编号或 `!77`。编号必须是正的安全整数。GitLab 标志还接受 HTTP(S) 的 issue 或 merge request URL，包括自托管实例与嵌套群组。URL 的主机和项目必须与工作区保存的 GitLab 源上下文或仓库保存的 remote 匹配；若该标识缺失或不同，命令会在更新元数据之前失败。URL 不能选择另一个项目、更改检出或拉取评审分支。

省略某个标志则保留其关联不变。在 `set` 上，字面量 `null` 只清除指定的那个关联；`create` 拒绝 `null`。每个提供商都有独立的字段，因此设置 GitLab issue 或 merge request 不会影响 GitHub 与 Linear 关联。

基于文件夹的仓库可以通过这些命令保存数字关联，但数字本身不提供提供商主机或项目。在既没有源上下文也没有已存 remote 的情况下，粘贴的 GitLab URL 会被拒绝，提供商详情或可点击链接也可能不可用。这些标志使用运行时已支持的字段；早于某字段出现的较旧运行时可能忽略它，因此向较旧的主机写入后请用 `worktree show --json` 复核。

### 工作区清理

```
orca workspace cleanup preview --json
orca workspace cleanup run --json
orca workspace cleanup report --json
```

`preview` 显示清理规则现在会移除什么，以及其他每个工作区为何得以保留。`run` 立即应用规则：每个工作区在移除前都会再检查一次，且不强制任何操作。`report` 列出最近的运行和下一次运行的时间。没有任何规则开启时，什么都不会被移除。在 **Delete Orca chats when a workspace is deleted**（删除工作区时删除 Orca 聊天；Settings → Agents，对新安装默认开启）开启时，`run` 还会删除已不存在的工作区中的 Orca 聊天；**Delete Claude Code and Codex history when a workspace is deleted** 对这些智能体的转录做同样的事。规则是可选的、在 Orca 设置中配置——这些命令从不更改它们；启用前请参见[自动工作区清理](/model/worktrees#自动工作区清理)。加 `--environment <id>` 可在已配对的服务器上运行。

## 端口

```
orca ports --json
orca ports --worktree branch:feature/login --json
orca ports --all
```

`ports` 从工作区运行所在的主机列出 Orca 关联到某个工作区的监听端口。默认为包含当前目录的工作区。每行包含 `port`、`pid`、`processName`、`connectHost`、`protocol`、Orca 的匹配方式（`owner.confidence`：`cwd` 或 `command`），以及开发服务器在 Orca 终端中打印过的 `advertisedUrl`。`--all` 列出该主机上的每个监听者。原生文件夹工作区需要 `--all`，因为 Orca 不会把端口关联到它们。若设置了 `unavailableReason`，表示扫描无法在该主机上运行；直接从桌面打开的 SSH 工作区目前会报告这一点，而托管 Orca 服务器上的工作区则会在该服务器上扫描。

## 引用

一个工作区可以关联多个评审和 issue，包括其仓库之外的来源。

```
orca reference list --worktree name:api --json
orca reference add https://github.com/acme/api/pull/5123 https://linear.app/acme/issue/STA-1234 --worktree name:api --json
orca reference remove https://github.com/acme/api/pull/5123 --worktree name:api --json
orca reference remove --key '<key-from-list>' --worktree name:api --json
orca worktree create --name fix --reference https://github.com/acme/api/pull/5123 --reference https://linear.app/acme/issue/STA-1234 --json
orca reference find STA-1234 --json
```

- **写入**：仅接受完整 URL；没有自定义简写。`remove --key` 支持没有 URL 的旧条目。来源未知的旧链接无法按精确 URL 匹配；原生 issue key 在保存后仍可搜索。重复添加与移除不存在的条目都是无操作（no-op）。无关关联与当前选中项保持不变。没有安全增量合并的较旧主机会拒绝写入。
- **创建**：`--reference` 可重复；与 `--pr`、`--issue`、`--linear-issue`、`--gitlab-issue` 和 `--gitlab-mr` 不兼容。引用会在 setup 或智能体启动之前持久化。
- **查找**：接受完整 URL 或原生 issue key；裸数字会被拒绝。key 会搜索所有匹配的来源。只读取已保存的元数据，不发起提供商请求或会话搜索。会话文本请用 `orca search`。
- **作用域**：`--worktree` 选择一个 worktree 或文件夹工作区。查找也接受 `--repo` 代替，外加 `--include-archived` 和 `--limit`（默认 50 个工作区）。`truncated: true` 表示还有更多匹配。远程选择器指向执行主机；`current` 仅限本地。
- **输出**：list 返回带不透明 `key` 与 `selected` 的 `references`；写入还返回 `changes`。worktree show/list/ps 保留 `linkedItems`。find 返回工作区匹配项，以及带 `linked`、`liveness` 和可用 `terminal`/`mailbox` 地址的智能体。`linked: false` 表示归属未知；共享一个工作区不足以作为证据。

从 `find` 的结果中选择一个智能体，然后使用它的精确地址：

```
orca orchestration send --to '<terminal-from-find>' --subject 'Status' --body 'Status?' --type question
orca orchestration send --to '<mailbox-from-find>' --subject 'Status' --body 'Status?' --type question
```

邮箱是 `dispatch:<id>` 或 `orca_session_id:<id>`；`run:<id>` 指向一个协调者。find 从不发送消息或指派归属。从 shell 添加引用不会把该 shell 与任何智能体关联起来。

## 终端

```
orca terminal list --worktree active --json
orca terminal show --terminal <handle> --json
orca terminal read --terminal <handle> --json
orca terminal read --terminal <handle> --screen --json
orca terminal read --terminal <handle> --cursor <cursor> --limit 1000 --json
orca terminal send --terminal <handle> --text "npm test" --enter --json
orca terminal wait --terminal <handle> --for tui-idle --timeout-ms 300000 --json
orca terminal create --worktree active --title "tests" --command "npm test" --json
orca terminal split --terminal <handle> --direction horizontal --command "npm run dev" --json
orca terminal rename --terminal <handle> --title "runner" --json
orca terminal set-pane-title --terminal <handle> --title "reviewer" --json
orca terminal switch --terminal <handle> --json
orca terminal close --terminal <handle> --json
orca terminal close --worktree active --all --json
```

省略 `--terminal` 即以当前 worktree 的活动终端为目标。不确定终端在等什么时，先读再发。

close 会在移除终端的过程中停止其进程。用 `--terminal <handle>` 关闭单个终端，或用 `--worktree <selector> --all` 持久关闭该工作区中的每一个终端，包括其保存的布局与智能体恢复记录。当这些终端之后还需要恢复时，请使用工作区 Sleep。如果执行主机无法确认每个 PTY 都已停止，批量关闭会返回一个失败的 `unverifiable` 结果，而不会谎称进程已退出。

`terminal stop` 仅为兼容旧工具而保留。

> **终端句柄** 终端句柄的作用域是运行时。如果 Orca 重启，或某条命令报告句柄已失效，运行 `orca terminal list --json` 重新获取句柄。

输出很长时用游标读取：保存一次读取返回的 `nextCursor`，之后带 `--cursor` 传回，即可只获取新增输出。

## 已安装的智能体

```
orca agent installed --json
orca agent installed --worktree active
```

列出 Orca 在可启动的主机上检测到的智能体 CLI：在 Settings → Agents 中被关闭的智能体会被排除，在那里用自定义命令配置的智能体则包含在内。每个 `id` 就是 `orca agent launch` 和 `orca worktree create` 中 `--agent` 接受的值，`default` 标记默认智能体。要查看运行中的智能体，用 `agent list`。`--worktree` 检查该工作区在哪里运行智能体，例如其 SSH 主机或 WSL distro；已停止的 WSL distro 不会为检查而启动。

## 在既有工作区中启动智能体

```
orca agent launch --agent codex --json
orca agent launch --agent codex --model <model-id> --effort high --prompt "Write the design doc" --json
orca agent launch --agent claude --worktree path:/projects/myapp --focus --json
```

`agent launch` 以与新智能体标签页相同的方式启动智能体：当你的 [Chat UI](/agents/native-chat) 设置开启且智能体和主机都支持时以结构化聊天启动，否则以终端启动。结果会说明打开的是哪种界面（`outcome.kind`）以及原因。`--worktree` 默认为包含当前目录的 worktree 或文件夹工作区；全新检出请用 `orca worktree create --agent`。`--model` 和 `--effort`（需要 `--model`）对两种界面都适用；除非传入 `--focus`，标签页打开时不会抢占焦点。如果启动回复丢失，请在同一主机上从同一目录用 `--retry-launch <operationId>` 重新发出同一条命令，而不要启动第二个智能体。

## 按 ID 管理智能体

```
orca agent list --json
orca agent show orca_session_id:3540ecf3-47c3-4876-b825-81bf5d6b3595 --json
orca agent read orca_session_id:3540ecf3-47c3-4876-b825-81bf5d6b3595 --limit 10
orca agent read orca_session_id:3540ecf3-47c3-4876-b825-81bf5d6b3595 --json
orca agent send orca_session_id:3540ecf3-47c3-4876-b825-81bf5d6b3595 "Run the tests again" --json
orca agent wait 0d6f3f0e-6b0d-4b8e-9d4c-3f2a1b0c9d8e --timeout 300 --json
```

每个智能体——聊天或终端——都有一个 Orca 会话 ID（`orca_session_id:<id>`），即 Copy Orca Session ID 复制的值。`agent list` 列出本主机工作区中的智能体及其 ID；终端智能体在首次向 Orca 报告之前不显示 ID。聊天在 `/clear` 之后保留其 ID；终端智能体则获得新 ID。ID 属于运行智能体的主机：其他主机上的智能体不会列出，输出会以列出它们所需的 `--environment` 指明那些主机。已结束的终端智能体在休眠期间保持以 `done` 列出，即使 Orca 重启之后也是这样，除非它被重新打开并在做任何新事情之前再次休眠。在回合中途被休眠的智能体不会列出。重新打开后，终端智能体只有在其向 Orca 报告后才会重新出现（对 Codex 而言是在其下一个回合）。在上述所有情况下 `agent read` 仍可读取它。`agent show` 显示已列出的休眠智能体的最后状态，以及其工作区重新打开时它会在哪里唤醒。

`agent read` 读取的是会话，不是屏幕：聊天读取其历史，终端智能体读取其自己的转录。智能体无需在运行，读取也绝不会启动它。只要 Orca 知道其转录在哪里，终端智能体就可以被读取（它处于打开状态，或在某个工作区中休眠；在 Windows 上，休眠的 WSL 智能体要等其标签页重新打开之后）。读取可以以一个状态（`--json` 中的 `state`）开头，对应其自身历史记录的最新回合：`working` 表示历史显示一个未完成的回合，因此其回复可能尚未就位；`done` 表示该回合已以其回复出现在读取中而结束。在回合中途退出的终端智能体可能持续读取为 `working`；请用 `orca agent show` 核实。没有状态意味着未知，绝不是完成。`agent list` 和 `agent show` 报告的是 Orca 已知的最后状态，可能与读取到的不同。要给智能体发送 Orca 邮件，请用 `orca orchestration send` 配合其终端句柄（终端智能体）或 `orca_session_id:<id>`（聊天），而不是 `orca terminal send`；休眠的终端智能体无法接收消息，请先重新打开其工作区。

`agent send` 向聊天智能体发送消息，发送到它运行所在的主机（配对主机加 `--environment <host>`）。繁忙的聊天会把它排在其当前回合之后；`--now` 则改为引导正在运行的回合。它把消息报告为 accepted，意思是聊天收下了它，而不是智能体已读或已回答，并打印一个请求 ID。终端智能体会被拒绝。如果回复丢失，用 `--retry-request <request-id>` 原样重跑该命令：它只重放那次发送，绝不会发送两次；一旦主机不再保留其回执（通常最长约 30 天，需同一主机且来自同一调用者），它会被拒绝。

`agent wait <request-id>` 等待接收那条消息的回合，最长 `--timeout` 秒（默认 60，最大 600），且与发送在同一主机上。`done` 表示该回合已结束并带其结果；只有 `success` 表示它已回答，`shared` 表示该消息加入了另一个消息开启的回合。`timed_out` 表示它仍在排队或运行；`unproven` 表示 Orca 无法判断哪个回合处理了它；`fenced` 表示该聊天的会话已被替换；`refused` 表示智能体在任何回合之前就拒绝了它。只有 `done` 退出码为 0，`timed_out` 为 2，其余为 1。

## Bots

Bot 命令作用于当前运行时选择的主机。应用内流程参见 [Bot](/bots)。

```
orca bot list --json
orca bot set --bot <name> --model <provider/model-id> --effort high --json
orca bot chats --bot <name> --json
orca bot chats open <chat-id> --bot <name> --json
```

`orca bot set` 更改既有 Bot 的模型、推理投入档位，或两者。省略某个标志则保留其当前值；传 `--model`、`--effort` 或两者都传。在把 Bot 设置同步到已打开聊天的主机上，使用该 Bot 默认值的聊天会在其下一个回合应用更改。

## 聊天

```
orca chat rename --session <sessionId> --name "Release notes" --json
orca chat rename --name "Migrate auth"
```

重命名一个聊天标签页，与手动重命名相同。`--session` 接受 `orca agent launch` 打印的 `sessionId`。在某个聊天内运行时默认作用于该聊天；配合 `--environment` 时必须提供。

## 文件

```
orca file open src/App.tsx --worktree active --json
orca file open src/App.tsx --line 42 --column 7 --worktree active --focus --json
orca file diff src/App.tsx --staged --worktree active --json
orca file open-changed --mode both --worktree active --json
```

路径相对所选 worktree；前导 `./` 在本地从当前目录解析。`--line` 和 `--column` 从 1 开始计；列必须搭配行使用。选择文件时应用位置，或用 `--focus` 立即应用。Markdown 为定位切换到源码视图。较旧的主机会打开文件但不定位。`open-changed` 读取 git status，并以编辑、Diff 或两者兼有的模式打开变更文件。标签页打开时不会改变你正在看的内容；传 `--focus` 才会把你带到那里。

## 内置浏览器

浏览器命令控制所选 worktree 对应的 Orca 内嵌浏览器标签页，不控制 Chrome、Safari 或 Orca 桌面 UI。当 Orca 能解析出聊天智能体的聊天工作区时，它的未指定目标的命令会使用该聊天工作区，即使智能体并不在该文件夹中运行。如果工作区无法解析，请传 `--worktree` 或从预期的工作区文件夹运行；作用于已有页面的命令也可以改用 `--page`，取 `orca tab list --json` 中的 ID。

使用"快照 → 操作 → 快照"循环：

```
orca goto --url http://localhost:3000 --worktree active --json
orca snapshot --worktree active --json
orca click --element @e3 --worktree active --json
orca fill --element @e1 --value "user@example.com" --worktree active --json
orca wait --text "Welcome" --worktree active --json
orca screenshot --worktree active --json
```

`@e3` 这类 ref 来自 `snapshot`。导航、切换标签页、引起页面变化的点击之后，以及遇到 ref 失效错误时，都要重新快照。对受支持的页面操作，可加 `--expect-url <absolute-url>`：如果页面已移动到其他 URL 就拒绝该操作。比较包含路径、查询、片段和结尾斜杠。这是 URL 前置条件，不是锁，也不是页面身份的证明；它不检查 iframe 内容。无法执行它的较旧主机会拒绝该标志。

`snapshot --interactive` 只列出控件与链接，`--delta` 只返回自上一次 `--delta` 快照以来的变化，`--selector <css>` 或 `--depth <n>` 可以收窄树。`screenshot` 和 `full-screenshot` 把图片保存在 CLI 运行之处并打印其路径；在 Orca 的桌面浏览器中 `screenshot` 以 CSS 像素为单位。

标签页与抓取命令：

```
orca tab list --worktree active --json
orca tab create --url http://localhost:3000 --worktree active --json
orca tab switch --index 1 --worktree active --json
orca capture start --worktree active --json
orca console --limit 50 --worktree active --json
orca network --limit 50 --worktree active --json
orca full-screenshot --worktree active --json
orca pdf --worktree active --json
```

仅当某个浏览器操作还没有对应的 Orca 类型化命令时，才使用 `orca exec --command "<agent-browser command>" --json`。

浏览器设备仿真：

```
orca set device --name "iPhone 12" --worktree active --json
orca screenshot --worktree active --json
```

## 桌面计算机使用

对内置浏览器之外的本地桌面应用，使用 `orca computer`：

```
orca computer permissions --json
orca computer list-apps --json
orca computer launch-app Safari --json
orca computer get-app-state --app com.apple.Safari --json
orca computer click --app com.apple.Safari --element-index 12 --json
orca computer paste-text --app com.apple.Safari --text "hello" --json
```

完整工作流与权限设置见[计算机使用](/cli/computer-use)。

## 移动模拟器

移动模拟器命令通过 Orca 以 worktree 为作用域的桥接控制 iOS Simulator 设备。当智能体在 Orca 内部操作时，请用这些命令而不是裸的 `serve-sim` 或 `simctl`，这样生命周期与活动设备状态始终挂在当前 worktree 上。

```
orca emulator list --worktree active --json
orca emulator attach "<device-name-or-udid>" --worktree active --json
orca emulator tap 0.5 0.7 --worktree active --json
orca emulator type "hello" --worktree active --json
orca emulator gesture '[{"type":"begin","x":0.5,"y":0.8},{"type":"move","x":0.5,"y":0.4},{"type":"end","x":0.5,"y":0.2}]' --worktree active --json
orca emulator button home --worktree active --json
orca emulator rotate landscape_left --worktree active --json
orca emulator exec --command "tap 0.5 0.7" --worktree active --json
orca emulator kill --worktree active --json
orca emulator shutdown --worktree active --json
```

坐标归一化到 `0` 到 `1` 之间。单击优先用 `tap`，拖动或多步触摸输入用 `gesture`。脚本必须指向特定模拟器而非 worktree 的活动模拟器时，传入 `--device <udid-or-name>` 或 `--emulator <id>`。

## Linear

`orca linear` 命令面即智能体通过 `orca-linear` 技能使用的能力（旧安装名 `linear-tickets` 仍然有效）。优先使用 `--json`。已关联的 worktree 用 `--current` 解析。

### 连接

每个 Orca 主机保留自己的 Linear 连接。对已配对的服务器，请在 Orca 中于 Settings > Integrations > Linear 下添加，并在 Host 菜单中选择该服务器。也可以从配对服务器、无头服务器或配方 VM 自己的 shell 连接，API key 走 stdin：

```
printf %s "$LINEAR_API_KEY" | orca linear connect
printf %s "$LINEAR_API_KEY" | orca linear connect --json
# PowerShell
$env:LINEAR_API_KEY | orca linear connect
```

### 读取

```
orca linear issue --current --full --json
orca linear issue ENG-123 --comments --children --relations --activity --json
orca linear search "auth bug" --workspace all --json
orca linear list --filter assigned --limit 10 --json
orca linear list-issues --team ENG --state started --assignee me --json
orca linear list-issues --query auth --updated-at -P7D --cursor <cursor> --workspace <id> --json
orca linear team list --json
orca linear team states --team ENG --json
orca linear team labels --team ENG --json
orca linear project list --query launch --json
orca linear view list --model issue --json
orca linear view show https://linear.app/acme/view/release-blockers-b2d9e46c90d1 --json
orca linear view issues <view-id|url> --limit 50 --json
orca linear view projects <view-id|url> --json
```

`--full` 展开评论、子事项、附件、关联与动态。分区标志（`--comments`、`--children`、`--attachments`、`--relations`、`--activity`）也可单独使用。

`orca linear view` 读取 Linear 自定义视图。`view show`、`view issues` 与 `view projects` 接受视图 UUID、slug 或 `https://linear.app/<org>/view/...` URL；`view issues` 需要 issue 视图，`view projects` 需要 project 视图。

### MCP 风格写入

```
# 创建或更新（省略 id/--current 即为创建；创建时必须提供 --team 与 --title）
orca linear save-issue --team ENG --title "Fix auth" --priority high --json
orca linear save-issue ENG-123 --state "In Progress" --assignee me --json
orca linear save-issue --current --project null --due-date null --json

orca linear relation add ENG-1 --related ENG-2 --type blocks --json
orca linear relation remove ENG-1 --related ENG-2 --type related --json
```

`save-issue` 的标签会**整体替换**标签集（Linear MCP `save_issue` 语义）。字面量 `null` 用于清除经办人、预估、截止日期、项目或父事项。

### 字段辅助命令（仍然有效）

```
orca linear status set --current --to "In Progress" --json
orca linear assignee set --current --me --json
orca linear priority set ENG-123 --to high --json
orca linear estimate set --current --to 3 --json
orca linear due-date set --current --to 2026-08-01 --json
orca linear label add --current --label backend --json
orca linear comment add --current --body "Investigating regression" --json
orca linear comment edit <commentId> --body "Investigating the regression" --json
orca linear comment delete <commentId> --json
orca linear attach --current --url https://example.com/repro --title "Repro" --json
orca linear create --title "Flaky login test" --team ENG --priority high --json
```

`comment edit` 与 `comment delete` 精确指向 Linear 评论 ID；`comment rm` 是 delete 的别名。替换文本来自文件或标准输入时，edit 可配合 `--body-file <path|->` 使用。

运行 `orca linear --help` 或 `orca skills get orca-linear` 查看与版本匹配的命令清单。脚本可能运行在未关联 Linear 的 worktree 之外时，请传入显式的事项 ID（例如 `ENG-123`）。

## 技能（本地，无需运行时）

列出内置指南、打印与版本匹配的指南，或在没有桌面 Settings 界面的情况下安装/更新混合技能包：

```
orca skills list
orca skills get orca-cli
orca skills get orchestration --references
orca skills get orchestration --reference recovery-and-cleanup
orca skills get orchestration --full
orca skills install --skill orca-cli --skill orchestration
orca skills install --all --dry-run
orca skills update --all
```

`install` / `update` 在运行它们的机器上执行 Orca 自己的技能安装器，与应用的 **Update skills** 使用同一个规划器。它们不连接 Orca 运行时，也不需要 `npx`。见[技能](/cli/skills#保持技能最新)。

## 账号（主机本地运行时）

在运行 Orca 的无头主机上（`orca serve` 或桌面应用），当远程客户端无法使用 **Add account** 时（远程运行时作用域会禁用该按钮），在此添加托管的 Claude/Codex 账号：

```
orca account list
orca account add # 默认为 Claude
orca account add --agent codex
```

`account add` 会在主机的**当前**终端里运行 `claude login` / `codex login`，然后把拿到的凭据注册到本地运行时。Codex 使用设备授权，因此可以在另一台机器的浏览器里完成登录。请在拥有这些账号的机器上运行这些命令，而不是在仅有客户端的远程会话里运行。

为有已保存账号的提供商（Claude、Codex、OpenCode、Devin、Antigravity）切换新智能体启动时使用的已保存账号：

```
orca account list                                               # ids、邮箱/标签，以及当前活动账号
orca account select --agent claude --account you@example.com    # id、邮箱或标签
orca worktree create --name task --agent claude --prompt "..."
orca account select --agent claude --account system             # 回到你自己的登录
orca account rm --agent codex --account old@example.com         # 忘掉一个已保存的账号
```

一次选择会作用于该主机上此后启动的该提供商的每一个智能体——与状态栏账号菜单是同一个开关——而不是作用于单个工作区。被多个账号共享的邮箱（同一登录用在两个组织中）会被拒绝；请改传 id。Antigravity 没有 `system` 默认值，且 `account rm` 从不移除系统凭据。

## Artifacts

通过已登录的 Orca 账号发布 HTML 或 Markdown。查看公开链接无需登录；创建/列出/更新/删除则需要。发布跟随设备上的 **Settings → Artifacts → Allow publishing public artifact links**：对新配置默认开启，在此默认之前创建的配置保留其先前设置。只有人能更改它；没有任何 CLI 标志可以越过这道门槛。`list`、`unshare` 和 `delete` 始终可用，方便你在关闭发布后审计或撤销链接。

```
orca artifacts share ./report.html --json
orca artifacts share ./notes.md --json
orca artifacts update ./notes.md --json
orca artifacts unshare ./notes.md --json
orca artifacts list --json
orca artifacts list --cursor <cursor> --json
orca artifacts delete <id> --json
```

- 接受的文件类型：`.html`、`.htm`、`.md`、`.markdown`。
- 每个 artifact 分享的内容上限为 **10 MiB**。
- `share` 把编辑令牌存入活动的 Orca 配置（profile），不会打印出来。`update` / `unshare` 按最初分享该文件时的本地路径与配置来定位。
- `list` 分页返回（`nextCursor` → `--cursor`）。`delete` 使用 `list` 里的 artifact ID，不需要原文件。
- 不会上传相对引用的 HTML 资源——请分享自包含的 HTML，或使用资源的绝对 URL。
- 被拒绝的发布/更新会以 `artifact_sharing_disabled` 失败；请修改 Settings，不要重试。
- 无头 Orca 服务器没有 Orca 云登录，那里的 artifact 与技能分享命令会以 `sharing_unavailable_on_host` 失败；请从桌面应用分享。
- 桌面端：打开本地 HTML 或 Markdown 文件并使用 **Share as artifact**，或在侧边栏 **Artifacts** 页面管理链接。

## 自动化、环境与钩子

计划提示：

```
orca automations list --json
orca automations create --name "Daily review" --trigger daily --time 09:00 --prompt "Review open changes" --provider claude --repo id:<repoId> --extra-agent-args="--model opus" --disabled --json
orca automations run <automationId> --json
```

`--extra-agent-args` 为单个自动化的全新运行设置模型或投入档位，而不更改主机的默认值；参见[计划自动化 → 附加智能体参数](/cli/automations#附加智能体参数)。

托管的 SSH 服务器：

```
orca environment list --json
orca environment status --environment <selector> --json
orca environment update --environment <selector> --json
orca environment rollback --environment <selector> --json
orca environment recover --environment <selector> --json
orca environment stop --environment <selector> --yes --json
orca environment forget --environment <selector> --yes --json
```

`--environment` 指向本机通过 SSH 部署的某台托管 Orca 服务器（与 **Settings → Managed servers** 中的操作相同）；`stop` 退役一台服务器，`forget` 解除对一台宿主已消失的服务器的链接。参见 [SSH worktree → 托管的 Orca 服务器](/ssh#托管的-orca-服务器)。

远程运行时环境：

```
orca environment add --name work-laptop --pairing-code "orca://pair?code=..." --json
orca environment list --json
orca environment rm --environment <selector> --json
```

智能体状态钩子：

```
orca agent hooks status --json
orca agent hooks on --json
orca agent hooks off --json
```

## 智能体习惯

- 自动化与智能体调用优先使用 `--json`。
- 优先使用选择器，而不是解析 UI 标签。
- 除非下一条输入显而易见，否则发输入前先读终端状态。
- 用 worktree 评论记录进度检查点，见 [Worktree 检查点](/cli/worktree-checkpoints)。
- 可追踪的多智能体调度请使用[编排](/cli/orchestration)，而不是临时性的终端提示。
