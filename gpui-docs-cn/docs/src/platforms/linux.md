---
title: Linux
description: 在 Wayland 或 X11 上构建并运行 GPUI 应用。
---

# Linux

安装你的发行版的系统软件包，并为 Wayland 或 X11 桌面启用 GPUI 后端（backend）。

## 支持的版本 {#supported-versions}

使用[最新稳定版 Rust](../installation.md#requirements)，以及能提供兼容 Vulkan 或 OpenGL 适配器（adapter）的图形驱动（driver）。GPUI 在 Linux 上支持 Wayland 和 X11。

如果你要分发二进制文件，请在计划支持的系统中最早期的版本上测试它。GPUI 文档未给出最低的发行版、内核或 glibc 版本。

## 系统依赖 {#system-dependencies}

针对你的发行版运行相应命令，安装原生构建工具、Fontconfig、两种后端所需的库以及 Vulkan 加载器（loader）。GPU 驱动请使用发行版的软件包另行安装。

### Debian 和 Ubuntu（apt） {#apt}

```sh
sudo apt update
sudo apt install build-essential pkg-config libfontconfig-dev \
  libwayland-dev libxkbcommon-dev libxcb1-dev libxkbcommon-x11-dev libvulkan1
```

### Fedora（dnf） {#dnf}

```sh
sudo dnf install gcc pkgconf-pkg-config fontconfig-devel \
  wayland-devel libxkbcommon-devel libxcb-devel libxkbcommon-x11-devel \
  vulkan-loader
```

### Arch Linux（pacman） {#pacman}

```sh
sudo pacman -Syu --needed gcc pkgconf fontconfig \
  wayland libxkbcommon libxcb libxkbcommon-x11 vulkan-icd-loader
```

## `gpui_platform` 的 feature {#gpui-platform-features}

在 `Cargo.toml` 中至少启用以下 `gpui_platform` feature 之一，才能打开窗口。默认情况下两者都未启用。

- `wayland` 连接到 Wayland 合成器（compositor）。
- `x11` 连接到 X 服务器，包括可用的 XWayland。

两个都启用，即可支持任意一种后端。每个 feature 都会引入渲染器（renderer）和文本系统，因此在 Linux 上你不需要 `font-kit`。

## 平台说明 {#platform-notes}

- 在图形会话中运行你的应用。两个后端都启用时，若 `WAYLAND_DISPLAY` 已设置且非空，GPUI 会选择 Wayland；否则，若 `DISPLAY` 已设置且非空，则选择 X11。如果所选的显示服务不可达，GPUI 不会改用另一个后端重试。
- 使用支持 `xdg-shell` 的 Wayland 合成器。分数缩放（fractional scaling）等特性需要额外的协议，并非所有合成器都支持。
- 要使用原生文件对话框，请为你的桌面会话安装 `xdg-desktop-portal` 以及一个带文件选择器的 portal 后端。基本的 GPUI 窗口不需要 portal。

## 故障排查 {#troubleshooting}

- [窗口无法打开](../troubleshooting.md#no-linux-window)
- [链接器找不到 Linux 库](../troubleshooting.md#linux-link-errors)
