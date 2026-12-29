---
title: "QuickBooks 凭据"
---


QuickBooks 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 QuickBooks 的身份验证。

这些凭据可用于以下节点的身份验证：

* [QuickBooks](/integrations/builtin/app-nodes/n8n-nodes-base-quickbooks/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Intuit developer](https://developer.intuit.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Intuit 的 API 文档](https://developer.intuit.com/app/developer/qbo/docs/develop)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* 一个 **Client ID**：创建应用时生成。
* 一个 **Client Secret**：创建应用时生成。
* 一个 **Environment**：选择此凭据访问的是你的 **Production** 还是 **Sandbox** 环境。

要生成 **Client ID** 和 **Client Secret**，请[创建一个应用](https://developer.intuit.com/app/developer/qbo/docs/get-started/start-developing-your-app#create-an-app)。

创建应用时使用以下设置：

* 为应用选择合适的 scopes。更多信息参见 [Learn about scopes](https://developer.intuit.com/app/developer/qbo/docs/learn/scopes)。
* 在应用的 **Development > Keys & OAuth** 部分，把 n8n 的 **OAuth Redirect URL** 填入 **Redirect URI**。
* 从应用的 **Development > Keys & OAuth** 部分复制 **Client ID** 和 **Client Secret**，填入 n8n。更多信息参见 [Get the Client ID and Client Secret for your app](https://developer.intuit.com/app/developer/qbo/docs/get-started/get-client-id-and-client-secret)。

关于整个流程的更多信息，参见 Intuit 的 [Set up OAuth 2.0 文档](https://developer.intuit.com/app/developer/qbo/docs/develop/authentication-and-authorization/oauth-2.0)。

:::note
**环境选择**

如果你从零开始创建新应用，先从 **Sandbox** 环境入手。生产应用必须满足 Intuit 的全部要求。更多信息参见 Intuit 的 [Publish your app 文档](https://developer.intuit.com/app/developer/qbo/docs/go-live/publish-app)。
:::
