---
title: "Fortinet FortiGate 凭据"
---


Fortinet FortiGate 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Fortinet FortiGate 的身份验证。

使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [Fortinet FortiGate](https://www.fortinet.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Fortinet FortiGate 的 API 文档](https://docs.fortinet.com/document/fortigate/7.4.3/administration-guide/940602/using-apis)。

这是一个仅提供凭据的节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。你可以在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/fortinet-fortigate/)。

## 使用 API access token <a id="using-api-access-token"></a>

要配置此凭据，你需要：

* 一个 API **Access Token**：要生成 access token，先创建一个 [REST API administrator](https://docs.fortinet.com/document/fortigate/7.4.3/administration-guide/399023/rest-api-administrator)。

关于 FortiGate 中基于 token 的身份验证的更多信息，参见 [Fortinet FortiGate Using APIs 文档](https://docs.fortinet.com/document/fortigate/7.4.3/administration-guide/940602/using-apis)。

