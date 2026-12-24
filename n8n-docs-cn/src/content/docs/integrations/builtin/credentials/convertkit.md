---
title: "ConvertKit 凭据"
---


ConvertKit 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 ConvertKit 的身份验证。

这些凭据可用于以下节点的身份验证：

* [ConvertKit](/integrations/builtin/app-nodes/n8n-nodes-base-convertkit/)
* [ConvertKit Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-convertkittrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [ConvertKit](https://convertkit.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [ConvertKit 的 API 文档](https://developers.convertkit.com/#overview)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Secret**：在 [**Account Settings > Advanced**](https://app.convertkit.com/account_settings/advanced_settings) 中获取你的 ConvertKit API key。将该 key 作为 **API Secret** 填入 n8n。
