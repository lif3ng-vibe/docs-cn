---
title: "X (formerly Twitter) 凭据"
---


X 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 X 的身份验证。

这些凭据可用于以下节点的身份验证：

* [X (formerly Twitter)](/integrations/builtin/app-nodes/n8n-nodes-base-twitter/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [X developer](https://developer.x.com) 账户。
* 创建一个 [Twitter 应用](https://docs.x.com/fundamentals/developer-apps)，或者使用注册开发者门户时自动创建的默认项目和应用。应用配置的更多细节参见下文各身份验证方式。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

:::caution
**功能可用性**

n8n 曾支持一种 **OAuth** 身份验证方式，它基于 X 的 [OAuth 1.0a](https://docs.x.com/fundamentals/authentication/oauth-1-0a/overview) 身份验证。随着 X 节点 V2 发布，n8n 自 0.236.0 起弃用了该方式。
:::

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [X 的 API 文档](https://docs.x.com/x-api/introduction)。关于该服务身份验证的更多信息，参见 [X 的 API 身份验证文档](https://docs.x.com/fundamentals/authentication/overview)。

应用级（application-only）身份验证的更多信息参见 [Application-only Authentication](https://docs.x.com/fundamentals/authentication/oauth-2-0/application-only)。

## 使用 OAuth2 <a id="using-oauth2"></a>

此 OAuth2 方式自 n8n 0.236.0 起可用。

配置此凭据需要：

* **Client ID**
* **Client Secret**

生成 Client ID 和 Client Secret 的步骤：

1. 在 Twitter 的 [developer portal](https://developer.x.com/en/portal/dashboard) 中打开你的项目。
2. 在项目的 **Overview** 标签页中找到 **Apps** 区域，选择 **Add App**。
3. 为应用输入 **Name**，选择 **Next**。
4. 进入 **App Settings**。
5. 在 **User authentication settings** 中选择 **Set Up**。
6. 设置 **App permissions**。如果想使用 n8n X 节点的全部功能，选择 **Read and write and Direct message**。
7. 在 **Type of app** 区域，选择 **Web App, Automated App or Bot**。
8. 在 n8n 中复制 **OAuth Redirect URL**。
9. 在你的 X 应用中找到 **App Info** 区域，把该 URL 粘贴为 **Callback URI / Redirect URL**。
10. 添加一个 **Website URL**。
11. 保存更改。
12. 复制 X 中显示的 **Client ID** 和 **Client Secret**，添加到 n8n 凭据的对应字段中。

使用此身份验证方式的更多信息，参见 X 的 [OAuth 2.0 Authentication 文档](https://docs.x.com/fundamentals/authentication/oauth-2-0/overview)。

:::note
**X 速率限制**

此凭据使用 OAuth 2.0 Bearer Token 身份验证方式，因此你会受到应用级速率限制的约束。更多信息参见下文的 [X 速率限制](#x-rate-limits)。
:::

## X 速率限制 <a id="x-rate-limits"></a>

X 按端点、依你的开发者接入套餐级别设定基于时间的速率限制。X 分别独立计算应用级速率限制和用户级速率限制。接入套餐级别的速率限制以及避免触顶的指引，参见 [Rate limits](https://docs.x.com/fundamentals/rate-limits)。

计算速率限制时请参考以下指引：

* 如果你使用已弃用的 OAuth 方式，适用用户级速率限制。每组用户的 access token 在每个时间窗口内各有一个限额。
* 如果你[使用 OAuth2](#using-oauth2)，适用应用级速率限制。你的应用发出的请求在每个时间窗口内共享一个限额。

X 会分别独立计算用户级速率限制和应用级速率限制。

这些速率限制类型的更多信息，参见 X 的 [Rate limits and authentication methods](https://docs.x.com/fundamentals/rate-limits)。
