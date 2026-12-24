---
title: "OpenAI 凭据"
---


OpenAI 凭据的文档。在 n8n 中使用这些凭据完成 OpenAI 的身份验证。

:::note
在 n8n Cloud 上，在支持该功能的节点的凭据字段中选择 **Use Gateway credits**，即可跳过 OpenAI 凭据的设置。详情参见 [Gateway credits](/deploy/use-n8n-cloud/gateway-credits/)。
:::

这些凭据可用于以下节点的身份验证：

* [OpenAI](/integrations/builtin/app-nodes/n8n-nodes-langchain-openai/)
* [Chat OpenAI](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatopenai/)
* [Embeddings OpenAI](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsopenai/)
* [LM OpenAI](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatopenai/)
* [Custom Model Endpoint](/integrations/builtin/app-nodes/n8n-nodes-langchain-custommodelendpoint/)
* [Custom Endpoint Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatcustomendpoint/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [OpenAI](https://platform.openai.com/signup/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [OpenAI 的 API 文档](https://platform.openai.com/docs/introduction)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**
* 一个 **Organization ID**：属于多个组织时必填；否则留空。

生成 API Key 的步骤：

1. 登录你的 OpenAI 账户，或[创建](https://platform.openai.com/signup/)一个账户。
2. 打开你的 [API keys](https://platform.openai.com/api-keys) 页面。
3. 选择 **Create new secret key** 创建 API key，可以为 key 起个名字（可选）。
4. 复制你的 key，填入 n8n 作为 **API Key**。

更多信息参见 [Developer quickstart 文档](https://platform.openai.com/docs/quickstart)。

查找你的 Organization ID：

1. 前往你的 [Organization Settings](https://platform.openai.com/account/organization) 页面。
2. 复制你的 Organization ID，填入 n8n 作为 **Organization ID**。

更多信息参见 [Setting up your organization](https://platform.openai.com/docs/guides/production-best-practices/setting-up-your-organization)。注意：使用 Organization ID 发起的 API 请求会计入该组织的订阅额度。
