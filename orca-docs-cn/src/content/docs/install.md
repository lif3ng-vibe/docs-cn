---
title: "安装"
description: "下载并安装 macOS、Windows（x64 与 ARM64）或 Linux 版 Orca，配置自动更新，或选择加入 RC 预发布构建。"
source: "https://www.onorca.dev/docs/install"
---

## 下载

Orca 是一款桌面应用。把下面的链接发给自己，在 macOS、Windows 或 Linux 上打开：

- **macOS：** [Apple Silicon](https://github.com/stablyai/orca/releases/latest/download/orca-macos-arm64.dmg) · [Intel](https://github.com/stablyai/orca/releases/latest/download/orca-macos-x64.dmg)

- **Windows：** [x64 安装程序](https://github.com/stablyai/orca/releases/latest/download/orca-windows-setup.exe) · [ARM64 安装程序](https://github.com/stablyai/orca/releases/latest/download/orca-windows-setup-arm64.exe)

- **Linux：** AppImage [x64](https://github.com/stablyai/orca/releases/latest/download/orca-linux.AppImage) · [arm64](https://github.com/stablyai/orca/releases/latest/download/orca-linux-arm64.AppImage) · [.deb](https://github.com/stablyai/orca/releases) · [.rpm](https://github.com/stablyai/orca/releases)——选哪种见 [Linux](#linux)一节

- 历史版本：[GitHub Releases](https://github.com/stablyai/orca/releases)。

### Homebrew（macOS）

Orca 也以 Homebrew cask 形式发布，每次稳定版发布都会自动跟上：

```
brew install --cask stablyai/orca/orca
```

`brew upgrade --cask stablyai/orca/orca` 会拉取新的稳定版构建。请始终使用完整名称：裸的 `orca` 是一个无关的 Plotly cask。该 cask 跟踪稳定通道——若要 RC 构建，请使用上面的 GitHub Releases 链接，或按[更新](#更新)一节所述的应用内 **Check for Updates** 流程操作。

## 首次启动

首次启动时，Orca 会：

- 请求访问你的主目录，以便添加仓库。
- 如果检测到 `~/.claude`、`~/.codex` 和 Ghostty 终端设置，提供导入。
- 把你带到一个空白的落地屏（landing screen），在那里添加你的第一个仓库。

## 更新

Orca 会检查**稳定**通道的更新。在 **Settings → General → Orca Updates** 下可选：**Check**（只检查不自动安装）、**Install**（自动下载、安装并重启）或 **Off**（停止后台检查）。已有安装的默认值是 Check。选 Off 时仍可手动检查，除非团队策略禁用；团队要求的强制更新可以覆盖本地设置。自动安装的节奏跟随检查频率、通道与更新延迟。若安装会终止一个正在运行或正在启动的进程内终端、WSL 迁移正在进行、或窗口状态无法保存，Orca 都会等待。智能体 CLI 的更新检查在 **Settings → Agents** 下有单独的开关。

当智能体需要恢复或更新待处理时，状态栏会显示一个胶囊标记。点开它可以看到智能体恢复操作，以及 Orca、服务器、技能与智能体 CLI 的更新。

稳定版经过充分验证；**RC（发布候选）**构建最先携带新功能，常常每天发布。

在 Linux 上，Orca 能否自行完成更新取决于你装的是哪种包。选择前先看 [Linux](#linux)一节。

RC 通道没有永久的应用内开关。在 **Check for Updates** 上配合修饰键点击（入口在 [Settings → General → Updates](/settings)，或应用菜单 / Help 菜单）：

| 修饰键 | 效果 |
| --- | --- |
| **Shift+点击** | 包含最新的 **RC** 预发布版 |
| **Cmd+点击**（macOS）/ **Ctrl+点击**（Windows/Linux） | 最新的 **perf** 标签预发布版 |
| **Option+点击**（仅 macOS） | 选择一个通过 Orca 兼容性检查的**已验证本地 macOS 构建** |

你仍然可以直接从 [GitHub Releases 页面](https://github.com/stablyai/orca/releases)下载任意构建。

> **不喜欢当前的更新？** 历史版本始终可以在 [GitHub Releases 页面](https://github.com/stablyai/orca/releases)找到。如果你回退版本，Orca 不会强制降级你的 worktree 数据。

## 平台说明

### macOS

Orca 要求 macOS 13.4 或更高版本。更旧的 Mac 会经应用内更新器停留在其最后兼容版本上；macOS 13.0–13.3 用户可先升级 macOS 再升级 Orca。Orca 已签名并公证。首次启动时 macOS 仍可能要求你确认——这对基于 Electron 的应用来说是正常现象。

### Windows

默认 shell 可以在 [Settings → Terminal](/settings) 中设置为 PowerShell 或 CMD。大多数用户会想用 PowerShell。附带的 `orca` 命令是原生程序，无需 Visual C++ Redistributable 即可运行。

Windows on Arm 请使用 ARM64 安装程序获得原生构建。其自动更新同样走 ARM64 更新通道。

### Linux

每个发布版本提供三种 Linux 包——**AppImage**、**`.deb`** 与 **`.rpm`**——均有 x64 与 arm64 两型。它们包含同一个应用，区别在于更新如何到达你，按这一点来选。

| 包 | 什么时候选它 | 更新方式 |
| --- | --- | --- |
| **AppImage** | 想让 Orca 像 macOS/Windows 一样自我更新 | Orca 就地下载并应用更新 |
| **`.deb`** | 在 Debian 或 Ubuntu 上用 `apt` 管理软件 | Orca 通知有新版本并给出安装命令 |
| **`.rpm`** | 用 `dnf`、`yum` 或 `zypper` 管理软件 | 同 `.deb` |

AppImage 每个架构有稳定下载链接——x64 用 [`orca-linux.AppImage`](https://github.com/stablyai/orca/releases/latest/download/orca-linux.AppImage)，arm64 用 [`orca-linux-arm64.AppImage`](https://github.com/stablyai/orca/releases/latest/download/orca-linux-arm64.AppImage)——首次运行前需要 `chmod +x`，因为 GitHub release 资产不带执行权限位。`.deb` 与 `.rpm` 的文件名带版本与架构，且两种格式拼写架构的方式不同（`orca-ide_<version>_amd64.deb` 或 `_arm64.deb`；`orca-ide-<version>.x86_64.rpm` 或 `.aarch64.rpm`），所以请从 [Releases 页面](https://github.com/stablyai/orca/releases)取文件名，而不是拼固定 URL。

#### 更新机制如何运作

**AppImage 会自我更新。** 想要自动更新就选它。Orca 检查新版本，你点 **Update**，它就地替换 AppImage——与 macOS、Windows 相同的流程。

**`.deb` 与 `.rpm` 不会自我更新。** Orca 仍会发现新版本并下载包，然后给你一个 **Copy Install Command** 按钮。请复制而不是手打：Orca 会把每个程序解析为可信系统目录里的绝对路径，并对包路径加单引号，你粘贴的内容形如：

```
/usr/bin/sudo /usr/bin/apt -o Binary::file::APT::Sandbox::User=root install -- '/home/you/.cache/orca-updater/pending/orca-ide_1.4.194_amd64.deb'
```

出现哪个包管理器取决于系统实际有什么：`.deb` 用 `apt`，否则 `dpkg -i`；`.rpm` 依次尝试 `zypper`、`dnf`、`yum`，最后 `rpm -Uvh`。设置了 `XDG_CACHE_HOME` 时下载目录跟随它，未设置则落到 `~/.cache`。

**运行命令前先退出 Orca**，装完再重新打开。你是在替换一个正在运行的应用的文件，包管理器无法在一个活进程脚下安全换文件。Orca 刻意不替你提权：安装系统包需要 root，`orca serve` 以非特权用户运行，而无头机器上没有可弹窗的认证代理。VS Code 与 Signal 对 `.deb` 也做同样的选择。

**发行版托管的构建不会被碰。** 如果你在跑重新打包的 Orca（AUR 构建、Nix derivation），Orca 发现没有它可驱动的包管理器拥有这份安装，就不再提供它永远无法应用的下载。它仍会报告有新版本存在，你可以按自己的常规方式更新。

> **计划中：签名的 apt/yum 仓库** [#18086](https://github.com/stablyai/orca/issues/18086) 跟踪发布一个签名仓库，让你的 OS 包管理器像接管其他软件一样接管 Orca 的更新。它还不存在——今天 `.deb` 与 `.rpm` 的更新就是上文描述的手动步骤。

#### Linux 上的 CLI 命令是 orca-ide

在 Linux 上，[Orca CLI](/cli/reference) 安装为 **`orca-ide`**，不是 `orca`。GNOME Orca——Ubuntu 与其他 GNOME 桌面默认自带的屏幕阅读器——已经占用了 `/usr/bin/orca`，Orca 不会去遮蔽它。`.deb` 与 `.rpm` 包取名 `orca-ide` 也是同一原因。

- `.deb` 与 `.rpm` 在安装时把 `orca-ide` 放上 `PATH`，即 `/usr/bin/orca-ide`。
- 用 AppImage 时，从 [Settings → General → Orca CLI](/settings) 注册 CLI，它会安装 `~/.local/bin/orca-ide`。
- 在 Orca 自己的终端里，裸的 `orca` 也能用。Orca 会在它管理的终端的 `PATH` 上放一个 shim，让那里运行的智能体和脚本与 macOS、Windows 用同一个命令。
- 在无头主机上，打包版 `orca serve` 启动时会往 `~/.local/bin` 写入一个裸 `orca`，除非那个名字已被不属于它的文件占用。它是在启动**过程中**写入的，所以绝不会是启动服务器的东西——首次启动永远是 [`orca-ide serve`](/remote-servers)。

不要用 `command -v orca` 验证：在 GNOME 桌面上它会成功并解析到屏幕阅读器。在自己的 shell 里用 `orca-ide`，在 Orca 里用 `orca`。如果你想在所有地方都用短名、且不用那个屏幕阅读器，自己建个链接：

```
ln -s "$(command -v orca-ide)" ~/.local/bin/orca
```
