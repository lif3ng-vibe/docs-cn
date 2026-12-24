---
title: "Chargebee 凭据"
---


Chargebee 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Chargebee 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Chargebee](/integrations/builtin/app-nodes/n8n-nodes-base-chargebee/)
* [Chargebee Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-chargebeetrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Chargebee](https://www.chargebee.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Chargebee 的 API 文档](https://apidocs.chargebee.com/docs/api/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **Account Name**：即你的 Chargebee Site Name 或子域名。例如，如果完整站点名为 `https://n8n.chargebee.com`，那么 Account Name 就是 `n8n`。
* 一个 **API Key**：生成 API key 的步骤参见 [Chargebee Creating an API key 文档](https://www.chargebee.com/docs/api_keys.html#creating-an-api-key)。

更多说明参见 Chargebee 通用的 [API authentication 文档](https://apidocs.chargebee.com/docs/api/auth?lang=curl)。
