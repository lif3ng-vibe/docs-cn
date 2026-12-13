---
title: "Monaco 编辑器与自动保存"
description: "在 Orca 的 Monaco 编辑器中编辑代码：自动保存、冲突检测、保存时格式化、行尾符、行内 git blame、变更视图与 TextMate 语法。"
source: "https://www.onorca.dev/docs/editing/monaco"
---

Orca 的代码编辑器是 Monaco——与 VS Code 同款——外加一些 Orca 特有的调整。

## 自动保存

文件在失焦和短暂空闲后保存。没有"脏"圆点，因为正常流程中不存在未保存的变更。

每次保存前，Orca 会检查文件自标签页上次读取或写入以来是否已在磁盘上被改动。如果是，自动保存会暂停，并且"文件已在磁盘上变更"的横幅让你可以对比、重新加载、保留自己的编辑，或显式覆盖磁盘版本。在你做出选择之前，编辑内容会一直留在标签页中。

## 结尾换行符

在 [Settings → General → Editor](/settings) 下启用 **Insert Final Newline**，即可在代码编辑器保存非空文件时补上缺失的行尾换行。默认关闭；会保留文件原有的 LF 或 CRLF 行尾符，且光标位置不变。富文本 Markdown、notebook 和 CSV 编辑器不受影响。

## 行尾符

新文件以及尚无换行符的文件，会使用运行该文件所在工作区的系统的行尾符：Linux 和 macOS 主机、WSL 主机以及运行在 WSL 中的 Windows 项目使用 LF；其余 Windows 情况使用 CRLF。想固定使用一种，可在 [Settings → General → Editor](/settings) 的 **End of Line** 下选择 LF 或 CRLF。行尾符只在文件至多只有一行时设定。一旦文件有了换行符，Orca 就不再改动它们，因此你输入的各行保留各自的行尾符。打开时就带换行符的文件，或从编辑器外部写入的文本带入换行符的文件，即使被清空也保留其行尾符。当带换行符的外部文本落入至多只有一行的文件时，文件会采用该文本的行尾符。如果远端 SSH 主机或 Orca 服务器尚未报告其系统你就已输入了多行，这些行会保留编辑器起始时的行尾符。WSL 主机从一开始就按 Linux 处理，因此不受影响。Shell 脚本始终以 LF 起始。

## 保存时格式化

打开 **Settings → General → Editor → Format on Save**，然后为每个项目配置格式化命令和 include 匹配模式，并选择 **Save formatter**。格式化命令从标准输入读取文件文本，把格式化后的文本写到标准输出；不要使用写入文件的标志。可以在其参数中使用 `${file}` 或 `${relativeFile}`。对匹配的文件，手动保存和自动保存都会运行格式化。

格式化失败时，Orca 会显示提示并保存原始文本。SSH 上的文件尚不支持格式化；配置了 SSH 格式化命令时会显示提示并保存原始文本。只配置你信任的命令。

## 按主机隔离的编辑器状态

不同主机上路径相同的文件各自保留独立的编辑器文本和撤销（Undo）历史，因此打开与本地文件同路径的远端文件不可能暴露对方的撤销栈。同一本地文件的多个标签页仍共享同一个模型。

## 多光标、跳转、查找

- `Cmd-D`——选中下一个相同词。
- `Cmd-F` / `Cmd-Shift-F`——文件内查找 / worktree 查找。选中文字时，文件内查找会以当前选区填充搜索框。
- `Cmd-Click`——转到定义（语言扩展支持处可用）。

## Git blame

Git blame 状态项显示光标所在行的作者和日期。在仓库工作区中，选中它即可打开该提交。在 **Settings → Editor** 下打开 **Inline git blame** 可在代码旁显示标注。

## 变更视图模式

在任意编辑器标签页切换 **Changes view mode**（变更视图模式），即可把文件变成标签页内的 HEAD 对比工作树 diff，且不打断光标位置。再次切换即回到常规文件视图。

## 自动换行

文件编辑器默认对长行换行。可从编辑器标签页的 **⋯** 菜单切换 **Word Wrap**（自动换行），按 `Alt+Z`（与 VS Code 相同；可在 [Settings → Shortcuts](/settings) 重映射），或在 [Settings → General → Editor Word Wrap](/settings) 设置默认值。该设置与 **Diff Word Wrap** 相互独立，后者只影响 diff 编辑器。

## Minimap

文件编辑器可在 [Settings → Appearance](/settings) 中开启 minimap（小地图）。默认关闭；喜欢 VS Code 式概览栏的话可以打开。

## 自定义编辑器字体

默认情况下，编辑器与 diff 视图使用与终端相同的字体。保持 [Settings → Appearance](/settings) 中 **Editor Font Family**（编辑器字体族）为空即可维持这一联动；设置字体则仅覆盖编辑器（UI 字体保持独立）。

## 语言支持

Monaco 开箱支持的语言全部自带语法高亮，此外还额外支持 Solidity、Twig 模板、Quarto（`.qmd`）、R Markdown（`.Rmd`），以及 `.bashrc`、`.zshrc` 等 shell 启动点文件（dotfiles）。Nim 和 Typst 通过 Orca 共享的 TextMate 语法层高亮，因此单条超长行不会冻结窗口。Orca 有意做编辑器优先而非 IDE 优先——类型检查器和 linter 请在终端窗格中运行。
