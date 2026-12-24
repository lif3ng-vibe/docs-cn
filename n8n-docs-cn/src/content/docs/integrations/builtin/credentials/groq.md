---
title: "Groq 凭据"
---


Groq 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Groq 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Groq Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatgroq/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Groq](https://groq.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Groq 的文档](https://console.groq.com/docs/quickstart)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Key**

获取 API key 的步骤：

1. 进入 Groq 控制台的 [API Keys](https://console.groq.com/keys) 页面。
2. 选择 **Create API Key**。
3. 为 key 输入一个 **display name**（例如 `n8n integration`），然后选择 **Submit**。
4. 复制该 key 并粘贴到你的 n8n 凭据中。

更多信息参见 [Groq 的 API Keys 文档](https://console.groq.com/docs/quickstart)。

:::note
**Groq API keys**

Groq 把 API key 绑定到组织而非用户。
:::
