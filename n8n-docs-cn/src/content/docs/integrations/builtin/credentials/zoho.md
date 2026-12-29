---
title: "Zoho 凭据"
---


Zoho 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Zoho 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Zoho CRM](/integrations/builtin/app-nodes/n8n-nodes-base-zohocrm/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Zoho](https://www.zoho.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Zoho 的 CRM API 文档](https://www.zoho.com/crm/developer/docs/api/v3/)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* **Access Token URL**：Zoho 提供分区域的 access token URL。选择与你的 Zoho 数据中心最匹配的区域：
  * **AU**：澳大利亚数据中心选此项。
  * **CA**：加拿大数据中心选此项。
  * **CN**：中国数据中心选此项。
  * **EU**：欧盟数据中心选此项。
  * **IN**：印度数据中心选此项。
  * **US**：美国数据中心选此项。

选择数据中心的更多信息参见 [Multi DC](https://www.zoho.com/crm/developer/docs/api/v3/multi-dc.html)。

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account**，通过浏览器完成连接。
:::

如果你需要从零开始配置 OAuth2，请在 Zoho [注册一个应用](https://www.zoho.com/accounts/protocol/oauth-setup.html)。

为你的应用使用以下设置：

* **Client Type** 选择 **Server-based Applications**。
* 从 n8n 复制 **OAuth Callback URL**，填入 Zoho 的 **Authorized Redirect URIs** 字段。
* 从应用中复制 **Client ID** 和 **Client Secret**，填入你的 n8n 凭据。
