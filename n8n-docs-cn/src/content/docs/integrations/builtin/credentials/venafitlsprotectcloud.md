---
title: "Venafi TLS Protect Cloud 凭据"
---


Venafi TLS Protect Cloud 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Venafi TLS Protect Cloud 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Venafi TLS Protect Cloud node](/integrations/builtin/app-nodes/n8n-nodes-base-venafitlsprotectcloud/)
* [Venafi TLS Protect Cloud Trigger node](/integrations/builtin/trigger-nodes/n8n-nodes-base-venafitlsprotectcloudtrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 Venafi TLS Protect Cloud 账户。Palo Alto Networks 现在以 [Next-Generation Trust Security](https://www.paloaltonetworks.com/network-security/next-gen-trust-security/certificate-manager) 的名义提供这项服务。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Venafi TLS Protect Cloud 的 API 文档](https://docs.venafi.cloud/api/vaas-rest-api/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **Region**（区域）：选择符合你业务需求的区域。如果你位于欧盟，选择 **EU**；否则选择 **US**。
* **API Key**：前往你的 **avatar > Preferences > API Keys** 获取 API key。也可以用 VCert 获取 API key。更多信息参见 [Obtaining an API Key](https://docs.venafi.cloud/api/obtaining-api-key/)。
