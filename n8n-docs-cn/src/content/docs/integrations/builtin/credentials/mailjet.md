---
title: "Mailjet 凭据"
---


Mailjet 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Mailjet 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Mailjet](/integrations/builtin/app-nodes/n8n-nodes-base-mailjet/)
* [Mailjet Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-mailjettrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Mailjet](https://www.mailjet.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Email API key：配合 Mailjet 的 Email API 使用
* SMS token：配合 Mailjet 的 SMS API 使用

## 相关资源 <a id="related-resources"></a>

更多关于各服务的信息，参见 [Mailjet 的 Email API 文档](https://dev.mailjet.com/email/guides/) 和 [Mailjet 的 SMS API 文档](https://dev.mailjet.com/guides-sms/)。

## 使用 Email API key <a id="using-email-api-key"></a>

配置此凭据需要：

* 一个 **API Key**：在 Mailjet 的 [API Key Management](https://app.mailjet.com/signin) 页面查看和生成 API key。
* 一个 **Secret Key**：在 Mailjet 的 [API Key Management](https://app.mailjet.com/signin) 页面查看你的 API Secret Key。
* *可选：* 选择用此凭据发起的调用是否使用 **Sandbox Mode**。打开后，所有 API 调用都使用沙箱模式：API 仍会校验负载，但不会真正投递消息。这有助于排查负载错误信息而又不真正发送消息。更多信息参见 Mailjet 的 [Sandbox Mode 文档](https://dev.mailjet.com/email/guides/send-api-v31/#sandbox-mode)。

此凭据可以使用以下任一种：

* Mailjet 的主 API key 和 secret key
* 子账户的 API key 和 secret key

创建更多 API key 的详细步骤参见 Mailjet 的 [How to create a subaccount (or additional API key) 文档](https://documentation.mailjet.com/hc/en-us/articles/360042561974-How-to-create-a-subaccount-or-additional-API-Key)。Mailjet 子账户是什么、何时该用，参见 [What are subaccounts and how does it help me?](https://documentation.mailjet.com/hc/en-us/articles/360042561854-What-are-subaccounts-and-how-does-it-help-me) 页面。

## 使用 SMS token <a id="using-sms-token"></a>

配置此凭据需要：

* 一个访问 **Token**：在 Mailjet 的 [SMS Dashboard](https://app.mailjet.com/sms) 中生成新 token。
