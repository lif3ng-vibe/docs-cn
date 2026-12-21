---
title: macOS
description: 在 macOS 上设置 Xcode 和 Metal，以构建并运行 GPUI 应用。
---

# macOS

安装 Xcode 以获取 Metal 着色器（shader）工具，并为你的 GPUI 应用启用文本渲染。

## 支持的版本 {#supported-versions}

选择一个能在你的开发机上运行的 Xcode 版本。GPUI 使用 Metal 进行渲染，其着色器构建目标为 macOS 12.0（Monterey），但该设置并不决定独立发布的 GPUI 版本所需的最低 macOS 版本。

## 系统依赖 {#system-dependencies}

[安装 Rust](../installation.md#requirements)，然后设置 Xcode：

1. 安装[完整版 Xcode](https://developer.apple.com/xcode/)，打开它，并按提示安装 macOS 组件。
2. 如果尚未安装命令行工具（Command Line Tools），请先安装：

   ```sh
   xcode-select --install
   ```

3. 选择完整版 Xcode 而非独立的 Command Line Tools，然后接受许可协议。如果你把 Xcode 安装在了其他位置，请相应调整路径：

   ```sh
   sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
   sudo xcodebuild -license accept
   ```

4. 检查 Xcode 能否运行 Metal 编译器并找到 Metal 库工具：

   ```sh
   xcrun --sdk macosx metal --version
   xcrun --sdk macosx --find metallib
   ```

## `gpui_platform` 的 feature {#gpui-platform-features}

在 `gpui_platform` 上启用 `font-kit` feature，即可绘制文本。

## 平台说明 {#platform-notes}

在 `gpui_platform` 上启用 `runtime_shaders` feature，即可在渲染器启动时编译着色器，而不是在构建时使用 `metal` 和 `metallib`。你在运行时仍然需要可用的 macOS 构建工具链和 Metal。

## 故障排查 {#troubleshooting}

- [构建报告 Metal 或 Xcode 错误](../troubleshooting.md#metal-or-xcode-errors)
- [文本占用空间但不显示](../troubleshooting.md#missing-macos-glyphs)
