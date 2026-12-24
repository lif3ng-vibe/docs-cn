---
title: "Miro 凭据"
---


Miro 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Miro 的身份验证。

在 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)中发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可以使用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [Miro](https://miro.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Miro 的 API 文档](https://developers.miro.com/reference/overview)。

这是一个仅凭据节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 网站上查看[示例工作流与相关内容](https://n8n.io/integrations/miro/)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要一个 [Miro](https://miro.com/login/) 账户和一个应用，以及：

* 一个 **Client ID**：创建新的 OAuth2 应用时生成。
* 一个 **Client Secret**：创建新的 OAuth2 应用时生成。

更多关于该服务身份验证的信息，参见 [Miro 的 API 文档](https://developers.miro.com/reference/overview)。

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详细信息。选择 **Connect my account**，即可通过浏览器完成连接。
:::

如果你[自托管](/deploy/host-n8n/) n8n，则需要[创建一个应用](https://developers.miro.com/docs/rest-api-build-your-first-hello-world-app)才能配置 OAuth2。更多关于 OAuth2 设置的信息，参见 [Miro 的 OAuth 文档](https://developers.miro.com/docs/getting-started-with-oauth)。
