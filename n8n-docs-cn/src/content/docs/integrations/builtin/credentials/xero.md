---
title: "Xero 凭据"
---


Xero 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Xero 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Xero](/integrations/builtin/app-nodes/n8n-nodes-base-xero/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Xero](https://www.xero.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Zero 的 API 文档](https://developer.xero.com/documentation/api/accounting/overview)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* **Client ID**：为自定义连接创建新应用时生成。
* **Client Secret**：为自定义连接创建新应用时生成。

生成 Client ID 和 Client Secret 的方法是，在你的 Xero 开发者门户 [**My Apps**](https://developer.xero.com/app/manage) 中[创建一个 OAuth2 custom connection 应用](https://developer.xero.com/documentation/guides/oauth2/custom-connections/)。

为你的应用使用以下设置：

:::note
**Xero App Name**

Xero 不支持在 Xero Developer Centre 中创建名称包含 `n8n` 的应用实例。
:::

* **Integration Type** 选择 **Web app**。
* **Company or Application URL** 填入你的 n8n 服务器或反向代理地址的 URL。例如对 cloud 用户而言，它是：`https://your-username.app.n8n.cloud/`。
* 从 n8n 复制 **OAuth Redirect URL**，在你的应用中添加为 **OAuth 2.0 redirect URI**。
* 为你的应用选择合适的 **scope**。更多信息参见 [OAuth2 Scopes](https://developer.xero.com/documentation/guides/oauth2/scopes/)。
  * 要使用 [Xero](/integrations/builtin/app-nodes/n8n-nodes-base-xero/) 节点的全部功能，请添加 `accounting.contacts` 和 `accounting.transactions` scope。

更多信息参见 Xero 的 [OAuth Custom Connections](https://developer.xero.com/documentation/guides/oauth2/custom-connections) 文档。
