---
title: "Salesmate 凭据"
---


Salesmate 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Salesmate 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Salesmate](/integrations/builtin/app-nodes/n8n-nodes-base-salesmate/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Salesmate](https://salesmate.io/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Salesmate 的 API 文档](https://apidocs.salesmate.io/?version=latest)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要：

* 一个 **Session Token**：即 **Access Key**。在 **My Account > Access Key** 中生成访问密钥。更多信息参见 [Access Rights and Keys](https://apidocs.salesmate.io/?version=latest#ac8296ec-cb44-4937-a860-5ae032397ca0)。
* 一个 **URL**：你的 Salesmate 域名/基础 URL，例如 `n8n.salesmate.io`。
