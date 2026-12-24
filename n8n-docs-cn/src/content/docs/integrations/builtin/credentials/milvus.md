---
title: "Milvus 凭据"
---


Milvus 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Milvus 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Milvus Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoremilvus/)

## 前置条件 <a id="prerequisites"></a>

创建并运行一个 [Milvus](https://milvus.io/) 实例。更多信息参见 [Install Milvus](https://milvus.io/docs/install-overview.md)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth

## 相关资源 <a id="related-resources"></a>

更多关于身份验证设置的信息，参见 [Milvus 的 Authentication 文档](https://milvus.io/docs/authenticate.md?tab=docker#Authenticate-User-Access)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 Basic auth <a id="using-basic-auth"></a>

要配置此凭据，你需要：

* **Base URL**：Milvus 实例的基础 URL。默认值为 `http://localhost:19530`。
* **Username**：用于向 Milvus 实例进行身份验证的用户名。默认值为 `root`。
* **Password**：用于向 Milvus 实例进行身份验证的密码。默认值为 `Milvus`。
