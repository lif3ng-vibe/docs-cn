---
title: "Gong 凭据"
---


Gong 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Gong 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Gong](/integrations/builtin/app-nodes/n8n-nodes-base-gong/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Gong 的 API 文档](https://gong.app.gong.io/settings/api/documentation)。

## 使用 API access token <a id="using-api-access-token"></a>

要配置此凭据，你需要一个 [Gong](https://app.gong.io/welcome/sign-in) 账户，以及：

* 一个 **Access Key**
* 一个 **Access Key Secret**

这两项都可以在 [Gong API Page](https://app.gong.io/company/api) 上创建（你必须拥有 Gong 的技术管理员身份才能访问该页面）。

关于该服务身份验证的更多信息，参见 [Gong 的 API 文档](https://gong.app.gong.io/settings/api/documentation)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要一个 [Gong](https://app.gong.io/welcome/sign-in) 账户、一个 [Gong developer](https://gong.partnerfleet.app/application_forms/become-a-gong-technology-partner/partner_applications/new) 账户，以及：

* 一个 **Client ID**：为 Gong 创建 Oauth app 后生成。
* 一个 **Client Secret**：为 Gong 创建 Oauth app 后生成。

如果你是[自托管](/deploy/host-n8n/) n8n，你需要[创建一个应用](https://help.gong.io/docs/create-an-app-for-gong)来配置 OAuth2。设置 OAuth2 的更多信息参见 [Gong 的 OAuth 文档](https://gong.app.gong.io/settings/api/documentation)。

