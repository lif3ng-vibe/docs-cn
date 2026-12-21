---
title: 故障排查
description: 解决常见的 GPUI 构建、窗口和文本渲染问题。
---

# 故障排查

## 文本占用空间但在 macOS 上不显示 {#missing-macos-glyphs}

在 `Cargo.toml` 中为 `gpui_platform` 启用 `font-kit`，然后重新运行你的应用。缺少它时，后备文本系统（fallback text system）会为文本排版，但不绘制字形。

## Linux 上不出现窗口 {#no-linux-window}

1. 为你的桌面会话启用 [`gpui_platform` feature](./platforms/linux.md#gpui-platform-features)。
2. 安装该后端所需的 [Linux 系统软件包](./platforms/linux.md#system-dependencies)。
3. 在桌面会话的终端中重新运行你的应用。对于 Wayland，检查 `WAYLAND_DISPLAY`；对于 X11，检查 `DISPLAY`。设置该变量并不会让你的 shell 访问显示服务器。

没有可用的显示后端时，你的应用可能会以无头模式（headless mode）启动。

## 构建在 macOS 上报告 Metal 或 Xcode 错误 {#metal-or-xcode-errors}

如果 `xcrun` 找不到 `metal` 或 `metallib`，检查当前选中的是哪个 Xcode 开发者目录：

```sh
xcode-select --print-path
```

如果该路径没有指向完整的 Xcode 安装，请按照 [Xcode 安装步骤](./platforms/macos.md#system-dependencies) 操作。独立的 Command Line Tools 不包含 GPUI 编译和链接 Metal 着色器所需的工具。

如果已选中完整的 Xcode，但 `metal` 仍然失败，且你的 Xcode 版本单独分发 Metal Toolchain，请安装它：

```sh
xcodebuild -downloadComponent MetalToolchain
```

如果下载因 Xcode 尚未完成初始设置而失败，请运行 `xcodebuild -runFirstLaunch`，然后重试下载。

修复 Xcode 设置后，重新构建你的应用。

## 链接器找不到 Linux 库 {#linux-link-errors}

把构建报错中缺失的库，对应到[你的发行版提供的软件包](./platforms/linux.md#system-dependencies)。安装该库的开发包并重新构建。运行时软件包可能不包含你需要的头文件、`pkg-config` 元数据或链接器文件。
