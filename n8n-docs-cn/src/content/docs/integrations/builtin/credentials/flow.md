---
title: "Flow 凭据"
---


Flow 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Flow 的身份验证。

:::caution
**功能可用性**

Flow 服务已停止运营，其 API 不再响应，因此 Flow 和 Flow Trigger 节点无法连接到它。使用这些节点的工作流会失败。请移除这些节点，或改用其他服务。
:::

这些凭据可用于以下节点的身份验证：

* [Flow](/integrations/builtin/app-nodes/n8n-nodes-base-flow/)
* [Flow Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-flowtrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 Flow 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 你的数字型 **Organization ID**
* 一个 **Access Token**

