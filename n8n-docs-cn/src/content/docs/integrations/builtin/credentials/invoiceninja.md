---
title: "Invoice Ninja 凭据"
---


Invoice Ninja 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Invoice Ninja 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Invoice Ninja](/integrations/builtin/app-nodes/n8n-nodes-base-invoiceninja/)
* [Invoice Ninja Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-invoiceninjatrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Invoice Ninja](https://www.invoiceninja.com/) 账户。只有 Pro 和 Enterprise 套餐支持 API 集成。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于这些 API 的信息，参见 Invoice Ninja 的 [v4 API 文档](https://invoice-ninja.readthedocs.io/en/latest/api.html) 和 [v5 API 文档](https://api-docs.invoicing.co/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **URL**：如果安装由 Invoice Ninja 托管，使用上述默认 URL 之一。如果你自托管安装，使用你的 Invoice Ninja 实例的 URL。
* 一个 **API Token**：在 **Settings > Account Management > API Tokens** 中生成 API token。
* 可选的 **Secret**，仅 v5 API 用户可用
