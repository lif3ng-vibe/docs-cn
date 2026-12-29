---
title: "Cisco Meraki 凭据"
---


Cisco Meraki 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Cisco Meraki 的身份验证。

在使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 发起[自定义 API 调用](/integrations/builtin/custom-api-actions-for-existing-nodes/)时，可以使用这些凭据进行身份验证。

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Cisco DevNet 开发者账户](https://developer.cisco.com)。
* 可以访问一个 [Cisco Meraki 账户](https://meraki.cisco.com/)。

## 身份验证方式 <a id="authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Cisco Meraki 的 API 文档](https://developer.cisco.com/meraki/api-v1/introduction/)。

这是一个仅支持凭据的节点。更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/cisco-meraki/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：获取 API Key 的操作说明参见 [Cisco Meraki Obtaining your Meraki API Key 文档](https://developer.cisco.com/meraki/api-v1/authorization/#obtaining-your-meraki-api-key)。
