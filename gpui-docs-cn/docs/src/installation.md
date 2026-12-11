---
title: 安装
description: 配置 Rust，将 GPUI 添加到你的项目，并运行你的第一个窗口。
---

# 安装

安装 Rust 和操作系统的依赖项，然后将 GPUI 添加到你的项目。

## 前提条件 {#requirements}

如果尚未安装 rustup，先安装 [rustup](https://rustup.rs/)，然后更新到最新的稳定版 Rust 并设为默认：

```sh
rustup update stable
rustup default stable
```

## 系统依赖 {#system-dependencies}

- [macOS](./platforms/macos.md#system-dependencies)：安装并选择 Xcode，以便使用 Metal 着色器工具。
- [Windows](./platforms/windows.md#system-dependencies)：为 Rust MSVC 工具链安装 MSVC C++ 构建工具和 Windows SDK。
- [Linux](./platforms/linux.md#system-dependencies)：安装你的后端所需的原生开发包和一款显卡驱动。

## 添加 crate {#add-the-crates}

在项目文件夹中，添加这两个 crate，并启用桌面平台 feature：

```sh
cargo add gpui gpui_platform --features gpui_platform/font-kit,gpui_platform/wayland,gpui_platform/x11
```

在独立应用中使用 `gpui_platform::application()` 来为你的操作系统选择原生后端。如果你编写的库把应用启动交给调用方处理，那么只需依赖 `gpui` 即可获得应用、窗口和 UI API。

如果想改用本地的 GPUI 副本，请按照[源码检出说明](./quick-start.md#from-source)操作。

## `gpui_platform` 的 feature {#platform-features}

如果只面向一个操作系统，只启用所需的 feature：

| 操作系统 | feature                   | 说明                         |
| ------- | ------------------------- | ---------------------------- |
| macOS   | `font-kit`                | 绘制文本字形所必需。         |
| Windows | 无                        | 使用 Win32 和 DirectWrite。  |
| Linux   | `wayland`、`x11` 或两者   | 显示窗口所必需。             |

可选 feature：

- `screen-capture` 启用 GPUI 的屏幕捕获 API，以及所在平台可用的平台实现。
- `inspector` 启用 GPUI 的元素检查器。
- `test-support` 启用 GPUI 的测试 API。

## 验证安装 {#verify-the-installation}

在你的项目中使用[快速上手示例](./quick-start.md#write-main)。从项目文件夹运行 `cargo run`，检查窗口是否打开并显示文本。
