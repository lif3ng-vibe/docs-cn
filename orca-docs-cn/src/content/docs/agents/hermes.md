---
title: "Hermes Agent 配置"
description: "安装 Hermes Agent，登录它，并在 Orca 的聊天视图里使用它，含权限模式、网关与已知限制。"
source: "https://orca.dev/docs/agents/hermes"
---

Orca 在终端或其[聊天视图](/agents/native-chat)里运行 [Hermes Agent](https://hermes-agent.nousresearch.com/docs/)。聊天通过 `hermes acp`（Hermes 的 Agent Client Protocol 服务器）与 Hermes 通信，需要 Hermes 0.23.0 或更高版本。

## 安装并登录

在运行工作区的机器上安装 Hermes：

```sh
curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash
```

安装器把 `hermes` 命令放进 `~/.local/bin`（Windows 上在 `%LOCALAPPDATA%\hermes` 的 `bin` 文件夹）。即使该文件夹不在你的 `PATH` 里，Orca 也会在那里找。

然后选择一个模型提供方并登录它：

```sh
hermes model
```

在 Hermes 还没有提供方时启动的聊天会显示一张 **Sign in**（登录）卡片，运行同一条命令。不想启动聊天就想检查安装，可以运行 `hermes acp --version` 与 `hermes acp --check`。

## 在聊天里使用

打开 **Settings → Agents**，在 **Hermes** 一行选择 **Chat**，让新的 Hermes 标签页以聊天打开；或从 New Tab 菜单选 **Hermes → Launch chat**。

模型与推理力度选择器列出 Hermes 为其当前提供方报告的选项。自定义 OpenAI 兼容端点只列出它配置的那一个模型。

权限模式映射到 Hermes 自己的审批设置：

| Orca 模式 | Hermes 的行为 |
| --- | --- |
| Ask for approval | 每次文件编辑前询问，且在其审批规则标记的命令前询问。 |
| Accept edits | 允许工作区与临时文件夹内的编辑；敏感路径与被标记的命令仍会询问。 |
| Full access | 允许文件编辑，Hermes 仍发出的每个请求由 Orca 批准。 |

哪些命令需要审批是 Hermes 的 profile 设置（`config.yaml` 里的 `approvals.mode`），不是每聊天设置。Orca 绝不会带 `--yolo` 启动 Hermes，所以把聊天切回 **Ask for approval** 后它会重新询问。

**/compact** 运行 Hermes 的 `/compress`，**/clear** 开启新对话。Hermes 的其他斜杠命令出现在输入框的命令菜单里，`/reset` 除外——它会把聊天记录下的对话清空。

## Hermes 网关

Hermes 在一个 per-profile 的网关进程里运行对话及其工具。第一个 `hermes acp` 启动它，最后一个客户端离开后它还会运行约十分钟。这带来几件事：

- 网关停止后的第一个聊天可能要一分钟才起得来。
- 工具以启动网关的那个进程的环境运行，所以你加到 Hermes 行 **Environment** 里的变量要等网关重启才到达工具。用 `hermes gateway stop` 停掉它。
- 关闭聊天或按 Stop 会在网关里取消它那一轮。
- 一个网关服务该 profile 上的所有聊天，所以 Orca 的 Hermes 插件会在工具启动时把所属聊天的 Orca 身份交给它。Hermes 工具里的 `orca` 命令因此以运行它的聊天或 Bot 的身份生效：编排、`orca bot`、`orca slack` 与 Bot 的 Google 权限都与其他聊天里一样。这需要 Hermes 0.23.1 或更高版本，并打开 Orca 为 Hermes 准备的 agent status hooks。钩子写入 Hermes home 与它运行的 profile（`hermes profile use`）；切换 profile 后，重启 Orca 或把钩子关掉再打开，让新 profile 拿到它们。Orca 更新插件时已在运行的网关，在 `hermes gateway stop` 之后会接上新插件。

## 远程主机

在运行工作区的机器上安装并登录 Hermes，例如[远程 Orca 服务器](/remote-servers)。SSH 工作区不支持聊天。

## 已知限制

- Hermes 不经 ACP 提供它的提问工具，所以在聊天里不能出多选题。
- `delegate_task` 子智能体在后台运行并在之后某一轮回报；聊天里显示的是这次调用，不是子智能体卡片。
- 会话历史尚未列出 Hermes 0.23 的会话，因此已关闭的 Hermes 聊天无法从那里重新打开。
