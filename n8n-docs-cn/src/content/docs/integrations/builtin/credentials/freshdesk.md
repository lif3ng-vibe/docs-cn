---
title: "Freshdesk 凭据"
---


Freshdesk 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Freshdesk 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Freshdesk](/integrations/builtin/app-nodes/n8n-nodes-base-freshdesk/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Freshdesk](https://freshdesk.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Freshdesk 的 API 文档](https://developers.freshdesk.com/api/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：获取 API key 的详细说明参见 [Freshdesk API 身份验证文档](https://developers.freshdesk.com/api/#authentication)。
* 一个 Freshdesk **Domain**：使用你的 Freshdesk 账户的子域名。它是 URL 的一部分，例如 `https://<subdomain>.freshdesk.com`。所以如果你是通过 `https://n8n.freshdesk.com` 访问 Freshdesk 的，就把 `n8n` 填为你的 **Domain**。

