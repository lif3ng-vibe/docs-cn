---
title: "HighLevel 凭据"
---


HighLevel 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 HighLevel 的身份验证。

这些凭据可用于以下节点的身份验证：

* [HighLevel 节点](/integrations/builtin/app-nodes/n8n-nodes-base-highlevel/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [HighLevel developer](https://marketplace.gohighlevel.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key：配合 API v1 使用
* OAuth2：配合 API v2 使用

:::caution
**功能可用性**

HighLevel 已弃用 API v1.0 且不再维护。新建凭据请使用 OAuth2。
:::

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [HighLevel 的 API 2.0 文档](https://highlevel.stoplight.io/docs/integrations/0443d7d1a4bd0-overview)。

已在使用 API v1.0 的现有集成，参见 [HighLevel 的 API 1.0 文档](https://help.gohighlevel.com/support/solutions/articles/48001060529-highlevel-api)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Key**：获取 API key 的步骤参见 [HighLevel API 1.0 Welcome 文档](https://help.gohighlevel.com/support/solutions/articles/48001060529-highlevel-api)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* 一个 **Client ID**
* 一个 **Client Secret**

生成这两项的方法是在 **My Apps > Create App** 中创建一个应用。使用以下设置：

1. 把 **Distribution Type** 设为 **Sub-Account**。
2. 添加这些 **Scopes**：
   * `locations.readonly`
   * `contacts.readonly`
   * `contacts.write`
   * `opportunities.readonly`
   * `opportunities.write`
   * `users.readonly`
3. 从 n8n 复制 **OAuth Redirect URL**，并作为 **Redirect URL** 添加到你的 HighLevel 应用中。
4. 从 HighLevel 复制 **Client ID** 和 **Client Secret**，并填入你的 n8n 凭据。
5. 把上面添加的相同 scope 以空格分隔填入你的 n8n 凭据。例如：

   `locations.readonly contacts.readonly contacts.write opportunities.readonly opportunities.write users.readonly`

更多细节参见 HighLevel 的 [API Authorization 文档](https://highlevel.stoplight.io/docs/integrations/a04191c0fabf9-authorization)。可用 scope 的更多信息参见 HighLevel 的 [API Scopes 文档](https://highlevel.stoplight.io/docs/integrations/vcctp9t1w8hja-scopes)。
