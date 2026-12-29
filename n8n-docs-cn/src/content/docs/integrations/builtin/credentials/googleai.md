---
title: "Google Gemini(PaLM) 凭据"
---


Google Gemini(PaLM) 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Google Gemini AI 节点的身份验证。

:::note
在 n8n Cloud 上，你可以在支持该功能的节点的凭据字段中选择 **Use Gateway credits**，跳过 Google Gemini 凭据的设置。详情参见 [Gateway credits](/deploy/use-n8n-cloud/gateway-credits/)。
:::

这些凭据可用于以下节点的身份验证：

* [Embeddings Google Gemini](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsgooglegemini/)
* [Google Gemini](/integrations/builtin/app-nodes/n8n-nodes-langchain-googlegemini/)
* [Google Gemini Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatgooglegemini/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Google Cloud](https://cloud.google.com/) 账户。
* 创建一个 [Google Cloud Platform 项目](https://developers.google.com/workspace/marketplace/create-gcp-project)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Gemini(PaLM) API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Google 的 Gemini API 文档](https://ai.google.dev/gemini-api/docs)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 Gemini(PaLM) API key <a id="using-geminipalm-api-key"></a>

要配置此凭据，你需要：

* API **Host** URL：PaLM 和 Gemini 都使用默认的 `https://generativelanguage.googleapis.com`。
* 一个 **API Key**：在 [Google AI Studio](https://aistudio.google.com/apikey) 中创建一个 key。

:::caution
**不支持自定义 host**

相关节点尚不支持为 API host 配置自定义 host 或代理，必须使用 `https://generativelanguage.googleapis.com`。
:::

创建 API key 的步骤：

1. 前往 Google AI Studio 的 API Key 页面：<https://aistudio.google.com/apikey>。
2. 选择 **Create API Key**。
3. 你可以选择 **Create API key in new project**，也可以搜索一个现有的 Google Cloud 项目选择 **Create API key in existing project**。
4. 复制生成的 API key，填入你的 n8n 凭据。

