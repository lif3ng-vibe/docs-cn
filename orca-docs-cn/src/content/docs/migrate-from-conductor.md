---
title: "从 Conductor 迁移"
description: "在 Orca 里打开你的 Conductor worktree，迁移设置脚本，恢复智能体会话——含 Cloud 关停前的 Conductor Cloud 工作。"
source: "https://orca.dev/docs/migrate-from-conductor"
---

Conductor 与 Orca 共享同一个模型：每个任务在自己的分支上有自己的 git worktree，智能体在其中工作。Conductor 工作区就是普通的 git worktree，所以 Orca 可以原位打开它们。什么都不复制、什么都不移动，未提交的改动原地保留。

时间线：Conductor Cloud 于 2026 年 11 月 20 日关停，Conductor 桌面应用支持到 2027 年年初。

> **用过 Conductor Cloud？** Cloud 工作区不在你的 Mac 上，Orca 暂时看不到它们。在做下面的步骤之前，先按本页末尾的[迁移你的 Conductor Cloud 工作](#迁移你的-conductor-cloud-工作)把那部分工作救下来。Conductor Cloud 于 **2026 年 11 月 13 日**转为只读，并从 **2026 年 11 月 20 日**开始删除云端数据。

## 一览

| Conductor | Orca |
| --- | --- |
| Workspace | [Worktree](/model/worktrees)——自己的分支、文件与智能体终端 |
| `~/conductor/workspaces/<repo>/<name>` | Orca 会显示它们的所在位置（默认隐藏）；Orca 新工作区放进 Orca 自己的工作区文件夹 |
| `conductor.json` 的 setup 与 archive 脚本 | `orca.yaml` 里的 `scripts.setup` 与 `scripts.archive` |
| Run 按钮与命名动作 | [快速命令](/terminal#快速命令)——一键打开终端标签页并运行 |
| `CONDUCTOR_ROOT_PATH` | `ORCA_ROOT_PATH`——Orca 仍会为 setup 与 archive 脚本设置 `CONDUCTOR_ROOT_PATH` |
| `CONDUCTOR_WORKSPACE_PATH` | `ORCA_WORKTREE_PATH` |
| `CONDUCTOR_WORKSPACE_NAME` | `ORCA_WORKSPACE_NAME` |
| `CONDUCTOR_PORT` | 无——Orca 不分配端口 |
| Archive workspace | 删除该 worktree |
| Diff、PR 与检查 | [Diff 查看器](/review/diff-viewer)、[提交与推送](/review/commit-push)、[GitHub](/review/github) |
| Chat | [聊天界面](/agents/native-chat)——在 **Settings → Agents → Open agents as → Chat** 里开启 |
| Conductor Cloud | 一台[远程 Orca 服务器](/remote-servers)，或你自己机器上的[云 VM](/ways-to-run#4-云-vm每工作区环境) |
| iOS 应用 | [Orca mobile](/mobile)，iOS 与 Android 都有 |

## 1. 添加你的仓库

[安装 Orca](/install)，然后点侧边栏顶部的 **Add project**，选择**Conductor 用过的同一个 checkout**——不是重新克隆。Conductor 的工作区是那个 checkout 的 worktree，Orca 通过它找到它们。

不确定是哪个 checkout？在任意 Conductor 工作区里运行：

```bash
git rev-parse --path-format=absolute --git-common-dir
```

它会打印一个以 `.git` 结尾的路径。包含它的文件夹就是要添加的 checkout。

## 2. 显示你的 Conductor worktree

在你选择显示之前，Orca 会隐藏它没有创建过的 worktree。

1. 打开侧边栏项目的操作菜单，选 **Show hidden worktrees**（若它们当前默认显示，则读作 **Hide non-Orca worktrees**）。
1. 在 **Non-Orca worktrees** 里，对每个仍列为隐藏的 Conductor 工作区点 **Show**。它们通常在 `~/conductor/workspaces/` 下；旧版 Conductor 则在仓库内的 `.conductor/` 文件夹里。

每个都会保留路径、分支与未提交的改动。Orca 不会对它们运行 setup——它们已经设置好了。

如果列表里缺了某个工作区，在第 1 步的 checkout 里运行 `git worktree list` 确认它属于那个仓库。

> **不要在 Conductor 里归档它们** 在 Conductor 里归档工作区会删除其文件夹，而那现在也是你的 Orca worktree。请改为退出 Conductor。

## 3. 迁移你的脚本

### 让智能体代劳

在仓库里打开一个 worktree，对你的智能体说：

```text
Convert this repo's Conductor config (conductor.json or .conductor/settings.toml) into orca.yaml,
following https://orca.dev/docs/migrate-from-conductor. Map CONDUCTOR_* variables to ORCA_*,
drop CONDUCTOR_PORT, and list the run actions so I can save them as Quick Commands.
```

要手动做，为 setup 与 archive 脚本从下面两个方案里选一个（两个都做的话，见其后的说明），再把运行动作保存为快速命令。

### 方案 A：保存检测到的命令（只有你用）

当项目有 `conductor.json` 且还没配置 Orca setup 时，侧边栏会显示 **Add a setup script** 卡片：_Found a setup command in conductor.json_。点 **Save local setup**。Orca 会把 `setup` 与 `archive` 脚本保存为 **Settings → Repository** 里的本地命令，之后在该项目每个新 worktree 里运行 `setup`，删除 worktree 前运行 `archive`。run 脚本会被跳过——把它保存为[快速命令](#run-按钮与命名动作quick-commands)——并且 `.conductor/settings.toml` 不会被读取，其命令要手动复制。

### 方案 B：提交 `orca.yaml`（全团队生效）

把脚本放进仓库根的 `orca.yaml`：

```yaml
scripts:
  setup: |
    bun install
    cp "$ORCA_ROOT_PATH/.env" .env
  archive: |
    docker compose down
```

- `setup` 在 Orca 创建每个新 worktree 后立即运行。
- `archive` 在 Orca 删除 worktree 前运行。

把 `orca.yaml` 合进默认分支，并拉到第 1 步的 checkout。新 worktree 从其起始分支读 `setup`，删除则从该 checkout 读 `archive`。完整生命周期见 [Worktrees](/model/worktrees)。

> **两个都做了？** 如果你在加 `orca.yaml` 之前先保存了那张卡片，项目的 **Command source & orca.yaml** 设置（**Settings → Repository**）会是 **Local only**，它忽略 `orca.yaml` 脚本。请改成 **orca.yaml only**。这里避免 **Run both**——它会背靠背地运行本地命令与 `orca.yaml` 脚本，同一段迁移来的命令会跑两遍。

### Run 按钮与命名动作：快速命令

Conductor 的 Run 按钮与命名动作变成[快速命令](/terminal#快速命令)。每个保存一次——一个标签加一条命令，如 `bun dev` 或 `bun test`——入口是 **Settings → Quick Commands** 里的 **Add Command**，或 worktree 标签栏 Quick Commands 菜单里的 **+ Command**。选 **Project** 作用域则只在本仓库的 worktree 显示，**Global** 则所有仓库可见。

在任意 worktree 的标签栏点 Quick Commands 按钮运行：Orca 会在该 worktree 里打开一个新终端标签页并运行它。右键终端则改为把命令插入其中。同一份清单也在 [Orca mobile](/mobile#快速命令) 上，并可用于[远程 Orca 服务器](/remote-servers)上的 worktree。

### 变量与端口

读取 `CONDUCTOR_ROOT_PATH` 的脚本继续有效——Orca 会把它设成与 `ORCA_ROOT_PATH` 相同的路径。把 `CONDUCTOR_WORKSPACE_PATH` 换成 `ORCA_WORKTREE_PATH`（或直接用当前目录），`CONDUCTOR_WORKSPACE_NAME` 换成 `ORCA_WORKSPACE_NAME`。

Orca 不按 worktree 保留端口，所以去掉 `--port $CONDUCTOR_PORT`。多数 dev server 会自己挑空闲端口。

在 `setup` 里复制 `.env` 可行，但你也可以改为在 `.worktreeinclude` 里列出被 gitignore 的文件，Orca 会把它们复制进每个新 worktree。见[共享目录与 gitignored 文件](/model/worktrees#共享目录与-gitignored-文件)。

## 4. 接回你的智能体

Claude Code、Codex、Cursor CLI 与其他[受支持的智能体](/agents/supported)都用你已有的订阅与密钥。

### 打开 Chat UI 获得 Conductor 式聊天观感

Orca 默认在各自的终端 CLI 里打开智能体。想要 Conductor 那样的聊天视图——富文本消息、可视化与图片——打开 **Settings → Agents**，在 **Open agents as** 下选 **Chat**。受支持智能体（含 Claude Code 与 Codex）的新会话随后以聊天打开。如果有些智能体因为你之前为它们选了 CLI 而留在终端，点确认框里的 **Set all to Chat**。你仍可在该页的 **Installed** 列表里为每个智能体单独挑 Chat 或 CLI。见[聊天界面](/agents/native-chat)。

### 恢复一段 Conductor 对话

要接续一段 Conductor 对话：选中 worktree，打开右侧边栏的 **Agents** 标签页（[智能体会话历史](/agents/session-history)），找到那个会话，点 **Resume**。Orca 会列出智能体 CLI 在其常规位置保存的所有 transcript，如 Claude Code 的 `~/.claude`。要把 Claude Code 或 Codex 的对话以聊天形式继续，从会话菜单选 **Resume in New Chat**。由于 worktree 保留原路径，在其终端里 `claude --resume` 也照样可用。Claude Code 默认清理 30 天前的会话，更早的聊天可能已不在。

要保留每段 Conductor 聊天的副本，用 Conductor 的 **Settings → Account → Export data**。Orca 无法导入那份导出。

## 5. 退役 Conductor

1. 退出 Conductor 并移入废纸篓。
1. 只要还有 worktree 住在 `~/conductor/workspaces/`（或仓库的 `.conductor/` 文件夹）里，就保留它——删掉它就是删掉你的工作。
1. 用完一个旧 worktree 后，从 Orca 里删除它。Orca 会运行你的 archive 脚本、移除文件夹，并在分支已完全合并时删除分支（未合并的分支会保留——见[保留分支](/model/worktrees#保留分支)）。
1. 最后一个旧 worktree 处理完后，在每个仓库里运行 `git worktree prune`。然后你就可以删除 `~/conductor/workspaces/` 与所有 `.conductor/` 文件夹了。

> **删除 ~/conductor/ 前先确认** 如果你在 Orca 里添加的某个项目就在 `~/conductor/` 下（**Transfer to local** 之后很常见），那个文件夹就是它所有 worktree 依赖的仓库本体。保留它，或先把你的工作挪到另一个克隆里。

## 迁移你的 Conductor Cloud 工作

**2026 年 11 月 13 日**起，Conductor Cloud 转为只读：你可以读聊天、导出数据，但智能体不再接消息。**2026 年 11 月 20 日**它关停，Conductor 开始删除云端数据。

Orca 不托管机器。Cloud 工作要么迁回你的 Mac，要么迁到一台你控制的常开机器。

### 救下你的工作

能赶在 11 月 13 日之前就赶在之前。

1. **推送每个分支。** 提交一切，包括新文件（`git add -A`），然后 push。`.env` 这类被 gitignore 的文件不会被推——复制到安全的地方。
1. **导出你的聊天。** 在 Conductor 里打开 **Settings → Account → Export data**。这是你云端聊天的唯一副本。

### 在你的 Mac 上继续

1. 在 Conductor 里，右键该 cloud 工作区，选 **Transfer to local**。它会把工作区及其聊天移到你的 Mac。
1. 按上文第 1–4 步走。

被转移的工作区可能挂在 Conductor 自己的 `~/conductor/` 仓库副本上，而不是你自己的克隆。在它里面运行 `git rev-parse --path-format=absolute --git-common-dir`。如果路径在 `~/conductor/` 下，就把那个文件夹作为项目添加。或者，既然分支已推送，也可以在你常用的克隆里新建 worktree，并在 New Workspace 创建器的 **Branch from** 里选那个远程分支。

### 合盖也让智能体继续跑

Cloud 工作区在你离开时也在干活。在 Orca 里，把智能体放到你自己的一台机器上跑——见 [Orca 的运行方式](/ways-to-run)：

- **[远程 Orca 服务器](/remote-servers)** —— 在 Mac mini、家庭服务器或云 VM 上保持 Orca 运行，从笔记本或[手机](/mobile)连接。笔记本睡眠时智能体照常推进。
- **[SSH](/ssh)** —— worktree 跑在任意 SSH 主机上，UI 留在笔记本。
- **[云 VM](/ways-to-run#4-云-vm每工作区环境)** —— 用你已经在用的提供商（Fly、Modal、Vercel Sandbox）给每个 worktree 一个自己的沙箱或 VM。

在那台机器上安装并登录 `git` 与你的智能体 CLI；笔记本上的登录不会带过去。然后从你推送的分支创建 worktree，并告诉智能体从哪里接续——例如："Continue the work on this branch. Read the last commits and the open PR first."

### 迁移你的例程

把每个 Conductor 例程重建为 [Orca 自动化](/cli/automations)，建在你的远程 Orca 服务器上，这样合盖期间也按计划运行。

## 相关页面

- [你的第一个三智能体会话](/first-session)
- [Worktrees](/model/worktrees)
- [智能体会话历史](/agents/session-history)
- [Orca 的运行方式](/ways-to-run)
- [故障排查](/troubleshooting)
