---
title: "Qdrant 凭据"
---


Qdrant 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Qdrant 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Qdrant Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoreqdrant/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多信息参见 [Qdrant 的文档](https://qdrant.tech/documentation/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要一个 [Qdrant 集群](https://qdrant.tech/documentation/cloud/create-cluster/)，以及：

* 一个 **API Key**
* 你的 **Qdrant URL**

设置步骤：

1. 前往 [Cloud Dashboard](https://qdrant.to/cloud)。
2. 选择 **Access Management**，显示可用的 API key（或进入 **Cluster detail** 页面的 **API Keys** 部分）。
3. 选择 **Create**。
4. 在下拉框中选择要授权该 key 访问的集群。
5. 选择 **OK**。
6. 复制 API Key，并填入你的 n8n 凭据。
7. 在 **Qdrant URL** 中填入你的 Qdrant 集群 URL。更多信息参见 [Qdrant Web UI](https://qdrant.tech/documentation/interfaces/web-ui/)。

关于创建和使用 API key 的更多信息，参见 [Qdrant 的身份验证文档](https://qdrant.tech/documentation/cloud/authentication/)。
