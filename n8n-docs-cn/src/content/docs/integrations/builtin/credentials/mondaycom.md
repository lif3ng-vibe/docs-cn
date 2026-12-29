---
title: "monday.com 凭据"
---


monday.com 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 monday.com 的身份验证。

这些凭据可用于以下节点的身份验证：

* [monday.com](/integrations/builtin/app-nodes/n8n-nodes-base-mondaycom/)

:::note
**最低版本要求**

monday.com 节点要求 n8n 1.22.6。
:::

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务身份验证的信息，参见 [monday.com 的 API 文档](https://developer.monday.com/api-reference/docs/basics)。

## 使用 API token <a id="using-api-token"></a>

要配置此凭据，你需要一个 [monday.com](https://monday.com/) 账户，以及：

* 一个 API **Token V2**

获取 token 的步骤：

1. 在 monday.com 账户中，点击右上角的头像。
2. 选择 **Developers**，开发者中心会在新标签页中打开。
3. 在开发者中心中，选择 **My Access Tokens > Show**。
4. 复制你的个人 token，填入 n8n 凭据的 **Token V2**。

更多信息参见 [monday.com API Authentication](https://developer.monday.com/api-reference/docs/authentication)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要一个 [monday.com](https://monday.com/) 账户，以及：

* 一个 **Client ID**
* 一个 **Client Secret**

要生成这两个字段，注册一个新的 monday.com 应用：

1. 在 monday.com 账户中，点击右上角的头像。
2. 选择 **Developers**，开发者中心会在新标签页中打开。
3. 在开发者中心中，选择 **Build app**，应用详情会打开。
4. 为应用输入一个 **Name**，例如 `n8n integration`。
5. 复制 **Client ID**，填入你的 n8n 凭据。
6. **Show** 出 **Client Secret**，复制并填入你的 n8n 凭据。
7. 在左侧菜单中，选择 **OAuth**。
8. 在 **Scopes** 中，选择 `boards:write` 和 `boards:read`。
9. 选择 **Save Scopes**。
10. 选择 **Redirect URLs** 标签页。
11. 复制 n8n 的 **OAuth Redirect URL**，填入 **Redirect URL**。
12. 在 monday.com 中**保存**更改。
13. 在 n8n 中选择 **Connect my account**，完成设置。

创建应用的更多信息参见 [Create an app](https://developer.monday.com/apps/docs/create-an-app)。

可用 scope 及 Redirect URL 设置的更多信息参见 [OAuth and permissions](https://developer.monday.com/apps/docs/oauth)。
