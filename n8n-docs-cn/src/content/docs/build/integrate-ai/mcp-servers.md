---
title: "MCP 服务器"
description: "一键把 AI 智能体连接到 MCP 注册表服务器。"
---


一键把 AI 智能体连接到 MCP 注册表服务器。

n8n 的节点面板内置了一个 [Model Context Protocol（MCP）](https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro)服务器注册表，你可以一键把其中的服务器连接到智能体。选择一个服务器，登录，它的工具就可以供你的智能体使用。

你还可以把注册表中的 MCP 服务器连接到 [n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)。

## 把注册表服务器添加到智能体

1. 在画布上打开 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点的工具面板（点击"Tool +"），或在[构建和管理智能体](/build/build-and-manage-agents/#添加工具)中点击"Add Tool"。
2. 用搜索栏搜索你想连接的服务（例如 Notion 或 Linear），或点击"MCP Servers"分区查看所有可用服务器。
3. 选择该服务器，然后在提示时登录。
4. 通过"Tools to include"选择把该服务器的哪些工具暴露给智能体：全部、选中的列表，或除选中列表之外的全部。

当你从面板登录时，n8n 会自动创建 [MCP 凭据](/integrations/builtin/credentials/mcp/)。

## 查找可用服务器

注册表服务器的列表变化频繁。请在节点面板中浏览当前列表，不要依赖这里的静态清单。

有些服务器需要先在提供商一侧完成设置才能连接，它们有独立的页面。管理员需要添加的 OAuth scope 以及 Genie 所需的智能体设置，请参阅 [Databricks Genie One MCP server](/integrations/builtin/cluster-nodes/sub-nodes/n8n-mcp-registry-databricksgenie/)。对于 Supabase，请按照 [Supabase OAuth2 凭据设置](/integrations/builtin/credentials/supabase/#using-oauth2)操作，包括 Supabase MCP 服务器所需的应用权限。

如果你想要的服务器还不在注册表中，可以使用 [MCP Client Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolmcp/) 节点，用它的连接 URL 和凭据手动连接任意 MCP 服务器。

## 如何在内置工具（节点）与 MCP 服务器之间选择智能体工具

两者都能让智能体访问某个服务。内置工具的控制更精细，因为你可以固定操作，还可以固定参数，让模型只填写你留空的字段。MCP 服务器则给智能体更大的发挥空间，代价是控制力下降，且每次调用的上下文更多。

|                        | 内置工具（n8n 集成）                                                                                                        | MCP 服务器                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **适用场景**           | 你明确知道智能体需要哪个操作，并希望范围严格受限                                                                       | 智能体需要一组操作，或者你事先不确定是哪一个  |
| **范围**              | 单个节点操作，例如发送一条 Slack 消息                                                                                   | 一次连接即可获得服务器暴露的所有工具                   |
| **由你配置**      | 任何你想固定的参数，例如频道、消息类型或消息文本                                                        | 你想允许或排除的工具                                      |
| **由智能体提供** | 只有你[留给模型填写](/build/integrate-ai/ai-examples/use-ai-for-parameters/)的那些字段 | 调用哪个工具（在允许的工具范围内）及其全部参数 |

## 相关资源

* [集成 AI](/build/integrate-ai/)
* [构建自定义 MCP 服务器](/build/integrate-ai/build-custom-mcp-servers/)
* [理解 AI 组件](/build/integrate-ai/understand-ai-components/)
* [n8n 中的 LangChain](/build/integrate-ai/langchain-in-n8n/)
* [测试并改进 AI 工作流](/build/integrate-ai/test-and-improve-ai-workflows/)
* [AI 示例](/build/integrate-ai/ai-examples/)

