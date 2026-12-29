---
title: "Philips Hue 凭据"
---


Philips Hue 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Philips Hue 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Philips Hue](/integrations/builtin/app-nodes/n8n-nodes-base-philipshue/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Philips Hue](https://www.philips-hue.com/en-us) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Philips Hue 的 CLIP API 文档](https://developers.meethue.com/develop/hue-api-v2/api-reference/)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详细信息。选择 **Connect my account**，即可通过浏览器完成连接。
:::

如果你使用内置的 OAuth 连接，无需填写 **APP ID**。

如果需要从零开始配置 OAuth2，你需要一个 [Philips Hue 开发者](https://developers.meethue.com/)账户。

在 [Add new Hue Remote API app](https://developers.meethue.com/add-new-hue-remote-api-app/) 页面上创建一个新的 remote app。

应用使用以下设置：

* 复制 n8n 的 **OAuth Callback URL**，添加为 **Callback URL**。
* 复制 **AppId**、**ClientId** 和 **ClientSecret**，填入 n8n 中对应的字段。
