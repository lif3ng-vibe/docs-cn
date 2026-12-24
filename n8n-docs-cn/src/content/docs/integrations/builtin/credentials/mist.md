---
title: "Mist 凭据"
---


Mist 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Mist 的身份验证。

在 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)中发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可以使用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [Mist](https://www.mist.com/) 账户和组织。详细操作说明参见 [Create a Mist account and Organization](https://www.mist.com/documentation/create-mist-org/)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Mist 的文档](https://www.mist.com/documentation/mist-api-introduction/)。如果你已登录 Mist 账户，可前往 <https://api.mist.com/api/v1/docs/Home> 查看完整的 API 文档。

这是一个仅凭据节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 网站上查看[示例工作流与相关内容](https://n8n.io/integrations/mist/)。

## 使用 API token <a id="using-api-token"></a>

要配置此凭据，你需要：

* 一个 **API Token**：可以使用 User API token 或 Org API token。生成 User API token 的操作说明参见 [How to generate a user API token](https://www.mist.com/documentation/using-postman/)。生成 Org API token 的操作说明参见 [Org API token](https://www.mist.com/documentation/org-api-token/)。
* 选择你所在的 **Region**。选项包括：
  * **Europe**：如果你的云环境位于 EMEA 区域，选择此选项。
  * **Global**：如果你的云环境位于任一全球区域，选择此选项。
