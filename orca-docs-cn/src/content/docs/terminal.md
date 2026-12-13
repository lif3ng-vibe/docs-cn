---
title: "终端"
description: "终端——基于 xterm.js，为 AI 智能体工作流调校，支持主题导入、OSC 52、原生按键绑定与快速命令。"
source: "https://www.onorca.dev/docs/terminal"
---

Orca 的终端与 VS Code 使用的一样，都基于 xterm.js，外加一些为 AI 智能体工作流调校的功能。

*Ghostty 风格的终端——首次启动即可导入你的 Ghostty 主题、字体与光标*

## 窗格与标签页

终端就是标签页——见[标签页、窗格与分屏布局](/model/tabs-panes-splits)。把终端窗格分屏，就得到并排的两个 shell。即使终端窗格是所在标签页里唯一的窗格，它也有关闭按钮。

智能体终端标签页显示智能体身份与实时状态：工作中、等待输入、已完成或已完成未读。对 Claude 与 Codex，当 Orca 能把窗格对应到会话时，标签页标题还可以显示 **AI Vault 会话名**（自定义标题 / 线程名）——手动重命名仍然优先。被移到后台的终端在你回来时会重新附着到它自己的标签页，而不是打开一个重复的副本。退出前刚关闭的窗格不会在重启后复活；把窗格拖出成独立标签页时，也不会同时出现在两个标签页里。

桌面版 Orca 可以在每窗口最多两个挂载的隐藏窗格中保留内嵌图片，只要其输出持续不断。切换走时窗格需要至少有一张已放置的图片才有资格保留。仍在解码或只完成了上传的 Kitty 图片可能丢失；出现传输断档或冷重启后，恢复可能只还原文本而无图形。

## 智能体启动命令

在 macOS 与 Linux 上，长或多行的智能体启动命令会完整送达智能体，不会被截断或逐行执行，启动命令以真实的 Enter 提交。这些改进适用于更新后打开的终端；已打开的终端在你重新打开之前保持原行为。

## Resource Manager 终端

**Resources** 视图在其页面可见时于桌面应用与配对的 Web 客户端都可用。单独的 **PTYs** 视图管理本地桌面终端；Web 客户端无法结束这些终端。

**Refresh**（刷新）会发现上次观察之后新建的终端。**End**（结束）要求主机能够在停止前核对所选终端的身份、智能体归属与附件；较旧的主机、归属不明或失联都无法给出安全的 End 结论。

如果因终端主机不支持而 **End** 不可用，请在该终端标签页或其主机上手动结束。

确认过的 **End** 与 **Close** 一样会删除保存的终端历史。如果清理待办期间有更新的终端替换了所选终端，那个更新的终端会留在清单里并保留其历史。

## TUI 剪贴板（OSC 52）

许多终端 UI（Zellij、tmux、Neovim、fzf、Grok）通过 **OSC 52** 而不是操作系统剪贴板 API 复制。Orca **默认允许**这类写入，因此从远程/TUI 复制经 SSH 与在本地效果一致。

开关：[Settings → Terminal → Allow TUI Clipboard Writes (OSC 52)](/settings)。

## 远程终端的预测输入

对缓慢的 SSH 或远程 Orca Server 连接，打开 **Settings → Terminal → Remote predictive local echo**。默认 **Off**。选 **Auto** 在高延迟连接上预测输入，或 **Always** 在提示符确认回显后即预测。Orca 会在主机确认之前显示预测字符；密码与隐藏光标的界面保持隐藏。可以把该模式应用到所有远程主机，也可以按主机覆盖，并为预测文字选择 **Underline**（下划线）、**Dim**（变暗）或 **None**（无）样式。见 [Settings](/settings#terminal)。

## 搜索

`Cmd-F` 打开回滚缓冲内查找。查找栏会报告当前匹配序号与总数，支持大小写、正则与匹配项导航。再按一次 `Cmd-F` / `Ctrl-F` 会聚焦并选中查询词；`Escape` 关闭查找栏。其聚焦与关闭行为与编辑器查找栏一致。

## 链接操作

直接点击终端链接（HTTP/OSC 8 URL、文件路径、工作区、终端或任务句柄）会打开一个紧凑的操作浮层，而不是立即导航。本地 Web 链接与经能力校验的配对运行时链接提供 **Orca Browser** 与 **System Browser**；较旧运行时的链接只能走系统浏览器。主机被路由的 SSH 链接遵循[链接路由](/browser/overview#链接路由)：当该主机的 SSH 浏览设为 **This device** 时，它们会在 Orca 标签页中打开，且仅在 Orca 打开链接期间从本机浏览；否则仍然只有系统浏览器。Web 链接还有 **Copy link**，它复制解析后的 URL（包括隐藏的 OSC 8 目标地址）且不关闭浮层——文件与工作区目标保持不变。`Cmd`-点击（macOS）/ `Ctrl`-点击（Windows / Linux）仍然直接打开，`Shift+Cmd` / `Shift+Ctrl`-点击仍然使用[链接路由](/browser/overview#链接路由)的备用方向。

在 [Settings → Browser → Terminal URL clicks](/settings) 里选择普通 URL 点击是打开操作菜单、直接打开，还是等修饰键。中键的 URL 行为可单独设置。修饰键点击始终可用于一次性的备用路由。

在 [Settings → Browser → Show terminal link actions](/settings) 关闭该浮层。关闭后，打开链接需要修饰键点击。

可预览的 HTML 文件链接可以从本地、SSH 与配对运行时工作区在 Orca 中打开；远程文件行还提供 **Download & open with default app**。如果链接的文件已在同工作区的另一个标签页打开，Orca 会激活那个标签页而不是开重复的。见 [HTML 查看器](/editing/viewers#html)。

## 复制终端上下文

右键终端并选择 **Copy Context**，复制该窗格一段有边界的记录。当你想把智能体最近的输出粘贴到其他工具、又不想启动一个 Orca fork 时使用。

用终端标签页右键菜单里的 **Copy Session ID** 复制会话标识符，供脚本、支持请求或其他工具使用。

## 重置终端

如果崩溃的程序把键盘或鼠标模式卡死了，右键终端选 **Reset Terminal**。它会在主机与窗格上清掉残留的输入模式，而不重启 shell——当 `Shift+Enter` 或修饰键不再送达应用时很有用。

Orca 不再仅因为"合理猜测某程序已死"就替你关掉这些模式，因此活着的程序在 Ctrl+C 之后仍保留其键盘模式。SSH 终端对崩溃程序的清理方式与本地一致。

## 拖放文件与截图

把文件拖到终端上，会在提示符处粘贴其路径。macOS 截图缩略图可以拖进本地 Claude Code 终端或新工作区创建器；Orca 会给智能体一份可读的临时图片副本，让它真正打得开。如果拖入的文件被跳过，通知会说明原因。

## 粘贴与拖放的图片

把本地图片粘贴或拖入终端时，Orca 会在窗格头部显示它。悬停图片芯片可看缩略图与路径，点击则在 Orca 中打开该文件。每个挂载的窗格保留最近四张图片。窗格较窄时横向滚动芯片条可以看到更早的图片。在 **Settings → Terminal → Pasted and dropped image previews** 可关闭这些芯片。

## 主题

终端配色主题可在 [Settings → Terminal](/settings) 配置。Orca 自带一组流行主题，且每个都可自定义。

如果你导入过 Ghostty 配色，在 Orca 里选择终端主题时会应用该主题的配色，无需为切换主题而删除 Ghostty 配置。

## 颜色对比度

在 **Settings → Terminal → Rendering → Color Contrast** 下选 **Automatic** 让 Orca 保持终端文字可读，**Off** 保留你主题的暗色与 Powerline 配色，或 **Custom** 设定 1 到 21 的对比度目标。

## Ghostty 导入

如果你使用 Ghostty，Orca 可以在首次启动时导入它的主题、字体与光标配置。之后可在 [Settings → Terminal → Import from Ghostty](/settings) 重新导入。

## Warp 主题导入

如果你在 Warp 里攒了主题，在 [Settings → Terminal](/settings) 的终端主题选择器中点击 **Import themes from Warp**，即可把它们导入为 Orca 终端主题。Orca 会扫描当前操作系统的 Warp 主题目录（macOS 为 `~/.warp/themes`，Linux 为 `$$XDG_DATA_HOME/warp-terminal/themes`，Windows 为 `%APPDATA%\warp\Warp\data\themes`），让你挑选要导入的 YAML 主题。旁边的 **Import from YAML** 按钮使用同一选择器，可指向任意存放 Warp 格式 `.yaml`/`.yml` 文件的文件夹——当你的主题不在默认位置时很有用。

导入的主题会与 Orca 内置主题一起出现在主题下拉列表中。

## 终端能力（供工具使用）

Orca 桌面终端支持 24 位色、OSC 8 超链接与内嵌光栅图片。启用 **Settings → Terminal → Inline Images** 时，终端的图片渲染器支持 Kitty graphics、Sixel 与 iTerm2 内嵌图片。

| 信号 | 含义 |
| --- | --- |
| `TERM_PROGRAM=Orca` | Orca 直连终端的身份标识。启动工具时请保留它。 |
| `COLORTERM=truecolor` | 程序可以输出 24 位色。 |
| `FORCE_HYPERLINK=1` | Orca 能打开 OSC 8 超链接。尊重该环境变量的工具可以输出超链接。 |
| `ORCA_IMAGE_PROTOCOL=kitty` | 对启用了内嵌图片且有支持查看器的新开终端给出的启动提示。Kitty 是光栅图片的首选编码。 |

做图片能力的实时探测优先用 Kitty graphics 查询：先发直接的 `a=q` 查询再发主设备属性查询，并在有限时限内等待 graphics 回复。渲染器就绪时，Orca 会在主设备属性中声明 Sixel。终端设置与查看器在启动后都可能变化。

在无头 Orca 主机上本地启动 CLI 时没有图片提示。之后连接桌面会在该查看器按其设置启用渲染，但运行中的 shell 保留其启动环境。

在 tmux 里请使用复用器自身的能力信息。窗格内的 `TERM_PROGRAM` 描述的是 tmux，从 Orca 客户端继承的环境变量可能比该附着活得久。对 OSC 8，请用支持超链接的 tmux 版本，并为任何支持的匹配外层终端类型设置 `hyperlinks` 终端特性。`tmux display-message -p '#{client_termname} #{client_termfeatures}'` 可查看所附着客户端的终端类型与特性。tmux 内的 Kitty graphics 支持取决于复用器与其附着的查看器。

## macOS 与 Linux shell

默认情况下，macOS 与 Linux 上的本地终端窗格以**登录 shell**（`-l`）方式打开你的系统 shell（`$SHELL`）。使用默认参数时：

- **zsh** 按顺序从 `$ZDOTDIR`（未设置则为主目录 `~`）读取 `.zshenv`、`.zprofile`、`.zshrc`、`.zlogin`。每个用户文件都跟在其系统对应文件（`zshenv`、`zprofile`、`zshrc`、`zlogin`，通常在 `/etc` 或 `/etc/zsh`）之后。
- **bash** 读取 `/etc/profile`，然后读取 `~/.bash_profile`、`~/.bash_login`、`~/.profile` 中第一个存在的。它**不会**自己读 `~/.bashrc`。如果你的 `PATH` 或版本管理器配置（nvm、asdf、mise）在 `~/.bashrc` 里，请从那个登录文件里 source 它——许多发行版的默认 `~/.profile` 或 `~/.bash_profile` 已经这么做了：

  ```bash
  [ -n "${BASH_VERSION:-}" ] && [ -f "$HOME/.bashrc" ] && . "$HOME/.bashrc"
  ```

  这行卫语句让同样会读 `~/.profile` 的非 bash shell（即使开了 `set -u`）不去加载 bash 专属配置。仅当 bash 读的登录文件还没有 source `~/.bashrc` 时才需要加。

当 Orca 使用它的 bash 集成包装器时，它以 `--rcfile` 而不是 `-l` 启动 bash。包装器会 source 同样的登录文件，而不单独 source `~/.bashrc`；bash 本身不处于登录模式。

要打开别的 shell，在 [Settings → Terminal → Default shell](/settings) 选 **Custom shell**。在 **Advanced → Shell arguments / Custom args** 下，普通本地窗格可保留 **-l (default)** 维持登录 shell，或每行一个参数地填入替代参数（例如 `--rcfile` 和它的路径分两行）。空列表表示不传参数：未包装的交互式 bash 改读 `~/.bashrc` 而不是登录文件。终端守护进程不可用时，Orca 的 bash/zsh 集成可以覆盖自定义参数并保留登录启动。智能体启动、启动命令与一次性的 shell 选择不使用这项参数设置。

## Windows shell

Windows 的默认 shell 可在 [Settings → Terminal](/settings) 中于 PowerShell、Command Prompt 与 WSL 之间配置。`wsl.exe --status` 成功时会自动提供 WSL。该设置影响新的本地窗格；既有窗格与 SSH shell 保持各自当前行为。标签栏的 **+** 下拉还有子菜单，可以临时以任意 shell 打开一次性标签页，而不改变默认值。

对位于 WSL 文件系统（`\\wsl.localhost\...`）的仓库，Orca 通过 `wsl.exe -d <distro>` 启动。对在 WSL 中打开的 Windows 路径仓库，Orca 把工作目录换算为 `/mnt/<drive>/...` 并放入登录 bash。

Orca 会在受管的 WSL 终端里自动提供 [Orca CLI](/cli/overview)。

## Windows 管理员模式

打开 **Settings → Terminal → Administrator mode** 查看 Orca 应用正以 **Administrator**（管理员）还是 **Standard user**（标准用户）运行。**Unable to determine** 表示 Orca 读不到自己的 Windows 提权状态。既有终端的权限可能与应用不同。

在安装版 Windows 应用里，选 **Restart as administrator**，确认提示，然后用你的常用账号批准 Windows 的弹窗。批准后，Orca 会替换当前的本地终端主机；该主机上的终端与运行中的智能体随之结束，恢复的终端标签页会打开新的管理员 shell。SSH 与 WSL 的权限仍在各自主机上控制。保留的旧主机上的终端保持原权限。

如果你取消 Windows 的弹窗或提权失败，Orca 会以先前的权限重新打开并保留终端会话。

想手动启动：先完成本地终端工作并退出 Orca，在 Windows 开始菜单找到 Orca，右键选 **Run as administrator**。

如果新终端仍是普通权限，用 **Settings → Terminal → Manage Sessions → Restart daemon**。这会结束当前本地主机上的终端；新开的本地 shell 继承管理员权限的应用。该设置的手动说明里有直达 Manage Sessions 的链接。

要检查某个 PowerShell 终端自身的权限，运行：

```powershell
([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
```

`True` 表示该 PowerShell 进程有管理员权限。

管理员模式作用于整个应用。在外部 PowerShell 窗口里运行 `orca` 命令时，请让那个窗口与 Orca 处于相同的管理员模式。

要回到普通权限：结束并关闭所有本地终端会话，退出 Orca，再正常启动。关闭会话能让保留的终端主机在 Orca 断开后退役；让会话继续运行可能在应用退出后仍保留一个管理员主机。Administrator 状态处提供 **Standard mode guide**（标准模式指引），包含这些步骤。

## 快捷键

- `Cmd-T`——在当前 worktree 新建终端标签页。
- `Cmd-Alt-T`（macOS）——用默认智能体新建智能体标签页。Linux 与 Windows 上该组合键默认未绑定；可在 [Settings → Shortcuts](/settings) 分配（搜索 "New agent tab"）。每个受支持的智能体还有各自的 "New agent tab" 操作——绑定组合键即可直接启动特定 CLI，不必经过默认智能体。
- `Cmd-W`——关闭当前标签页。
- `Cmd-D`（macOS）/ `Ctrl-Shift-D`（Windows / Linux）——向右分屏。
- `Cmd-Shift-D`（macOS）/ `Alt-Shift-D`（Windows / Linux）——向下分屏。

## 原生按键绑定

Orca 声明支持 kitty 键盘协议，因此终端应用能看到真实的 `Shift+Enter`、`Ctrl+Enter` 等感知修饰键的按键——这些绑定在 Orca 中的行为与在 Ghostty、WezTerm 或你的原生终端中一致。在 macOS 上，ABC 键盘的 `Option`/`Alt` 快捷键在默认的 **Auto** 模式下也能送达终端应用。

*经 kitty 键盘协议的原生按键绑定——Shift+Enter 等按键到达智能体 CLI 的方式与独立终端完全一致。*

对 macOS 上的日文 JIS 键盘，如果你希望物理日元键在终端会话中发送反斜杠，请启用 **Settings → Terminal → JIS Yen (¥) to Backslash (\)**。

## 浮动终端

浮动终端是全局 shell 界面，无论你处于哪个 worktree 或标签页，一个组合键即可唤出。新安装默认开启。

- 用 `Cmd+Option+A`（macOS）/ `Ctrl+Alt+A`（Linux/Windows）切换。面板已打开时同一组合键聚焦它，已聚焦时则收起。
- 点击窗口边缘的浮动按钮，或在 [Settings → Terminal → Floating terminal](/settings) 把触发器移到状态栏。
- 在同一设置下配置起始工作目录（默认 `~`），让新的浮动标签页落在你期望的位置。
- 浮动面板有自己的标签页，并支持编排 setup——无需占用 worktree 窗格即可启动后台 Run。

## 快速命令

快速命令保存你经常运行的终端命令，例如 `npm run dev`、`pnpm test` 或项目专属的 setup 脚本。也可以为 Claude、Codex 这类启动时接收提示的智能体保存可复用的提示词。在 **Settings → Quick Commands** 或标签栏的 **Add command** 按钮创建，然后在 worktree 标签栏的快速命令分体按钮或终端右键菜单中运行。

每条命令有标签、命令文本与作用域。到处通用的命令用 **Global**；只想在特定仓库的 worktree 里显示的用 **Project**。标签栏按钮会新建终端标签页并运行命令；终端右键菜单可以把命令插入当前终端。用命令行上的复制控件（Settings 列表、标签栏菜单或[移动端快速命令](/mobile#快速命令)）把命令正文放进剪贴板。

当你连接了配对的[远程 Orca 服务器](/remote-servers)（或其他执行主机）时，选择器可以**本地与远程**并列显示，按主机标注（例如 *Local Mac* 与 *Orca Server*）。**Saved on** 表示命令存储在哪台主机上；运行命令仍在你在哪个终端或工作区里调用的地方执行——因此客户端的命令也可以在远程 worktree 里运行。不声明多主机快速命令的旧服务器会回退为仅本地列表。
