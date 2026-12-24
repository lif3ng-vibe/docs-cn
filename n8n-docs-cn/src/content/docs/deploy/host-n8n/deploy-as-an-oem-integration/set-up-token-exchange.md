---
title: "设置令牌交换"
description: "使用 OAuth 2.0 令牌交换（Token Exchange），通过 iframe SSO 和委托 API 访问，在嵌入式 n8n 实例中认证用户并代表其执行操作。"
---


使用 OAuth 2.0 令牌交换（Token Exchange），通过 iframe SSO 和委托 API 访问，在嵌入式 n8n 实例中认证用户并代表其执行操作。

:::note
**功能可用性**

令牌交换在以下版本可用：

* **n8n Cloud**：企业版
* **自托管**：企业版

通过将 `N8N_ENV_FEAT_TOKEN_EXCHANGE` 环境变量设为 `true` 来启用。自托管实例可以直接设置。n8n Cloud 上请联系 n8n 支持申请。

面向运行外部身份提供方（IdP）或能签发已签名 JWT 的后端的嵌入式集成伙伴。
:::

:::note
**预览状态**

令牌交换是一个由环境开关控制的预览（Preview）功能。在该功能正式发布之前，环境变量、端点路径和 JWT claim 契约都可能变化。请锁定你的 n8n 版本，并在每次升级后重新测试你的集成。
:::

OAuth 2.0 令牌交换（[RFC 8693](https://datatracker.ietf.org/doc/html/rfc8693)）让嵌入式集成伙伴可以在嵌入式 n8n 实例中认证用户并代表其执行操作。令牌交换支持两种用例：

* **iframe SSO**：把外部 JWT 交换为 n8n 会话 cookie，让用户在你把 n8n 嵌入 iframe 时无缝登录。
* **委托 API 访问**：把外部 JWT 交换为 n8n 访问令牌，代表某个用户调用 n8n API，例如触发工作流或管理凭据。

两种流程的起点相同。你的后端用私钥签发一个短时效 JWT。n8n 用已注册的公钥验证它，解析出对应用户，然后返回会话 cookie 或访问令牌。

## 开始之前

你需要：

* 一个启用了令牌交换功能的企业版许可证。
* 在实例上设置的预览功能开关：`N8N_ENV_FEAT_TOKEN_EXCHANGE=true`。
* 一对 RSA 或 EC 密钥，或者你的 IdP 已经发布的 JWKS 端点。参见[生成密钥对](#生成密钥对)。
* 一个通过 HTTPS 提供服务的 n8n 实例。浏览器会拒绝纯 HTTP 下的 `SameSite=None; Secure` 会话 cookie，因此没有 HTTPS 时 iframe SSO 流程会静默失败。如果 n8n 运行在 TLS 终止代理之后，请确保代理设置了 `X-Forwarded-Proto` 头。

## 生成密钥对

你需要一对非对称密钥。你的后端用**私钥**签署 JWT，n8n 用**公钥**验证它们。

**RSA（RS256）**


```bash
# 生成 2048 位 RSA 私钥
openssl genrsa -out private.pem 2048

# 提取公钥
openssl rsa -in private.pem -pubout -out public.pem
```


**EC（ES256）**


```bash
# 使用 P-256 生成 EC 私钥
openssl ecparam -name prime256v1 -genkey -noout -out private.pem

# 提取公钥
openssl ec -in private.pem -pubout -out public.pem
```


`private.pem` 要在后端妥善保密。`public.pem` 的内容则注册到 n8n 的受信任密钥配置中。

如果你的 IdP 已经发布了 JWKS 端点（大多数 OAuth 2.0 和 OIDC 提供方都是如此），可以跳过密钥生成，直接让 n8n 指向该 JWKS URL。参见 [JWKS 密钥来源](#jwks-密钥来源)。

## 环境变量

### 所有配置都必须设置

```bash
# 启用预览模块
N8N_ENV_FEAT_TOKEN_EXCHANGE=true

# 注册你的公钥——参见"配置受信任密钥"
N8N_TOKEN_EXCHANGE_TRUSTED_KEYS='[{ ... }]'
```

### 按流程独立的开关

两种流程相互独立。只启用你用到的端点：

```bash
# iframe SSO：启用嵌入登录端点（POST 或 GET /rest/auth/embed）
N8N_EMBED_LOGIN_ENABLED=true

# 委托 API 访问：启用令牌交换端点（POST /rest/auth/oauth/token）
N8N_TOKEN_EXCHANGE_ENABLED=true
```

嵌入登录端点不要求 `N8N_TOKEN_EXCHANGE_ENABLED`，令牌交换端点也不要求 `N8N_EMBED_LOGIN_ENABLED`。

:::note
**基于文件的配置**

你可以在单个变量名后加 `_FILE`，把它的配置放在单独的文件里。详情参见[将敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

例如，对于较大或多行的 JSON，可以把受信任密钥存在文件里，并设置 `N8N_TOKEN_EXCHANGE_TRUSTED_KEYS_FILE=/path/to/trusted-keys.json`。

### 可选的调优设置

这些都有合理的默认值，通常无需修改：

| 变量                                              | 默认值             | 说明                                                                                                                                                                                                                      |
| ------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_TOKEN_EXCHANGE_MAX_TOKEN_TTL`                | `900`（15 分钟）   | 签发的 n8n 令牌的最长生存时间（秒）。实际过期时间取以下三者的最小值：此值、主体令牌的剩余有效期、执行者令牌的剩余有效期（如存在）。                                                                                       |
| `N8N_TOKEN_EXCHANGE_KEY_REFRESH_INTERVAL_SECONDS` | `300`（5 分钟）    | 当端点未提供缓存生存期时，刷新 JWKS 密钥的回退间隔。每个实例都在启动时刷新密钥；在多主部署中，只有 leader 实例会周期性刷新。                                                                                              |
| `N8N_TOKEN_EXCHANGE_JTI_CLEANUP_INTERVAL_SECONDS` | `60`（1 分钟）     | n8n 清理过期重放保护记录的频率。                                                                                                                                                                                          |
| `N8N_TOKEN_EXCHANGE_JTI_CLEANUP_BATCH_SIZE`       | `1000`             | 每次清理最多删除的过期记录数。                                                                                                                                                                                            |
| `N8N_TOKEN_EXCHANGE_EMBED_LOGIN_PER_MINUTE`       | `20`               | 嵌入登录端点的速率限制（每 IP 每分钟请求数）。                                                                                                                                                                            |
| `N8N_TOKEN_EXCHANGE_TOKEN_EXCHANGE_PER_MINUTE`    | `20`               | 令牌交换端点的速率限制（每 IP 每分钟请求数）。                                                                                                                                                                             |

## 配置受信任密钥

`N8N_TOKEN_EXCHANGE_TRUSTED_KEYS` 环境变量接受一个由受信任密钥来源组成的 JSON 数组。每一项告诉 n8n 如何验证来自你的 IdP 的 JWT。

来源类型有两种：`static`（内联公钥）和 `jwks`（远程 JWKS 端点）。同一个数组里可以混用这两种类型。

### 静态密钥来源

适用于你自己生成了密钥对、并想直接嵌入公钥的情况。

```json
{
	"type": "static",
	"kid": "my-key-1",
	"algorithms": ["RS256"],
	"key": "-----BEGIN PUBLIC KEY-----\nMIIBIjAN...contents-of-public.pem...\n-----END PUBLIC KEY-----",
	"issuer": "https://your-backend.example.com",
	"expectedAudience": "https://your-n8n.example.com",
	"allowedRoles": ["global:member"]
}
```

| 字段               | 是否必需 | 说明                                                                                                                                                                                                |
| ------------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`             | 是       | 必须为 `"static"`。                                                                                                                                                                                 |
| `kid`              | 是       | 密钥 ID。必须与传入 JWT 的 `kid` 头匹配。                                                                                                                                                           |
| `algorithms`       | 是       | 允许的签名算法数组，例如 `["RS256"]`。参见[支持的算法](#支持的算法)。                                                                                                                               |
| `key`              | 是       | PEM 编码的公钥。JSON 中换行用 `\n` 表示。                                                                                                                                                           |
| `issuer`           | 是       | 传入 JWT 中预期的 `iss` claim。                                                                                                                                                                     |
| `expectedAudience` | 否       | 如果设置，JWT 的 `aud` claim 必须与该值匹配。未设置时，n8n 会完全跳过受众校验。生产环境务必设置，使用实例专属的值，例如你的 n8n 基础 URL。                                                           |
| `allowedRoles`     | 否       | 如果设置，则只有这些角色可以通过 `role` claim 分配。只有当你明确希望该集成管理管理员用户时，才包含 `global:admin`。参见[角色处理](#角色处理)。                                                       |

### JWKS 密钥来源

适用于你的 IdP 发布了 JWKS 端点的情况。

```json
{
	"type": "jwks",
	"url": "https://idp.example.com/.well-known/jwks.json",
	"issuer": "https://idp.example.com",
	"expectedAudience": "https://your-n8n.example.com",
	"allowedRoles": ["global:member"]
}
```

| 字段               | 是否必需 | 说明                                                                                                                                                                                                                                   |
| ------------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`             | 是       | 必须为 `"jwks"`。                                                                                                                                                                                                                      |
| `url`              | 是       | JWKS 端点的 URL。                                                                                                                                                                                                                      |
| `issuer`           | 是       | 传入 JWT 中预期的 `iss` claim。                                                                                                                                                                                                        |
| `expectedAudience` | 否       | 如果设置，JWT 的 `aud` claim 必须与该值匹配。未设置时，n8n 会完全跳过受众校验。生产环境务必设置，使用实例专属的值，例如你的 n8n 基础 URL。                                                                                              |
| `allowedRoles`     | 否       | 如果设置，则只有这些角色可以通过 `role` claim 分配。参见[角色处理](#角色处理)。                                                                                                                                                        |
| `cacheTtlSeconds`  | 否       | 当 JWKS 端点未发送 `Cache-Control: max-age` 头时的回退缓存时长。若该头存在则优先使用。默认 3600 秒。有效值限制在 60 到 86400 秒之间。                                                                                                   |

### 完整示例

```json
[
	{
		"type": "static",
		"kid": "my-static-key-1",
		"algorithms": ["RS256"],
		"key": "-----BEGIN PUBLIC KEY-----\nMIIBIjAN...your-key-here...\n-----END PUBLIC KEY-----",
		"issuer": "https://your-backend.example.com",
		"expectedAudience": "https://your-n8n.example.com",
		"allowedRoles": ["global:member"]
	},
	{
		"type": "jwks",
		"url": "https://idp.example.com/.well-known/jwks.json",
		"issuer": "https://idp.example.com",
		"expectedAudience": "https://your-n8n.example.com"
	}
]
```

### 支持的算法

n8n 只接受非对称算法，排除 HMAC 和 `none`。

| 算法族         | 算法                      |
| -------------- | ------------------------- |
| RSA            | `RS256`、`RS384`、`RS512` |
| RSA-PSS        | `PS256`、`PS384`、`PS512` |
| 椭圆曲线       | `ES256`、`ES384`、`ES512` |
| 爱德华兹曲线   | `EdDSA`                   |

对于静态密钥，配置中的算法必须属于同一算法族，并与密钥类型匹配。对于 JWKS 密钥，n8n 会根据 JWK 的 `alg` 与 `kty` 或 `crv` 字段自动推断算法。

## 必需和可选的 JWT claim

### 必需的 claim

你的 IdP 令牌必须包含以下 claim，n8n 才会接受它们：

| Claim | 类型                   | 说明                                                                                                                     |
| ----- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `sub` | string                 | 主体标识符。用户在 IdP 上的唯一 ID。                                                                                     |
| `iss` | string（URL）          | 签发者。必须与受信任密钥配置中的 `issuer` 匹配。                                                                         |
| `aud` | string 或 string 数组  | 受众。必须存在。只有当受信任密钥来源配置了 `expectedAudience` 时，n8n 才会校验其值。                                     |
| `iat` | number                 | 签发时间戳（Unix epoch 秒）。                                                                                            |
| `exp` | number                 | 过期时间戳（Unix epoch 秒）。                                                                                            |
| `jti` | string                 | 唯一令牌 ID。n8n 对每个值只接受一次（重放保护）。                                                                        |

### 可选的 claim

| Claim         | 类型                 | 说明                                                                                                                                                                                               |
| ------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `email`       | string（有效邮箱）   | 用户邮箱，用于匹配已有的 n8n 用户。JIT 开通（即 n8n 尚不认识的用户首次登录）必需。除非你确信所有用户都已存在，否则请始终发送该 claim。                                                              |
| `given_name`  | string               | 名，同步到 n8n 用户资料。                                                                                                                                                                          |
| `family_name` | string               | 姓，同步到 n8n 用户资料。                                                                                                                                                                          |
| `role`        | string               | 要分配的 n8n 角色，例如 `global:member` 或 `global:admin`。参见[用户开通](#用户开通)。                                                                                                             |
| `nbf`         | number               | 生效时间戳（not-before）。                                                                                                                                                                         |

## iframe SSO 流程

把 n8n 嵌入 iframe 时使用此流程。n8n 用会话 cookie 透明地完成用户登录。

```mermaid
sequenceDiagram
    participant Browser as User browser
    participant Backend as Your backend
    participant n8n as n8n instance

    Browser->>Backend: 1. Load iframe
    Backend->>Backend: 2. Mint JWT (private key)
    Backend-->>Browser: 3. Return auto-submitting form (token)
    Browser->>n8n: 4. POST /rest/auth/embed (token in body)
    n8n->>n8n: 5. Verify JWT
    n8n->>n8n: 6. Resolve user
    n8n->>n8n: 7. Set session cookie
    n8n-->>Browser: 8. Redirect (with session cookie)
    Browser->>n8n: 9. User is logged in, loads n8n UI
```

### 第 1 步：在后端签发 JWT

你的后端用私钥创建一个短时效 JWT。

```javascript
const fs = require('fs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

const privateKey = fs.readFileSync('private.pem', 'utf8');
const now = Math.floor(Date.now() / 1000);

const token = jwt.sign(
	{
		sub: 'user-id-in-your-system',           // unique user identifier
		iss: 'https://your-backend.example.com', // must match trusted key config
		aud: 'https://your-n8n.example.com',     // must match expectedAudience (if set)
		iat: now,
		exp: now + 30,                           // short-lived: 30 seconds
		jti: randomUUID(),                       // unique per request
		email: 'user@example.com',               // required for first-time users
		given_name: 'Jane',                      // optional
		family_name: 'Doe',                      // optional
		role: 'global:member',                   // optional
	},
	privateKey,
	{ algorithm: 'RS256', header: { kid: 'my-key-1' } }
);
```

:::caution
**最长生存时间 60 秒**

对于嵌入登录流程，JWT 的生存时间（`exp - iat`）不得超过 60 秒。n8n 会在服务端强制执行。
:::

### 第 2 步：把令牌发送到嵌入端点

以表单提交的方式把令牌发送到 `POST /rest/auth/embed`。把 iframe 的 `src` 指向你后端上一个返回自动提交表单的页面：

```html
<form method="POST" action="https://your-n8n.example.com/rest/auth/embed">
	<input type="hidden" name="token" value="<jwt>">
	<input type="hidden" name="redirectTo" value="/workflow/abc123">
</form>
<script>document.forms[0].submit();</script>
```

可选的 `redirectTo` 字段只接受以 `/` 开头的相对路径。绝对 URL 或其他任何值都会回退到 `/`。

还有一种 `GET /rest/auth/embed?token=<jwt>&redirectTo=/workflow/abc123` 变体。优先使用 POST 表单：GET 方式下，令牌会出现在服务器和代理日志、浏览器历史记录中，甚至可能出现在 `Referer` 头里。如果必须使用 GET，请确保你的基础设施会从日志中清除查询字符串。

### 第 3 步：n8n 验证并签发会话

n8n 验证 JWT 签名，解析或开通用户（参见[用户开通](#用户开通)），设置安全的会话 cookie（`SameSite=None; Secure`），并重定向到指定路径。

### 第三方 Cookie 限制

当 n8n 与你的产品不在同一个可注册域名下运行时，会话 cookie 就是第三方 cookie。浏览器的隐私特性（例如 Safari 的智能防跟踪和 Chrome 的第三方 cookie 限制）可能会阻止或分区它，从而破坏 iframe 登录。把 n8n 托管在你产品站点的子域名上，例如 `automation.your-product.example.com`，即可避免这个问题。

## 委托 API 访问流程

当你的后端需要代表用户调用 n8n API（例如以编程方式触发工作流或管理凭据）时，使用此流程。

此流程支持可选的**执行者令牌**（actor token）来实现委托。执行者（actor）——例如服务账号或管理员——代表主体（subject，即最终用户）执行操作。这样可以实现审计归因：n8n 会同时记录是谁执行了操作、以及代表谁执行。

提供执行者令牌时，n8n 会以**执行者**的身份和权限来授权 API 调用。n8n 记录主体仅用于审计归因，主体不会限制该令牌能做什么。这一点与 RFC 8693 不同——在 RFC 8693 中，主体通常仍是有效主体。请选择一个 n8n 角色只授予集成所需权限的执行者。

```mermaid
sequenceDiagram
    participant Backend as Your backend
    participant n8n as n8n instance

    Backend->>Backend: 1. Mint subject JWT (+ optional actor JWT)
    Backend->>n8n: 2. POST /rest/auth/oauth/token (token-exchange grant)
    n8n->>n8n: 3. Verify JWTs
    n8n->>n8n: 4. Resolve users
    n8n->>n8n: 5. Issue n8n access token
    n8n-->>Backend: 6. access_token, token_type, expires_in
    Backend->>n8n: 7. Call n8n APIs with Bearer token
```

### 第 1 步：在后端签发多个 JWT

创建代表最终用户的主体令牌。嵌入流程中的 60 秒限制在这里不适用。签发的 n8n 访问令牌会在以下三者的最小值之后过期：主体令牌的剩余有效期、执行者令牌的剩余有效期（如存在）、`N8N_TOKEN_EXCHANGE_MAX_TOKEN_TTL`（默认 15 分钟）。

```javascript
const now = Math.floor(Date.now() / 1000);

const subjectToken = jwt.sign(
	{
		sub: 'end-user-id',
		iss: 'https://your-backend.example.com',
		aud: 'https://your-n8n.example.com',
		iat: now,
		exp: now + 900,                         // bounds the issued token's lifetime
		jti: randomUUID(),
		email: 'user@example.com',
		role: 'global:member',
	},
	privateKey,
	{ algorithm: 'RS256', header: { kid: 'my-key-1' } }
);
```

如果要委托，还需签发一个代表执行该操作的服务或管理员的执行者令牌。执行者的 n8n 角色决定了所签发令牌的权限，因此应尽量保持最小权限：

```javascript
const actorToken = jwt.sign(
	{
		sub: 'service-account-id',
		iss: 'https://your-backend.example.com',
		aud: 'https://your-n8n.example.com',
		iat: now,
		exp: now + 900,
		jti: randomUUID(),
		email: 'service@example.com',
	},
	privateKey,
	{ algorithm: 'RS256', header: { kid: 'my-key-1' } }
);
```

### 第 2 步：交换获取 n8n 访问令牌

```bash
curl -X POST https://your-n8n.example.com/rest/auth/oauth/token \
	-H "Content-Type: application/x-www-form-urlencoded" \
	-d "grant_type=urn:ietf:params:oauth:grant-type:token-exchange" \
	-d "subject_token=<subject-jwt>" \
	-d "actor_token=<actor-jwt>"
```

请求字段（`application/x-www-form-urlencoded`）：

| 字段                   | 是否必需 | 说明                                                                                                                                                                        |
| ---------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `grant_type`           | 是       | 必须为 `urn:ietf:params:oauth:grant-type:token-exchange`。                                                                                                                  |
| `subject_token`        | 是       | 代表最终用户的 JWT。                                                                                                                                                        |
| `subject_token_type`   | 否       | 令牌类型标识。n8n 接受但忽略该字段。RFC 8693 要求此字段，因此如果你使用符合规范的客户端库，请发送 `urn:ietf:params:oauth:token-type:jwt`。                                  |
| `actor_token`          | 否       | 代表执行者的 JWT（用于委托）。                                                                                                                                              |
| `actor_token_type`     | 否       | 执行者令牌类型标识。与 `subject_token_type` 一样被接受但忽略。                                                                                                              |
| `requested_token_type` | 否       | 请求的令牌类型标识。被接受但忽略。n8n 总是签发访问令牌。                                                                                                                    |
| `scope`                | 否       | 请求的 scope（最多 1024 个字符）。会记录到签发的令牌和审计事件中，但不做强制限制。                                                                                          |
| `audience`             | 否       | 目标受众（最多 1024 个字符）。被接受但忽略。                                                                                                                                |
| `resource`             | 否       | 目标资源 URI，以空格分隔（最多 2048 个字符）。会记录到签发的令牌和审计事件中，但不做强制限制。                                                                              |

:::caution
**scope 不会被强制执行**

签发的访问令牌携带实际执行用户的全部权限：发送执行者令牌时为执行者的权限，否则为主体的权限。n8n 记录 `scope` 和 `resource` 仅用于审计，不会据此限制令牌。要限制集成的能力，请改用低权限的执行者和 `allowedRoles` 设置。
:::

成功响应（`200 OK`）：

```json
{
	"access_token": "<n8n-jwt>",
	"token_type": "Bearer",
	"expires_in": 900,
	"issued_token_type": "urn:ietf:params:oauth:token-type:access_token"
}
```

### 第 3 步：使用访问令牌

在后续的 n8n API 调用中携带该令牌：

```bash
curl https://your-n8n.example.com/api/v1/workflows \
	-H "Authorization: Bearer <access-token>"
```

令牌会在 `expires_in` 秒后过期。过期后请请求新的令牌。不要复用最初的外部 JWT，因为每个 `jti` 只能使用一次。

## 用户开通

交换令牌时，n8n 按以下顺序把外部身份解析为 n8n 用户：

1. **已知身份**：n8n 在其身份存储中查找 `sub` claim。如果之前的交换已把该 `sub` 关联到某个 n8n 用户，n8n 就返回那个用户。
2. **邮箱回退**：如果 `sub` 未知但 JWT 包含 `email` claim，n8n 会查找具有该邮箱的现有用户。找到后，此后 n8n 会把外部身份关联到该用户。
3. **即时开通（JIT provisioning）**：若两者都不匹配，n8n 会自动创建一个新用户。为此 JWT 必须包含 `email` claim。n8n 创建的新用户禁用了密码登录，因此只能通过令牌交换认证。

### 角色处理

如果包含 `role` claim，你的 IdP 就成为该用户全局角色的权威来源：n8n 会在每次交换时应用它，覆盖在 n8n UI 中分配的角色。除非你在 IdP 中管理角色，否则请省略该 claim。

| 场景                                                     | 行为                                                                                                                      |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 新用户，无 `role` claim                                  | 分配 `global:member`。                                                                                                    |
| 新用户，带 `role` claim                                  | 分配该 claim 指定的角色。若角色无法识别、是 `global:owner`，或不在 `allowedRoles` 中，交换会失败。                         |
| 现有用户，无 `role` claim                                | 角色不变。                                                                                                                |
| 现有用户，带有效的 `role` claim                          | 角色不同则更新。若角色不在 `allowedRoles` 中，交换会失败。                                                                |
| 现有用户，带无法识别或 `global:owner` 的 `role` claim    | 忽略该 claim 并在服务端记录警告。登录继续进行，角色保持不变。                                                             |
| 现有用户为 `global:owner`                                | 完全跳过角色同步。所有者角色无法通过令牌交换更改。                                                                        |

### 资料同步

n8n 会在每次登录时把 `given_name` 和 `family_name` claim 同步到用户资料。只有当值与已存储的内容不同时才会应用更改，超过 32 个字符的值会被截断。

## 安全考量

### 短时效令牌

* 嵌入流程的外部 JWT 生存时间最多 60 秒（`exp - iat <= 60`）。
* 对于令牌交换流程，签发的 n8n 令牌过期时间是以下三者的最小值：主体令牌的剩余有效期、执行者令牌的剩余有效期（如存在）、`N8N_TOKEN_EXCHANGE_MAX_TOKEN_TTL`（默认 900 秒）。
* 在令牌交换流程中，当计算出的签发令牌过期时间不足 5 秒时，n8n 会拒绝请求。

### 重放保护

每个外部 JWT 都必须包含唯一的 `jti`（JWT ID）claim。n8n 会记录每个 `jti`，并拒绝任何 `jti` 已被使用过的令牌。过期的 `jti` 记录会被 n8n 自动清理。

### 仅接受非对称签名

n8n 只接受非对称算法（RSA、EC、EdDSA）。它在设计上就拒绝 `HS256` 等 HMAC 算法和 `none`。这确保 n8n 永远不需要接触你的签名密钥。

### 受众限制

务必在每个受信任密钥来源上都设置 `expectedAudience`。不设置时，n8n 会跳过受众校验，来自所配置签发者的任何有效令牌都可以完成交换——包括你的 IdP 为其他服务或其他 n8n 实例签发的令牌。请使用实例专属的值，例如你的 n8n 基础 URL。

### 角色限制

受信任密钥来源上的 `allowedRoles` 字段限制了可以通过令牌交换分配哪些角色。用它来强制最小权限，例如把某个嵌入式集成限制为只能开通 `global:member` 用户。OAuth 的 `scope` 和 `resource` 请求字段不限制权限。参见[第 2 步：交换获取 n8n 访问令牌](#第-2-步交换获取-n8n-访问令牌)。

### 限制嵌入框架

嵌入会话 cookie 使用 `SameSite=None`，因此浏览器会在任何第三方 iframe 上下文中发送它。请限制哪些站点可以把你的 n8n 实例放入框架：配置反向代理发送 `Content-Security-Policy: frame-ancestors` 头，其中只列出你产品的源。绝不要整体关闭框架嵌入保护。

### 密钥轮换与泄露

要不停机轮换密钥，先向 `N8N_TOKEN_EXCHANGE_TRUSTED_KEYS` 添加一个带新 `kid` 的新条目，把后端切换为用新密钥签名，然后移除旧条目。如果私钥泄露，请立即移除其条目。这会阻止新的交换，但已签发的 n8n 令牌和会话在到期前仍然有效，受短令牌时效的约束。

### 审计归因

n8n 会为所有令牌交换活动发出审计事件：

| 事件                                          | 触发时机                                         |
| --------------------------------------------- | ------------------------------------------------ |
| `n8n.audit.token-exchange.succeeded`          | 令牌交换成功。                                   |
| `n8n.audit.token-exchange.failed`             | 令牌交换失败（含失败原因）。                     |
| `n8n.audit.token-exchange.embed-login`        | 嵌入登录成功。                                   |
| `n8n.audit.token-exchange.embed-login-failed` | 嵌入登录失败（含失败原因）。                     |
| `n8n.audit.token-exchange.user-provisioned`   | 通过 JIT 开通创建了新用户。                      |
| `n8n.audit.token-exchange.identity-linked`    | 现有用户关联了新的外部身份。                     |
| `n8n.audit.token-exchange.role-updated`       | 通过令牌交换更改了用户角色。                     |

使用执行者令牌流程时，n8n 会同时记录主体（代表谁）和执行者（谁执行了操作），从而在审计日志中实现完整归因。

## 验证你的配置

签发一个一次性 JWT 并完成交换。把[第 1 步示例](#第-1-步在后端签发-jwt)保存为 `mint-token.js`，在末尾加上 `console.log(token);`，然后运行：

```bash
node mint-token.js
```

然后调用令牌交换端点：

```bash
curl -X POST https://your-n8n.example.com/rest/auth/oauth/token \
	-H "Content-Type: application/x-www-form-urlencoded" \
	-d "grant_type=urn:ietf:params:oauth:grant-type:token-exchange" \
	-d "subject_token=<jwt>"
```

收到带 `access_token` 的 `200` 响应，说明你的密钥、claim 和配置都能正常工作。对于嵌入流程，在浏览器中向 `POST /rest/auth/embed` 提交一个新令牌，应能看到 n8n UI 加载出来。

## 故障排查

| 症状                                                                      | 可能原因                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 两个端点都返回 `404`                                                      | 预览开关 `N8N_ENV_FEAT_TOKEN_EXCHANGE` 不是 `true`，或者你的许可证不包含令牌交换功能。n8n 完全不会加载该模块。                                                                                                                              |
| `501 - Token exchange is not enabled on this instance`                    | `N8N_TOKEN_EXCHANGE_ENABLED` 不是 `true`。                                                                                                                                                                                                                                                                  |
| `501 - Embed login is not enabled on this instance`                       | `N8N_EMBED_LOGIN_ENABLED` 不是 `true`。                                                                                                                                                                                                                                                                     |
| `400 - unsupported_grant_type`                                            | `grant_type` 字段缺失，或不完全等于 `urn:ietf:params:oauth:grant-type:token-exchange`。                                                                                                                                                                                                                     |
| 带 `Token exchange failed` 描述的 `400 - invalid_grant`                   | 令牌交换端点上的任何令牌验证失败：签名无效、`kid` 未知、缺少 `kid` 头、`jti` 被重放、令牌过期或临近过期、受众不匹配，或角色不被允许。n8n 刻意只返回笼统的描述。具体原因请查看 n8n 服务器日志。                                                                                                              |
| 带 `Token claims validation failed` 描述的 `400 - invalid_request`        | 令牌交换端点上：JWT 缺少必需的 claim（`sub`、`iss`、`aud`、`iat`、`exp`、`jti`），或某个 claim 类型错误。                                                                                                                                                                                                    |
| 嵌入端点返回 `401`                                                        | 响应中包含具体的失败信息，例如 `Token has already been used`（`jti` 被重放）、`Token lifetime exceeds maximum allowed`（嵌入令牌必须满足 `exp - iat <= 60` 秒），或 `Token header missing kid`。                                                                                                            |
| 嵌入端点返回 `500`                                                        | JWT 缺少必需的 claim，或某个 claim 类型错误。                                                                                                                                                                                                                                                               |
| iframe 中直接显示了原始 JSON 错误                                         | 嵌入登录失败会返回 JSON 响应，且没有错误重定向。请对照上表检查报错信息。                                                                                                                                                                                                                                    |
| 嵌入登录后会话 cookie 未设置                                              | 实例未通过 HTTPS 提供服务，或 TLS 终止代理没有转发 `X-Forwarded-Proto`。浏览器会拒绝纯 HTTP 下的 `SameSite=None; Secure` cookie。第三方 cookie 限制也可能阻止该 cookie，参见[第三方 Cookie 限制](#第三方-cookie-限制)。                                                                                       |
| 首次登录时用户未创建                                                      | JWT 缺少 `email` claim，而 JIT 开通必需该 claim。                                                                                                                                                                                                                                                           |
| 角色未应用                                                                | 对现有用户，n8n 会忽略无法识别的以及 `global:owner` 的 `role` claim，并在服务端记录警告。有效但不在 `allowedRoles` 中的角色则会直接拒绝交换。参见[角色处理](#角色处理)。                                                                                                                                    |

## 相关资源

* [OEM 部署概述](/deploy/host-n8n/deploy-as-an-oem-integration/)：把 n8n 的界面嵌入并呈现在你的产品中。
* [前提条件](/deploy/host-n8n/deploy-as-an-oem-integration/prerequisites/)
* [管理工作流](/deploy/host-n8n/deploy-as-an-oem-integration/manage-workflows/)
* [设置 SSO](/deploy/host-n8n/configure-n8n/security/configure-sso/)：通过 SAML 或 OIDC 实现全组织的单点登录。
* [HTTP Request 凭据：使用 OAuth2](/integrations/builtin/credentials/httprequest/#using-oauth2)：配置通用的 OAuth 2.0 凭据。
* [OAuth 2.0 令牌交换（RFC 8693）](https://datatracker.ietf.org/doc/html/rfc8693)：令牌交换规范。
