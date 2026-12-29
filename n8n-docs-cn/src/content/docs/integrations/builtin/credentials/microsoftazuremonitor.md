---
title: "Microsoft Azure Monitor 凭据"
---


Microsoft Azure Monitor 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Microsoft Azure Monitor 的身份验证。

在 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)中发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可以使用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

* 创建一个 Microsoft Azure 账户或订阅
* 一个已在 Microsoft Entra ID 中注册的应用

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Microsoft Azure Monitor 的 API 文档](https://learn.microsoft.com/en-us/azure/azure-monitor/azure-monitor-rest-api-index)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要一个 Microsoft Azure 账户，以及：

* 一个 **Client ID**
* 一个 **Client Secret**
* 一个 **Tenant ID**
* 你计划访问的 **Resource**

更多关于该服务身份验证的信息，参见 [Microsoft Azure Monitor 的 API 文档](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/api/access-api?tabs=rest#set-up-authentication)。
