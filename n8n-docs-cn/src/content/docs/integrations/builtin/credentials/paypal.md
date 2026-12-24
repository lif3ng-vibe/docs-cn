---
title: "PayPal 凭据"
---


PayPal 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 PayPal 的身份验证。

这些凭据可用于以下节点的身份验证：

* [PayPal](/integrations/builtin/app-nodes/n8n-nodes-base-paypal/)
* [PayPal Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-paypaltrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [PayPal 开发者](https://developer.paypal.com/home)账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API client and secret

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [PayPal 的 API 文档](https://developer.paypal.com/api/rest/)。

## 使用 API client and secret <a id="using-api-client-and-secret"></a>

要配置此凭据，你需要：

* 一个 **Client ID**：创建应用时生成。
* 一个 **Secret**：创建应用时生成。
* 一个 **Environment**：选择 **Live** 或 **Sandbox**。

要生成 **Client ID** 和 **Secret**，登录你的 PayPal [developer dashboard](https://developer.paypal.com/dashboard/)。选择 **Apps & Credentials > Rest API apps > Create app**。更多信息参见 [Get client ID and client secret](https://developer.paypal.com/api/rest/#link-getclientidandclientsecret)。
