---
title: "Mailgun 凭据"
---


Mailgun 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Mailgun 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Mailgun](/integrations/builtin/app-nodes/n8n-nodes-base-mailgun/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Mailgun](https://www.mailgun.com/) 账户。
* 在 Mailgun 中[添加并验证一个域名](https://help.mailgun.com/hc/en-us/articles/360026833053-Domain-Verification-Setup-Guide)，或使用提供的 sandbox 域名进行测试。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Mailgun 的 API 文档](https://documentation.mailgun.com/docs/mailgun/api-reference/api-overview)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Domain**：如果 Mailgun 账户位于欧洲，选择 **api.eu.mailgun.net**；否则选择 **api.mailgun.net**。更多信息参见 [Mailgun Base URLs](https://documentation.mailgun.com/docs/mailgun/api-reference/api-overview#base-url)。
* 一个 **Email Domain**：填入你使用的邮件发送域名。如果你有多个发送域名，参见[使用多个邮件域名](#working-with-multiple-email-domains)。
* 一个 **API Key**：在 **Settings > API Keys** 中查看你的 API key。更详细的步骤参见 [Mailgun 的 API Authentication 文档](https://documentation.mailgun.com/docs/mailgun/api-reference/mg-auth)。

## 使用多个邮件域名 <a id="working-with-multiple-email-domains"></a>

如果你的 Mailgun 账户包含多个发送域名，请为你使用的每个邮件域名创建单独的凭据。
