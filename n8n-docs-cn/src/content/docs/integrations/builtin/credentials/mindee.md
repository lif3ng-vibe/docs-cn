---
title: "Mindee 凭据"
---


Mindee 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Mindee 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Mindee](/integrations/builtin/app-nodes/n8n-nodes-base-mindee/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Mindee](https://mindee.com) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Mindee API (V2)：用于所有 [Mindee V2 模型](https://docs.mindee.com/models/)。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Mindee 的 API 文档](https://docs.mindee.com/integrations/api-reference)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **API Key**：创建 API key 的操作说明参见 Mindee 的 [Create & Manage API Keys 文档](https://docs.mindee.com/integrations/api-keys)。

## 使用 Mindee V1 <a id="using-mindee-v1"></a>

:::caution
现在已经[无法](https://docs.mindee.com/v1/get-started/setup-your-account)创建新的 Mindee V1 账户。

访问 [V1 平台](https://platform.mindee.com/)可以管理 V1 API key。
:::

如果你仍能访问 [Mindee V1 平台](https://platform.mindee.com/)，可以在版本 1–3 的现有 Mindee 节点上继续使用现有的 API 凭据：

* Invoice API key：用于 [Invoice OCR API](https://docs.mindee.com/v1/off-the-shelf-products/invoice-ocr)
* Receipt API key：用于 [Receipt OCR API](https://docs.mindee.com/v1/off-the-shelf-products/receipt-ocr)

要配置 V1 凭据，你需要：

* 一个 **V1 API Key**：创建 V1 API key 的操作说明参见 Mindee V1 的 [Create & Manage API Keys 文档](https://docs.mindee.com/v1/get-started/create-api-key)。
