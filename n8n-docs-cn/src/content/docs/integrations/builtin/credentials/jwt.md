---
title: "JWT 凭据"
---


JWT 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 JWT 的身份验证。

这些凭据可用于以下节点的身份验证：

* [JWT](/integrations/builtin/core-nodes/n8n-nodes-base-jwt/)
* [Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Passphrase：用 HMAC 算法以密钥（secret）签名
* 私钥（PEM key）：配合 RSA 或 ECDSA 算法的 [Private Key JWT](https://auth0.com/docs/get-started/authentication-and-authorization-flow/authenticate-with-private-key-jwt) 使用

## 相关资源 <a id="related-resources"></a>

更多细节参见 [JSON Web Token 规范](https://datatracker.ietf.org/doc/html/rfc7519)。

更详细的入门介绍参见 JWT 网站的 [Introduction to JSON Web Tokens](https://jwt.io/introduction)。如何在两种类型之间选择及相关算法，参见 [JSON Web Token (JWT) Signing Algorithms Overview](https://auth0.com/blog/json-web-token-signing-algorithms-overview/)。

## 使用 Passphrase <a id="using-passphrase"></a>

配置此凭据：

1. 把 **Key Type** 选为 **Passphrase**。
2. 填入 Passphrase 的 **Secret**
3. 选择用于给 assertion 签名的 **Algorithm**。支持哪些算法参见下方的[可用算法](#available-algorithms)。

## 使用私钥（PEM key） <a id="using-private-key-pem-key"></a>

配置此凭据：

1. 把 **Key Type** 选为 **PEM Key**。
2. 一个 **Private Key**：通过生成密钥对获得。示例参见 [Generate RSA Key Pair](https://auth0.com/docs/secure/application-credentials/generate-rsa-key-pair)。
3. 一个 **Public Key**：通过生成密钥对获得。示例参见 [Generate RSA Key Pair](https://auth0.com/docs/secure/application-credentials/generate-rsa-key-pair)。
4. 选择用于给 assertion 签名的 **Algorithm**。支持哪些算法参见下方的[可用算法](#available-algorithms)。

## 可用算法 <a id="available-algorithms"></a>

此 n8n 凭据支持以下算法：

* `HS256`
* `HS384`
* `HS512`
* `RS256`
* `RS384`
* `RS512`
* `ES256`
* `ES384`
* `ES512`
* `PS256`
* `PS384`
* `PS512`
* `none`
