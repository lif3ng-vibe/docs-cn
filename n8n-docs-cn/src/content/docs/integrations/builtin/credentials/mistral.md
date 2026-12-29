---
title: "Mistral Cloud 凭据"
---


Mistral Cloud 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Mistral Cloud 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Mistral AI](/integrations/builtin/app-nodes/n8n-nodes-base-mistralai/)
* [Mistral Cloud](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatmistralcloud/)
* [Embeddings Mistral Cloud](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsmistralcloud/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Mistral](https://mistral.ai/) La Plateforme 账户。
* 必须在 **Workspace >** [**Billing**](https://admin.mistral.ai/organization/billing) 中添加支付信息并激活付款，才能启用 API key。更多信息参见 [Account setup](https://docs.mistral.ai/getting-started/quickstart/#account-setup)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于这些 API 的信息，参见 [Mistral 的 API 文档](https://docs.mistral.ai/api/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**

向 Mistral Cloud 账户添加支付信息后：

1. 登录你的 [Mistral 账户](https://console.mistral.ai/home)。
2. 前往 **API Keys** 页面。
3. 选择 **Create new key**。
4. 复制 API key，填入你的 n8n 凭据。

更多信息参见 [Account setup](https://docs.mistral.ai/getting-started/quickstart/#account-setup)。

:::note
**需要付费账户**

Mistral 要求添加支付信息并激活付款才能使用 API key。更多信息参见上方的[前置条件](#prerequisites)部分。
:::
