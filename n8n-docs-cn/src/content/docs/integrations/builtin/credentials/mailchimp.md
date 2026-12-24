---
title: "Mailchimp 凭据"
---


Mailchimp 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Mailchimp 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Mailchimp](/integrations/builtin/app-nodes/n8n-nodes-base-mailchimp/)
* [Mailchimp Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-mailchimptrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Mailchimp](https://www.mailchimp.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key
* OAuth2

选择哪种方式参见[选择身份验证方式](#selecting-an-authentication-method)。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Mailchimp 的 API 文档](https://mailchimp.com/developer/marketing/api/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Key**：在你的 Mailchimp 账户的 [API keys section](https://us1.admin.mailchimp.com/account/api/) 中生成 API key。更详细的步骤参见 [Mailchimp 的 Generate your API key 文档](https://mailchimp.com/developer/marketing/build/get-started/generate-your-api-key)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器连接。
:::

如果你需要从零开始配置 OAuth2，请[注册一个应用](https://mailchimp.com/developer/marketing/build/start-developing/set-up-an-oauth-app)。更多信息参见 [Mailchimp OAuth2 文档](https://mailchimp.com/developer/marketing/api-concepts/authentication/oauth-2)。

## 选择身份验证方式 <a id="selecting-an-authentication-method"></a>

如果你只访问自己 Mailchimp 账户的数据，Mailchimp 建议使用 API key：

> 如果你的代码把*你的*应用数据与*你的* Mailchimp 账户数据紧密耦合，请使用 API key。如果你需要访问*别人的* Mailchimp 账户数据，则应该使用 OAuth 2（[来源](https://mailchimp.com/developer/marketing/api-concepts/authentication)）
