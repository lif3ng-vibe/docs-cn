---
title: "Webflow 凭据"
---


Webflow 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Webflow 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Webflow](/integrations/builtin/app-nodes/n8n-nodes-base-webflow/)
* [Webflow Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-webflowtrigger/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Webflow](https://webflow.com/) 账户。
* [创建一个站点](https://developers.webflow.com/data/reference/structure-1#sites)：仅使用 API access token 身份验证时需要。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Webflow 的 API 文档](https://developers.webflow.com/data/reference/rest-introduction)。

## 使用 API access token <a id="using-api-access-token"></a>

配置此凭据需要：

* 站点的 **Access Token**：access token 是站点级别的。前往你站点的 **Site Settings > Apps & integrations > API access**，选择 **Generate API token**。更多信息参见 [Get a Site Token](https://developers.webflow.com/data/v1.0.0/docs/get-a-site-token)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account**，通过浏览器完成连接。
:::

如果你需要从零开始配置 OAuth2，请在你所在的工作区[注册一个应用](https://developers.webflow.com/data/docs/register-an-app)。

为你的应用使用以下设置：

* 从 n8n 复制 **OAuth callback URL**，在你的应用中添加为 **Redirect URI**。
* 创建应用后，复制 **Client ID** 和 **Client Secret**，填入你的 n8n 凭据。
* Webflow Data API V1 已弃用。如果你仍在使用，请开启 **Legacy** 开关；否则保持关闭。

Webflow OAuth web flow 的更多信息参见 [OAuth](https://developers.webflow.com/data/reference/oauth-app)。
