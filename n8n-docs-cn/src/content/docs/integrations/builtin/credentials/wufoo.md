---
title: "Wufoo 凭据"
---


Wufoo 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Wufoo 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Wufoo Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-wufootrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Wufoo](https://wufoo.com) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Wufoo 的 API 文档](https://wufoo.github.io/docs/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **API Key**：在 [Wufoo Form Manager](https://app.wufoo.com/#/form-manager) 中获取你的 API key。在某个表单右侧选择 **More > API Information**。更多信息参见 [Using API Information and Webhooks](https://help.surveymonkey.com/en/wufoo/integrations/wufoo-api/)。
* **Subdomain**（子域名）：你的子域名是 Wufoo URL 中 `https://` 之后、`wufoo.com` 之前的部分。因此如果完整域名是 `https://n8n.wufoo.com`，子域名就是 `n8n`。管理员可以在 [**Account Manager**](https://help.surveymonkey.com/en/wufoo/account/account-manager/) 中查看子域名。更多信息参见 [Your Subdomain](https://help.surveymonkey.com/en/wufoo/account/your-subdomain/)。
