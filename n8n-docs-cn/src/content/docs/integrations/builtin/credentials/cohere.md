---
title: "Cohere 凭据"
---


Cohere 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Cohere 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmcohere/)
* [Cohere Chat](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatcohere/)
* [Reranker Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-rerankercohere/)
* [Embeddings Cohere](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingscohere/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Cohere 账户](https://cohere.com/)。

你的账户需要具有以下访问权限：

* Trial API：需要 User 或 Owner 权限。
* Production API：需要 Owner 权限。

更多信息参见 [Cohere Teams and Roles 文档](https://docs.cohere.com/reference/teams-and-roles)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Cohere 的文档](https://docs.cohere.com/reference/about)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：要生成 Cohere API key，前往 [Cohere 仪表板的 API Keys 部分](https://dashboard.cohere.com/api-keys)。
