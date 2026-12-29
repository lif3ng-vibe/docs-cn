---
title: "使用 JWE 解密 OAuth 2.0 令牌"
description: "在 n8n 实例上启用 JWE 加密的 OAuth 2.0 令牌，让你的身份提供程序加密访问令牌和 ID 令牌，且只有你的实例能解密。"
---


在 n8n 实例上启用 JWE 加密的 OAuth 2.0 令牌，让你的身份提供程序加密访问令牌和 ID 令牌，且只有你的实例能解密。

:::note
**功能可用性**

* JWE 令牌解密自 n8n 2.21.0 起可用。
* 任何把 `N8N_ENV_FEAT_OAUTH2_JWE` 环境变量设为 `true` 的 n8n 实例都可用。自托管实例可以直接设置；Cloud 上请联系 n8n 支持团队申请。
* 需要一个能以 JWE 加密令牌的身份提供程序（IdP）。
  :::

:::note
**预览状态**

JWE 令牌解密目前处于预览（Preview）阶段，由环境标志控制。在该功能正式发布之前，字段名、环境变量、JWKS 端点路径和支持的算法都可能变化。请固定 n8n 版本，并在每次升级后重新测试你的 OAuth 2.0 凭据。
:::

JWE 令牌解密让你的身份提供程序以 [JWE](https://datatracker.ietf.org/doc/html/rfc7516) 加密的形式返回 OAuth 2.0 访问令牌和 ID 令牌。你的 n8n 实例在 OAuth 回调时用一把从不离开实例的私钥解密这些令牌。这样，位于 IdP 和 n8n 之间的任何环节（包括反向代理、浏览器和日志）都看不到令牌内容。

## JWE 令牌解密的工作原理 <a id="how-jwe-token-decryption-works"></a>

启用该功能后，n8n 会：

1. 在启动时生成一对 RSA 密钥，并把私钥用你的实例加密密钥加密后存入数据库。
2. 在实例级的 JWKS 端点发布对应的公钥，供你的 IdP 获取。
3. 在 OAuth 回调时，用与 JWE 头中 `kid` 匹配的私钥解密传入的 JWE 令牌。

IdP 用它从你的 JWKS 端点获取的公钥加密每个令牌，结果只有你的实例能解密。

## 开始之前 <a id="before-you-begin"></a>

你需要：

* 在 n8n 实例上设置 `N8N_ENV_FEAT_OAUTH2_JWE=true`。自托管实例可以直接启用；Cloud 上请联系 n8n 支持团队申请。
* 所有 n8n 实例（main 和 worker）使用相同的 `N8N_ENCRYPTION_KEY` 值。n8n 用这把实例密钥来加密静态存储的 JWE 私钥。
* 一个支持以 `RSA-OAEP-256` 密钥加密算法进行 JWE 令牌加密的 IdP。

## 启用 JWE 令牌解密 <a id="enable-jwe-token-decryption"></a>

1. 在**所有** n8n 实例（main 和 worker）上设置以下环境变量：

   ```sh
   N8N_ENV_FEAT_OAUTH2_JWE=true
   ```
2. 重启所有实例。启动时，n8n 会生成 RSA 密钥对并把公钥发布到 JWKS 端点。
3. 要确认功能已生效，请请求 JWKS 端点，检查它返回的密钥带有 `"alg": "RSA-OAEP-256"`：

   ```sh
   curl https://<your-n8n-host>/rest/.well-known/jwks.json
   ```

## 配置你的身份提供程序 <a id="configure-your-identity-provider"></a>

在 IdP 上的 OAuth 2.0 客户端或应用配置中：

1. 为 n8n 连接的客户端启用加密令牌。
2. 把客户端的 JWKS URI 设为你的实例的 JWKS 端点。n8n 会在凭据上显示这个 URL，因此创建凭据后（见下一节）可以直接从中复制。
3. 选择 `RSA-OAEP-256` 作为密钥加密算法（`alg`）。内容加密算法（`enc`）可以搭配 IdP 支持的任意值，例如 `A128CBC-HS256` 或 `A256GCM`。

<details>

<summary>示例：Okta</summary>

1. 在 Okta 管理控制台中，打开 n8n 使用的 OAuth 2.0 应用，或新建一个 Web 应用。
2. 在应用的 OpenID Connect 设置中，启用令牌加密。
3. 把 **Key management algorithm** 设为 `RSA-OAEP-256`，并选择一个内容加密算法（例如 `A256GCM`）。
4. 把 **JWKS URI** 设为 n8n 在凭据的 **JWKS URI** 字段中显示的值。

</details>

## 在 n8n 中配置凭据 <a id="configure-the-credential-in-n8n"></a>

1. 创建或编辑一个 [OAuth 2.0 API 凭据](/integrations/builtin/credentials/httprequest/#using-oauth2)。
2. 打开 **Encrypted Tokens (JWE)** 开关。
3. 复制 **JWKS URI** 字段中的值，如果还没有粘贴过，就把它粘贴到 IdP 的 JWKS URI 设置里。
4. 保存凭据并连接。n8n 会解密 IdP 返回的令牌，并以解密后的形式保存，供工作流使用。

IdP 的响应必须至少包含一个 JWE 加密的令牌（访问令牌、ID 令牌，或两者都有）。如果响应全是明文，n8n 会拒绝并报错 `Expected at least one JWE-encrypted token but received only plaintext`。

## JWKS 端点参考 <a id="jwks-endpoint-reference"></a>

n8n 在以下地址公开实例的公钥：

```
<instance-base-url>/<rest-endpoint>/.well-known/jwks.json
```

| 属性            | 值                                                                                |
| --------------- | -------------------------------------------------------------------------------- |
| 默认路径        | `/rest/.well-known/jwks.json`                                                    |
| 认证            | 无（设计如此，公开可访问）                                                       |
| 速率限制        | 每个 IP 每分钟 `N8N_OAUTH_JWE_JWKS_PER_MINUTE` 次请求（默认 `60`）               |
| 缓存头          | `Cache-Control: public, max-age=3600, must-revalidate`                           |
| 响应格式        | [JWK Set](https://datatracker.ietf.org/doc/html/rfc7517#section-5)（RFC 7517 §5） |

如果你自定义了 `N8N_ENDPOINT_REST`，请把路径中的 `rest` 替换成你的值。

## 支持的算法 <a id="supported-algorithms"></a>

n8n 支持 `RSA-OAEP-256` 用于密钥加密。请配置 IdP 在加密令牌时使用这个 `alg` 值。n8n 不限制内容加密算法（`enc`），IdP 支持的任何值都可以用。

JWKS 模式为椭圆曲线算法（`ECDH-ES` 及其变体）预留了位置，但 n8n 尚未生成 EC 密钥。

## 故障排查 <a id="troubleshooting"></a>

* **凭据上没有出现 Encrypted Tokens (JWE) 开关**：请确认已在每个 n8n 实例上设置 `N8N_ENV_FEAT_OAUTH2_JWE=true`，并且已重启所有实例。
* **报错 `Expected at least one JWE-encrypted token but received only plaintext`**：IdP 返回了明文令牌。请确认已在 IdP 中为该客户端启用令牌加密，并且 IdP 已从你的 JWKS 端点获取过密钥。
* **IdP 无法获取 JWKS URI**：检查 IdP 能否访问 JWKS 端点。反向代理和认证中间件有时会拦截 `/rest/.well-known/jwks.json`。该端点必须无需认证即可公开访问。
* **IdP 获取 JWKS 过于频繁而被限流**：调高 n8n 实例上的 `N8N_OAUTH_JWE_JWKS_PER_MINUTE`，或配置 IdP 在整个 `max-age` 窗口内缓存 JWKS 响应。

## 相关资源 <a id="related-resources"></a>

* [安全](/deploy/host-n8n/configure-n8n/security/)：对自托管实例进行审计、加固和限制。
* [HTTP Request 凭据：使用 OAuth2](/integrations/builtin/credentials/httprequest/#using-oauth2)：设置通用的 OAuth 2.0 凭据。
* [部署环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)：`N8N_ENV_FEAT_OAUTH2_JWE` 和 `N8N_OAUTH_JWE_JWKS_PER_MINUTE` 的参考。
* [加密密钥轮换](/deploy/host-n8n/configure-n8n/security/rotate-encryption-keys/)：轮换保护 JWE 私钥静态存储的数据加密密钥。
* [JSON Web Encryption（RFC 7516）](https://datatracker.ietf.org/doc/html/rfc7516)：JWE 规范。
