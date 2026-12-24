---
title: "Trellix ePO 凭据"
---


Trellix ePO 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Trellix ePO 的身份验证。

将 [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 用于 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可以用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [Trellix ePolicy Orchestrator](https://www.trellix.com/products/epo/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Trellix ePO 的文档](https://docs.trellix.com/docs/trellix-epolicy-orchestrator-on-prem-web-api-scripting-reference-guide)。

这是一个仅凭据节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 官网上查看[示例工作流与相关内容](https://n8n.io/integrations/trellix-epo/)。

## 使用 basic auth <a id="using-basic-auth"></a>

配置此凭据需要：

* 用于连接的 **Username**（用户名）。
* 该用户账户的 **Password**（密码）。

n8n 会用这些字段以 `-u username:pw` 的格式构造 `-u` 参数。更多信息参见 [Web API basics](https://docs.trellix.com/docs/web-api-basics)。
