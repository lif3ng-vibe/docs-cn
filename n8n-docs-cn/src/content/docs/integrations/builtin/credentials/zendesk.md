---
title: "Zendesk 凭据"
---


Zendesk 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Zendesk 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Zendesk](/integrations/builtin/app-nodes/n8n-nodes-base-zendesk/)
* [Zendesk Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-zendesktrigger/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Zendesk](https://zendesk.com/) 账户。
* 若使用 API token 身份验证，请在 Admin Center 的 **Apps and integrations > APIs > Zendesk APIs** 下启用 API 的 token 访问。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Zendesk 的 API 文档](https://developer.zendesk.com/api-reference/)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要：

* 你的 **Subdomain**（子域名）：你的 Zendesk 子域名是 URL 中 `https://` 和 `.zendesk.com` 之间的部分。例如，如果 Zendesk URL 是 `https://n8n-example.zendesk.com/agent/dashboard`，那么子域名就是 `n8n-example`。
* **Email**（邮箱地址）：填入你登录 Zendesk 用的邮箱地址。
* **API Token**：在 **Apps and integrations > APIs > Zendesk API** 中生成 API token。更多信息参见 [API token](https://developer.zendesk.com/api-reference/introduction/security-and-auth/#api-token)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* **Client ID**：创建新的 OAuth client 时生成。
* **Client Secret**：创建新的 OAuth client 时生成。
* 你的 **Subdomain**（子域名）：你的 Zendesk 子域名是 URL 中 `https://` 和 `.zendesk.com` 之间的部分。例如，如果 Zendesk URL 是 `https://n8n-example.zendesk.com/agent/dashboard`，那么子域名就是 `n8n-example`。

创建新的 OAuth client 时，前往 **Apps and integrations > APIs > Zendesk API > OAuth Clients**。

使用以下设置：

* 从 n8n 复制 **OAuth Redirect URL**，填入 OAuth client 的 **Redirect URL**。
* 复制 Zendesk client 的 **Unique identifier**，作为 n8n 的 **Client ID** 填入。
* 从 Zendesk 复制 **Secret**，作为 n8n 的 **Client Secret** 填入。

更多信息参见 [Registering your application with Zendesk](https://support.zendesk.com/hc/en-us/articles/4408845965210-Using-OAuth-authentication-with-your-application#topic_s21_lfs_qk)。
