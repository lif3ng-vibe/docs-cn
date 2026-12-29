---
title: "智能体上下文管理"
description: "为 n8n Assistant、智能体以及已连接的 MCP 客户端提供可复用的上下文，说明你和团队在 n8n 中的构建方式。"
---


为 n8n Assistant、智能体以及已连接的 MCP 客户端提供可复用的上下文，说明你和团队在 n8n 中的构建方式。

智能体上下文管理（agentic context management）让你可以为 n8n 中的 AI 工具提供可复用的上下文，例如你的命名规则和偏好节点，从而不必在每条提示词里重复说明。

:::note
**预览状态**

智能体上下文管理目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它。
:::

## 上下文如何到达 AI 工具

你在**实例设置**（Instance Settings）> **上下文**（Context）中管理上下文。n8n 只存储一次，然后将其传递给每个读取它的 AI 界面：

* **n8n Assistant** 会在你发送每条消息时读取上下文，因此一次修改从你的下一条消息起生效。
* 连接到 [n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)的 **MCP 客户端**通过 MCP 工具读取上下文，每次调用工具时都会读取。
* **智能体**会搜索你添加给它们的集合，因此对某个集合的修改从智能体的下一次运行起生效。

上下文遵循 n8n 的权限体系。每个人只会收到其有权查看的上下文，也只有拥有相应角色的人才能修改对他人生效的上下文。

## 上下文的类型

n8n 支持三种上下文：

* [偏好设置](/build/agentic-context-management/preferences/)：简短的指令，例如"始终连接一个错误工作流"，AI 工具在为你构建工作流和智能体时都会应用这些指令。你可以为自己、为某个项目或为实例上的所有人保存偏好设置。
* [技能](/build/agentic-context-management/skills/)：指令及可选的参考文件，智能体和 n8n Assistant 在执行特定任务时会遵循它们。你可以在多个智能体之间共享同一个技能。你可以在 n8n 中创建技能，也可以从 GitHub 导入。
* [集合](/build/agentic-context-management/collections/)：供项目中的智能体搜索和阅读的文件集合。你只需上传一次文件，再把该集合添加到每个需要它的智能体即可。

## 本节内容

* [偏好设置](/build/agentic-context-management/preferences/)：保存 AI 工具在每次为你构建时都会应用的规则。
* [技能](/build/agentic-context-management/skills/)：为智能体和 n8n Assistant 创建技能，并从 GitHub 导入技能。
* [集合](/build/agentic-context-management/collections/)：创建文件集合并把它们添加到智能体。

## 相关资源

* [构建](/build/readme/)
* [构建工作流的方式](/build/ways-of-building-workflows/)
* [构建并管理智能体](/build/build-and-manage-agents/)
* [集成 AI](/build/integrate-ai/)
* [管理工作流](/build/manage-workflows/)
* [流程逻辑](/build/flow-logic/)
* [处理数据](/build/work-with-data/)
* [在 n8n 中写代码](/build/code-in-n8n/)
* [键盘快捷键](/build/keyboard-shortcuts/)

