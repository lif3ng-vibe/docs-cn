---
title: "Pushbullet 凭据"
---


Pushbullet 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Pushbullet 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Pushbullet](/integrations/builtin/app-nodes/n8n-nodes-base-pushbullet/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Pushbullet](https://www.pushbullet.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Pushbullet 的 API 文档](https://docs.pushbullet.com/)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* 一个 **Client ID**：创建 Pushbullet 应用（即 OAuth 客户端）时生成。
* 一个 **Client Secret**：创建 Pushbullet 应用（即 OAuth 客户端）时生成。

要生成 **Client ID** 和 **Client Secret**，前往 [create client](https://www.pushbullet.com/create-client) 页面。把 n8n 中的 **OAuth Redirect URL** 复制过来，填入该应用/客户端的 **redirect\_uri**。然后把 OAuth Client 中的 **client\_id** 和 **client\_secret** 填进你的 n8n 凭据。

更多信息参见 Pushbullet 的 [OAuth2 Guide](https://docs.pushbullet.com/#oauth2)。

:::note
**Pushbullet OAuth 测试链接**

在上述客户端创建过程中，Pushbullet 会提供一个测试链接。该链接与 n8n 不兼容。要验证身份验证是否正常，请使用 n8n 中的 **Connect my account** 按钮。
:::
