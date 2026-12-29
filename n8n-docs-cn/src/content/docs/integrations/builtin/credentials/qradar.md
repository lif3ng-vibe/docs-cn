---
title: "QRadar 凭据"
---


QRadar 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 QRadar 的身份验证。

使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [Qradar](https://www.ibm.com/qradar) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [QRadar 的文档](https://ibmsecuritydocs.github.io/qradar_api_overview/)。

这是一个仅提供凭据的节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 网站上查看[示例工作流与相关内容](https://n8n.io/integrations/qradar/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Key**：也称为 authorized service token（授权服务令牌）。使用 **Admin** 标签页中的 **Manage Authorized Services** 窗口创建身份验证令牌。更多信息参见 [Creating an authentication token](https://www.ibm.com/docs/en/qradar-common?topic=forwarding-creating-authentication-token)。
