---
title: "SendGrid 凭据"
---


SendGrid 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 SendGrid 的身份验证。

这些凭据可用于以下节点的身份验证：

* [SendGrid](/integrations/builtin/app-nodes/n8n-nodes-base-sendgrid/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [SendGrid 的 API 文档](https://www.twilio.com/docs/sendgrid/api-reference)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要一个 [SendGrid](https://sendgrid.com) 账户，以及：

* 一个 **API Key**

创建 API key 的步骤：

1. 在 Twilio SendGrid 应用中，前往 **Settings >** [**API Keys**](https://app.sendgrid.com/settings/api_keys)。
2. 选择 **Create API Key**。
3. 为你的 API key 输入一个 **Name**，例如 `n8n integration`。
4. 选择 **Full Access**。
5. 选择 **Create & View**。
6. 复制该 key，并填入你的 n8n 凭据。

更多信息参见 [Create API Keys](https://www.twilio.com/docs/sendgrid/api-reference/api-keys/create-api-keys)。
