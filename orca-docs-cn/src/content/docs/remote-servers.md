---
title: "远程服务器"
description: "在桌面或无头服务器上用 `orca serve` 运行 Orca，通过 Tailscale 连接，管理已配对设备，让智能体会话保持存活。"
source: "https://orca.dev/docs/remote-servers"
---

远程 Orca 服务器让一台计算机干活、另一台计算机提供 UI。服务器持有项目、worktree、终端、标签页、提供商账号与智能体会话。你的笔记本电脑连接到那个运行中的 Orca 实例。

最简单的方案是两台机器都装 Orca 桌面应用，通过 [Tailscale](https://tailscale.com/) 连接。这条路不需要运行 `orca serve`。

> **Beta** 远程 Orca 服务器处于 beta 阶段。请让服务器与客户端留在你可控的私有网络路径上，例如同一个 Tailscale tailnet 或局域网。

## 什么运行在哪里

```
Client computer · Orca client
 Shows the UI and sends your input
 │
 │ private network route
 ▼
Server computer · Orca server
 Stores repos and worktrees
 Runs terminals and agents
```

在**服务器**上安装并登录 Codex、Claude Code、OpenCode、`git` 及任何提供商 CLI。笔记本电脑上的登录不会自动带到服务器。

在无头的 `orca serve` 主机上，从服务器 shell 注册托管的 Claude/Codex 账号（远程客户端会禁用 **Add account**）：

```
orca account add --agent claude
orca account add --agent codex
orca account list
```

无需 Settings 界面即可安装或刷新智能体技能：

```
orca skills install --skill orca-cli --skill orchestration
orca skills update --all
```

在服务器上运行的 Bot 经由服务器自己的 Orca Cloud 登录来访问 Slack、GitHub、Linear 与 webhook——你在笔记本上的登录不会带过去。请在服务器的 shell 里登录服务器：`orca auth login` 会打印一个链接和验证码，可在任意浏览器中批准；或在桌面应用中该 Bot 的 Connectors 标签页里操作，那里的按钮显示为 **Sign in on** 加服务器名称：

```
orca auth login
orca auth status
```

## 推荐：桌面应用 + Tailscale

你需要：

- 两台机器都安装并更新了 Orca
- 两台机器都安装了 Tailscale
- 两台机器登录同一 tailnet
- 服务器保持唤醒、在线并运行 Orca

Tailscale 会给服务器一个通常以 `100.` 开头的私有地址。Orca 会把该地址排在连接地址选择器的最前面。

### 1. 在服务器上创建访问链接

在应当持续承载会话的那台机器上：

1. 打开 Orca 桌面应用。
2. 打开 **Settings → Remote Orca Servers**。
3. 在 **This computer** 下，点击 **Share this computer** 旁的 **Share**。已有链接后，该按钮显示为 **Manage**。
4. 在 **Who will open the link** 下选择 **Another device**。
5. 在 **Address** 中选择 Tailscale 地址，通常形如 `100.x.y.z`。
6. 点击 **Create link**。
7. 复制 **Access link**。

如果列表里没有 Tailscale 地址，确认 Tailscale 已连接，然后点击 **Address** 旁边的刷新按钮。

![通过私有网络把一个 Orca 桌面运行时共享给另一个客户端。](/docs/remote-server-share-desktop.png)

> **保管好访问链接** 配对 URL 授予访问此 Orca 运行时的权限。像对待密码一样对待它，只发给你打算配对的客户端。

### 2. 在笔记本电脑上添加服务器

在你想作为客户端使用的机器上：

1. 打开 **Settings → Remote Orca Servers**。
2. 点击 **Add server**。
3. 把来自服务器的访问链接粘贴进 **Access link**。
4. 可选：输入一个容易辨认的 **Name**，例如 `Remote Server`。
5. 点击 **Add server**。
6. 如果保存的服务器显示 **Disconnected**，点击 **Connect**。

也可以从侧边栏添加：在添加项目菜单中打开项目主机选择器，选择 **Add remote host… → Add remote server**。该对话框要求填写 **Name in Orca**。把同一条链接粘贴进 **Access link** 并点击 **Save**。

![在客户端上：为服务器命名，粘贴其访问链接并添加。示例中配对码已脱敏。](/docs/remote-server-add-client.png)

添加服务器只是保存它，并不会强制之后所有新项目都用它。仅当你希望由服务器路由的项目、终端、提供商检查以及浏览器/移动端交接默认使用该服务器时，才在 **Settings → Remote Orca Servers** 中更改 **New projects open on**。

## 使用远程服务器

当服务器显示 **Connected** 后，选中它或它的某个项目，照常使用 Orca。终端、智能体进程、文件、worktree 与会话状态都在服务器上。

当多台配对客户端共享该服务器时，侧边栏过滤器可提供 **Hide other-client workspaces**，让本设备只列出自己创建的工作区。见 [Worktree → 侧边栏布局](/model/worktrees#侧边栏布局)。

这意味着：

- 客户端笔记本休眠或断开时，智能体继续运行；
- 服务器需要这些智能体用到的仓库、工具与凭据；
- 服务器必须保持唤醒并连接到 tailnet；
- 客户端重连或重新打开 Orca 后回到服务器持有的工作区、标签页与可见窗格状态，不会复制已配对的标签页；已配对服务器上的标签页在桌面重启后仍在，而你关闭过的标签页保持关闭；
- 主机应用重启后已配对的终端可再次接受输入，网络中断后远程浏览器标签页会恢复，`orca serve` 重启后手机上的终端也保留；
- 在远程主机上创建工作区不会把其他已连接的桌面拉过去；
- 在服务器上删除的项目会从每台配对客户端的侧边栏消失（不会留下永久的残留行）。

## 访问与安全

Orca 为每台配对客户端创建独立、可撤销的令牌。在服务器上打开 **Settings → Remote Orca Servers → Share this computer**，可在 **Active links** 下看到它们。

- 点击某条链接旁的 **Revoke** 即可撤销。正在使用该链接的活跃客户端会立即断开。
- 再创建一条链接会替换上一条**未使用**的链接。已配对的客户端保留各自的授权，直到你撤销。
- 在环境允许的范围内，把 Tailscale ACL 或授权收得尽量窄。
- 不要把 Orca 端口直接转发到公网。优先使用 Tailscale、WireGuard、可信局域网、SSH 转发或带认证的隧道。
- 不要为另一台机器选择 `127.0.0.1`。该地址只在服务器本机有效。

## 替代方案：`orca serve`

当主机应在不打开桌面窗口的情况下运行时使用 `orca serve`——例如无头 Linux 服务器或由服务托管的 VM。对于可以保持登录的 MacBook 或台式机，上面的应用内设置更简单。

在服务器上安装 Orca 及其附带 CLI，然后运行：

> **在 Linux 上用 orca-ide serve 启动** Linux 上的 CLI 名为 `orca-ide`，因为 GNOME Orca 的屏幕阅读器已占用 `/usr/bin/orca`。打包版 `orca serve` 确实会在 `~/.local/bin` 写入一个裸 `orca`，但只在启动过程中写入，所以那个垫片绝不可能成为启动服务器的命令。宿主是 Linux 时，本页所有 `orca serve` 都请读作 `orca-ide serve`。见 [安装 → Linux](/install#linux)。

```
orca serve --pairing-address <server-tailscale-ip-or-hostname>
# Linux
orca-ide serve --pairing-address <server-tailscale-ip-or-hostname>
```

用 `--bind <literal-ip>` 选择接受运行时连接的接口。若服务器经 SSH 隧道或反向代理访问，就绑定在本地；若客户端应直接连接，则使用 Tailscale 或局域网 IP。`--pairing-address` 仍然只控制配对链接中嵌入的地址。`--mobile-pairing` 需要所有接口，因此要么不带 `--bind` 使用，要么配 `--bind 0.0.0.0`。

```
orca-ide serve --bind 127.0.0.1 --pairing-address 127.0.0.1
```

例如：

```
orca serve --pairing-address 100.64.1.20
# Linux
orca-ide serve --pairing-address 100.64.1.20
```

该命令会：

- 在不打开桌面窗口的情况下启动 Orca 运行时；
- 在 macOS 上，在你从中打开桌面窗口之前，它不会出现在 Dock 与 Cmd-Tab 切换器中；
- 在前台运行，直到按 `Ctrl-C`；
- 打印绑定的端点与一个运行时配对 URL；
- `--pairing-address` 只用于客户端应拨打的地址。

把打印出的配对 URL 粘贴到客户端的 **Settings → Remote Orca Servers → Add server**。

`orca serve` 接受来自 localhost、局域网与 Tailscale 地址的客户端，包括位于服务器自身网络前缀内的地址（例如同网络的全局 IPv6 地址）。除非出现下列情况之一，否则它会拒绝其他公网地址：

- 你传入了 `--allow-public`；
- `--pairing-address` 是主机名或公网 IP；
- 已有配对客户端从公网地址连接过；或
- 在加入该检查之前配对的客户端仍在配对列表中。

启动日志会说明适用哪条规则，每小时第一条被拒绝的公网地址也会被记录。传入 `--refuse-public` 可在任何情况下都拒绝公网地址——例如某些服务器上的旧配对会让公网地址继续被接受，就可以这样做。

当防火墙、隧道或服务定义要求固定端口时，加 `--port 6768`：

```
orca serve --port 6768 --pairing-address 100.64.1.20
# Linux
orca-ide serve --port 6768 --pairing-address 100.64.1.20
```

一次只使用一种主机模式。如果 Orca 桌面应用已在该机器上共享，就不要为同一环境再启动第二个 `orca serve` 进程。

`orca serve` 默认运行在 Orca 自己的 Node 服务器（orcad）上。如果 orcad 在这台机器上无法服务，它会改用桌面应用的服务器，并打印一行原因说明。在打包的 macOS 应用中它使用桌面应用的服务器，这样已配对的客户端仍能更新它——除非你设置 `ORCA_SERVE_RUNTIME=orcad`（见[仅有 SSH 访问的 Mac](#仅有-ssh-访问的-mac)）。要始终使用桌面应用的服务器，请设置 `ORCA_SERVE_RUNTIME=electron`。

### 在 Linux 上只安装服务器

每个发行版还会为 Linux x64 与 arm64 单独发布服务器：orcad、它所运行的 Node 运行时，以及 `orca-ide` CLI。它不需要桌面软件包（GTK、X11、Xvfb），因此适合你自己的无头 Linux 服务器、VM 与容器。下载体积约 60 MB，而 `.deb` 约为 190 MB。下载、校验并解包：

```
arch=$(uname -m | sed 's/x86_64/x64/; s/aarch64/arm64/')
base=https://github.com/stablyai/orca/releases/latest/download
curl -fsSLO "$base/orca-server-linux-$arch.tar.gz" -O "$base/orca-server-sha256sums.txt"
sha256sum --check --ignore-missing orca-server-sha256sums.txt
sudo mkdir -p /opt/orca-server
sudo tar -xzf "orca-server-linux-$arch.tar.gz" -C /opt/orca-server --strip-components=1
/opt/orca-server/bin/orca-ide serve --pairing-address <server-tailscale-ip-or-hostname>
```

要固定某个发行版，把 `latest/download` 换成 `download/v<version>`，并把该发行版的校验和保存在你的脚本里，而不是放在压缩包旁边下载。服务器需要 glibc 2.28 或更新（Ubuntu 20.04、Debian 10、RHEL 8 及以后）。

`orca-ide serve` 接受与上文相同的标志，包括服务管理器下的 `--supervise` 与 `--recipe-json`。更新时，先停掉服务器，把 `/opt/orca-server` 换成更新的发行版，再重新启动；已配对的客户端无法替你更新它。对于 `orca-ide serve service install`，请传入 `--command /opt/orca-server/bin/orca-ide` 或把 `/opt/orca-server/bin` 加入 `PATH`。仅服务器安装没有浏览器窗格、听写或配对的 Web 客户端，因为这些都随桌面应用提供。

### `orca serve` 作为服务

要让服务器在服务管理器下持续运行，`orca serve` 可以自我监督，并安装自己的每用户服务：

```
orca serve service install --port 6768
orca serve service status
orca serve service uninstall
```

`install` 会在 macOS 上写一个 LaunchAgent，在 Linux 上写一个 systemd 用户单元，为当前 profile 运行 `orca serve --supervise --no-pairing`。监督器以逐渐加长的延迟重启服务器，而不是在反复失败时循环重启，并在更新替换应用期间等待。该服务绝不会把配对链接打印到日志——请用 [`orca pair`](#不重启服务器进行配对) 或从桌面应用创建配对，或在服务停止时在终端里运行 `orca serve`。在 Linux 上，除非开启 lingering（`loginctl enable-linger`），否则服务会在注销时停止；`install` 会报告这一点。`status` 报告它是否在运行；`uninstall` 停止它并删除单元，同时让终端守护进程及其会话继续运行。这些服务命令在 Windows 上尚不可用。

当其他服务管理器或容器已经在重启该进程时，直接使用 `orca serve --supervise`。

### 在 Linux 服务器上限制终端内存

默认情况下，没有任何东西限制一个终端的进程能用多少内存，因此一个失控的任务可能把整台服务器推进内核的 out-of-memory killer。在 Linux 上，可以在启动 `orca serve` 的环境（或其服务单元）中设置以下变量来限制每个终端：

```
export ORCA_TERMINAL_MEMORY_MAX=16G      # memory per terminal, 256M or more
export ORCA_TERMINAL_MEMORY_SWAP_MAX=0   # swap per terminal; 0 means no swap
orca-ide serve --pairing-address 100.64.1.20
```

- 每个终端本来就运行在自己的 systemd 用户 scope 中。这些限制会成为该 scope 的 `MemoryMax` 与 `MemorySwapMax`。
- 当终端超出限制时，内核会杀掉其中最大的进程。通常那就是那个任务，shell 会继续运行。服务器和其他所有终端也继续运行。
- 这些限制默认关闭，因为 Orca 无法知道对你的负载来说多大的限制才合理。
- 它们需要带 cgroup v2 的 systemd，以及一个在注销后仍然存活的 user manager（`loginctl enable-linger <user>`）。如果主机无法强制执行限制，Orca 会跳过它，在终端主机日志中记录 `terminal-memory-limits`，并在没有限制的情况下启动终端。
- Orca 只在它的终端宿主进程启动时读取这些变量。`orca serve` 重启时该进程仍在运行，因此终端会保留旧限制，直到它也重启——例如服务器重启之后。
- 它们对 macOS 或 Windows 无效。

### 在 Linux 服务器上使用 GPU

在 Linux 上，`orca serve` 默认关闭硬件加速，因为大多数无头主机没有 GPU，而一个出错的 GPU 进程可能让服务器无法启动。此时浏览器窗格用软件渲染。如果主机给 Orca 进程提供了 GPU（例如 `/dev/dri/renderD128` 这样的渲染节点），在启动 `orca serve` 的环境（或其服务单元）中设置 `ORCA_SERVE_GPU=1` 以保持硬件加速开启：

```
export ORCA_SERVE_GPU=1
orca-ide serve --pairing-address 100.64.1.20
```

这只是阻止 Orca 主动关掉 GPU。Chromium 在 Orca 自己的 Xvfb 上可能仍用软件渲染——Xvfb 自身没有 GPU；在浏览器窗格中打开 `chrome://gpu` 检查，如果它报告软件渲染，就把 `DISPLAY` 指向一个有 GPU 支持的 X 服务器。如果你是用 `orca serve service install` 安装的服务器，请自行把该变量加进服务单元。如果设置之后服务器无法启动或浏览器窗格崩溃，就取消该变量以回到软件渲染。

### 机器映像的副本

机器映像的副本共享同一个服务器身份：配对密钥、已配对设备与安装 id。在一台副本上撤销设备后，它在其他副本上仍然可用，桌面应用也把所有副本当作同一台服务器。在启动 `orca serve` 的环境中为每个实例设置 `ORCA_INSTANCE_ID`（例如 cloud-init 实例 id），或在每台副本上运行 `orca serve reset-identity`。

- 设置了 `ORCA_INSTANCE_ID` 时，Orca 会把该值与服务器身份一起记录。如果之后的启动看到不同的值，Orca 会创建新身份并移除该副本上所有已配对的设备，让客户端重新与它配对。
- 在已有的服务器上，Orca 第一次看到的值只会被记录，因此之后再设置该变量能保留现有配对。请使用在同一实例的多次重启间保持不变的值；每次开机都变化的值会导致每次都要重新配对。
- 未设置 `ORCA_INSTANCE_ID` 时，Orca 从不自行更改身份。
- 如果 Orca 无法写入新身份（例如磁盘已满或只读），它会保持当前身份不变地继续服务，记录一条错误，并在下次启动时重试。
- `orca serve reset-identity` 按需执行同样的重置。先停掉该机器上的 Orca；该命令会要求确认，也可传入 `--yes`。
- 每次重置都会把被替换的文件移到 Orca 数据目录下 `orca-identity-backups` 的一个新文件夹中（保留最近五个）。要撤销一次不想要的重置，停掉 Orca 并把该文件夹里的文件复制回数据目录。

### 从无头服务器连接移动端

为 Orca 移动应用申请一个移动范围的二维码与链接：

```
orca serve --pairing-address 100.64.1.20 --mobile-pairing
# Linux
orca-ide serve --pairing-address 100.64.1.20 --mobile-pairing
```

让手机处于同一 tailnet，打开 Orca 移动版，选择 **Pair**，扫描终端里的二维码或粘贴打印出的链接。

### 不重启服务器进行配对

`orca pair` 向这台机器上已在运行的 Orca 请求新的配对，因此你不必停止服务或重启 `orca serve`。请在服务器上、以 Orca 运行所用的用户身份运行它：

```
orca pair --mobile --address 100.64.1.20   # QR code and link for Orca Mobile
orca pair --address 100.64.1.20            # access link for another Orca
# Linux
orca-ide pair --mobile --address 100.64.1.20
```

它对桌面应用、前台 `orca serve` 或 `orca serve service install` 的作用方式相同。只有机器自己的用户才能运行它；已配对的客户端与手机不能创建配对。

与服务器配对的浏览器可以自己展示手机二维码：在侧栏的 **Customize** 菜单里打开 **Orca Mobile** 即可。服务器会公告自己监听的地址，因此当手机需要不同地址时，请使用 `orca pair --mobile --address`。

绑定在 loopback 上的服务器（例如 Orca 经 SSH 管理的服务器，或 `--bind 127.0.0.1`）会留在 loopback 上。通过 Orca Relay 为它配对手机：先用 `orca auth login` 登录服务器，再运行 `orca pair --mobile --relay`。或者传入 `--address`，用于转发到它的隧道。

### 仅有 SSH 访问的 Mac

在打包的 macOS 应用上，`orca serve` 使用桌面应用的服务器，而后者需要桌面登录：从一个无人登录的 SSH 会话启动时，它会在启动阶段中止。要服务这样一台 Mac，请改用 Orca 的 Node 服务器。它没有应用内更新器，所以请自行更新应用（例如用 `brew upgrade --cask stablyai/orca/orca`）并重启服务器：

```
ORCA_SERVE_RUNTIME=orcad orca serve --pairing-address 100.64.1.20
```

## 桌面应用还是 `orca serve`？

| | 服务器上的桌面应用 | `orca serve` |
| --- | --- | --- |
| 最适合 | 旧笔记本、Mac mini 或台式机 | 无头 Linux 主机、VM 或托管服务 |
| 设置方式 | 设置界面与按钮 | 终端命令与服务配置 |
| 服务器窗口 | 打开 | 无 |
| 访问链接 | **Share this computer → Create link** | 在终端中打印 |
| 存活时间 | 桌面应用运行期间 | 前台进程或服务运行期间 |

## 远程 Orca 服务器还是 SSH？

当笔记本电脑上的 Orca 应拥有运行时、只用另一台机器跑选定的 worktree 与终端时，使用 [SSH worktree](/ssh)。

当另一台机器应拥有完整的 Orca 运行时、并为桌面、浏览器、移动或自动化客户端保留共享会话时，使用远程 Orca 服务器。

如果另一台机器是你已经在用 Orca 桌面应用的电脑（例如 Windows PC 或 Mac mini），远程 Orca 服务器通常是更简单的选择。它以已在那台机器上登录的用户身份运行，因此不需要 SSH 服务器，也不需要额外用户账号。两种方式仍然都需要两台计算机之间有一条网络路径，例如 Tailscale 或同一网络。

完整对比见[运行方式](/ways-to-run)。

## 故障排查

### 服务器无法在网络主目录上启动

某些网络文件系统无法创建 Unix socket（`listen ENOTSUP`）或映射 SQLite 共享内存（`SQLITE_IOERR_SHMMAP`）。如果在启动时看到这两种错误之一，请在服务器的持久本地磁盘上选择一个你拥有的私有目录。

如果你[以服务方式安装](#orca-serve-作为服务)，它会保留安装时选择的 profile。在更改路径之前，先记下你的安装选项，并保存你加到服务单元里的所有自定义设置（例如 `ORCA_TERMINAL_MEMORY_MAX`、`ORCA_TERMINAL_MEMORY_SWAP_MAX` 或 `ORCA_SERVE_GPU`），因为 `uninstall` 会删除旧的单元文件，而 `install` 不会复制手工修改。然后选中旧的 profile 运行 `orca-ide serve service uninstall`；先改路径会定位到另一个服务。

在 Linux 上，把下面命令里的目录换成你的本地目录。若使用服务，把第二行换成 `orca-ide serve service install` 加你之前用的同样选项，然后把保存的单元自定义重新应用到新单元，运行 `systemctl --user daemon-reload`，再重启服务。[终端内存限制](#在-linux-服务器上限制终端内存)在终端宿主进程重启之后同样生效。

```
export ORCA_USER_DATA_PATH=/path/to/local/orca-profile
orca-ide serve
```

之后的启动与该 profile 的其他 CLI 命令都使用同样的设置。空目录会启动一个全新的 profile。你现有的设置与配对仍留在原目录中。

如果你直接启动 `orcad`，请改为设置 `ORCA_USER_DATA`。CLI 的 `--data-root` 选项只选择用 `--reclaim-stale-lock` 检查的目录。

### Tailscale 地址未出现在列表中

在服务器上确认 Tailscale 已连接，然后点击 **Address** 旁的刷新按钮。两台机器必须登录同一 tailnet。Tailscale IPv4 地址通常以 `100.` 开头。

### 服务器显示已断开

确认服务器保持唤醒、Orca 仍在运行，且 Tailscale 显示两台设备都在线。若一台无法连另一台，检查 tailnet ACL 或授权。

如果服务器条目报告协议版本不兼容，请更新两台机器上的 Orca。

### Windows 服务器无法访问

如果客户端超时而服务器是一台 Windows PC，可能是 Windows Defender 防火墙在阻止到 Orca 的入站连接。在服务器上打开 **Windows Security → Firewall & network protection → Allow an app through firewall**，确认 Orca 在客户端所经的网络类型下被允许。

只在你信任的网络上允许 Orca，例如家庭网络或你的 tailnet。不要把公共网络（例如咖啡馆或机场 Wi-Fi）标记为 **Private**，也不要为了配对成功就在 **Public** 网络上允许 Orca：那样该网络上的每台设备都可能尝试连接 Orca。当两台计算机不共享你信任的网络时，改用 Tailscale 连接。Microsoft 的 [Windows 防火墙概述](https://learn.microsoft.com/windows/security/operating-system-security/network-security/windows-firewall/)解释了网络配置文件与应用规则。

如果 Orca 在该网络上已被允许而客户端仍然超时，检查是否存在阻止规则。匹配的阻止规则优先于允许规则，而且当有人在 Orca 第一次监听连接时出现的防火墙提示上点了关闭或取消，Windows 就可能创建一条这样的规则。在服务器上打开 **Windows Defender Firewall with Advanced Security → Inbound Rules**，寻找一条已启用的规则：其操作为 **Block**、其程序是已安装的 Orca 可执行文件、且其配置文件包含 **Private**。如果找到，请让管理这台 PC 防火墙的人（如果你是它的管理员，那就是你）仅针对 Private 配置文件复核这条阻止。保留适用于 **Public** 网络的阻止，组织设置的规则保持原样。不要删除所有名为 Orca 的规则，也不要关闭防火墙。Microsoft 的 [Windows 防火墙规则](https://learn.microsoft.com/windows/security/operating-system-security/network-security/windows-firewall/rules)解释了阻止与允许规则如何相互作用。

把这台 PC 当服务器用期间，保持 Orca 桌面应用开启、PC 保持唤醒。`orca serve service` 在 Windows 上尚不可用。

### 访问链接给错了人

桌面服务器：打开 **Settings → Remote Orca Servers → Share this computer**，点击 **Active links** 下该链接旁的 **Revoke**。

无头服务器（或在服务器上以运行 Orca 的用户身份经 SSH shell 操作——已配对的桌面 CLI 无法通过 `--environment <server>` 管理服务器访问），运行：

```
orca pair devices --environment local
orca pair revoke <id> --environment local
```

列表会显示设备名称、ID、访问类型与时间戳，而不暴露配对凭据。撤销一个 ID 会立即断开其活跃会话，并移除通过它创建的链接的访问。运行 `orca pair`（或在桌面端点击 **Create link**）为正确的客户端创建新链接。

### 服务器找不到某个智能体 CLI

在服务器上安装并登录该 CLI。远程会话使用服务器的 `PATH`、主目录与凭据——而不是客户端的。

### `orca serve` 公告了错误的地址

停掉命令，换成客户端可达的地址重启：

```
orca serve --pairing-address <reachable-tailscale-ip-or-hostname>
```

不要为远程客户端使用通配地址或 `127.0.0.1`。

## 后续步骤

- 在[运行方式](/ways-to-run)中比较所有运行模式。
- 当笔记本电脑应拥有 Orca 运行时时，使用 [SSH worktree](/ssh)。
- `orca serve` 标志与自动化命令见 [CLI 参考](/cli/reference)。
