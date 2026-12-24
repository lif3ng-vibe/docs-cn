---
title: "DFIR-IRIS 凭据"
---


DFIR-IRIS 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 DFIR-IRIS 的身份验证。

使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

一个可访问的 [DFIR-IRIS](https://docs.dfir-iris.org/latest/getting_started/) 实例。

## 相关资源 <a id="related-resources"></a>

更多关于该服务身份验证的信息，参见 [DFIR-IRIS 的 API 文档](https://docs.dfir-iris.org/operations/api/)。

这是一个仅提供凭据的节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。你可以在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/iris-dfir/)。

## 使用 API Key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：获取 API key 的说明参见 [DFIR-IRIS 的 API 文档](https://docs.dfir-iris.org/operations/api/)。
* 你的 DFIR-IRIS 实例的 **Base URL**。

