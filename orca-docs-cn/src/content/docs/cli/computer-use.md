---
title: "计算机使用"
description: "让智能体通过无障碍树、截图与安全的 UI 操作驱动本地桌面应用。"
source: "https://www.onorca.dev/docs/cli/computer-use"
---

`orca computer` CLI 让智能体检查并控制本地桌面应用——列出运行中的应用、读取无障碍树、点击控件、设置值、输入文本、滚动和截图。当任务需要操作操作系统或第三方应用而非终端或内置浏览器时使用它。

> **Beta** 计算机使用按平台附带原生辅助程序，需要 Accessibility（辅助功能）权限，macOS 上还需要 Screen Recording（屏幕录制）权限。命令面已足够稳定，技能可以基于它构建，但标志名仍可能变动。

## 首次设置

检查运行时与权限：

```
orca status --json
orca computer permissions --json
orca computer capabilities --json
```

如果 `permissions` 报告有缺失，在系统设置里把 Accessibility（macOS 上还包括 Screen Recording）授予 **Orca Computer Use**，然后重新运行 `permissions --json` 确认。

## 快照 → 操作 → 快照

每次交互都遵循同一循环：读取应用当前状态，对特定元素执行操作，再重新读取状态验证结果。

```
orca computer list-apps --json
orca computer get-app-state --app com.spotify.client --json
orca computer click --app com.spotify.client --element-index 42 --json
```

元素索引的作用域是最近一次 `get-app-state` 的结果，而且可能是**稀疏的**。在 `--json` 输出中，从 `result.snapshot.treeText` 读取树。不要根据 `elementCount` 凭空推算索引。在导航、焦点变化、滚动或应用重渲染之后、复用索引之前，先刷新状态。

操作结果只返回自该窗口上次状态以来变化的无障碍树行（`~` 变化、`+` 新增、`-` 移除），由 `snapshot.treeDiff` 标注；传 `--full-tree` 可得整棵树。要在大窗口里找某一个控件，`get-app-state --query <text>` 只打印匹配元素及其祖先，`--max-elements <n>` 可限制输出。超过快照上限的窗口会在树被截断处显示 `... N more not shown (snapshot limit)`；`get-app-state --element-index <n>` 只读该元素的子树，把被截断子项的父元素传进去即可看到它们。

## 等待应用

与其在操作之间硬 sleep，不如等待应用接下来应该出现的东西。`wait` 在条件满足时立即返回，打印匹配的元素或窗口，并在 `--timeout` 毫秒后以 `wait_timeout` 失败（默认 10000，上限 120000）：

```bash
orca computer wait --app com.apple.TextEdit --text "Saved" --json
orca computer wait --app com.apple.TextEdit --enabled "Continue" --json
orca computer wait --app com.apple.TextEdit --window-title "Save As" --json
```

`--text` 与 `get-app-state --query` 以同样方式匹配元素行。`--enabled` 在包含该文本的元素存在且无一被禁用时满足。`--window-title` 检查 `list-windows` 报告的窗口标题（Windows 上只查主窗口的）。`wait` 只读取应用，并在应用或窗口尚不存在时持续检查。`--enabled` 需要运行时的 provider 标记禁用元素（`capabilities` 里的 `supports.observation.disabledState`）。

## 多窗口应用

```
orca computer list-windows --app com.microsoft.edgemac --json
orca computer get-app-state --app com.microsoft.edgemac --window-id <id> --json
orca computer click --app com.microsoft.edgemac --window-id <id> --element-index 12 --json
```

当列出的 id 不是 `none` 时，优先使用稳定的 `--window-id`；否则用 `--window-index`。

## 选择应用

优先使用 `list-apps` 返回的 bundle ID：

```
orca computer get-app-state --app com.microsoft.edgemac --json
```

应用名无歧义时也可用（`--app Spotify`）。仅当 bundle ID 与名称都撞车时才用 `--app pid:<number>`。

在 macOS 上，没有 Dock 图标的应用（如菜单栏应用）在显示窗口期间也会被列出，标记为 `accessory: true`。

## 启动应用

`list-apps` 只显示运行中的应用。要在不打断你手头工作的情况下启动一个未运行的应用，用 `launch-app`：

```
orca computer launch-app TextEdit --json
```

它请求 macOS 与 Windows 在后台启动该应用，已在前台的应用则保持原状。有些应用仍会自己跑到前面，所以结果里的 `delivery` 会说明应用最终是否到了前台。`--activate` 则主动把它带到前台。Linux 暂不支持。

## 可用操作

```
orca computer click --app <app> --element-index <i> --json
orca computer set-value --app <app> --element-index <i> --value "text" --json
orca computer type-text --app <app> --text "text" --json
orca computer type-text --app <app> --element-index <i> --text "text" --json
orca computer press-key --app <app> --key Return --json
orca computer hotkey --app <app> --key CmdOrCtrl+A --json
orca computer paste-text --app <app> --text "text" --json
orca computer scroll --app <app> --element-index <i> --direction down --json
orca computer drag --app <app> --from-x 100 --from-y 100 --to-x 300 --to-y 300 --json
orca computer perform-secondary-action --app <app> --element-index <i> --action <name> --json
```

优先用语义化操作（`click`、`set-value`、`perform-secondary-action`），而不是裸的 `type-text` 或 `press-key`——它们直接定位无障碍元素，并且在键盘输入会失效的焦点变化下仍然有效。

`hotkey` 与 `press-key` 会拒绝退出或关闭应用、注销、锁屏、强制退出或结束会话的快捷键，例如 macOS 上的 `Cmd+Q`、`Shift+Cmd+Q`、`Ctrl+Cmd+Q` 与 `Option+Cmd+Esc`，Windows 上的 `Alt+F4` 与 `Win+L`，Linux 上的 `Ctrl+Q`、`Alt+F4`、`Super+L` 与 `Ctrl+Alt+Delete`。错误码为 `system_shortcut_blocked`。传 `--allow-system-shortcut` 可以照发一次。

`type-text --element-index <i>` 把文本插入该字段的光标处，不夺焦点、不把窗口带向前台。macOS、Linux 与 Windows 都支持。在 macOS 上，以及经 UI Automation value 写入的 Windows 字段，不报告光标位置的字段会把文本追加到末尾。应用仍可能自行把窗口带到前台，所以要检查 `action.delivery`。

在 macOS 上，操作在后台运行：目标应用不会被带到前台，你的最前应用与主窗口保持原位，指针不动，因此智能体操纵另一个窗口时你可以继续工作。每个操作结果都会报告 `action.delivery`（`background` 或 `foreground`）。仅当应用无视后台输入（如 Chromium 或 Electron 应用里的拖拽、游戏）时才传 `--restore-window`；它会把应用带到前台并使用真实指针与键盘，除非你中途移动过指针，否则结束后指针会回到原处。不肯接收焦点的窗口（如某些启动窗口）在没有东西挡住该点时仍会收到点击，之后你的前台应用会回来，除非这次点击打开了新东西。自带的技能要求智能体绝不擅自加它：它们会先问你，错误信息里也是同样说法。弹出菜单与网页 `<select>` 控件用 `set-value` 设置，而不是点击。在 Linux 上，经无障碍动作的元素点击、`set-value`、`type-text --element-index` 与次级操作都在后台运行；需要真实指针或焦点窗口的操作会被拒绝，除非传 `--restore-window`。在 Wayland 上即使传了也会被拒绝，因为合成输入永远到不了原生窗口。在 Windows 上，控件支持时元素点击、`set-value`（含滑块）、滚动与次级操作（`Invoke`、`Toggle`、`Select`、`Expand`、`Collapse`、`ScrollToVisible`）经 UI Automation 完成，不动指针也不发按键。`type-text --element-index` 在那里对文本框同样有效。有些应用被这样驱动时仍会把自己的窗口带到前台（WPF 应用对其中大多数如此），所以只要目标窗口到了前台，`action.delivery` 就报 `foreground`。需要真实鼠标的操作（坐标点击、右键、拖拽）会被拒绝，除非传 `--restore-window`；那时只有目标窗口到前台，指针事后回到原处。窗口不在前台时，键盘输入（不带索引的 `type-text`、`press-key`、`hotkey`、`paste-text`）同样被拒绝。

当无障碍定位失败时，谨慎回退到坐标：

```
orca computer click --app com.apple.Safari --x 120 --y 340 --json
orca computer drag --app <app> --from-element-index 3 --to-element-index 9 --json
```

## 敏感输入

把机密内容通过 stdin 传入，避免落入 shell 历史：

```
printf '%s' "$TEXT" | orca computer set-value \
 --app com.apple.Safari --element-index 7 --value-stdin --json
```

`type-text` 和 `paste-text` 同样支持 `--text-stdin`。

## 截图

`get-app-state` 返回无障碍树，默认还返回截图。带 `--json` 时，图像字节会写入磁盘，路径放在 `screenshot.path` 里返回，而不是内嵌在响应中。不需要像素时传 `--no-screenshot`（更快、负载更小），或传 `--restore-window` 在截取前把隐藏或最小化的窗口恢复到可见。想保留像素但少传字节：`--screenshot-scale 1` 把图像限制到每窗口点一个像素（Retina 截取默认是两个），`--screenshot-max-edge <px>` 限制较长边，`--screenshot-format jpeg` 编码为 JPEG；`screenshot.format` 与 `screenshot.scale` 会说明实际返回了什么。在 macOS 上，最小化、隐藏或处于另一个 Stage Manager stage 的窗口没有像素，此时截图失败但无障碍树仍会返回；另一个 Space 上的窗口可以截取。

在 Wayland 上，截图在 KDE Plasma、Hyprland 与 Sway 上可用。Hyprland 与 Sway 需要 `grim`、GdkPixbuf 与 `hyprctl` 或 `swaymsg`；Orca 按进程 ID 与标题找到目标窗口并截取其区域，因此重叠的窗口可能出现在图里。

在 KDE Plasma 上，Orca 询问 KWin 窗口位置，经 `xdg-desktop-portal`（`xdg-desktop-portal-kde`）截取桌面截图，再裁剪到窗口。该 portal 会把截图存进你的图片文件夹；Orca 读取后删除。第一次截图时桌面会询问是否允许应用截屏。回答提示后再运行一次 `get-app-state`。如果在 `get-app-state` 放弃等待之后才回答提示，portal 可能把那一张留在图片文件夹里。拒绝后截图会一直失败，直到你在桌面的权限设置里重新允许。被其他窗口遮住的 KDE 窗口返回截图错误，而不是别的窗口的图像。

GNOME 不向应用告知窗口位置，因此返回截图错误。在任何 Wayland 桌面上，窗口最小化或位于其他工作区、匹配到多个窗口、或尺寸与其无障碍边界不一致时，`get-app-state` 会返回无障碍树并附带截图错误。

## 从智能体中使用

自带的 `orca-computer-use` 技能把同样的命令面连同安全指引打包在一起。把它安装到智能体的技能目录：

```
npx skills add https://github.com/stablyai/orca --skill orca-computer-use
```

技能如何被识别见[技能](/cli/skills)。

该技能此前名为 `computer-use`。使用旧名的既有 Orca CLI 请求仍受支持；智能体调用请用 `$orca-computer-use`。Orca 会经其技能更新器迁移经过校验、未编辑过的安装，并保留编辑过的副本。旧的共享文件夹可能作为转发链接保留给既有的智能体 profile。

## 后续步骤

- [CLI 概览](/cli/overview)——其余 CLI 能力（worktree、终端、浏览器）。
- [技能](/cli/skills)——把这套 CLI 分发给智能体。
