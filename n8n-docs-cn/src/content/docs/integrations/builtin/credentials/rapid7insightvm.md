---
title: "Rapid7 InsightVM 凭据"
---


Rapid7 InsightVM 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Rapid7 InsightVm 的身份验证。

使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [Rapid7 InsightVM](https://www.rapid7.com/products/insightvm/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Rapid7 InsightVM 的 API 文档](https://help.rapid7.com/insightvm/en-us/api/integrations.html)。

这是一个仅提供凭据的节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 网站上查看[示例工作流与相关内容](https://n8n.io/integrations/rapid7-insight-platform/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要一个 [Rapid7 InsightVM](https://www.rapid7.com/products/insightvm/) 账户，以及：

* 一个 **URL**：你所请求的资源或数据所在的 API 端点 URL。关于预期格式的更多信息，参见 [Rapid7 API 概览的端点部分](https://docs.rapid7.com/insight/api-overview/#endpoint)。
* 一个 **API Key**：创建 API key 的方法参见 [Rapid7 的 Managing Platform API Keys 文档](https://docs.rapid7.com/insight/managing-platform-api-keys/)。

关于如何向该服务进行身份验证的更多信息，参见 [Rapid7 InsightVM 的 API 文档](https://help.rapid7.com/insightvm/en-us/api/integrations.html)。
