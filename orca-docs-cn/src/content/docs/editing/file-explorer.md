---
title: "文件浏览器与外部拖放"
description: "浏览本地、SSH 和 sparse-checkout worktree，实时追踪文件、按 git 状态着色、拖放上传与快速文件夹搜索。"
source: "https://www.onorca.dev/docs/editing/file-explorer"
---

文件浏览器位于每个工作区右侧面板的 **Files** 之下。它实时追踪磁盘上的文件——创建、重命名、删除和移动都映射为文件系统操作，因此外部变更（比如来自智能体的）会即时出现。目录列表先排目录再排文件，采用**自然（数字感知）名称排序**——`9`、`99`、`100` 而不是字典序的 `100`、`99`。同一排序也适用于 SSH、远程运行时、Source Control 树节点、文件夹选择器和移动端文件树。

在已更新的 SSH 和配对服务器上，大型远程文件夹会随滚动加载更多条目。如果大文件夹没有加载完整，请更新主机服务器。

当 worktree 使用 git **sparse checkout** 时，文件浏览器会把树限定在 checkout 的目录内，让你直接落在实际工作的文件夹上，而不是整个仓库。

## 外部拖放

拖放会精确落在你指向的位置——文件树、项目侧边栏、编辑器、标签页条，或光标下的具体终端窗格——而不是活动工作区。

- 从 Finder/Explorer 把文件拖入文件树即可复制进来。
- 把图片拖入 markdown 编辑器即可插入到光标处。
- 把文件拖到智能体终端上，即可把路径粘贴到提示符处。
- 对 [SSH worktree](/ssh) 同样支持拖放——Orca 会先把文件上传到远程主机再完成放置，智能体看到的就是真实的磁盘路径。

## Git 状态

文件按 git 状态着色——未跟踪、已修改、已暂存、已忽略。右键可执行常规操作：丢弃、暂存、重命名、**Copy Path**（复制路径）和 **Copy Relative Path**（复制相对路径）（默认 `Cmd+Option+Shift+C` / `Ctrl+Alt+Shift+C`；可重映射）。

右键单个文件并选择 **Copy**（复制），把文件本身放进操作系统剪贴板。对 SSH worktree，Orca 会先把远程文件在本地暂存，再把该暂存文件引用写入剪贴板；远程文件夹被排除在外。

## 下载（SSH / 远程）

在桌面应用中，右键远程文件 → **Download**（下载），或右键远程文件夹 → **Download Folder**（下载文件夹，连接支持递归传输时可用）。Orca 会打开系统保存/选择文件夹对话框。Web 客户端不可用。本地 worktree 不显示该操作。

## 在 Finder / 文件资源管理器中显示

右键文件浏览器中的文件、Source Control 中的变更文件，或终端里的文件路径链接，选择 **Reveal in Finder**（macOS）或 **Reveal in File Explorer**（Windows），即可在操作系统的文件管理器中打开其所在位置。

## 在文件夹中查找

在 **Files** 中，点击搜索图标或直接在文件浏览器中开始输入，即可查找匹配的文件名。在右侧面板的任意位置按 macOS 的 `Cmd-F` 或 Windows 和 Linux 的 `Ctrl-F` 可打开文件搜索。要搜索文件内容，选择 **Search text**，或按 macOS 的 `Cmd-Enter` / Windows 和 Linux 的 `Ctrl-Enter`。搜索期间文件树会继续更新。

右键文件夹并选择 **Find in Folder**（在文件夹中查找），打开搜索且范围已限定为该文件夹。也可以在文件浏览器中选中文件夹后，在 macOS 上按 `Cmd-Shift-F`，在 Windows 和 Linux 上按 `Ctrl-Shift-F`。

当超大工作区达到列表上限时，Explorer 的名称过滤也会搜索完整的本地文件列表，因此初次列表之外的文件同样能被匹配到。输入时匹配会短暂去抖；较小的工作区保持即时过滤行为。

## 后续步骤

- [Monaco 编辑器与自动保存](/editing/monaco)——找到匹配后即可编辑文件。
- [Diff 查看器](/review/diff-viewer)——评审智能体或编辑器做出的变更。
