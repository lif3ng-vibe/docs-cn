---
title: "在 Orca 中使用 Codex"
description: "在 Orca 中运行 OpenAI Codex——隔离的多账号热切换、每标签页独立服务器、嵌套 Task 子智能体、限流追踪与 Windows WSL 支持。"
source: "https://www.onorca.dev/docs/agents/codex"
---

Codex 是 OpenAI 的智能体 CLI。Orca 对 Codex 的集成是全应用最深的一档——用量、热切换与重启全程保持账号身份。

## 安装

1. 按 OpenAI 文档安装 Codex。
2. 在任意终端登录。
3. Orca 从 `~/.codex` 读取账号与凭据。

## 启动

在智能体下拉框中选择 **Codex**。Orca 会以该 worktree 为 `cwd` 启动 `codex`，并让身份验证走当前选中的账号。

## 账号热切换

很多 Codex 用户会同时跑多个账号来摊薄限流。Orca 的账号切换器无需重新登录或改配置即可换掉活动账号。参见[热切换 Codex 账号](/agents/codex-hot-swap)。

## 系统默认账号与附加账号

**System default**（系统默认）使用你真实的 `~/.codex` 登录（与在 Orca 之外裸跑 `codex` 所用的 home 相同）。Orca 托管的附加账号则在 Orca 的账号数据下拥有各自的 home，凭据与 rollout 相互隔离。新启动的 Codex 跟随活动账号。已打开的 Codex 聊天会在下一条消息之前切换过去；手动切换则让已在运行的终端会话保留其启动时的 home，直到你重启它们。启用 **Switch accounts automatically**（自动切换账号）后，一旦确认达到用量限额，Orca 可以在当前回合结束后把符合条件的 Codex 终端和 worker 重启到新账号上。

## 设置 `CODEX_HOME` 的包装脚本

Orca 会在每次启动所用的 home 中安装自己的状态钩子：**System default** 用 `~/.codex`，附加账号则用各自的账号 home（通过 `CODEX_HOME` 传入）。如果 `PATH` 上靠前的某个 `codex` 包装脚本总是导出一个不同的 `CODEX_HOME`，Codex 读到的就是 Orca 没有设置过的 home：状态钩子永远不会触发，账号切换也不起作用。要继续使用自定义 home，可以：

- 让包装脚本尊重已经设置的 home，这样附加账号就能继续工作：

  ```bash
  export CODEX_HOME="${CODEX_HOME:-$HOME/.codex-openai}"
  ```

- 让 `~/.codex` 指向你的自定义 home（先把现有的 `~/.codex` 挪开，再 `ln -s ~/.codex-openai ~/.codex`），这样 System default 和包装脚本读到的就是同一个目录。

## Codex 0.157 及更高版本

如果某个 Orca 托管的账号 home 对 Codex 后台守护进程的 socket 来说过长，Orca 会为该 home 关闭这个守护进程，让 Codex 能够启动。无论你是从智能体选择器启动 Codex，还是在 Orca 终端里输入 `codex`，这条规则都适用。Orca 会保留账号数据，也不会改动你系统的 `~/.codex/config.toml`。

受影响的 home 里，`codex agents` 以及依赖守护进程的恢复/继续功能不可用。如果 Codex 仍然报 `path must be shorter than SUN_LEN`，参见[故障排查](/troubleshooting)。

## 每个 Codex 终端运行自己的服务器

在 Codex 0.157 及更高版本上，Orca 终端里的每个 Codex 标签页默认都运行自己的后台服务器。这让每个标签页的智能体状态保持准确，也避免关闭一个 Codex 标签页导致其他标签页掉线。该行为只作用于新终端；你更新时已经打开的终端会保持原有行为，直到重新打开。

- 代价是：使用每标签页独立服务器时，Codex 的共享服务器特性（后台运行、`codex agents`、从 Codex 桌面应用或 IDE 打开的会话）看不到在 Orca 里启动的会话。
- 想改用 Codex 的共享服务器，请在打开新终端之前关闭 **Settings → Agents → Run each Codex terminal on its own server**（设置 → 智能体 → 每个 Codex 终端在独立服务器上运行），或设置 `ORCA_CODEX_ISOLATE=0`（例如在 shell 启动文件里 `export ORCA_CODEX_ISOLATE=0`）。Codex 的智能体总览会在共享服务器上重新可用。
- 当你自己启动的 Codex 加入共享服务器时，Orca 会在该标签页顶部显示一条通知。其 **Fix** 按钮会关闭共享；在更新前打开的标签页上，它还会提议改为打开一个新终端。

## 嵌套 Task 子智能体

当 Codex 派生 Task 子智能体时，Orca 可以在 worktree 智能体列表和[智能体仪表盘](/model/agents-sessions#智能体仪表盘)中把它们显示为父智能体下的子行。展开箭头可查看每个子项；点击某个子项会聚焦父终端（子智能体不独占单独的窗格）。

## 交接给另一个智能体

在智能体终端的头部或上下文菜单中选择 **Hand off to agent**（交接给智能体）。Orca 会启动一个全新的智能体会话（CLI 可同可不同），并从之前的转录或已捕获的上下文中注入一段有边界的交接提示。原会话保持原样——这不是 `codex resume`。

## 重启微标

Codex 退出后，重启微标会用同一账号重新启动智能体。如果你在会话中途切换过账号并想用新账号重启，请先用账号切换器切换，再重启。

## 用量与限流

Orca 通过你现有的 Codex 登录获取活动账号的 Codex 用量，并显示在状态栏。参见[用量与限流追踪](/agents/usage-tracking)。

## Windows 上的 Codex（WSL）

Windows 上的 Codex 与 macOS 和 Linux 使用同一个真实的 `~/.codex` home。更新后第一次出现 Codex 终端时，Orca 会显示一条一次性通知：Codex 可能会再次要求你信任文件夹或批准命令，而任何只在 Orca 里添加过的 MCP 服务器需要重新添加。已经打开的 Codex 终端会继续在 Orca 之前的 home 上运行，直到你重新打开它们。

在 Windows 上，Orca 既可以从宿主机安装运行 Codex，也可以从某个 WSL 发行版运行。在账号切换器中添加一个 WSL 托管的 Codex 账号——Orca 会在该发行版内创建隔离的账号 home（位于 `~/.local/share/orca/codex-accounts/<id>/home`），并以 `\\wsl.localhost\<distro>\...` 路径映射回宿主机供身份验证读取，同时让启动、热切换和限流查询都经由选中的发行版。如果目标发行版未安装 Codex，**Add account**（添加账号）对话框会报错并给出可操作的提示，指明哪个发行版缺少该二进制文件。
