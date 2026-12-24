---
title: "Freshservice 凭据"
---


Freshservice 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Freshservice 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Freshservice](/integrations/builtin/app-nodes/n8n-nodes-base-freshservice/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Freshservice](https://freshservice.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Freshservice 的 API 文档](https://api.freshservice.com/v2/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：获取 API key 的详细说明参见 [Freshservice API 身份验证文档](https://api.freshservice.com/v2/#authentication)。
* 你的 Freshservice **Domain**：使用你的 Freshservice 账户的子域名。它是 URL 的一部分，例如 `https://<subdomain>.freshservice.com`。所以如果你是通过 `https://n8n.freshservice.com` 访问 Freshservice 的，就把 `n8n` 填为你的 **Domain**。

