---
title: "Raindrop 凭据"
---


Raindrop 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Raindrop 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Raindrop](/integrations/builtin/app-nodes/n8n-nodes-base-raindrop/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Raindrop](https://raindrop.io/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Raindrop 的 API 文档](https://developer.raindrop.io/)。

## 使用 OAuth <a id="using-oauth"></a>

配置此凭据需要：

* 一个 **Client ID**
* 一个 **Client Secret**

两者都通过创建 Raindrop 应用生成。

要创建应用，前往 **Settings >** [**Integrations**](https://app.raindrop.io/settings/integrations)，并在 **For Developers** 部分选择 **+ Create new app**。

为你的应用使用以下设置：

* 把 n8n 的 **OAuth Redirect URL** 复制过来，作为 **Redirect URI** 添加到你的应用中。
* 从 Raindrop 应用中复制 **Client ID** 和 **Client Secret**，填入你的 n8n 凭据。
