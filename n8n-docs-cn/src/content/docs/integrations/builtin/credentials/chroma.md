---
title: "Chroma 凭据"
---


Chroma 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Chroma 的身份验证。

这些凭据可用于以下节点的身份验证：

* Chroma Vector Store

## 前置条件 <a id="prerequisites"></a>

创建并运行一个 [Chroma](https://www.trychroma.com/home) 实例。更多信息参见 [Running Chroma in Client-Server Mode](https://docs.trychroma.com/docs/run-chroma/client-server)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key
* Instance URL

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Chroma 的文档](https://docs.trychroma.com/docs/overview/getting-started)。使用云实例参见 [Chroma Cloud](https://docs.trychroma.com/cloud/getting-started)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要一个 [Chroma](https://www.trychroma.com/) 账户。此外还需要：

* 一个 **API Key**
* 你的 **Tenant ID**
* 你的 **Database Name**

设置步骤：

1. 前往 **Cloud Dashboard**。
2. 创建一个 **Database**
3. 点击你要访问的数据库的 **Settings**。
4. 点击 **Create API key and copy code**
5. 将 **API Key**、**Tenant ID** 和 **Database Name** 填入 n8n 凭据

## 使用 Instance URL <a id="using-instance-url"></a>

要配置此凭据，你需要：

* **Base URL**：你的 Chroma 实例的 base URL。默认值为 `http://localhost:8000`
