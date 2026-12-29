---
title: "MiniMax 凭据"
---


MiniMax 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 MiniMax 的身份验证。

:::note
在 n8n Cloud 上，在支持该功能的节点的凭据字段中选择 **Use Gateway credits**，即可跳过 MiniMax 凭据的设置。详情参见 [Gateway credits](/deploy/use-n8n-cloud/gateway-credits/)。
:::

这些凭据可用于以下节点的身份验证：

* [MiniMax](/integrations/builtin/app-nodes/n8n-nodes-langchain-minimax/)
* [MiniMax Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatminimax/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [MiniMax](https://platform.minimax.io/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [MiniMax 的 API 文档](https://platform.minimax.io/docs/guides/models-intro)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **Region**：根据你的 MiniMax 账户选择 **International** 或 **China**。
* 一个 **API Key**

获取 API key 的步骤：

1. 登录你的 [MiniMax 账户](https://platform.minimax.io/)。
2. 前往 **Account** > **API Keys**。
3. 选择 **Create API Key**。
4. 复制密钥，填入你的 n8n 凭据。
