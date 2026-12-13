---
title: "多仓库项目与任务文件夹"
description: "把多个 Git 仓库与普通文件夹组成协同的任务文件夹：worktree 对齐、统一的 Source Control 与 PR 汇总。"
source: "https://orca.dev/docs/model/multi-repo-projects"
---

把相关联的仓库与非 Git 文件夹组成一个 **Multi-Repo Project**（多仓库项目），让每个工作区、智能体、终端和 Source Control 面板都同时横跨所有成员。

## 创建多仓库项目

创建多仓库项目有两种方式：

1. **添加一个含嵌套仓库的父文件夹**——选择 **Add project**，选中一个非 Git 的父文件夹（例如 `~/code/acme-platform`，里面含 `api/`、`web/`、`infra/` 和 `AGENTS.md`、`docker-compose.yml` 这类散文件）。Orca 扫描其中的嵌套 Git 仓库（包括被根 `.gitignore` 忽略的顶层子仓库），并创建一个锚定到该父文件夹的 **Multi-Repo Project**。
2. **向已有项目添加成员**——打开 **Project Settings → Repositories & folders**，点 **Add** 来关联已有仓库、从磁盘添加仓库或普通文件夹，或对文件夹锚点重新扫描以纳入新克隆的仓库。

## 协同 worktree（任务文件夹）

在 Multi-Repo Project 里新建工作区时，Orca 会生成一个 **Task Folder**（任务文件夹），为每个 Git 成员在同一分支上建立隔离的 Git worktree：

- **以普通文件夹为根的项目**会新建一个任务目录（如 `checkout-flow/`），内含各成员对齐的 worktree（`checkout-flow/api`、`checkout-flow/web`、`checkout-flow/infra`），并把父文件夹里的散文件（`AGENTS.md`、`docker-compose.yml` 等）以符号链接引入，不复制也不改动父文件夹里的原文件。
- **以 Git 仓库为根的项目**会创建锚点 worktree，加每个额外 Git 成员的伴生 worktree，以及非 Git 文件夹成员的符号链接。
- 智能体与终端在共享的任务根目录打开，因此一个会话内可以读写、搜索、编辑所有成员仓库。
- 删除工作区会干净地移除所有成员 worktree 与符号链接（并在安全时修剪 Orca 创建的分支），不触碰父文件夹里的原文件。

## 各成员的远程与基准分支

多仓库项目里的不同仓库往往跟踪不同的远程或默认分支（如 `origin/main`、`upstream/develop` 或 `origin/master`）。

- **项目默认值：** 在 **Project Settings → Repositories & folders** 里，在每个 Git 成员卡片上设置可选的 **Remote**（默认 `origin`）与 **Base branch**。
- **按工作区覆盖：** 在 **New workspace** 弹窗里展开 **Member base branches**，创建前为任一成员单独覆盖起始分支。

## 统一 Source Control 与 PR 汇总

对任何一个本地多仓库 Task Folder，右侧边栏的 **Source Control** 面板同时显示所有成员仓库：

- 在 **All repos** 之间过滤，或聚焦某个成员仓库。
- 查看内联 diff，把特定仓库排除出批量操作，或逐个/批量提交与推送。
- 用 Source Control 栏里的 **PR rollup 徽标**（`2/3 PRs`）查看所有成员分支聚合的 CI 检查状态（通过、运行中、失败），直接打开任一 PR，或对还没有 PR 的成员点 **Create PR**。

## MCP 服务器与密钥

多仓库项目继承 **Settings → MCP servers** 里为 **All workspaces** 配置的全局 MCP 服务器。打开 **Project Settings → MCP servers** 查看哪些全局服务器是 **Inherited**（继承），为本项目覆盖单个服务器（**Off here** / **Project override**），或直接跳到 **Manage global**。

在 [**Project Settings → Secrets & environment**](/model/secrets-and-environment) 里配置的项目级环境变量与绑定主机的密钥，会注入项目工作区内启动的每个终端、智能体与钩子。

## 升级文件夹扫描的项目分组

由扫描父文件夹生成的既有侧边栏分组，可以通过分组菜单的 **Upgrade to Multi-Repo Project** 升级为 Multi-Repo Project——保留已打开的工作区标签、diff 评论、钩子信任与工作区血缘；而普通的可视化侧边栏文件夹仍是不相关项目的轻量分组。
