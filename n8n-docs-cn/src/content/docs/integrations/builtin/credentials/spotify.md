---
title: "Spotify 凭据"
---


Spotify 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Spotify 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Spotify](/integrations/builtin/app-nodes/n8n-nodes-base-spotify/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Spotify 的 Web API 文档](https://developer.spotify.com/documentation/web-api)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你在[自托管](/deploy/host-n8n/) n8n，则需要一个 [Spotify Developer](https://developer.spotify.com/) 账户来创建 Spotify 应用：

1. 打开 [Spotify 开发者控制台](https://developer.spotify.com/dashboard)。
2. 选择 **Create an app**。
3. 输入一个 **App name**，例如 `n8n integration`。
4. 输入 **App description**。
5. 复制 n8n 的 **OAuth Redirect URL**，将其作为 **Redirect URI** 填入你的 Spotify 应用。
6. 勾选同意 Spotify Terms of Service 和 Branding Guidelines 的复选框。
7. 选择 **Create**。此时会打开 **App overview** 页面。
8. 复制 **Client ID**，填入你的 n8n 凭据。
9. 复制 **Client Secret**，填入你的 n8n 凭据。
10. 选择 **Connect my account**，按照屏幕提示完成凭据授权。

更多信息参见 [Spotify Apps](https://developer.spotify.com/documentation/web-api/concepts/apps)。
