---
title: "Gumroad 凭据"
---


Gumroad 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Gumroad 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Gumroad Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-gumroadtrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Gumroad](https://gumroad.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Gumroad 的 API 文档](https://app.gumroad.com/api)。

## 使用 API access token <a id="using-api-access-token"></a>

配置此凭据需要：

* 一个 API **Access Token**：创建一个应用来生成 access token。创建新应用并生成 access token 的详细步骤参见 [Gumroad Create an application for the API 文档](https://gumroad.com/help/article/280-create-application-api)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器连接。
:::

如果你是[自托管 n8n](/deploy/host-n8n/)，则需要：

* 一个 **OAuth Redirect URL**
* 一个 **Client ID**
* 一个 **Client Secret**

获取这些信息的方法是创建一个 Gumroad 应用：

1. 在 Gumroad 中进入 **Settings > Advanced**。详细步骤参见 [Gumroad Create an application for the API 文档](https://gumroad.com/help/article/280-create-application-api)。
2. 从你的 n8n 凭据中复制 **OAuth Redirect URL**，在 Gumroad 创建应用时将其填入 **Redirect URI**。
3. 创建应用。Gumroad 会生成 **Application ID** 和 **Application Secret**。
4. 复制 **Application ID** 并粘贴到 n8n 凭据的 **Client ID** 中。
5. 复制 **Application Secret** 并粘贴到 n8n 凭据的 **Client Secret** 中。
6. 如果需要请求默认 `view_sales` 之外的 scope，请在 n8n 凭据中打开 **Custom Scopes** 并输入所需的 scope。否则保持关闭。
