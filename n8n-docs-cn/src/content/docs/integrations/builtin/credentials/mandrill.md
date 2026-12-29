---
title: "Mandrill 凭据"
---


Mandrill 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Mandrill 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Mandrill](/integrations/builtin/app-nodes/n8n-nodes-base-mandrill/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 Mailchimp [Transactional email 账户](https://mailchimp.com/features/transactional-email-infrastructure/)
* 用你的 Mailchimp 账户登录 [Mandrill](https://mandrillapp.com/login/)。

如果你已有 Standard 套餐及以上的 Mailchimp 账户，在该账户中启用 [Transactional Emails](https://mailchimp.com/help/add-or-remove-transactional-email) 即可使用 Mandrill。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Mailchimp 的 Transactional API 文档](https://mailchimp.com/developer/transactional/api/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Key**：在 Mandrill 的 [Settings](https://mandrillapp.com/settings) 中生成 API key。更详细的步骤参见 Mailchimp 的 [Generate your API key 文档](https://mailchimp.com/developer/transactional/guides/quick-start/#generate-your-api-key)。
