---
title: "ERPNext 凭据"
---


ERPNext 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 ERPNext 的身份验证。

这些凭据可用于以下节点的身份验证：

* [ERPNext](/integrations/builtin/app-nodes/n8n-nodes-base-erpnext/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [ERPNext](https://erpnext.com) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [ERPNext 的文档](https://docs.erpnext.com/docs/user/manual/en/introduction)。

关于使用该框架的更多信息，参见 [ERPNext 的开发者文档](https://frappeframework.com/docs/user/en/introduction)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：在你自己的 ERPNext 用户账户的 **Settings > My Settings > API Access** 中生成。
* 一个 **API Secret**：与 API key 一同生成。
* 你的 ERPNext **Environment**：
  * **Cloud-hosted**：
    * 你的 ERPNext **Subdomain**：参见 [FAQ](#how-to-find-the-subdomain-of-an-erpnext-cloud-hosted-account)
    * 你的 **Domain**：在 `erpnext.com` 和 `frappe.cloud` 之间选择。
  * **Self-hosted**：
    * 你托管 ERPNext 的完全限定 **Domain**
* 选择是否 **Ignore SSL Issues**：选中后，即使 SSL 证书校验不可用，n8n 也会连接。

如果你是 ERPNext System Manager，还可以为其他用户生成 API key 和 secret。更多信息参见 [ERPNext Adding Users 文档](https://docs.erpnext.com/docs/user/manual/en/adding-users)。

## 如何找到 ERPNext 云托管账户的子域名 <a id="how-to-find-the-subdomain-of-an-erpnext-cloud-hosted-account"></a>

查看浏览器的地址栏即可找到你的 ERPNext 子域名。`https://` 之后、`.erpnext.com` 或 `frappe.cloud` 之前的字符串就是你的子域名。

例如，如果地址栏中的 URL 是 `https://n8n.erpnext.com`，那么子域名就是 `n8n`。

