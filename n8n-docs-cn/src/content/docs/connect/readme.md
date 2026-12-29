---
title: "连接"
description: "使用 API、CLI 和 MCP 服务器以编程方式连接 n8n。"
---


使用 API、CLI 和 MCP 服务器以编程方式连接 n8n。

从代码、脚本和 AI 工具连接 n8n。

当你想在编辑器之外使用 n8n 时，请使用本文档。你可以调用公共 API，用 CLI 编写脚本，或连接兼容 MCP 的客户端。

本板块包含 n8n API 指南和参考材料、n8n CLI 参考，以及内置 n8n MCP 服务器的文档。它还涵盖身份验证、连接设置，以及将工具和智能体接入 n8n 的客户端专属说明。

:::note
选择与你的工作方式匹配的接口。每种选项采用不同的访问模型，适合不同的工作。
:::

**n8n API**

通过 HTTP 以编程方式管理 n8n。

最适合：

* 在 n8n 之上构建平台和工具
* 从外部系统触发和监控执行
* 自动化工作流与凭据管理

从 [n8n API](/connect/n8n-api/) 开始。


**n8n CLI**

直接在终端控制 n8n。

最适合：

* 导入和导出工作流
* 在脚本和 CI 流水线中运行执行
* 本地开发与调试

从 [n8n CLI](/connect/n8n-cli/) 开始。


**MCP 服务器**

将 AI 智能体和 MCP 客户端直接连接到你的 n8n 实例。

最适合：

* Claude Code、Claude Desktop、Lovable 及类似工具
* 从 AI 智能体发现和执行工作流
* 通过 MCP 客户端管理工作流

从[连接 n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)开始。


你还可以用 [Workflow SDK](/connect/workflow-sdk/) 把工作流描述为代码。要让 AI 工具搜索文档，可将 MCP 客户端连接到 [n8n 文档 MCP 服务器](/connect/connect-to-n8n-docs-mcp-server/)。要为 n8n 添加自定义集成，可以[创建自己的节点](/connect/create-nodes/)。

## 本板块内容

* [n8n API](/connect/n8n-api/)：使用公共 REST API 以编程方式管理工作流、执行和凭据。
* [n8n CLI](/connect/n8n-cli/)：在终端通过公共 API 与 n8n 交互。
* [Workflow SDK](/connect/workflow-sdk/)：将 n8n 工作流描述为 TypeScript 代码。
* [连接 n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)：连接 MCP 客户端来构建和执行 n8n 工作流。
* [连接 n8n 文档 MCP 服务器](/connect/connect-to-n8n-docs-mcp-server/)：让 AI 工具搜索 n8n 文档并回答问题。
* [创建节点](/connect/create-nodes/)：规划、构建、测试和部署自定义 n8n 节点。
