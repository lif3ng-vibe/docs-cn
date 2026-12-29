---
title: "Microsoft Agent 365 Trigger"
---

了解如何在 n8n 中使用 Microsoft Agent 365 Trigger 节点。参考技术文档，把 Microsoft Agent 365 Trigger 节点集成到你的工作流中。

用 Microsoft Agent 365 Trigger 节点接收来自 Microsoft Agent 365 的消息，并以 AI 智能体能力作出响应。该节点让 n8n 可以充当你的 Agent 365 智能体的后端。

:::note
**凭据**

本节点的身份验证信息参见 [Microsoft Agent 365 凭据文档](/integrations/builtin/credentials/microsoftagent365/)。
:::

## 节点连接点 <a id="node-connectors"></a>

Microsoft Agent 365 Trigger 节点可以连接以下子节点：

* **Model**：连接语言模型（聊天模型子节点）来处理传入消息
* **Memory**：连接记忆（memory）子节点来维持会话上下文。单个 n8n 工作流会支撑 Microsoft 侧的多个 Agent 实例，因此多个用户会与同一个工作流交互。请谨慎选择会话 ID 键，把会话限定在各自的 Agent 实例内，避免会话历史在实例之间串扰。
* **Tool**：连接工具子节点，为智能体增加更多能力

## 节点选项 <a id="node-options"></a>

### Enable Microsoft Work IQ Tools for A365 <a id="enable-microsoft-work-iq-tools-for-a365"></a>

打开此开关，让智能体通过模型上下文协议（MCP）使用 Microsoft 365 工具。默认：关闭。

启用后，选择以下之一：

* **All**：启用所有可用的 Microsoft MCP 工具
* **Selected**：从列表中选择特定工具：
  * Calendar
  * Mail
  * SharePoint
  * Teams
  * Word
  * 以及更多

## Webhook 身份验证 <a id="webhook-authentication"></a>

:::note
**功能可用性**

从 n8n 2.25.7 和 n8n 2.26.2 起，Microsoft Agent 365 Trigger 节点会在运行你的工作流之前验证每个传入请求。节点会检查 Microsoft 随每个请求发送的 Bot Framework 令牌，并确认该令牌是 Microsoft 为你的智能体签发的。节点会拒绝任何没有有效令牌的请求，因此即使别人知道你的 Webhook URL，也无法注入伪造的活动。
:::

此验证使用 [Microsoft Agent 365 凭据](/integrations/builtin/credentials/microsoftagent365/)中的 **Client ID**。Client ID 必须与你的智能体应用注册的应用程序（客户端）ID 一致。如果不一致，节点会拒绝来自 Microsoft 的合法请求。

## 入门 <a id="getting-started"></a>

建议通过以下资源来搭建你的 Agent 365 集成：

1. [Microsoft Agent 365 开发者文档](https://learn.microsoft.com/en-us/microsoft-agent-365/developer/)：用 Microsoft Agent 365 构建智能体的官方文档
2. [Agent 365 CLI 文档](https://learn.microsoft.com/en-us/microsoft-agent-365/developer/agent-365-cli)：在 Azure 上部署和管理 Agent 365 应用的跨平台命令行工具

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Microsoft Agent 365 开发者文档](https://learn.microsoft.com/en-us/microsoft-agent-365/developer/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
