---
title: "SSH"
description: "通过 SSH 在远程 Linux、macOS 或 Windows 机器上运行编码智能体与 git worktree，包含托管的 Orca 服务器、端口转发与 MFA 支持。"
source: "https://orca.dev/docs/ssh"
---

Orca 可以通过 SSH 在远程机器上驱动智能体——适合长时间构建、GPU 主机，或任何不适合在你的笔记本上跑工作的环境。

> **四种运行模式之一** SSH 是把智能体放到远程算力上的一种方式。本地、自托管服务器与临时 VM 见[运行方式](/ways-to-run)。

*SSH 远程工作区——智能体在远程主机上运行，编辑器与 Diff 留在本地*

## 添加 SSH 目标

1. 打开 [Settings → SSH](/settings)。
2. 点击 **Add Target**。主机表单在模态框中打开（而不是列表下方的内联表单），因此即使主机列表很长，Host、Advanced 与 Save 也始终可达。编辑使用同一对话框，并显示目标标签及 `user@host:port`。
3. 填写主机、用户、端口与可选的身份文件——或在同一对话框中打开 **OpenSSH config** 选择器，搜索 `~/.ssh/config`（包括 `~/.ssh/config.d` 下的文件），选中一个主机并预填表单。已保存在 Orca 中的主机在条目上显示已保存徽标。该流程可用时，你仍可从配置批量导入主机。
4. 如果密钥有口令（passphrase）保护，Orca 会在首次使用时提示。
5. 点击 **Test** 验证连通性，然后 **Save**。

有未保存内容的添加/编辑表单会忽略外部点击，误点到别处不会丢失已填字段；用 Escape、Cancel 或 × 放弃。

Orca 不会为已在 Orca 中的机器添加第二个目标。导入 `~/.ssh/config` 时（启动时、通过 **Add all**，或在 Settings 中），它会询问 OpenSSH（`ssh -G`）每个新别名连接到哪里：主机、端口、用户，以及跳板机或代理命令。若某个别名解析出的位置与已保存目标相同，则跳过它，选择器会把该别名显示为 **In Orca**。端口、用户、`ProxyJump` 或 `ProxyCommand` 不同就仍是独立目标。主机名比较不区分大小写；SSH 用户名保留大小写。没有 `HostName` 的别名连接到它自己的名字，因此只有当你把 `HostName` 设为那个 IP 时，它才与 IP 目标匹配。Orca 不在 DNS 中查找名字。如果 `ssh -G` 不可用，则只按名称匹配别名。

导入只读取 `Host` 块。它会添加 `Host` 行中的每个具体别名，并跳过带 `*`、`?` 或 `!` 的模式。`Match` 块不添加目标：`Match` 行会结束其上方的 `Host` 块，导入会忽略其中的行，直到下一个 `Host` 行。会自己写 SSH 配置块的工具可以用 `Match originalhost <name>` 代替 `Host <name>`，让某台机器不进入导入。Orca 在解析前会就地展开 `Include` 文件，因此被包含文件中的 `Host` 块即使 `Include` 行位于 `Match` 块内也会被导入。

当你移除一个来自 `~/.ssh/config` 的目标时（在 Settings 中，或用 `orca host rm`），被动导入（启动时、**Sync ~/.ssh/config** 或 **Add all**）不会把它的别名加回来。Settings → SSH 中的 **Restore removed hosts…** 可以恢复它。

## 主机密钥校验

Orca 会用生效的 OpenSSH known_hosts 文件与它此前保存的密钥来校验内建 SSH 连接。已匹配的主机静默连接。默认策略下，Orca 在首次接触时接受并记住主机、显示其指纹；`StrictHostKeyChecking yes` 拒绝未知主机，`no` / `off` 则接受但不保存信任记录。密钥发生变化、被吊销或类型意外不同，会在 Orca 索要密码或密钥口令**之前**被拒绝。如果你是有意重建或重新开通了这台主机，先核实新指纹，再按错误提示里的恢复路径处理。遇到 known_hosts 不匹配时，Orca 会给出对应的 `ssh-keygen -R` 命令（需要时含方括号包裹的主机与端口）。

## 使用目标

创建 worktree 时，选择 SSH 目标而不是本地（Local）。Orca 会：

- 在远程主机上创建 git worktree。
- 通过 SSH 连接远程运行智能体。
- 同步文件事件，让编辑器、Diff 与浏览器用起来仍像本地。

首次连接时，Orca 会经由你自己的 SSH 连接在主机上安装它的托管服务器；Settings 在 **Orca on your SSH hosts** 下列出这些服务器。你的代码与文件保持在原处。移到主机上的只有 Orca 的项目、标签页与终端列表。

## 高级连接选项

当主机需要代理、跳板机或 SSH 多路复用覆盖时，打开 **Settings → SSH**，编辑目标并展开 **Advanced Connection**。Orca 默认启用 **Reuse SSH connection for faster setup**，它在 macOS 与 Linux 上使用 OpenSSH 连接复用，使各条 setup 命令不必各自付出一次全新的 SSH 握手。仅对 SSH 策略拒绝多路复用会话的主机关闭它。

**Reconnect on launch** 默认开启：你退出时已连接的主机会在 Orca 启动时重连。对只想按需使用的主机（例如经常休眠或不在网上的机器）可以关掉它。此后 Orca 在启动时会让它——以及经它可达的任何 Orca 服务器——保持断开，其工作区会显示 **Connect**，直到你手动连接。该主机上的计划自动化在此之前也会被跳过。

## 口令

口令只在 Orca 会话的存活期内保存在内存中。关闭 Orca 即清除。可在 SSH 设置中选择更长的 TTL。

## 多因素登录

要求验证码或其他键盘交互提示（一次性密码、MFA 质询或类似提示）的主机可以在内建连接上工作：Orca 会把提示转发给你，并把你的回答传回去。如果提示属于脚本化的 setup 步骤，它会被推迟到你能够回答的步骤，而不是让连接失败。

如果内建客户端与主机没有兼容的 SSH 算法，Orca 会改用系统的 `ssh` 重试，后者可以使用该安装所配置的算法。

## 状态

远程 worktree 显示一个带实时 SSH 状态的角标——绿色已连接、黄色重连中、红色已断开。当 SSH 主机仍在连接中时，Orca 可以用**持久化的本地元数据**列出工作区，让侧边栏在实时数据源就绪前不至于空白；连接稳定后，这些行会刷新为远程的权威状态。断开不会杀死运行中的智能体；Orca 会重连并重新附着，恢复的 SSH 终端重新附着期间你输入的按键会被保留，不会丢失。当主机掉线时，受影响的工作区卡片可显示内联的 **Connect** / 重连控件，无需打开终端覆盖层或翻找状态栏即可恢复。如果 SSH 连接以"Multiplexer disposed"之类的故障掉线，Orca 会自动恢复，而不是让窗格卡住直到你重启。智能体状态（工作中 / 空闲 / 阻塞）经 SSH 传播的方式与本地相同，因此侧边栏和[智能体动态流](/activity)会实时反映远程智能体。

## 应用关闭后的会话

关闭桌面应用不再会杀掉远程 PTY 会话。它们生活在主机的托管的 Orca 服务器上，因此你笔记本上的 Orca 关闭后它们仍存活。重新打开应用并重连目标后，会话会以**已附着**状态恢复到各自标签页，回滚缓冲完好。托管服务器上的结构化聊天在回复运行中或有提问等待时会让其提供商保持加载，因此桌面断开后审批仍在。与主机失去联系不代表它的工作已停止，所以在同一 worktree 上启动第二个智能体之前，先检查主机。

## 重连与重启

打开的文件、活动中的智能体标签页，以及暂停中的 Claude 或 Codex 恢复提议，都能挺过 SSH 重连与应用重启，工作区会按你离开时的样子回来。连接断开期间输入的按键会在恢复后恰好送达一次且保持顺序，窗格的回滚缓冲与尺寸也能挺过重连。托管服务器更新后，打开的标签页会重新附着。很久以前关闭的标签页不再以空壳形式回来；点击一个你关闭了最后一个标签页的 SSH worktree 会打开一个新终端。

会打印文本的 shell 启动文件、包含数万条目的文件夹，以及 64 位 ARM Linux 服务器，都不再破坏或掉线连接。当两台机器共享同一路径时，文件、浏览器标签页、链接与拖放都留在它们所属的机器上。

## SSH 主机上的 orca CLI

默认情况下，在 SSH 主机上运行的 `orca` 命令只能到达该主机自己的终端与编排消息。那里的智能体仍能向派发它的协调者汇报，但无法触达你的其他主机、桌面控制、账号或设置。要让该主机上的智能体通过 `orca` 创建 worktree、打开终端或派发工作，请为该主机打开 **Allow this host's orca CLI to control Orca**（Settings → SSH → 编辑该主机 → Advanced Connection）。从 v1.4.224 延续下来的终端没有 `orca`；请在该主机的新终端中运行 `orca` 命令。

删除一个 Orca 无法在主机上删除的 SSH 工作区时，**Remove from Orca** 会把它从应用中移除，并把文件留在主机上。

## 下载远程文件与文件夹

在 SSH worktree 文件浏览器中右键：

- **File** → **Download**——原生保存对话框；把文件复制到你的笔记本。
- **Folder** → **Download Folder**——递归下载到你选择的文件夹（仅桌面端）。

Orca 使用与连接相同的 SSH 传输通道。只有当连接声明支持递归文件夹传输（通常是完整 SFTP）时才会出现文件夹下载。仅使用系统 OpenSSH 传输的连接仍可下载**文件**，但不会显示 **Download Folder**。

这是仅桌面端的操作——Web 客户端不提供下载，因为它依赖 Electron 的保存对话框。

## 在 VS Code、Cursor 或 Zed 中打开远程工作区

对 SSH worktree，当你配置的应用是 VS Code、VS Code Insiders、Cursor 或 Zed（`code` / `code-insiders` / `cursor` / `zed`，或指向这些启动器的直接路径）时，worktree 菜单的 **Open in** 列表可以把远程路径交给能自己打开 SSH 主机的编辑器。

1. 配置 **Settings → General → Open in menu**，让该编辑器出现在列表中（预设或自定义命令）。
2. 右键 SSH worktree（或用 worktree 溢出菜单）→ **Open in** → 该编辑器。
3. Orca 会针对该主机与 worktree 路径启动该编辑器。菜单项可能显示 **Remote SSH** 徽标。
   - VS Code 与 Cursor 使用 Remote-SSH：`--remote ssh-remote+<host> <path>`。主机不在 22 端口时，需要在本地 SSH 配置中有别名。
   - Zed 使用它的 SSH URL：`zed ssh://[user@]host[:port]/<path>`，因此自定义端口无需别名。带身份文件、跳板机或代理命令的手动主机仍需要别名，因为 URL 无法携带这些信息。

**此远程路径不支持**：其他编辑器、复合 shell 命令，或经由**远程 Orca 服务器**的活动运行时打开（这些仅限**本地**）。Finder/Explorer 项只用于本地路径。

## Kerberos / GSSAPI

如果 OpenSSH 配置中的某台主机设置了 `GSSAPIAuthentication yes`，Orca 会为该目标优先使用**系统 OpenSSH** 传输（内置的 ssh2 客户端不支持 GSSAPI）。连接前保持有效的 Kerberos 票据（`kinit` / 你组织的 SSO）。手动添加的目标在配置为系统 SSH 时也可以启用 GSSAPI。

对从配置导入的主机，不需要单独打开"Kerberos 模式"开关——导入过程/`ssh -G` 会带过该标志。

## FIDO2 / 安全密钥

由硬件保护的 OpenSSH 身份（`ed25519-sk`、`ecdsa-sk`，包括由 agent 支持的安全密钥）同样使用**系统 OpenSSH**而非内置 ssh2 客户端。Orca 从身份文件检测密钥类型，并把连接交给操作系统的 OpenSSH 二进制，使触摸 / PIN 提示照常工作。普通 Ed25519、ECDSA 与 RSA 密钥继续走内置传输。如果机器上没有 OpenSSH，这些 FIDO2 目标在它安装并进入 `PATH`（或位于 Windows/macOS/Linux 的常规位置）之前无法认证。

## 托管的 Orca 服务器

首次连接时，Orca 会在主机上架设自己的服务器——一个随 Orca 发布并保持更新的锁定版本运行时——因此主机 Node 版本不对或缺构建工具不再让连接失败。没有打开它的设置。

如果你的电脑与主机都无法下载 Node.js 运行时，连接错误会提供 **Use a Node.js mirror…**。检查或替换预填的镜像，然后选择 **Save and retry**；Orca 会用其锁定的校验和校验每次下载。如果配置的镜像也失败，请打开 **Settings → Advanced → Network** 修正镜像后再重连。

- 空白主机会被架设并连到其托管服务器。
- 已有 Orca 项目但没有打开终端的主机，会在下次连接时把它的项目、文件夹、项目分组与打开的编辑器标签页移到托管服务器上。
- v1.4.224 留下的运行中终端在升级与重连期间仍在其现有标签页中工作；该主机上的新终端在托管服务器上打开。
- 托管服务器无法运行的主机不再回退到旧的 SSH 运行时。连接会失败并给出原因，**Settings → SSH Hosts** 会显示它——要继续连接那台主机，请使用较旧的 Orca 版本。

在 **Settings → Orca on your SSH hosts** 中管理每台服务器：查看其版本与运行中的终端，**Update** 或 **Roll back**，**Recover** 一次被中断的更新，或 **Stop…** / **Forget…** 它。如果终端正在运行，**Update anyway** 会在不关闭它们的情况下更新服务器。CLI 镜像了这些操作——`orca environment status|update|rollback|recover|stop|forget`——见 [CLI 参考](/cli/reference#自动化环境与钩子)。

### 运行时选择

旧的按主机 **Runtime** 选择器（Auto / Orca-managed Node / Host Node）与仅 relay 的生命周期设置已移除：每条 SSH 连接都运行在托管的 Orca 服务器上。如果 Orca 无法在某台主机上运行托管服务器——不支持的 OS 或 CPU、`noexec` 的主目录，或拒绝端口转发的 SSH 服务器——连接会在 **Settings → SSH Hosts** 中说明原因，而不是静默回退。

### Linux 主机需要原生构建工具

当 Linux 主机与预编译的原生 `node-pty` 二进制不匹配时，Orca 会在主机上编译它，并需要 **make**、**C++ 编译器**与 **python3**：

- Debian/Ubuntu：`sudo apt-get install -y build-essential python3`
- Fedora/RHEL：`sudo dnf install -y make gcc gcc-c++ python3`
- SLES/openSUSE：`sudo zypper install -y make gcc gcc-c++ python3`（在 SLES 15 / openSUSE Leap 15 上，安装 `gcc13 gcc13-c++` 或更新版本，并把 `CC`/`CXX` 或 `/usr/bin/g++` 指向它，因为 Node 24 原生插件要求 GCC 12.2+）
- Alpine：`sudo apk add build-base python3`
- Arch：`sudo pacman -S --needed base-devel python`

安装这些工具后重连，让 Orca 得以构建原生模块。

## Windows 主机

Orca 可以把 Windows PC 用作 SSH 主机。OpenSSH Server 需要 Windows 10 build 1809 或更高，或 Windows Server 2019 或更高。如果这台 PC 已经在运行 Orca 桌面应用，[远程 Orca 服务器](/remote-servers)通常更简单，因为它不需要 OpenSSH Server 设置。若要改用 SSH，请对该 PC 做一次准备。Microsoft 的 [Windows OpenSSH 入门](https://learn.microsoft.com/windows-server/administration/openssh/openssh_install_firstuse)更详细地覆盖了每一步。

### 1. 安装 OpenSSH Server

在设置的 **Optional features** 中安装 **OpenSSH Server**（在设置中搜索"Optional features"，因为其位置因 Windows 版本而异），或以管理员身份在 PowerShell 中运行：

```powershell
Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0
```

### 2. 启动 sshd 服务

无论用哪种方式安装，都要启动该服务并让它随 Windows 启动。以管理员身份在 PowerShell 中运行：

```powershell
Start-Service sshd
Set-Service -Name sshd -StartupType Automatic
```

如果 Orca 提示没有东西接受连接，通常是 `sshd` 服务没有运行。

### 3. 检查防火墙规则

安装 OpenSSH Server 会创建并启用一条名为 `OpenSSH-Server-In-TCP` 的 22 端口入站防火墙规则。检查它：

```powershell
Get-NetFirewallRule -Name OpenSSH-Server-In-TCP | Select-Object Name, Enabled, Profile
```

- 如果 `Enabled` 为 `False` 且 `Profile` 只列出你想启用 SSH 的网络类型，用 `Enable-NetFirewallRule -Name OpenSSH-Server-In-TCP` 打开它。
- 如果没有找到规则，创建一条只在 Windows 视为私有的网络上允许 SSH 的规则：

  ```powershell
  New-NetFirewallRule -Name OpenSSH-Server-In-TCP -DisplayName 'OpenSSH Server (sshd)' -Enabled True -Direction Inbound -Protocol TCP -Action Allow -LocalPort 22 -Profile Private
  ```

其他情况（例如不同端口或网络配置文件）见 Microsoft 的 [Windows 防火墙概述](https://learn.microsoft.com/windows/security/operating-system-security/network-security/windows-firewall/)。

你的笔记本仍需要一条到该 PC 的网络路径，例如你信任的家庭网络或 Tailscale。不要把 22 端口转发到公网。

### 4. 登录

你不需要单独的 Windows 用户。只要下面某种方法对你的账号有效，你现有的账号就能经 SSH 登录。单独的标准账号是可选的，例如为了限制该 PC 上的智能体能触达什么。

- **用户名**：在 PC 上运行 `whoami`。本地账号会打印 `computer\name`，域账号打印 `domain\name`。本地账号使用反斜杠后面的部分；域账号使用完整的 `domain\name` 形式。
- **密码**：密码登录使用账号的 Windows 密码。如果你用 Microsoft 账号登录 Windows，那就是 Microsoft 账号密码，而不是你的 Windows Hello PIN。某些账号（例如无密码的 Microsoft 账号）没有 SSH 可用的密码。
- **密钥**：Microsoft 支持本地账号与 Active Directory 账号的密钥登录。公钥放在哪里取决于账号：
  - **标准账号**：你登录所用账号的配置文件夹中的 `.ssh\authorized_keys`，通常是 `C:\Users\<name>\.ssh\authorized_keys`。
  - **管理员账号**：`sshd` 会忽略配置文件，改为读取 `C:\ProgramData\ssh\administrators_authorized_keys`。默认情况下 PC 上的每个管理员账号共享这一个文件，因此加进那里的密钥能以其中任何一个登录。只有 SYSTEM 与 Administrators 组可以访问该文件，且各自拥有完全控制权限。以管理员身份在 PowerShell 中运行：

    ```powershell
    Add-Content -Force -Path "$env:ProgramData\ssh\administrators_authorized_keys" -Value '<your public key>'
    icacls.exe "$env:ProgramData\ssh\administrators_authorized_keys" /inheritance:r /grant "*S-1-5-32-544:F" /grant "*S-1-5-18:F"
    ```

    `/inheritance:r` 会移除继承的条目，但保留直接设置在该文件上的条目。之后运行 `icacls.exe "$env:ProgramData\ssh\administrators_authorized_keys"`，移除 SYSTEM 与 Administrators 之外的任何条目。

Windows OpenSSH 不支持用 Microsoft Entra ID 账号登录，密码或密钥都不行。请改用该 PC 上的本地或 Active Directory 账号。

更多信息见 Microsoft 的[基于密钥的身份验证指南](https://learn.microsoft.com/windows-server/administration/openssh/openssh_keymanagement)。

### 5. 工具与文件传输

在 PC 上安装你使用的 Git 与智能体 CLI，并在那里登录它们。Orca 会在首次连接时经 SSH 安装自己的服务器。保留 `C:\ProgramData\ssh\sshd_config` 中默认的 `Subsystem sftp sftp-server.exe` 行：没有 SFTP 时，只有 PC 上安装了 PowerShell 7，Orca 才能可靠地写入文件。

## 端口转发

对远程 worktree，右侧栏显示 **Ports** 标签页（用 `Cmd+Shift+I` 切换）。Orca 扫描工作区所在的主机——即该 worktree 运行所在的托管 SSH 服务器或已配对服务器，而不是你的笔记本——并把监听端口列在 **Detected** 下；点一下即可转发给你，也可以在同一面板中停止某个检测到的端口。仍可手动添加、编辑或删除转发。已保存的转发在受管主机上重连后会恢复，并在应用重启后保留；远程特权端口会自动在本地重映射（例如远程 80 → 本地 10080）。如果某个已保存的转发无法启动，它的行会说明原因，并允许你移除它。在受管的 SSH 主机上，对检测到的端口选择 **Forward** 即可打开转发对话框。在共享的 Linux 主机上，检测列表会排除其他登录用户拥有的端口；root 与系统服务的端口仍然可见。

## macOS 主机：本地网络访问

在 macOS 15 及更高版本上，SSH 主机上的终端可能失去对主机本地网络设备的访问（例如 `kubectl`、Homebrew 的 `node` 或 `python` 失败，或 `.local` 名字报 `no route to host`）。macOS 把网络访问记在启动了主机上 Orca 服务器的那个 SSH 会话名下；该会话结束后，从服务器终端启动的程序会被拦下。Apple 自带的工具（如 `/usr/bin/curl`）不受影响，loopback 连接也不受影响。通过 **Allow full disk access for remote users** 授予的完全磁盘访问权限也可能以同样方式失效。

Orca 察觉到这种情况发生时，**Settings → SSH** 中该主机的状态会说明这一点，并提供 **Restart Orca’s server…**，从你当前的连接再次启动服务器。只有主机上没有终端在运行时 Orca 才会重启它，因为仍然打开的终端会保持这条已丢失的访问。请先关闭它们。

要彻底避开这个问题，主机上的管理员可以把本地地址范围从 Local Network 检查中豁免（macOS 15.5 及更高；见 Apple 的 [TN3179](https://developer.apple.com/documentation/technotes/tn3179-understanding-local-network-privacy)）。豁免对那台 Mac 上的所有应用、就所列范围生效：

```sh
sudo defaults write com.apple.network.local-network AllowedEthernetLocalNetworkAddresses -array "10.0.0.0/8" "172.16.0.0/12" "192.168.0.0/16"
sudo defaults write com.apple.network.local-network AllowedWiFiLocalNetworkAddresses -array "10.0.0.0/8" "172.16.0.0/12" "192.168.0.0/16"
```

重启 Mac 使更改生效。要撤销，运行 `sudo defaults delete com.apple.network.local-network AllowedEthernetLocalNetworkAddresses`（Wi-Fi 键同理），然后重启。
