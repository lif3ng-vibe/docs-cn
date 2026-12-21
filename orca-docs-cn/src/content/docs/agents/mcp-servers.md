---
title: "MCP 服务器"
description: "在 Orca 里一次添加 MCP 服务器、登录一次，那台电脑或服务器上的每个智能体都能用。"
source: "https://orca.dev/docs/agents/mcp-servers"
---

MCP（Model Context Protocol）服务器给智能体额外的工具：事项跟踪器、数据库、最新的库文档。在 Orca 里你只需在 **Settings → MCP servers** 添加一次，该主机上新的智能体会话就能拿到它，不必在每个智能体里重复配置。

> 改动对新会话生效。聊天在它的下一轮拿到改动。已在运行的终端智能体保留启动时的服务器；Orca 会提出把空闲终端就地重启，忙碌的则继续跑到结束。

## 每台主机一份清单

每台运行智能体的电脑或[远程 Orca 服务器](/remote-servers)都有自己的清单。用页面顶部的 host 选择器挑主机。没有服务器的主机会提供 **Copy from** this computer（从此电脑复制）：Orca 把相同的地址与命令加到那边。已保存的值与登录凭据不会被复制，需要在那台主机上重新登录。

要机器可读的清单，在主机上运行 `orca mcp list --json`，或用 `--environment <name>` 选择已配对的主机。每个条目包含服务器名、ID、transport、适用时的来源插件键、智能体排除项，以及显式工作区分配的计数。该命令读取 Orca 的主机配置。应用也可以维护自己的 MCP 设置。

## 添加服务器

**Add a server**（添加服务器）打开一个常用服务器目录（GitHub、Linear、Sentry、Vercel、Notion 等）。选 **Add**；需要登录的服务器会立刻打开你的浏览器。

**Custom server**（自定义服务器）接收目录之外的一切。粘贴以下任意一种：

- 服务器 URL，如 `https://mcp.example.com/mcp`；
- 启动它的命令，如 `npx -y @modelcontextprotocol/server-postgres`；
- 其他工具配置里的 `mcpServers` 块；
- `claude mcp add …` 或 `codex mcp add …` 命令行。

粘贴内容里命名了多个服务器时，Orca 会列出来；不想加的取消勾选，然后选 **Add**。**Edit details**（编辑详情）可手动设置 headers、参数与环境变量。在那里输入的值保持私密：Orca 保存它们，但绝不写进智能体的设置文件。

## 登录一次

对需要登录的服务器，Orca 替所有人登录，每个智能体都用这份登录。登录之前它的行显示 **Needs sign-in**（需要登录）。在服务器页面上，**Signed in**（已登录）旁边的 **⋯** 菜单有 **Sign in again**（重新登录）与 **Sign out**（退出登录）。

## 选择智能体与工作区

点击服务器打开它的页面。

- **Agents（智能体）：** 每个已安装智能体一个开关。每个智能体都会拿到新服务器。
- **Workspaces（工作区）：** 主机上仓库与文件夹的清单，外加 **Workspaces added later**（以后添加的工作区）。取消勾选某个工作区即"除……之外全部"；取消勾选 **Workspaces added later** 即"仅……"。
- **Launch**（命令型服务器）与 **Connection**（Orca 不登录的 URL 型服务器）：就地重命名服务器或编辑详情，然后选 **Save changes**（保存更改，或 **Cancel** 放弃）。
- **Advanced → Share one process across agents**（跨智能体共享一个进程，命令型服务器）：Orca 只运行一份副本，所有智能体连过去。更省内存，但服务器不运行在工作区文件夹内。

Grok、Cursor、Droid 与 Antigravity 终端（`agy`）只读它们自己的 MCP 文件；Antigravity 聊天在启动时拿到你的服务器。第一次为它们之一开启某个服务器时，Orca 会先征求同意才把你的服务器写进那个文件。你自己写在里面的条目保持原样。

## 已在你的智能体里的服务器

**In your agents**（在你的智能体里）列出你在某个智能体自己的设置里配的服务器——如 Claude Code 的 `~/.claude.json` 或 Codex 的 `config.toml`——并跨智能体合并。**Move to Orca**（移入 Orca）把服务器加进 Orca 的清单并从那些智能体的设置里移除，同时备份它改过的每个文件。**⋯** 菜单里的 **Copy to Orca**（复制到 Orca）则保留智能体里的副本，也可以从这里打开每个设置文件。

## 在仓库里与对 Bot

**Settings → Repository → MCP servers** 列出该主机的服务器，每项一个开关，作用于该仓库或文件夹项目。这个开关与服务器页的 Workspaces 清单是同一个选择。**From this repo's files** 下面只读列出仓库自己的 `.mcp.json`（或 `.cursor/mcp.json`）里定义的服务器，附一个打开文件的按钮。

Bot 在其 **Tools** 里打开 **Your MCP servers** 后会拿到主机的服务器（遵循 **Workspaces added later**）。它默认关闭；关掉它会立刻撤销主机服务器访问，而仅该 Bot 拥有的工具保持原样。见 [Bot 连接器](/bots/connectors)。

## 问题

无法工作的服务器会在其行上说明原因（如 **Needs sign-in**、**Command not found**、**Can't reach** 或启动错误），可以在详情页或 **Refresh** 里重新检查。整个智能体也可能被挡住，例如组织的 Claude 设置；服务器页上它的行会写明。

## 相关页面

- [聊天界面](/agents/native-chat)：在结构化聊天里用 `/mcp` 查看与智能体自有服务器并列的 Orca 服务器，并管理可用的登录与连接。
- [设置参考](/settings)
