---
title: "使用 n8n MCP 服务器"
description: "了解从 MCP 客户端构建并运行 n8n 工作流意味着什么。"
---


了解从 MCP 客户端构建并运行 n8n 工作流意味着什么。

模型上下文协议（Model Context Protocol，MCP）是 AI 工具连接其他应用的一种标准方式。n8n 内置了一个 MCP 服务器，因此你可以在自己喜欢的 AI 工具中——比如 Claude、ChatGPT 或某个编程智能体——用语言描述你想要的工作流，它会直接连到你的 n8n 实例，为你构建并运行这个工作流。

本页概述在 n8n 中用 MCP 构建工作流的体验。设置、身份验证和客户端配置请遵循 **Connect** 板块中的 MCP 指南。

:::note
**准备好配置了吗**？ 完整的操作指南在 Connect 板块：

* [连接到 n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)——启用服务器、为客户端完成身份验证、开放工作流。
* [MCP 服务器工具参考](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/)——MCP 客户端可调用的全部工具。
  :::

## 什么是 MCP？

模型上下文协议（MCP）是一个用于把 AI 应用连接到外部系统的开放标准。它定义了两种角色：

* **MCP 服务器**（MCP server）对外提供一组工具和资源。n8n 提供了内置的 MCP 服务器，让 AI 应用可以与 n8n 的工作流和资源交互。
* **MCP 客户端**（MCP client）——例如 Claude Desktop、Claude Code、Codex 或自定义智能体——连接到该服务器，并代表你调用这些工具。

## 在 n8n 中用 MCP 构建意味着什么

把 AI 工具连接到 n8n 的 MCP 服务器后，你的 n8n 实例就成了这个工具可以直接进行构建的地方。你不必再手动把节点拖到画布上并逐一连线，而是用平实的语言向你喜欢的 AI 工具描述你想要的工作流，它会替你在 n8n 中构建出来。

![向 Claude 描述要在 n8n 中构建的工作流](/img/dWRlLnBuZw-build-n8n-workflow-claude.png)

* 根据描述**创建新工作流**，并**编辑现有工作流**（n8n 2.13 及以上）。
* **构建和管理数据表**，在工作流之间存储和复用数据。
* **边做边迭代**：运行并测试你构建的内容、查看结果、继续打磨——全程都在同一段对话中完成，无需切换回编辑器。
* **搜索并运行**你已有权限访问的工作流。
* **遵循你的偏好**：客户端在构建前会读取你保存的[偏好](/build/agentic-context-management/preferences/)，并在你陈述一条长期规则时保存新的偏好（n8n 2.42.0 起，预览版）。

[启用实例级 MCP](/connect/connect-to-n8n-mcp-server/#enabling-mcp-access)，即可开始从 AI 应用构建、测试并运行你的 n8n 工作流。

### 相关的 MCP 功能

实例级 MCP 并不是 n8n 使用 MCP 的唯一方式：

* [**MCP Server Trigger 节点**](/integrations/builtin/core-nodes/n8n-nodes-langchain-mcptrigger/)：构建一个本身就充当 MCP 服务器的工作流，只暴露你在这个工作流内设计的工具。可以用它手工定制一个供其他 AI 应用调用的自定义 MCP 服务器。
* [**MCP Client Tool 节点**](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolmcp/)：反其道而行，让 n8n 工作流充当 MCP 客户端去调用外部 MCP 服务器。

## 了解更多

* [连接到 n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)——配置实例级 MCP 访问、为客户端完成身份验证（OAuth 或 API 密钥）、开放工作流。
* [MCP 客户端连接示例](/connect/connect-to-n8n-mcp-server/mcp-client-examples/)——Lovable、Claude Desktop、Claude Code、Codex、Gemini CLI、Cursor、VS Code、Windsurf 以及 Google ADK 智能体的确切命令与配置。
* [MCP 服务器工具参考](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/)——可用工具及其参数的完整列表。
* [MCP Server Trigger 节点](/integrations/builtin/core-nodes/n8n-nodes-langchain-mcptrigger/)——从单个工作流暴露工具。

## 相关资源

* [构建工作流的方式](/build/ways-of-building-workflows/)
* [使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)
* [使用模板](/build/ways-of-building-workflows/use-templates/)
* [使用 Ask n8n AI](/build/ways-of-building-workflows/use-the-ai-assistant/)
* [使用 Chat Hub](/build/ways-of-building-workflows/chat-hub/)
