---
title: "VirusTotal 凭据"
---


VirusTotal 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 VirusTotal 的身份验证。

将 [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 用于 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可以用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [VirusTotal](https://www.virustotal.com) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [VirusTotal 的文档](https://docs.virustotal.com/reference/overview)。

这是一个仅凭据节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 官网上查看[示例工作流与相关内容](https://n8n.io/integrations/virustotal/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **API Token**：前往你的 **user account menu > API key** 获取 API key，将其作为 **API Token** 填入你的 n8n 凭据。更多信息参见 [API authentication](https://docs.virustotal.com/reference/authentication)。
