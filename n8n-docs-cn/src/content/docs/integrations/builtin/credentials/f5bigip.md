---
title: "F5 Big-IP 凭据"
---


F5 Big-IP 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 F5 Big-IP 的身份验证。

使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)发起 [Custom API call](/integrations/builtin/custom-api-actions-for-existing-nodes/) 时，可用这些凭据完成身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [F5 Big-IP](https://www.f5.com/products/big-ip-services) 账户。

## 身份验证方式 <a id="authentication-methods"></a>

* Account login

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [F5 Big-IP 的 API 文档](https://clouddocs.f5.com/products/big-iq/mgmt-api/v0.0/)。

这是一个仅提供凭据的节点。更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。你可以在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/f5-big-ip/)。

## 使用 account login <a id="using-account-login"></a>

要配置此凭据，你需要：

* 一个 **Username**：使用你登录 F5 Big-IP 的用户名。
* 一个 **Password**：使用你登录 F5 Big-IP 的用户密码。

