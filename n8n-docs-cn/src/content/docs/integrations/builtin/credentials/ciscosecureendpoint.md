---
title: "Cisco Secure Endpoint 凭据"
---


Cisco Secure Endpoint 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Cisco Secure Endpoint 的身份验证。

在使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 发起[自定义 API 调用](/integrations/builtin/custom-api-actions-for-existing-nodes/)时，可以使用这些凭据进行身份验证。

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Cisco DevNet 开发者账户](https://developer.cisco.com)。
* 拥有 [Cisco Secure Endpoint 许可证](https://www.cisco.com/site/us/en/products/security/endpoint-security/secure-endpoint/index.html)。

## 身份验证方式 <a id="authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Cisco Secure Endpoint 的文档](https://developer.cisco.com/docs/secure-endpoint/introduction/)。

这是一个仅支持凭据的节点。更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/cisco-secure-endpoint/)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要：

* 你的 Cisco Secure Endpoint 的 **Region**。可选项：
  * Asia Pacific, Japan, and China
  * Europe
  * North America
* 一个 **Client ID**：注册 SecureX API Client 时提供
* 一个 **Client Secret**：注册 SecureX API Client 时提供

获取 Client ID 和 Client Secret 需要注册一个 SecureX API Client。详细操作说明参见 [Cisco Secure Endpoint 的身份验证文档](https://developer.cisco.com/docs/secure-endpoint/authentication/#authentication)。在 n8n 凭据中，用 SecureX 的 **Client Password** 作为 **Client Secret**。
