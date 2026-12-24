---
title: "Medium 凭据"
---


Medium 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Medium 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Medium](/integrations/builtin/app-nodes/n8n-nodes-base-medium/)

:::caution
**Medium API 已不再受支持**

Medium 已停止支持 Medium API。这些凭据仍会出现在 n8n 中，但无法再用它们配置新的集成。
:::

## 前置条件 <a id="prerequisites"></a>

* 在 [Medium](https://www.medium.com/) 上创建账户。
* OAuth2 需发邮件至 <yourfriends@medium.com> 申请凭据访问权限。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Medium 的 API 文档](https://github.com/Medium/medium-api-docs)。

## 使用 API access token <a id="using-api-access-token"></a>

配置此凭据需要：

* 一个 API **Access Token**：在 **Settings >** [**Security and apps**](https://medium.com/me/settings/security) **> Integration tokens** 中生成 token。把生成的 integration token 用作 n8n 的 **Access Token**。

更多信息参见 Medium API 的 [Self-issued access tokens 文档](https://github.com/Medium/medium-api-docs?tab=readme-ov-file#21-self-issued-access-tokens)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* 一个 **Client ID**
* 一个 **Client Secret**

要生成 **Client ID** 和 **Client Secret**，你需要能访问 **Developers** 菜单。在其中创建一个新应用来生成 Client ID 和 Secret。

新应用使用以下设置：

* 把 **Authorization Protocol** 选为 **OAuth 2**
* 从 n8n 复制 **OAuth Callback URL**，用作 Medium 中的 **Callback URL**。
