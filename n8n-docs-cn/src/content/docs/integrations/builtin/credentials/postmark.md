---
title: "Postmark 凭据"
---


Postmark 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Postmark 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Postmark Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-postmarktrigger/)

## 前置条件 <a id="prerequisites"></a>

在 Postmark 服务器上创建一个 [Postmark](https://postmarkapp.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Postmark 的 API 文档](https://postmarkapp.com/developer/api/overview)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要：

* 一个 **Server API Token**：账户所有者（Account Owner）、账户管理员（Account Admin）以及在服务器上拥有 Server Admin 权限的用户才能访问 Server API token。在 Postmark 服务器下的 [**API Tokens**](https://account.postmarkapp.com/api_tokens) 标签页获取你的 token。更多信息参见 [API Authentication](https://postmarkapp.com/developer/api/overview#authentication)。
