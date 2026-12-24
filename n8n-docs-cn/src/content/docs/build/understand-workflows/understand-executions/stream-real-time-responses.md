---
title: "流式返回实时响应"
description: "构建带流式响应的工作流"
---


构建带流式响应的工作流

:::note
**功能可用性**

所有套餐均可用。
:::

流式响应让你可以在 AI Agent 节点生成数据的同时把它发回给用户。这对聊天机器人很有用：答案边生成边展示给用户，带来更好的使用体验。

你可以通过以下任一方式启用流式：

* [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/)
* [Webhook 节点](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/)

两种情况下，都把节点的 **Response Mode** 设为 **Streaming**。

## 为流式配置节点 <a id="configure-nodes-for-streaming"></a>

要流式传输数据，你需要在工作流里添加支持流式输出的节点。并非所有节点都支持该功能。

1. 选择一个支持流式的节点，例如：
   * [AI agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)
   * [Respond to Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-respondtowebhook/)
2. 你可以在这些节点的选项中关闭流式。默认情况下，只要所执行的触发器的 `Response Mode` 设为 `Streaming response`，它们就会流式传输数据。

## 重要信息 <a id="important-information"></a>

配置流式响应时请注意以下细节：

* **触发器**：你的触发器节点必须支持流式并已配置流式。否则工作流会按你的响应模式设置来表现。
* **节点配置**：即使触发器已启用流式，你也需要至少一个节点配置为流式传输数据。否则工作流不会发送任何数据。

## 相关资源

* [理解执行](/build/understand-workflows/understand-executions/)
* [手动、部分与生产执行](/build/understand-workflows/understand-executions/types-of-executions/)
* [查看全部执行](/build/understand-workflows/understand-executions/view-all-executions/)
* [查看单个工作流的执行](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)
* [调试并重跑历史执行](/build/understand-workflows/understand-executions/debug-executions/)
* [自定义执行数据](/build/understand-workflows/understand-executions/customize-executions-data/)
* [脏节点](/build/understand-workflows/understand-executions/understand-dirty-nodes/)

