---
sidebar_label: OAuth 2.0 提供商配置
---

# OAuth 2.0 提供商配置

<EnterpriseFeature feature="OAuth 2.0 authentication" />

将身份提供商的 token-info 或自省（introspection）端点接入 LiteLLM，再把该端点的响应映射为 LiteLLM 用户与团队。

## 工作原理

客户端将提供商的访问令牌作为 Bearer 令牌发送。LiteLLM 会调用所配置的端点校验该令牌，并识别调用方身份。

令牌可以是 JWT，也可以是不透明令牌，既可以代表用户，也可以代表应用。对于暴露签名密钥的提供商，参见[身份提供商配置](./token_auth.md)。管理界面（Admin UI）登录参见 [OpenID Connect (OIDC) SSO](./admin_ui_sso.md) 或 [SAML SSO](./saml_sso.md)。

提供商校验作用于 LLM API、info 以及 Lens 路由，它并不能替代管理路由上的管理认证。

## 前提条件

准备一个已配置模型的可用代理；下文的测试使用 `my-model`。获取一个代理可访问的 token-info 或自省端点。若使用自省端点，还需获取允许 LiteLLM 调用该端点的客户端凭据。

确定提供商的响应如何映射为 LiteLLM 用户与团队，并通过[访问管理](https://docs.litellm.ai/docs/proxy/access_management/inheritance)配置其资源权限。

## 配置 {#usage}

### 步骤 1：配置校验端点

对于接受带 Bearer 授权的 GET 请求的 token-info 端点，设置其 URL 即可。

```bash
export OAUTH_TOKEN_INFO_ENDPOINT="https://idp.example.com/token/info"
```

对于自省端点，还需配置 LiteLLM 用于向其认证的客户端凭据。

```bash
export OAUTH_TOKEN_INFO_ENDPOINT="https://idp.example.com/oauth2/introspect"
export OAUTH_CLIENT_ID="<introspection-client-id>"
export OAUTH_CLIENT_SECRET="<introspection-client-secret>"
```

当端点 URL 包含 `introspect` 且两组客户端凭据均已设置时，LiteLLM 会发送包含 `token` 的表单编码 POST 请求，并附带 HTTP Basic 客户端认证；否则会发送 GET 请求并携带 `Authorization: Bearer <access-token>`。请使用与所选请求格式兼容的端点。

### 步骤 2：映射提供商的响应

LiteLLM 读取以下顶层响应字段。如果你的提供商使用了不同的字段名，请修改对应的环境变量。

| 环境变量 | 默认响应字段 | 含义 |
| --- | --- | --- |
| `OAUTH_USER_ID_FIELD_NAME` | `sub` | LiteLLM 用户 ID。 |
| `OAUTH_USER_ROLE_FIELD_NAME` | `role` | LiteLLM 角色，例如 `internal_user`。 |
| `OAUTH_USER_TEAM_ID_FIELD_NAME` | `team_id` | LiteLLM 团队 ID。 |

例如，一次成功的响应可以包含以下字段。自省响应还应报告令牌是否处于激活状态。

```json
{
  "active": true,
  "sub": "user-123",
  "role": "internal_user",
  "team_id": "engineering"
}
```

这些字段会被直接读取，不会做嵌套声明或角色名转换。请将提供商配置为返回你打算使用的 LiteLLM ID 与角色。

### 步骤 3：启用提供商校验 {#step-3-enable-oauth2-and-make-a-request}

在现有的代理配置中加入 OAuth2 认证，并保留你已配置的 `model_list`。

```yaml
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  enable_oauth2_auth: true
```

## 测试认证

从你的提供商处获取访问令牌，然后调用代理上已配置的模型。将 `my-model` 替换为对应的 `model_name`。

```bash
export ACCESS_TOKEN="<provider-access-token>"

curl 'http://localhost:4000/v1/chat/completions' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "my-model",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

确认请求在使用有效令牌和预期身份时成功。提供商返回 HTTP 错误，或自省响应显示令牌未激活时，请求会被拒绝。

## 配置参考

### 组合使用提供商校验与 JWT 校验 {#using-oauth2--jwt-together}

| 配置 | 发送给提供商校验的令牌 |
| --- | --- |
| 启用 OAuth2、禁用 JWT 认证 | 覆盖路由上的所有 Bearer 令牌。 |
| 同时启用 OAuth2 与 JWT 认证 | 非 JWT 令牌，以及匹配路由覆盖（routing override）的 JWT；其余 JWT 走 JWT 认证。 |
| 启用 JWT 认证、禁用 OAuth2 | 仅匹配路由覆盖的 JWT；其余 JWT 走 JWT 认证。 |

### 将选定的 JWT 路由到你的提供商 {#route-jwt-shaped-machine-tokens-to-oauth2}

使用 `routing_overrides` 可将选定的 JWT 形态令牌发送到 OAuth2 端点。按上述步骤配置端点与响应字段，并同时配置你的 [JWT 提供商设置](./token_auth.md)。

```yaml
general_settings:
  enable_jwt_auth: true
  enable_oauth2_auth: false
  litellm_jwtauth:
    routing_overrides:
      - iss: "https://machine-idp.example.com"
        client_id: "*LITELLM"
        scope: "App:LiteLLM"
        path: oauth2
```

这条规则会把来自指定 issuer、客户端 ID 以 `LITELLM` 结尾且带有 `App:LiteLLM` 作用域的令牌路由到 OAuth2。如果非 JWT 令牌也应走提供商校验，请同时设置 `enable_oauth2_auth: true`。

### 匹配行为

| 规则 | 行为 |
| --- | --- |
| 支持的选择器 | `iss` 必填；`client_id`、`scope`、`aud` 可选；`path` 固定为 `oauth2`。 |
| 多个选择器 | 所有已配置的选择器都必须匹配。必需声明缺失则匹配失败。 |
| 多条规则 | 任意一条规则匹配即选用 OAuth2。 |
| 字符串或列表 | 每个选择器都接受字符串或列表。选择器中的任一取值都可以匹配列表型声明中的任意一项。 |
| 通配符 | `*` 与 `?` 采用区分大小写的匹配。非 scope 的通配符匹配会拒绝包含空白字符的声明字符串。 |
| scope 字符串 | 以空格分隔的 `scope` 会先拆分为单个作用域再匹配；`iss`、`aud`、`client_id` 字符串从不拆分。 |
| 无匹配规则 | 继续走标准 JWT 校验。 |

例如，下面这条规则对两个 issuer、两个客户端 ID、两个 audience 均予接受。

```yaml
routing_overrides:
  - iss: ["https://machine-idp.example.com", "https://backup-idp.example.com"]
    client_id: ["LITELLM", "LITELLM_BACKUP"]
    aud: ["api://litellm", "api://fallback"]
    path: oauth2
```

将 `routing_overrides` 放在 `general_settings.litellm_jwtauth` 下。路由仅读取未验证的声明来选择校验器；规则匹配并不意味着调用方已通过认证，令牌仍必须由所配置的提供商完成校验。

<a id="debugging"></a>

## 故障排查

检查端点 URL、其要求的 HTTP 方法、客户端凭据以及所配置的响应字段名。提供商返回 HTTP 错误，或自省响应显示令牌未激活时，请求会被拒绝。若同时启用了两种认证方式，还应检查该 JWT 是否匹配某条路由覆盖。

如需更多诊断信息，可使用 [`--detailed_debug`](./cli.md#--detailed_debug) 启动代理。

## 相关指南

使用[身份提供商配置](./token_auth.md)可通过签名密钥完成 JWT 校验；通过 [OpenID Connect](./admin_ui_sso.md) 或 [SAML](./saml_sso.md) 配置浏览器登录；通过[访问管理](https://docs.litellm.ai/docs/proxy/access_management/inheritance)配置资源权限。
