---
title: "Segment 凭据"
---


Segment 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Segment 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Segment](/integrations/builtin/app-nodes/n8n-nodes-base-segment/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Segment](https://segment.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Segment 的 Sources 文档](https://segment.com/docs/connections/sources/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **Write Key**：要获取 Write Key，前往 **Sources > Add Source**。添加一个 **Node.js** 源，并复制其 write key 填入你的 n8n 凭据。

更多信息参见 [Locate your Write Key](https://segment.com/docs/connections/find-writekey/)。
