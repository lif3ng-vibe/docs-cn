---
title: "用 AI 构建"
description: "AI 编程智能体将 n8n 工作流编写为代码所需的一切：MCP 构建工具、文档服务器、Markdown 访问方式，以及推荐的使用顺序。"
---


AI 编程智能体为你的 n8n 实例编写 [Workflow SDK](/connect/workflow-sdk/) 代码所需的一切：MCP 构建工具、文档服务器、Markdown 访问方式，以及推荐的使用顺序。

本页列出了 AI 编程智能体为你的 n8n 实例编写 Workflow SDK 代码所需的内容，以及使用它们的顺序。把你的智能体指向本页，或将表格粘贴进它的指令中。

## 需要连接什么

| 资源                      | 位置                                                                                                     | 用途                                                                                                                                          |
| ----------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| n8n MCP 服务器              | 你的实例，见[连接 n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)                        | 下文的构建工具，以及在实例上进行工作流、执行和凭据管理                                                 |
| GitBook 文档 MCP 服务器   | `https://docs.n8n.io/~gitbook/mcp`                                                                       | 搜索和阅读 n8n 文档，见[连接 n8n 文档 MCP 服务器](/connect/connect-to-n8n-docs-mcp-server/) |
| Kapa.ai 文档 MCP 服务器   | `https://n8n.mcp.kapa.ai`                                                                                | 文档本身回答不了的问题：论坛帖子和博客文章                                                                   |
| Markdown 格式文档          | 在任意文档 URL 后追加 `.md`，或获取 `https://docs.n8n.io/llms.txt` 索引                        | 不经 HTML 直接阅读页面                                                                                    |
| n8n CLI 技能              | `n8n-cli skill install --global`，见 [n8n CLI](/connect/n8n-cli/)                  | 用 JSON 在终端管理工作流，无需 MCP 服务器                                                                       |

SDK 本身作为 `@n8n/workflow-sdk` 包随 n8n 一起提供。你的智能体无需安装它。

## 构建工具

:::note
**功能可用性**

Workflow SDK 构建工具自 n8n 2.12.0 起可用。部分工具需要更高版本，表格中已列出。
:::

n8n MCP 服务器上的这些工具可以读写 Workflow SDK 代码。参数和输出见 [MCP 服务器工具参考](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/#workflow-builder)。

| 工具                            | 返回内容                                                                                                                                                     |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `get_workflow_sdk_reference`  | SDK 参考：如何声明和连接节点、表达式，以及工作流代码必须遵循的规则。请最先调用它。                                                               |
| `get_workflow_best_practices` | 针对某一种工作流技术的指南，例如 `chatbot` 或 `data_extraction`。传 `list` 可查看可用技术。自 n8n 2.26.0 起可用。                       |
| `search_nodes`                | 从服务名称或任务出发，返回节点 id 以及该节点所需的 resource 或 operation 取值。                                                                       |
| `get_node_types`              | 你计划使用的节点的 TypeScript 类型定义，包含其参数。                                                                                         |
| `explore_node_resources`      | 节点的实时选项，例如某个 Slack 凭据能看到哪些频道。自 n8n 2.27.0 起可用。                                                                       |
| `validate_node_config`        | 根据其 schema 检查单个节点配置。自 n8n 2.25.1 起可用。                                                                                                 |
| `validate_workflow`           | 检查整个文件。代码无效时返回错误和一条提示。                                                                                             |
| `create_workflow_from_code`   | 校验代码，将其保存为新工作流，并返回其 URL。                                                                                             |
| `update_workflow`             | 对现有工作流应用一批有序的部分变更，例如 `addNode`、`updateNodeParameters` 或 `addConnection`。它不接受新文件。                             |

## 有效的顺序

跳过参考资料的智能体会猜测语法，并在校验错误上打转。给你的智能体这个顺序：

1. 调用一次 `get_workflow_sdk_reference`，不带 `section`。
2. 当适用且实例运行 n8n 2.26.0 或更高版本时，针对相应技术调用 `get_workflow_best_practices`。
3. 对工作流需要的每个节点，先调用 `search_nodes`，再调用 `get_node_types`。
4. 编写文件。先声明节点，最后组装工作流，只写一个 `export default`。
5. 对于新工作流，调用 `create_workflow_from_code`。如果代码解析失败，按 `hint` 修复后再次调用。如果响应中有 `warnings` 或 `skippedGroups`，用 `update_workflow` 修复它们。
6. 对于现有工作流，用 `operations` 数组调用 `update_workflow`。
7. 运行一次工作流，并用 `get_workflow_execution` 读取执行结果，然后再报告成功。

:::caution
`create_workflow_from_code` 会保存工作流，但不会发布它。在触发器能够触发之前，请先在编辑器中发布工作流，或调用 `publish_workflow`。
:::

## 起步提示词

把下面的内容粘贴给你的智能体，并修改最后一句：

```
You build n8n workflows as Workflow SDK code through the n8n MCP server.
Before writing code, call get_workflow_sdk_reference once, without a section.
For each node, call search_nodes and get_node_types to get the exact type id, version, and parameter names.
Write one file with export default workflow(...). Call create_workflow_from_code.
If it returns an error, fix the code and call it again. Then return the workflow URL.
Task: build a workflow that ...
```

## 相关资源

* [Workflow SDK](/connect/workflow-sdk/)
* [快速开始](/connect/workflow-sdk/quickstart/)
* [MCP 客户端连接示例](/connect/connect-to-n8n-mcp-server/mcp-client-examples/)
* [连接 n8n 文档 MCP 服务器](/connect/connect-to-n8n-docs-mcp-server/)
