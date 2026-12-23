# 身份提供商设置

连接你的身份提供商（identity provider），让客户端能够用它的 JWT 访问令牌调用 LiteLLM。

<EnterpriseFeature feature="JWT-based Auth" />

## 工作原理

LiteLLM 用提供商的签名密钥校验令牌的签名、签发者（issuer）和受众（audience），然后把它的声明（claim）映射到一个用户、团队或虚拟密钥（virtual key）。令牌可以标识一个用户、一个应用，或一个工作负载（例如 Kubernetes Pod）。

如果你的提供商需要 token-info 或自省（introspection）端点，请使用 [OAuth 2.0 提供商设置](./oauth2.md)。管理界面（Admin UI）登录请使用 [OpenID Connect（OIDC）SSO](./admin_ui_sso.md) 或 [SAML SSO](./saml_sso.md)。

## 前提条件

使用一个已配置好模型和数据库、可正常工作的代理。获取提供商的 JWKS 或 OIDC 发现 URL，并将其配置为面向 LiteLLM 的受众签发令牌。下面的测试使用一个名为 `my-model` 的已配置模型。

<a id="choose-a-flow"></a>

选择令牌标识调用方的方式：

| 你想做的事 | 指南 |
| --- | --- |
| 从令牌声明识别用户和团队 | [把身份映射到用户和团队](https://docs.litellm.ai/docs/proxy/jwt_user_team_auth) |
| 把 JWT 调用方解析为虚拟密钥 | [把身份映射到虚拟密钥](./jwt_key_mapping.md) |
| 用 Kubernetes ServiceAccount 令牌认证 Pod | [认证 Kubernetes 工作负载](https://docs.litellm.ai/docs/proxy/jwt_auth_reference) |
| 用 IAM 角色认证 EC2、ECS、Lambda 及其他 AWS 工作负载 | [认证 AWS IAM 工作负载](https://docs.litellm.ai/docs/proxy/jwt_auth_reference) |
| 用 SPIFFE JWT-SVID 认证服务和智能体 | [认证 SPIFFE 工作负载](https://docs.litellm.ai/docs/proxy/spiffe_auth) |

在执行声明映射流程之前，先完成下文的提供商设置。在[访问管理](https://docs.litellm.ai/docs/proxy/access_management/inheritance)中配置映射身份的权限。

<a id="connect-your-identity-provider"></a>

## 设置 {#usage}

### 1. 设置提供商、签发者与受众

使用提供商的 JWKS 端点或其 OIDC 发现 URL。发现 URL 以 `/.well-known/openid-configuration` 结尾；LiteLLM 会沿着其中的 `jwks_uri` 获取签名密钥。

```bash
export JWT_PUBLIC_KEY_URL="https://keycloak.example.com/realms/my-realm/.well-known/openid-configuration"
export JWT_ISSUER="https://keycloak.example.com/realms/my-realm"
export JWT_AUDIENCE="litellm-proxy"
```

`JWT_ISSUER` 必须与令牌的 `iss` 声明完全一致。`JWT_AUDIENCE` 必须与令牌的 `aud` 声明一致；当 `aud` 是列表时，与其中的某个值一致。请把身份提供商配置为面向该受众签发访问令牌。

也可以改在 `config.yaml` 的 `litellm_jwtauth` 下设置签名密钥和受众 <SinceVersion v="1.112.0" />。在那里设置的每个值都优先于对应的环境变量，并且可以是 `os.environ/` 引用。当任一值为空，或是指向未设置变量的 `os.environ/` 引用时，代理会拒绝启动。

```yaml title="config.yaml"
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    public_key_url: https://login.microsoftonline.com/<tenant_id>/discovery/v2.0/keys
    audience: <client_id>
```

:::important

当 `JWT_ISSUER` 未设置，或 `JWT_AUDIENCE` 与 `litellm_jwtauth.audience` 均未设置时，签发者和受众校验会分别被禁用。两者都要设置，这样仅凭有效签名不足以认证一个为其他应用签发的令牌。

:::

对于多个身份提供商，使用[按 issuer 配置](https://docs.litellm.ai/docs/proxy/jwt_auth_reference)为每个提供商提供各自的签名密钥、受众和声明映射。

### 2. 启用 JWT 认证

在代理配置中加入 `enable_jwt_auth`。保留你现有的模型和数据库配置。

```yaml title="config.yaml"
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  enable_jwt_auth: true
```

### 3. 映射身份

配置[用户和团队声明](https://docs.litellm.ai/docs/proxy/jwt_user_team_auth)或[虚拟密钥映射](./jwt_key_mapping.md)。测试之前，先完成映射身份的[访问设置](https://docs.litellm.ai/docs/proxy/access_management/inheritance)。

<a id="3-send-the-access-token"></a>

## 测试认证

完成所选流程后，从身份提供商或工作负载平台获取一个令牌，并把它作为 bearer 令牌发送。OAuth 应用使用提供商支持的授权方式：委托访问用用户登录流程，机器对机器访问用客户端凭据。Kubernetes 工作负载使用其投影的 ServiceAccount 令牌。

```bash
curl 'http://localhost:4000/v1/chat/completions' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "my-model",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

把 `my-model` 替换成代理配置中调用方可访问的模型名。

<a id="configuration-and-troubleshooting"></a>

## 配置参考

| 配置项 | 用途 |
| --- | --- |
| `JWT_PUBLIC_KEY_URL` | 提供商 JWKS 端点或 OIDC 发现 URL。 |
| `JWT_ISSUER` | 期望的 `iss` 声明。不设置则禁用签发者校验。 |
| `JWT_AUDIENCE` | 期望的 `aud` 声明或其中某个值。不设置则禁用受众校验。 |
| `general_settings.litellm_jwtauth.public_key_url` | 与 `JWT_PUBLIC_KEY_URL` 相同；两者都设置时用它替代。 |
| `general_settings.litellm_jwtauth.audience` | 与 `JWT_AUDIENCE` 相同；两者都设置时用它替代。 |
| `general_settings.enable_jwt_auth` | 启用 JWT 认证。 |

多提供商、支持的令牌类型、身份声明映射和密钥缓存详见 [JWT 配置参考](https://docs.litellm.ai/docs/proxy/jwt_auth_reference)。

## 故障排查

签名、签发者、受众或签名密钥相关的错误，请使用 [JWT 故障排查](https://docs.litellm.ai/docs/proxy/jwt_auth_reference)。确认提供商签发了预期的令牌，且代理能够获取其签名密钥。

如果令牌解析到了预期的身份，但资源请求被拒绝，请检查 [JWT 权限](https://docs.litellm.ai/docs/proxy/access_management/jwt_permissions)。

## 相关指南

<a id="jwt-to-virtual-key-mapping"></a>
<a id="beta-jwt-to-virtual-key-mapping"></a>

JWT 到虚拟密钥的设置和管理现已移至[把身份映射到虚拟密钥](./jwt_key_mapping.md)。

<a id="oidc-userinfo-endpoint"></a>
<a id="route-jwt-shaped-machine-tokens-to-oauth2"></a>

Token-info 端点、自省以及机器令牌的路由见 [OAuth 2.0 提供商设置](./oauth2.md)。
