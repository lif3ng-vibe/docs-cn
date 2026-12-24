---
title: "MailerLite 凭据"
---


MailerLite 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 MailerLite 的身份验证。

这些凭据可用于以下节点的身份验证：

* [MailerLite](/integrations/builtin/app-nodes/n8n-nodes-base-mailerlite/)
* [MailerLite Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-mailerlitetrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [MailerLite](https://www.mailerlite.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [MailerLite 的 API 文档](https://developers.mailerlite.com/docs/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Key**：在 **Integrations** 菜单中生成 API key。更详细的步骤参见 [API Authentication 文档](https://developers.mailerlite.com/docs/#authentication)。

如果 API key 属于 MailerLite Classic 账户（而非较新的 MailerLite 体验），请打开 **Classic API** 开关。

:::note
大多数新版 MailerLite 账户和所有免费账户都应关闭 **Classic API** 开关。你可以查看[自己用的是哪个版本的 MailerLite](https://www.mailerlite.com/help/which-version-of-mailerlite-am-i-using)，并在 [MailerLite FAQ](https://www.mailerlite.com/help/new-mailerlite-faq) 中进一步了解两者的区别。
:::
