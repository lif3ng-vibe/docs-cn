---
title: "WSL 主机"
description: "在 Windows 上把项目的 git、文件与终端原生跑进 WSL 发行版。"
source: "https://orca.dev/docs/wsl-hosts"
---

Windows 上，Orca 可以把一个 WSL 2 发行版当作主机。Orca 会在发行版里运行一个小型 Orca 服务器，使该主机项目的 git、文件访问与终端原生跑在 Linux 里，而不是绕道 Windows 路径。

> **仅限 Windows** WSL 主机需要 Windows 上的 Orca 和一个 WSL 2 发行版。WSL 1 发行版会被列出，但跑不了主机。

## 开关 WSL 主机

WSL 主机默认开启。开关在 **Settings → Remote Orca servers** 的 **WSL hosts** 分区，名为 **WSL distros as hosts**。

关闭之后：

- 不能新增 WSL 主机。
- 项目不能移到 WSL 主机上。
- Orca 不会自行连接已保存的 WSL 主机。在你连接之前，它的项目、终端与文件预览都不加载，打开终端也不会触发连接。
- 已保存的主机在你手动 **Connect** 或 **Start**，或点侧边栏其项目旁的标记连接之后，会继续服务其项目。连接会启动已停止的发行版。此后该主机在本会话内自行重连。

## 添加发行版

1. 打开 **Settings → Remote Orca servers**，在 **WSL hosts** 分区点 **Add WSL distro**。也可以从 **Add a project** 出发，走 **Add remote host… → Add WSL distro**。
2. 选择一个发行版。每个都会显示 **Running** 还是 **Stopped**。
3. 点 **Add host**。

已停止的发行版也能添加：按钮显示为 **Start and add**，Orca 会先启动发行版。首次设置会在发行版里安装并启动 Orca 服务器，可能要一分钟。

## 启动时连接

每个已保存主机有 **Connect on launch** 开关，默认开启。开启时，若其发行版已在运行，Orca 会在启动时连接该主机。Orca 绝不会只为启动时连接而去启动一个已停止的发行版。要启动已停止的发行版，点 **Start**、在该主机上打开终端，或点 **Connect**。WSL 主机被关闭时，请先手动连接主机：打开终端不会连接或启动它。

## 把 `\\wsl.localhost` 项目移上主机

从 `\\wsl.localhost\<distro>\…` 路径打开的项目会一直以 Windows 方式运行，直到被移动。要自己移，在侧边栏项目菜单里选 **Move to &lt;distro&gt; host…**。

发行版运行期间，Orca 也可能显示一张卡片，提议把它的项目移上主机。**Not now** 隐藏一周，之后 Orca 再问；它从不擅自移动。**Don't ask again** 对该发行版不再询问。

WSL 主机开启时，Orca 也可以自动移动某发行版的项目，但只在发行版已在运行、且其终端、智能体与自动化都空闲时。它绝不会为此启动已停止的发行版，也绝不会移动你选了 **Not now** 或 **Don't ask again** 的发行版的项目。

从 `\\wsl.localhost` 路径添加新文件夹时，**Add a project** 对话框会提议把该发行版作为主机运行。若该发行版已是主机，对话框会改为提议把项目加到那台主机上。

## WSL 上的 Bot

在 Windows 上创建的 Bot 运行其智能体的 Windows 安装，所以你在 WSL 里做的登录对它无效。如果你的智能体登录在发行版里，创建 Bot 时把该发行版的 WSL 主机选为所在电脑。

如果新项目的默认主机是 WSL 主机，或 Windows 运行时默认是 WSL 发行版，New bot 会在其已连接且能跑 Bot 时替你选好该主机。否则 New bot 在这台电脑上打开，并说明原因。

## 首次设置会下载 Node

发行版里的 Orca 服务器运行在一个固定版本的 Node 运行时上，由 Orca 在首次设置时上传。压缩包约 55 MB。为了让首次设置更快，Orca 会在启动约一分钟后于后台下载它——仅当 WSL 主机开启且本机注册了至少一个用户 WSL 发行版时。没有 WSL 的电脑永远不会下载。若下载失败，则改在首次连接时下载。
