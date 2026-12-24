---
title: "Cal.com 凭据"
---


Cal.com 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Cal.com 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Cal.com Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-caltrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Cal.com](https://www.cal.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Cal.com 的 API 文档](https://cal.com/docs/enterprise-features/api#api-server-specifications)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：如何生成新 API key 参见 [Cal.com API 文档](https://cal.com/docs/api-reference/v2/introduction)。
* 一个 **Host**：如果你使用 Cal.com 的云版本，保持 Host 为 `https://api.cal.com`。如果你自托管 Cal.com，输入你的 Cal.com 实例的 **Host**。
