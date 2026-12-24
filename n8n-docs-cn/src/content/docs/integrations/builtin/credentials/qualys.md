---
title: "Qualys 凭据"
---


Qualys 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Qualys 的身份验证。

使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [Qualys](https://www.qualys.com/) 用户账户，角色任意，但不能是 Contact。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Qualys 的文档](https://qualysguard.qg2.apps.qualys.com/qwebhelp/fo_portal/api_doc/index.htm)。

这是一个仅提供凭据的节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 网站上查看[示例工作流与相关内容](https://n8n.io/integrations/qualys/)。

## 使用 basic auth <a id="using-basic-auth"></a>

配置此凭据需要：

* 一个 **Username**
* 一个 **Password**
* 一个 **Requested With** 字符串：输入一段用户描述（比如 user agent），或保留默认值 `n8n application`。该值用于设置必需的 `X-Requested-With` 请求头。
