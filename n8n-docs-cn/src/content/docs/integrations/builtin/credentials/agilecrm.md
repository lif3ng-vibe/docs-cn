---
title: "Agile CRM 凭据"
---


Agile CRM 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Agile CRM 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Agile CRM](/integrations/builtin/app-nodes/n8n-nodes-base-agilecrm/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Agile CRM](https://www.agilecrm.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Agile CRM 的 API 文档](https://www.agilecrm.com/api)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个在 AgileCRM 注册的 **Email Address**
* 一个 REST **API Key**：通过 **Admin Settings > Developers & API >** [**REST API key**](https://github.com/agilecrm/rest-api?tab=readme-ov-file#api-key) 获取你的 Agile CRM API key。
* 一个 Agile CRM **Subdomain**（例如 `n8n`）
