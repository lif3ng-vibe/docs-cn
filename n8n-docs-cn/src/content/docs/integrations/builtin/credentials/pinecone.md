---
title: "Pinecone 凭据"
---


Pinecone 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Pinecone 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Pinecone Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstorepinecone/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Pinecone 的文档](https://docs.pinecone.io/reference/api/introduction)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要一个 [Pinecone](https://www.pinecone.io/) 账户，以及：

* 一个 **API Key**

获取 API key 的步骤：

1. 打开你的 [Pinecone console](https://app.pinecone.io/organizations/-/projects)。
2. 选择要为其创建 API key 的项目。还没有项目的话先创建一个。更多信息参见 Pinecone 的 [Quickstart](https://docs.pinecone.io/guides/get-started/quickstart)。
3. 前往 **API Keys**。
4. 复制那里显示的 API Key，填入你的 n8n 凭据。

更多信息参见 Pinecone API 的 [Authentication 文档](https://docs.pinecone.io/guides/get-started/authentication)。
