---
title: "Datadog 凭据"
---


Datadog 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Datadog 的身份验证。

使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [Datadog](https://app.datadoghq.eu/signup) 账户。

## 相关资源 <a id="related-resources"></a>

更多关于该服务身份验证的信息，参见 [Datadog 的 API 文档](https://docs.datadoghq.com/api/latest/)。

这是一个仅提供凭据的节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。你可以在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/datadog/)。

## 使用 API Key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 你的 Datadog 实例的 **Host**
* 一个 **API Key**
* 一个 **App Key**

更多信息参见 Datadog 网站上的 [Authentication](https://docs.datadoghq.com/api/latest/authentication/)。

