---
title: "Figma 凭据"
---


Figma 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Figma 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Figma Trigger (Beta)](/integrations/builtin/trigger-nodes/n8n-nodes-base-figmatrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Figma](https://www.figma.com/) 账户。你需要 admin 或 owner 级别的账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Access token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Figma 的 API 文档](https://www.figma.com/developers/api)。

## 使用 Access token <a id="using-access-token"></a>

要配置此凭据，你需要：

* 一个 Personal **Access Token**（PAT）：生成 Personal **Access Token** 的说明参见 [Figma API Access Tokens 文档](https://www.figma.com/developers/api#access-tokens)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要一个 [Figma](https://www.figma.com/) 账户。

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你是[自托管](/deploy/host-n8n/) n8n，则需要注册一个应用来设置 OAuth：

1. 打开 Figma 的 [developer apps](https://www.figma.com/developers/apps) 页面。
2. 选择 **Create a new app**。
3. 为你的应用输入一个 **Name**，例如 `n8n integration`。
4. 在 n8n 中复制 **OAuth Redirect URL**。
5. 在 Figma 中选择 **Add a callback**，填入你从 n8n 复制的 URL。
6. 保存该应用。
7. 从 Figma 复制 **Client ID**，填入你的 n8n 凭据。
8. 从 Figma 复制 **Client Secret**，填入你的 n8n 凭据。

更多信息参见 [Figma OAuth 文档](https://www.figma.com/developers/api#oauth2)。

## 设置自定义 scope <a id="setting-custom-scopes"></a>

Figma OAuth2 凭据默认使用以下 scope：

* `webhooks:read`
* `webhooks:write`

要为你的凭据选择其他 scope，请开启 **Custom Scopes** 开关并编辑 **Enabled Scopes** 列表。请注意，使用更严格的 scope 时，某些功能可能无法按预期工作。可用 scope 的完整列表参见 [Figma 的 OAuth scopes](https://developers.figma.com/docs/rest-api/scopes/)。

