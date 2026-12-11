---
title: Windows
description: 配置 MSVC 和 Windows SDK，在 Windows 上构建并运行 GPUI 应用。
---

# Windows

安装 MSVC C++ 构建工具和 Windows SDK，以构建你的 GPUI 应用。

## 支持的版本 {#supported-versions}

在你计划支持的最早 Windows 版本上测试你的应用。构建时所用的 Windows SDK 版本并不是运行时的最低版本要求。

## 系统依赖 {#system-dependencies}

1. 使用 [Visual Studio Installer](https://visualstudio.microsoft.com/downloads/) 在 Visual Studio 或 [Build Tools for Visual Studio](https://visualstudio.microsoft.com/visual-cpp-build-tools/) 中安装 **使用 C++ 的桌面开发**（Desktop development with C++）工作负载。选择与目标架构匹配的 MSVC C++ 工具，以及一个 Windows 10 或 Windows 11 SDK。

   如果你下载的是 `vs_BuildTools.exe`，可在 PowerShell 中从下载文件夹运行以下命令来选择该工作负载：

   ```powershell
   .\vs_BuildTools.exe --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended
   ```

2. 从开始菜单打开匹配的 **Developer PowerShell** 或 **Native Tools Command Prompt**，让 MSVC 工具可用。
3. [安装或更新稳定版 Rust](../installation.md#requirements)，然后在你的开发者 shell 中检查当前的工具链和链接器：

   ```sh
   rustc -vV
   where.exe link.exe
   ```

   原生构建时，`host` 行应显示 `x86_64-pc-windows-msvc` 或 `aarch64-pc-windows-msvc`。确认第一个 `link.exe` 结果位于你的 Visual Studio 或 Build Tools 安装目录下，而不是 Git 或 MSYS 文件夹。这些步骤不涵盖 GNU 工具链。

## `gpui_platform` 的 feature {#gpui-platform-features}

不启用额外 feature，直接使用 `gpui_platform`，即可获得 Win32 窗口、Direct3D 11 图形和 DirectWrite 文本。`font-kit` 在 Windows 上不起作用。

## 平台说明 {#platform-notes}

使用支持 Direct3D 11 的 GPU 和驱动程序。对于原生 `--release` 构建，GPUI 使用 Windows SDK 的 `fxc.exe` 来编译并内嵌着色器（shader）。默认的 debug 构建在构建时不会使用 `fxc.exe`。

## 故障排除 {#troubleshooting}

- 如果 Cargo 找不到 `link.exe`，请检查你是否已安装 C++ 工作负载，然后重新打开开发者 shell。
- 如果 release 构建无法运行 `fxc.exe`，请检查你的 Windows SDK 是否包含它。即使 `fxc.exe` 不在 `PATH` 中，GPUI 也能在已安装的 SDK 中找到它。如果 GPUI 仍然找不到，请将 `GPUI_FXC_PATH` 设置为 `fxc.exe` 的完整路径。

关于一般构建错误，参见[故障排除](../troubleshooting.md)。
