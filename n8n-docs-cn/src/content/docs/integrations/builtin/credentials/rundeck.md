---
title: "Rundeck 凭据"
---


Rundeck 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Rundeck 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Rundeck](/integrations/builtin/app-nodes/n8n-nodes-base-rundeck/)

## 前置条件 <a id="prerequisites"></a>

在 [Rundeck](https://www.rundeck.com/) 服务器上创建一个用户账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Rundeck 的 API 文档](https://docs.rundeck.com/docs/api/)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要：

* 你的 **URL**：输入 Rundeck 服务器的基础 URL，例如 `http://myserver:4440`。更多信息参见 [URLs](https://docs.rundeck.com/docs/api/#urls)。
* 一个用户 API **Token**：要生成用户 API token，前往你的 **Profile > User API Tokens**。更多信息参见 [User API tokens](https://docs.rundeck.com/docs/manual/10-user.html#user-api-tokens)。
