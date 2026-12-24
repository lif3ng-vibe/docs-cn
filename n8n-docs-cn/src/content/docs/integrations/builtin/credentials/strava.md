---
title: "Strava 凭据"
---


Strava 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Strava 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Strava](/integrations/builtin/app-nodes/n8n-nodes-base-strava/)
* [Strava Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-stravatrigger/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Strava](https://strava.com) 账户。
* 在 [**Settings > API**](https://www.strava.com/settings/api) 中创建一个 Strava 应用。更多信息参见 [使用 OAuth2](#using-oauth2)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Strava 的 API 文档](https://developers.strava.com/docs/reference/)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* **Client ID**：[创建 Strava 应用](https://developers.strava.com/docs/getting-started/#account)时生成。
* **Client Secret**：[创建 Strava 应用](https://developers.strava.com/docs/getting-started/#account)时生成。

为你的 Strava 应用使用以下设置：

* 在 n8n 中复制 **OAuth Callback URL**，将其粘贴到 Strava 应用的 **Authorization Callback Domain** 中。
* 从 **Authorization Callback Domain** 中去掉协议部分（`https://` 或 `http://`）和相对路径（`/oauth2/callback` 或 `/rest/oauth2-credential/callback`）。例如，如果 OAuth Redirect URL 原本为 `https://oauth.n8n.cloud/oauth2/callback`，那么 **Authorization Callback Domain** 应填 `oauth.n8n.cloud`。
* 从你的应用中复制 **Client ID** 和 **Client Secret**，添加到 n8n 凭据里。

更多关于 Strava OAuth 流程的信息，参见 [Authentication](https://developers.strava.com/docs/authentication/)。
