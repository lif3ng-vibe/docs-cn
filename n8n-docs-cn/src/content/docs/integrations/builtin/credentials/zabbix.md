---
title: "Zabbix 凭据"
---


Zabbix 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Zabbix 的身份验证。

将 [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 用于 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可以用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [Zabbix Cloud](https://www.zabbix.com/) 账户，或者自行托管你自己的 Zabbix 服务器。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Zabbix 的 API 文档](https://www.zabbix.com/documentation/current/en/manual/api)。

这是一个仅凭据节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 官网上查看[示例工作流与相关内容](https://n8n.io/integrations/zabbix/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **API Token**：你 Zabbix 用户的 API key。
* **URL**：你的 Zabbix 服务器的 URL。URL 中不要包含 `/zabbix`。

关于该服务身份验证的更多信息，参见 [Zabbix 的 API 文档](https://www.zabbix.com/documentation/current/en/manual/api#authentication)。
