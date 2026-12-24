---
title: "Carbon Black 凭据"
---


Carbon Black 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Carbon Black 的身份验证。

在使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 发起[自定义 API 调用](/integrations/builtin/custom-api-actions-for-existing-nodes/)时，可以使用这些凭据进行身份验证。

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Carbon Black 订阅](https://www.broadcom.com/products/carbon-black/threat-prevention/carbon-black-cloud)。
* 创建一个 [Carbon Black 开发者账户](https://developer.carbonblack.com/)。

## 身份验证方式 <a id="authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Carbon Black 的文档](https://developer.carbonblack.com/reference/carbon-black-cloud/cb-defense/latest/rest-api/)。

这是一个仅支持凭据的节点。更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/carbon-black/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **URL**：此 URL 取决于你所用的环境/产品 URL。可以从 Carbon Black Cloud 控制台的网址中找到它。更多信息参见 [Carbon Black 的 URL Parts 文档](https://developer.carbonblack.com/reference/carbon-black-cloud/authentication#the-url-parts)。
* 一个 **Access Token**：创建 API key 参见 [Carbon Black Create an API key 文档](https://developer.carbonblack.com/reference/carbon-black-cloud/authentication#carbon-black-cloud-manages-identities-and-roles)。将 **API Secret Key** 作为 **Access Token** 填入 n8n。
