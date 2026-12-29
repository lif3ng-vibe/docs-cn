---
title: "Venafi TLS Protect Datacenter 凭据"
---


Venafi TLS Protect Datacenter 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Venafi TLS Protect Datacenter 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Venafi TLS Protect Datacenter node](/integrations/builtin/app-nodes/n8n-nodes-base-venafitlsprotectdatacenter/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 Venafi [TLS Protect Datacenter](https://www.paloaltonetworks.com/network-security/next-gen-trust-security/certificate-manager) 账户。
* 设置 token 的过期时间和刷新时间。更多信息参见 [Setting up token authentication](https://docs.venafi.com/Docs/current/TopNav/Content/SDK/AuthSDK/t-SDKa-Setup-OAuth.php)。
* 在 **API > Integrations** 中创建一个 [API integration](https://docs.venafi.com/Docs/current/TopNav/Content/API-ApplicationIntegration/c-APIAppIntegrations-about.php)。详细步骤参见 [Integrating other systems with Venafi products](https://docs.venafi.com/Docs/current/TopNav/Content/API-ApplicationIntegration/t-APIAppIntegrations-creating.php)。
  * 记下你集成的 Client ID。
  * 选择你在 n8n 中要执行的操作所需的 scope。可用 scope 的更多细节，参见 [Integrating other systems with Venafi products](https://docs.venafi.com/Docs/current/TopNav/Content/API-ApplicationIntegration/t-APIAppIntegrations-creating.php) 中的 scope 表。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API integration

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Venafi 的 API integration 文档](https://docs.venafi.com/Docs/currentSDK/TopNav/Content/SDK/WebSDK/c-sdk-AboutThisGuide.php)。

## 使用 API integration <a id="using-api-integration"></a>

配置此凭据需要：

* **Domain**（域名）：填入你的 Venafi TLS Protect Datacenter 域名。
* **Client ID**：填入来自你 API integration 的 **Client ID**。创建 API integration 的更多信息参见 [前置条件](#prerequisites) 中的说明和链接。
* **Username**（用户名）：填入你的用户名。
* **Password**（密码）：填入你的密码。
* **Allow Self-Signed Certificates**：开启后，凭据将允许自签名证书。
