---
title: "Moonshot 凭据"
---


Moonshot 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Moonshot 的身份验证。

:::note
在 n8n Cloud 上，在支持该功能的节点的凭据字段中选择 **Use Gateway credits**，即可跳过 Moonshot 凭据的设置。详情参见 [Gateway credits](/deploy/use-n8n-cloud/gateway-credits/)。
:::

这些凭据可用于以下节点的身份验证：

* [Moonshot Kimi](/integrations/builtin/app-nodes/n8n-nodes-langchain-moonshot/)
* [Moonshot Kimi Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatmoonshot/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Kimi API Platform 账户](https://platform.kimi.ai/)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Moonshot 的文档](https://platform.kimi.ai/docs/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要一个 [Kimi API Platform](https://platform.kimi.ai/) 账户和一个 API key：

1. 在 [Kimi API Platform 控制台](https://platform.kimi.ai/console/api-keys)中，选择 **API Keys**。
2. 选择 **Create API Key**。
3. 为 API key 输入一个 **name** 和 **project**。
4. 复制 API key，填入你的 n8n 凭据。
