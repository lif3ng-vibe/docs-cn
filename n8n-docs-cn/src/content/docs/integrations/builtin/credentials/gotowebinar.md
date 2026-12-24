---
title: "GoToWebinar 凭据"
---


GoToWebinar 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 GoToWebinar 的身份验证。

这些凭据可用于以下节点的身份验证：

* [GoToWebinar](/integrations/builtin/app-nodes/n8n-nodes-base-gotowebinar/)

## 前置条件 <a id="prerequisites"></a>

创建一个有 [Developer Center](https://developer.goto.com/) 访问权限的 [GoToWebinar](https://www.goto.com/webinar) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务身份验证的信息，参见 [GoToWebinar 的 API 文档](https://developer.goto.com/GoToWebinarV2)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* 一个 **Client ID**：创建 OAuth 客户端后即可获得
* 一个 **Client Secret**：创建 OAuth 客户端后即可获得

创建 OAuth 客户端的详细步骤参见 [Create an OAuth client 文档](https://developer.goto.com/guides/Get%20Started/02_HOW_createClient/)。把 n8n 中的 **OAuth Callback URL** 复制出来，用作 OAuth 客户端里的 **Redirect URI**。客户端设置完成后即可获得 Client ID 和 Client secret。
