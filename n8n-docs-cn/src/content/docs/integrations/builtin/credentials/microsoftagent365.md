---
title: "Microsoft Agent 365 凭据"
---


Microsoft Agent 365 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Microsoft Agent 365 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Microsoft Agent 365 Trigger](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-microsoftagent365trigger/)

## 前置条件 <a id="prerequisites"></a>

* 加入 [Microsoft Frontier 预览计划](https://adoption.microsoft.com/copilot/frontier-program/)。触发器需要使用一个智能体用户账户来接收通知，Microsoft 要求该账户完成此注册。详情参见 [Microsoft 快速开始](https://learn.microsoft.com/en-us/microsoft-agent-365/developer/get-started)。
* 一个 [Microsoft Azure](https://azure.microsoft.com/) 账户
* 一个通过 Agent 365 CLI 创建的 Agent 365 蓝图（blueprint）

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2 (App Registration)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Microsoft Agent 365 开发者文档](https://learn.microsoft.com/en-us/microsoft-agent-365/developer/)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要：

* **Tenant ID**：你的 Microsoft Entra 租户 ID
* **Client ID**：Azure 应用注册中的 Application (client) ID
* **Client Secret**：为应用注册生成的客户端机密

设置此凭据的步骤：

1. 在 [Microsoft Entra ID](https://entra.microsoft.com/#home) 中找到你的 Tenant ID，将其复制到 n8n 中作为 **Tenant ID**。
2. 打开 [Microsoft 应用注册门户](https://aka.ms/appregistrations)，按照 Microsoft Agent 365 的[自定义客户端应用注册指南](https://learn.microsoft.com/en-us/microsoft-agent-365/developer/custom-client-app-registration)操作。自定义客户端应用创建完成后，将其 Application (client) ID 复制到 n8n 中作为 **Client ID**。
3. 按照[凭据指南](https://learn.microsoft.com/en-us/entra/identity-platform/how-to-add-credentials?tabs=client-secret)生成客户端机密，复制 **Value** 列中的 **Secret** 值，粘贴到 n8n 中作为 **Client Secret**。

:::note
**传入请求验证**

Microsoft Agent 365 Trigger 节点还会使用你的 **Client ID** 验证传入的 Webhook 请求，因此它必须与你智能体的应用注册的 application (client) ID 一致。参见 [Webhook 身份验证](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-microsoftagent365trigger/#webhook-authentication)。
:::

建议使用 [Agent 365 CLI](https://learn.microsoft.com/en-us/microsoft-agent-365/developer/agent-365-cli) 来创建智能体的蓝图（blueprint）与清单（manifest）。
