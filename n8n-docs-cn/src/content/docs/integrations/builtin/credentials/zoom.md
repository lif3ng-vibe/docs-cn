---
title: "Zoom 凭据"
---


Zoom 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Zoom 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Zoom](/integrations/builtin/app-nodes/n8n-nodes-base-zoom/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Zoom](https://zoom.us/) 账户。你的账户必须具备以下权限之一：

* Account owner（账户所有者）
* Account admin（账户管理员）
* Zoom for developers 角色

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API JWT token
* OAuth2

:::caution
**功能可用性**

Zoom 已于 2023 年 6 月移除对 JWT access token 的支持。所有新建凭据都必须使用 OAuth2。
:::

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Zoom 的 API 文档](https://developers.zoom.us/docs/api/)。

## 使用 API JWT token <a id="using-api-jwt-token"></a>

这种身份验证方式已被 Zoom 完全弃用。不要用它创建新凭据。

配置此凭据需要：

* **JWT token**：要创建 JWT token，需在 [Zoom App Marketplace](https://marketplace.zoom.us/) 中创建一个新的 JWT 应用。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* **Client ID**：在 Zoom App Marketplace 上创建 OAuth 应用时生成。
* **Client Secret**：创建 OAuth 应用时生成。

生成 **Client ID** 和 **Client Secret** 的方法是[创建一个 OAuth 应用](https://developers.zoom.us/docs/integrations/create/)。

为你的 OAuth 应用使用以下设置：

* **Select how the app is managed** 选择 **User-managed app**。
* 从 n8n 复制 **OAuth Callback URL**，在 Zoom 中填入为 **OAuth Redirect URL**。
* 如果你的 n8n 凭据显示了一个 **Whitelist URL**，也要把该 URL 填入为 **OAuth Redirect URL**。
* 为你计划使用的 scope 填入 **Scopes**。要使用 [Zoom](/integrations/builtin/app-nodes/n8n-nodes-base-zoom/) 节点的全部功能，请选择：
  * `meeting:read`
  * `meeting:write`
  * 会议 scope 的更多信息参见 [OAuth scopes | Meeting scopes](https://developers.zoom.us/docs/integrations/oauth-scopes/#meeting-scopes)。
* 复制 Zoom 应用中提供的 **Client ID** 和 **Client Secret**，填入你的 n8n 凭据。
