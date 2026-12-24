---
title: "Sentry.io 凭据"
---


Sentry.io 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Sentry.io 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Sentry.io](/integrations/builtin/app-nodes/n8n-nodes-base-sentryio/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Sentry.io](https://sentry.io/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token
* OAuth2
* Server API token：用于[自托管的 Sentry](https://develop.sentry.dev/self-hosted/)。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Sentry.io 的 API 文档](https://docs.sentry.io/api/)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要：

* 一个 API **Token**：在 **Account > Settings > User Auth Tokens** 中生成 [**User Auth Token**](https://sentry.io/settings/account/api/auth-tokens/)。更多信息参见 [User Auth Tokens](https://docs.sentry.io/account/auth-tokens/#user-auth-tokens)。

## 使用 OAuth <a id="using-oauth"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你需要从零开始配置 OAuth2，请按以下设置[创建一个集成](https://docs.sentry.io/organization/integrations/integration-platform/#creating-an-integration)：

* 复制 n8n 的 **OAuth Callback URL**，将其添加为 **Authorized Redirect URI**。
* 复制 **Client ID** 和 **Client Secret**，填入你的 n8n 凭据。

关于创建集成的更多信息，参见 [Public integrations](https://docs.sentry.io/organization/integrations/integration-platform/public-integration/)。

## 使用 Server API token <a id="using-server-api-token"></a>

配置此凭据需要：

* 一个 API **Token**：在 **Account > Settings > User Auth Tokens** 中生成 [**User Auth Token**](https://sentry.io/settings/account/api/auth-tokens/)。更多信息参见 [User Auth Tokens](https://docs.sentry.io/account/auth-tokens/#user-auth-tokens)。
* 你的自托管 Sentry 实例的 **URL**。
