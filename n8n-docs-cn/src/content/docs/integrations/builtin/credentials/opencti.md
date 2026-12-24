---
title: "OpenCTI 凭据"
---


OpenCTI 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 OpenCTI 的身份验证。

在 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)中发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可以使用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [OpenCTI](https://filigran.io/solutions/open-cti/) 开发者账户。

## 身份验证方式 <a id="authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [OpenCTI 的文档](https://docs.opencti.io/latest/)。

这是一个仅凭据节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 网站上查看[示例工作流与相关内容](https://n8n.io/integrations/opencti/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：前往 **Profile > API access** 获取你的 API key。更多信息参见 OpenCTI 的 [Integrations Authentication 文档](https://docs.opencti.io/latest/deployment/integrations/#authentication)。
