---
title: "Zscaler ZIA 凭据"
---


Zscaler ZIA 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Zscaler ZIA 的身份验证。

将 [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 用于 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可以用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

在一个 [Zscaler Internet Access (ZIA)](https://www.zscaler.com/products/zscaler-internet-access) 云实例上创建一个管理员账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth 与 API key 组合

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Zscaler ZIA 的文档](https://help.zscaler.com/zia/getting-started-zia-api)。

这是一个仅凭据节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 官网上查看[示例工作流与相关内容](https://n8n.io/integrations/zscaler-zia/)。

## 使用 basic auth 与 API key 组合 <a id="using-basic-auth-and-api-key-combo"></a>

配置此凭据需要：

* **Base URL**：填入你的 Zscaler ZIA cloud name 的基础 URL。获取基础 URL 的方法是登录 ZIA Admin Portal，前往 **Administration > Cloud Service API Security**。基础 URL 会同时显示在 **Cloud Service API Key** 标签页和 **OAuth 2.0 Authorization Servers** 标签页中。
* **Username**（用户名）：填入你的 ZIA 管理员用户名。
* **Password**（密码）：填入你的 ZIA 管理员密码。
* **Api Key**：在 **Administration > Cloud Service API Security > Cloud Service API Key** 中创建一个 API key。

更详细的步骤参见 [About Cloud Service API Key](https://help.zscaler.com/zia/about-cloud-service-api-key)。
