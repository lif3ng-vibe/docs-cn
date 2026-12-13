---
title: "故障排查与常见问题"
description: "故障排查与常见问题——Orca 文档。"
source: "https://www.onorca.dev/docs/troubleshooting"
---

## 智能体无法启动

- 在 Orca 之外的普通终端里运行该智能体的 CLI。如果那里也失败，检查 CLI 的安装与登录。如果只在 Orca 里失败，参考下面的指引。
- 确保 CLI 位于 Orca 可见的 `PATH` 上（查看 [Settings → Agents](/settings)）。
- 试试标签页上的 **Restart** 卡片。

## Codex 报 `path must be shorter than SUN_LEN`

把 Orca 更新到 v1.4.212 或更高。Codex 0.157 及以后版本在 Orca 管理的账号主目录里、后台守护进程的 socket 路径过长时会撞上这个错误。Orca 现在会自动调整受影响的主目录；你不需要移动账号，也不需要改系统的 `~/.codex/config.toml`。见 [Orca 中的 Codex](/agents/codex)。

## Orca 询问使用哪份 profile 副本

当你的 profile 的 JSON 与 SQLite 两份副本都可读但不一致时，Orca 会显示各自最后保存的时间。选 **Use SQLite (Recommended)** 或 **Use JSON** 保留那份副本；Orca 应用你的选择并重启。想先亲自检查两份副本就选 **Quit**。其他 profile 恢复错误仍可能显示单独的命令指引。

## Diff 视图显示异常 / 卡住

- 点击 diff 工具栏上的刷新图标——Orca 会重新读取 worktree。
- 外部 `git` 操作（rebase、reset）可能落在两次刷新之间。

## Worktree 创建失败

- 起始引用（start-from ref）可能尚未拉取。在仓库中打开终端并运行 `git fetch origin`。
- 目标目录中可能已存在该分支的 worktree——删除它，或换一个新的分支名。

## Orca CLI 提示 "command not found"

在 [Settings → General → Orca CLI](/settings) 中注册 CLI。在 macOS 上它会向 `~/.local/bin` 安装一个 shim；请确保该目录在你的 shell `PATH` 上。在 Windows 上，`orca` 是安装器放入 `PATH` 的原生程序。

## SSH 能连上但远程终端失败

- 首次连接 SSH 主机或 WSL 发行版时，Orca 会在那里安装其托管服务器与所需的 Node.js 版本，先在本机下载，失败则在主机上下载。如果网络拦截 nodejs.org，用错误信息上的 **Use a Node.js mirror…**（或把 **Settings → Advanced → Network → Node.js Download Mirror** 设为 `nodejs.org/dist` 的镜像副本），或在另一台机器上下载错误中提到的文件、复制到本机错误给出的路径，然后重新连接。
- **Settings → SSH Hosts** 会显示该主机运行哪个服务器，**Settings → Orca on your SSH hosts** 可以更新、回滚或恢复它。见 [SSH worktree → 托管的 Orca 服务器](/ssh#托管的-orca-服务器)。
- 托管服务器跑不了的主机不再回退到旧 SSH 运行时：**Settings → SSH Hosts** 会解释原因，连接会带着该原因失败。要用旧 Orca 版本才能继续连接该主机。
- 从 v1.4.224 延续下来的终端仍接受输入输出，但没有 `orca` CLI。要在同一主机上用 `orca` 命令请新开终端。
- 在没有匹配预编译 `node-pty` 二进制的 Linux 主机上，安装 C/C++ 工具链（`make`、`g++`/`clang++`、`python3`）并重新连接，让 Orca 构建原生模块（参见 [SSH worktree](/ssh)）。

## SSH 对文件有效但 "Download Folder" 不可用

文件夹下载需要递归 SFTP 传输。在仅有系统 SSH 的连接上，文件下载可能仍然可用。可以退回用终端里的 `tar`/`scp`。

## "Open in VS Code、Cursor 或 Zed" 被禁用或仅限本地

- 使用 SSH worktree（而不是远程 Orca 服务器的活动运行时）。
- 将 Open-in 命令设为 VS Code / Insiders、Cursor 或 Zed，而不是多参数 shell 命令。
- 如果主机已被移除，请刷新 SSH 目标。

## Kerberos 登录失败

- 确保 `klist` 显示该主机 realm 的有效票据。
- 确认 OpenSSH 配置中该 Host 的 `GSSAPIAuthentication yes`，然后在 Settings → SSH 中重新导入或重新测试该目标。

## 浏览器报 `browser_no_tab`

当前 worktree 中没有打开的标签页。用 `orca tab create --url ...` 打开一个，或手动打开浏览器窗格并导航。

## 性能与内存

- 关掉你不再使用的 worktree。每个 worktree 都会让文件监视器保持活动。
- 带大量浏览器标签页的分屏布局是最大的内存消耗者——关掉不需要的浏览器。

## Windows：内存消失但没有应用在用

Orca 的工作负载会启动许多短命进程（钩子、`git status` 轮询、智能体 CLI）。如果某个有 bug 的内核驱动对每个退出的进程都持有引用，已退出的进程就永远不会被释放：内存逐渐沉进任务管理器无法归属到任何应用的内核内存，新进程的启动越来越慢，于是 Orca 常常背锅。

- **快速检查：** 任务管理器 → 详细信息 → **PID** 列。Windows 会复用已释放进程的 PID，所以它们通常停留在几万的量级；进程数正常但 PID 达到几十万以上，可能说明退出进程正在堆积。[RAMMap](https://learn.microsoft.com/en-us/sysinternals/downloads/rammap) 里巨大的 **Page Table**（正常为几百 MB）是另一个信号。
- **已知成因之一：** AMD 核显驱动 `amdkmdag.sys`（`31.0.24002.92` 起泄露，Adrenalin 24.1.1）。请核对你实际的 `amdkmdag.sys` 版本——OEM 包按日期可能更新却仍然泄露。经测试的版本、检查脚本与变通方法见 [#28293](https://github.com/stablyai/orca/issues/28293)。
- **修复：** 安装 AMD 自家驱动（`32.0.21045.5002` 验证干净）。带 MUX 开关的笔记本切到独显模式也能止住泄露（功耗更高、续航更短）。该模式下 AMD 的自动检测看不到核显，所以先切回混合模式并重启，再安装 AMD 驱动。
- **回收内存**要用**重启**而不是关机：开启快速启动时，关机会保留内核状态，泄露的内存会跨过关机活下来。

## GitHub PR 面板 / 检查 / Tasks 报错

限流、`gh` 认证失效、缺少 scope 和仓库访问问题都会反映在 Source Control 和 PR Checks 面板中。完整排查矩阵见 **[GitHub 错误排查](/github-errors)**（包括为什么 Settings 里的 **GitHub API Budget** 看起来正常而 REST 调用仍被拦截）。

如果 Orca 说 GitHub CLI 未安装，而你的终端里 `gh` 明明可用，多半是 `PATH` 上有一个 `gh` 启动器卡住了。Orca 会绕过卡住的启动器，改用通过其版本检查的那份，而不是把 CLI 报成缺失。

快速检查：

```
gh auth status -h github.com
gh api user
gh api rate_limit --jq '.resources.core'
```

## 日志

Orca 把日志写在其用户数据文件夹内的 `logs` 文件夹。提交 bug 时请附上。

- macOS：`~/Library/Application Support/Orca/logs`
- Windows：`%APPDATA%\Orca\logs`
- Linux：`~/.config/Orca/logs`

## 报告问题

- **Send Feedback** 在应用内工作区侧边栏底部的 **Help**（**?**）菜单里，不在桌面菜单栏。启用实验性的 App rail 时，它在 rail 底部 **Account** 或 **Settings** 按钮打开的菜单里。提交前可以粘贴、拖入或选择截图。难以复现的 bug 请附上[日志](#日志)。
- **Report Crash...** 在 **Help** 菜单里：macOS 在菜单栏，Windows 与 Linux 在应用菜单（标题栏 Orca logo 旁的 **···** 按钮）。
- [GitHub Issues](https://github.com/stablyai/orca/issues)——bug 和功能请求。
- [Discord](https://discord.gg/fzjDKHxv8Q)——实时求助。
