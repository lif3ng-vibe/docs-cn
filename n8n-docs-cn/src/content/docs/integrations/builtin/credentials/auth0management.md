---
title: "Auth0 Management 凭据"
---


Auth0 Management 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Auth0 Management 的身份验证。

在使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 发起[自定义 API 调用](/integrations/builtin/custom-api-actions-for-existing-nodes/)时，可以使用这些凭据进行身份验证。

## 前置条件 <a id="prerequisites"></a>

创建一个 [Auth0](https://auth0.com) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API client secret

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Auth0 Management 的文档](https://auth0.com/docs/api/management/v2)。

这是一个仅支持凭据的节点。更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/auth0-management-api/)。

## 使用 API client secret <a id="using-api-client-secret"></a>

要配置此凭据，你需要：

* 一个 Auth0 **Domain**
* 一个 **Client ID**
* 一个 **Client Secret**

从应用的 **Settings** 标签页获取 Client ID 和 Client Secret 的步骤，参见 [Auth0 Management API Get Access Tokens 文档](https://auth0.com/docs/secure/tokens/access-tokens/get-access-tokens)。
