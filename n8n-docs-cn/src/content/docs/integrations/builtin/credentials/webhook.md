---
title: "Webhook 凭据"
---


Webhook 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Webhook 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/)

## 前置条件 <a id="prerequisites"></a>

必须使用你要查询的应用或服务所要求的身份验证方式。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth
* Header auth
* JWT auth
* n8n User Auth (OAuth2)
* None

### 使用 basic auth <a id="using-basic-auth"></a>

如果你的应用或服务支持 basic 身份验证，请使用这种通用身份验证方式。

配置此凭据时，输入：

* 访问 HTTP Request 所指向的应用或服务时使用的 **Username**（用户名）
* 该用户名对应的 **Password**（密码）

### 使用 header auth <a id="using-header-auth"></a>

如果你的应用或服务支持 header 身份验证，请使用这种通用身份验证方式。

配置此凭据时，输入：

* 传给 HTTP request 所指向的应用或服务所需的 header **Name**（名称）
* 该 header 的 **Value**（值）

了解更多关于 [HTTP headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers#authentication) 的信息

## 使用 n8n User Auth (OAuth2)

这种方式不使用凭据。默认情况下，只有本 n8n 实例的用户才能调用该 webhook。每次调用都需要一个由实例签发的 OAuth2 bearer token，工作流会以调用者的身份运行。如何设置参见 [Using n8n User Auth (OAuth2)](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/#使用-n8n-user-auth-oauth2)；如何在自己的应用中调用该 webhook 参见 [Calling a webhook that uses n8n User Auth (OAuth2)](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/#调用使用-n8n-user-auth-oauth2-的-webhook)。

## 使用 JWT auth <a id="using-jwt-auth"></a>

[**JWT Auth**](https://jwt.io/introduction/) 是一种使用 JSON Web Token（JWT）对数据进行数字签名的身份验证方式。这种身份验证方式使用 **JWT credential**，key 类型可选 **Passphrase** 或 **PEM Key**。更多信息参见 [JWT credential](/integrations/builtin/credentials/jwt/)。
