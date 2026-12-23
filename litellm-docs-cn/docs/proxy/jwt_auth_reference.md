# JWT 配置参考

{/* keep-version-note */}

在[连接身份提供商](./token_auth.md)之后使用本参考。把验证通过的声明映射到[用户与团队](./jwt_user_team_auth.md)或[已有的虚拟密钥（virtual key）](./jwt_key_mapping.md)。资源与路由权限在[访问管理](./access_management/jwt_permissions.md)中配置。

<EnterpriseFeature feature="JWT-based Auth" />

## 多个身份提供商 {#multiple-oidc-providers}

### 按 issuer 单独配置 {#per-issuer-claim-mapping}

当你信任多个提供商，或需要为每个提供商配置不同的声明映射时，配置 `litellm_jwtauth.issuers`。LiteLLM 会把令牌的 `iss` 匹配到其中一个条目，然后用该条目校验令牌的签名、issuer（签发者）和受众（audience）。

```yaml title="config.yaml"
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_upsert: true
    issuers:
      - issuer: "https://keycloak.example.com/realms/my-realm"
        audience: "litellm-proxy"
        user_id_jwt_field: "sub"
        user_email_jwt_field: "email"
        team_ids_jwt_field: "groups"
      - issuer: "https://workloads.example.com"
        jwks_url: "https://workloads.example.com/.well-known/jwks.json"
        audience: "litellm-proxy"
        team_id_jwt_field: "sub"
```

第一个提供商的 `sub` 标识用户；第二个提供商的 `sub` 标识团队。在这些映射的基础上，再为解析出的身份配置[权限](./access_management/jwt_permissions.md)。

| 字段 | 行为 |
| --- | --- |
| `issuer` | 必填。期望的 `iss` 精确取值，包括协议头（scheme）和末尾斜杠。 |
| `audience` | 期望的受众。除非设置了 `disable_audience_validation: true`，否则必填。 |
| `disable_audience_validation` | 显式跳过受众检查。不能与 `audience` 组合使用。 |
| `jwks_url` | 可选的 JWKS URL。不设置时，LiteLLM 会读取该 issuer 的 OIDC 发现文档，并跟随其中的 `jwks_uri`。 |
| `spiffe_trust_domain` | <SinceVersion v="1.116.0" /> 该 issuer 为之签名的 SPIFFE 信任域，例如 `example.org`。设置后，LiteLLM 只接受属于该域内 ID 的 JWT-SVID，并且该 issuer 的 `virtual_key_claim_field` 与 `unregistered_jwt_client_behavior` 默认取 `sub` 和 `reject`，而不是全局取值。参见[对 SPIFFE 工作负载进行身份验证](./spiffe_auth.md)。 |
| 声明映射 | `user_id_jwt_field`、`user_email_jwt_field`、`team_id_jwt_field`、`team_ids_jwt_field`、`org_id_jwt_field` 和 `end_user_id_jwt_field` 会为该 issuer 覆盖各自的全局对应项。 |

issuer 条目中省略的映射会回退到全局 `litellm_jwtauth` 设置。当同一个声明在不同提供商处含义不同时，把映射移入各 issuer 条目。

:::important

`issuers` 是路由配置，不是允许名单。未匹配的 `iss` 会回退到全局的 `JWT_PUBLIC_KEY_URL`、`JWT_ISSUER` 和 `JWT_AUDIENCE` 路径；其中若设置了 `litellm_jwtauth.public_key_url` 和 `litellm_jwtauth.audience`，它们会分别取代对应的环境变量。如果只允许已配置的 issuer 完成认证，请把这两个密钥 URL 设置都留空。

:::

### 共享 JWKS 列表

`JWT_PUBLIC_KEY_URL` 也接受以逗号分隔的多个 JWKS 或发现 URL：

```bash
export JWT_PUBLIC_KEY_URL="https://provider-a.example.com/.well-known/openid-configuration,https://provider-b.example.com/.well-known/jwks.json"
```

这条路径会按顺序搜索各个 URL，并使用第一个与令牌请求头中 `kid` 匹配的密钥。`iss` 声明不会用来选择提供商。所有提供商共用同一套声明映射，以及同一个全局 `JWT_ISSUER` 和 `JWT_AUDIENCE` 取值。如果两个提供商发布了相同的 `kid`，第一个匹配的密钥生效，即使它属于错误的提供商。

当你需要校验不同的 issuer 或受众时，请优先使用按 issuer 单独配置。

### 支持的令牌类型 {#provider-compatibility}

LiteLLM 接受使用 RS256/384/512、PS256/384/512、ES256/384/512 和 EdDSA 的非对称签名。HMAC 算法（`HS*`）会被拒绝。提供商必须以 JWKS 形式发布密钥，可以直接发布，也可以通过 OIDC 发现机制。

令牌的 `kid` 用于在 JWKS 中选定一把密钥。不带 `kid` 的令牌只能匹配恰好只含一把密钥的密钥集。LiteLLM 会校验签名和过期时间，若存在 `nbf` 和 `iat` 也会一并校验。全局 issuer 与受众检查仅在相应环境变量已设置时启用；按 issuer 条目则必须提供受众，或显式选择退出。

## 通过身份感知代理登录

把 `general_settings.litellm_key_header_name` 设置为你的身份感知代理（identity-aware proxy）发送的断言（assertion）请求头。启用 JWT 认证后，LiteLLM 在该请求头中既接受原始 JWT，也接受 `Bearer <JWT>` 形式。同一套 JWT 校验、用户与团队映射以及路由权限，同时适用于推理和管理 API。断言请求头存在时优先生效，并会从发往上游的请求中移除、在记录的请求头中脱敏。若它不存在，常规的 LiteLLM 凭证请求头仍然可用。

用网络规则或你身份感知代理的源站防护，让 LiteLLM 只能经由该代理访问。这样即便断言泄露且仍在有效期内，也无法绕过代理直接重放到 LiteLLM。

配置你的身份感知代理，让它替换客户端提供的任何断言请求头。使用与应用配置完全一致的 issuer 和受众。把一个稳定的身份声明映射到已授权的 LiteLLM 用户或团队。

独立的 Rust 网关尚不支持 `litellm_key_header_name`。该方案请使用基于 Python 的代理。

IAP 登录尚不支持 MCP。既有的 MCP JWT 认证保持不变。IAP 仪表板会话无法为原生客户端签发独立的 LiteLLM 凭证。

对于仪表板，请把 UI 及其 API 都放在身份感知代理之后。登录页面收到断言时，会重定向到 `/sso/key/generate` 校验 JWT 并启动仪表板会话。代理必须为每个仪表板 API 请求附加断言；仪表板会话不能取代它。把 `/sso/key/generate` 加入适用于你仪表板用户的任何 JWT 路由允许名单，并授予他们正常的仪表板 API 权限。仪表板登录需要一个已映射的 LiteLLM 用户、一个已配置的数据库和一个代理主密钥（master key）。`restricted_sso_group` 仪表板模式仍然需要既有的 SSO 流程。

LiteLLM 默认使用部署凭证。若想在受支持的路由上允许调用方单独提供提供商凭证，请配置 `forward_llm_provider_auth_headers` 以及相应的提供商转发设置。IAP 断言仅用于 LiteLLM 认证。

对经 IAP 认证的 HTTP 请求与 WebSocket 升级，浏览器来源必须与代理的来源一致，或是 `LITELLM_CORS_ORIGINS` 中的显式条目。通配符不放行带凭证的请求。没有 `Origin` 请求头的客户端仍可连接，除非请求被标记为跨站。当请求使用 IAP 断言时，透传（passthrough）路由不会转发入站的 `Cookie` 请求头，即使设置了 `forward_headers: true`。

对于 Cloudflare Access，使用你团队的域名和应用的 Audience（AUD）标签：

```yaml title="config.yaml"
general_settings:
  enable_jwt_auth: true
  litellm_key_header_name: Cf-Access-Jwt-Assertion
  litellm_jwtauth:
    issuers:
      - issuer: "https://<team>.cloudflareaccess.com"
        jwks_url: "https://<team>.cloudflareaccess.com/cdn-cgi/access/certs"
        audience: "<application-aud-tag>"
        user_id_jwt_field: sub
```

对其他代理，使用相同结构，并把请求头与 issuer 条目替换为下表中的取值。

| 代理 | 请求头 | Issuer | JWKS URL | 受众 |
| --- | --- | --- | --- | --- |
| Google Cloud IAP | `X-Goog-IAP-JWT-Assertion` | `https://cloud.google.com/iap` | `https://www.gstatic.com/iap/verify/public_key-jwk` | 你后端的签名请求头受众，例如 `/projects/<project-number>/global/backendServices/<backend-service-id>`。 |
| Pomerium | `X-Pomerium-Jwt-Assertion` | 为该路由配置的精确 `iss`。 | 你的 Pomerium 部署的 `/.well-known/pomerium/jwks.json` 端点。 | 分配给该路由的精确 `aud`。 |
| OAuth2 Proxy | `X-Forwarded-Access-Token` 配合 `--pass-access-token` | 你的 OAuth 提供商的精确 `iss`。 | 该提供商的 JWKS URL。 | 该服务对应的 JWT 访问令牌受众。这要求使用已签名的 JWT 访问令牌，而不是不透明（opaque）访问令牌。 |

本方案不支持 AWS Application Load Balancer 的 `x-amzn-oidc-data` 断言。LiteLLM 支持基于 JWKS 的 ES256，但 ALB 会为每个 `kid` 在单独的 URL 上发布 PEM 密钥，并把过期时间、签名者等字段放进 JWT 请求头。不要把 `jwks_url` 指向 ALB 的密钥端点。

## 密钥缓存与提供商故障 {#caching-public-keys}

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    public_key_ttl: 600
    public_key_stale_ttl: 3600
```

JWKS 与发现响应会缓存 `public_key_ttl` 秒，配置了 Redis 时使用 Redis，否则使用进程内缓存。在该 TTL 过期之前，找不到 `kid` 不会触发密钥刷新。

对 DNS、TLS 或超时等传输类故障，LiteLLM 最多重试三次，然后把这次故障缓存 30 秒。只要先前一次成功响应的存放时长不超过 `public_key_ttl + public_key_stale_ttl`，就可以继续使用它。否则认证以 `503` 失败。设置 `public_key_stale_ttl: 0`，可在故障期间让请求在常规缓存一过期就被拒绝。

非 200 响应和无效响应体不使用重试，也不使用过期密钥，结果为 `401`。提供商故障同样会中止共享 JWKS 列表的搜索；发生该错误后，LiteLLM 不会继续尝试后面的 URL。

## 声明映射 {#tracking-end-users--internal-users--team--org}

以下所有设置都放在 `general_settings.litellm_jwtauth` 下。身份声明字段默认不设置。路径支持用点号表示法（dot notation）访问嵌套声明，例如 `user.email`。声明名称中的字面点号需要转义，例如 `'kubernetes\.io.namespace'`。

| 设置 | 映射到 |
| --- | --- |
| `user_id_jwt_field` | 一个 LiteLLM 用户 ID，例如 `sub`。 |
| `user_email_jwt_field` | 用户的邮箱，例如 `email`。 |
| `team_id_jwt_field` | 一个 LiteLLM 团队 ID。没有隐式的 `client_id` 映射。 |
| `team_ids_jwt_field` | LiteLLM 团队 ID 列表，例如 `groups`。 |
| `team_alias_jwt_field` | 既有团队唯一的 `team_alias`。 |
| `org_id_jwt_field` | 一个 LiteLLM 组织 ID。 |
| `org_alias_jwt_field` | 既有组织唯一的 `organization_alias`。 |
| `end_user_id_jwt_field` | 用于客户花费归属的终端用户 ID。验证通过的声明优先于请求头或请求体中提供的客户 ID。 |
| `customer_org_alias_jwt_field`、`customer_member_id_jwt_field`、`customer_team_id_jwt_field` | 客户管理（Customer Management）的组织别名、成员 ID 和可选的客户团队选择。可在全局和各 issuer 上设置。只要映射了其中任何一个，JWT 请求就会忽略客户请求头。参见[通过 JWT 声明获取客户身份](./customer_management/jwt-customer-identity.md)。 |
| `agent_id_jwt_field` | 已注册智能体的 ID 或名称。参见[已注册智能体](https://docs.litellm.ai/docs/proxy/jwt_auth_reference#bind-jwts-to-registered-agents)。 |

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: "user.id"
    user_email_jwt_field: "user.email"
    team_id_jwt_field: "tenant.team_id"
    org_id_jwt_field: "organization.id"
    end_user_id_jwt_field: "customer.id"
```

是否创建缺失的用户记录，由[用户与团队预置设置](./jwt_user_team_auth.md#2-map-the-claims)控制。`team_id_upsert: true` 可以创建缺失的团队；当团队策略必须先由管理员定义、之后才授予访问时，请保持其关闭。JWT 终端用户追踪参见[旧版客户 ID 优先级](./legacy_end_users.md#1-%E5%B8%A6-customer-id-%E5%8F%91%E8%B5%B7-llm-api-%E8%B0%83%E7%94%A8)；v1.111 起推荐的花费追踪配置参见[客户管理](./customers.md)。

如果 JWT 只标识应用而不标识客户，参见[如何同时发送 JWT 与客户请求头](./customer_management/jwt-customer-identity.md#app-jwt-customer-headers)。

## 添加自定义校验 {#custom-jwt-validate}

`custom_validate` 会接收验证通过的声明。抛出异常即拒绝令牌，返回 `True` 即接受。

```python title="custom_validate.py"
from typing import Any, Literal


def validate_tenant(token: dict[str, Any]) -> Literal[True]:
    if token.get("tenant_id") != "my-tenant":
        raise ValueError("Invalid JWT tenant")
    return True
```

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: "sub"
    custom_validate: custom_validate.validate_tenant
```

让该模块与配置一起对代理可用。自定义校验是额外的检查；签名、issuer 和受众校验仍属于共享配置的职责。

## 对 Kubernetes 工作负载进行身份验证 {#kubernetes-serviceaccount-authentication}

使用投影（projected）的 Kubernetes ServiceAccount 令牌作为 Bearer 令牌。你的代理必须能够获取集群 issuer 的 OIDC 发现文档和 JWKS。

### 1. 信任集群 issuer

从集群配置中获取 issuer URL，然后用完全相同的 issuer 和一个专用受众配置 LiteLLM：

```bash
export JWT_PUBLIC_KEY_URL="https://your-cluster-issuer/.well-known/openid-configuration"
export JWT_ISSUER="https://your-cluster-issuer"
export JWT_AUDIENCE="litellm-proxy"
```

把令牌的命名空间映射到一个 LiteLLM 团队别名：

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    team_alias_jwt_field: 'kubernetes\.io.namespace'
```

### 2. 解析命名空间对应的团队

`my-app` 命名空间必须与某个既有 LiteLLM 团队的 `team_alias` 匹配。测试之前，先[创建团队并分配其模型访问权限](./access_management/llm.md#%E4%B8%BA%E5%9B%A2%E9%98%9F%E6%8E%88%E6%9D%83)：用 `my-app` 作为它的别名，并包含已配置的 `my-model` 模型。API 设置与团队强制设定参见 [JWT 团队权限](./access_management/jwt_permissions.md#control-model-access-with-teams)。

### 3. 挂载带匹配受众的令牌

在既有的 `my-app` 命名空间中创建 ServiceAccount 和 Pod。把 `your-application-image` 替换为你的工作负载镜像。

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: llm-client
  namespace: my-app
---
apiVersion: v1
kind: Pod
metadata:
  name: llm-client
  namespace: my-app
spec:
  serviceAccountName: llm-client
  containers:
    - name: app
      image: your-application-image
      volumeMounts:
        - name: litellm-token
          mountPath: /var/run/secrets/litellm
          readOnly: true
  volumes:
    - name: litellm-token
      projected:
        sources:
          - serviceAccountToken:
              path: token
              audience: litellm-proxy
              expirationSeconds: 3600
```

Kubernetes 会轮换投影令牌。发送请求时读取挂载的文件，让应用始终使用当前令牌。集群要求与轮换行为参见 [Kubernetes ServiceAccount 令牌投影](https://kubernetes.io/docs/tasks/configure-pod-container/configure-service-account/#serviceaccount-token-volume-projection)。

### 4. 从 Pod 调用 LiteLLM

把代理主机名替换为你部署的地址：

```bash
curl 'http://litellm:4000/v1/chat/completions' \
  -H "Authorization: Bearer $(cat /var/run/secrets/litellm/token)" \
  -H 'Content-Type: application/json' \
  -d '{"model":"my-model","messages":[{"role":"user","content":"Hello"}]}'
```

如果还想把各个 ServiceAccount 作为用户追踪，添加 `user_id_jwt_field: "sub"` 和 `user_id_upsert: true`。ServiceAccount 的 subject 形如 `system:serviceaccount:my-app:llm-client`。

## 对 AWS IAM 工作负载进行身份验证 {#aws-iam-workload-authentication}

在本教程中，你将使用短生命周期的 AWS STS 令牌，让一个 AWS 工作负载可以访问 `data-platform` 这个 LiteLLM 团队。团队 ID 既出现在 IAM 策略中，也出现在一个已签名的令牌声明里。LiteLLM 用该声明来套用该团队的模型权限、预算和花费追踪。

**IAM 策略允许 `data-platform` → AWS 对团队标签签名 → LiteLLM 解析出团队 `data-platform`**

团队只需创建一次，然后配置 LiteLLM 从 AWS 令牌中读取 `litellm_team_id`。不需要虚拟密钥或角色 ARN 映射。AWS 仍会把调用者身份放进 `sub`，但本教程用团队标签来选定 LiteLLM 团队。

它适用于来自 EC2 实例角色、ECS 任务角色、Lambda 执行角色或本地 AWS profile 的凭证。AWS 把这称为[出站身份联合（outbound identity federation）](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_outbound.html)。

### 开始之前

准备一个已运行、且带有 JWT 认证能力的 LiteLLM 企业版代理，一个 PostgreSQL 数据库，以及一个名为 `my-model` 的模型。如果你的代理使用其他模型，请替换下文中的该名称。安装 AWS CLI v2、Python 3 和 `jq`。如果 CLI 不识别 `get-web-identity-token` 或其 `--tags` 选项，请先升级。

一次性设置环节，使用一个有权创建团队的 LiteLLM 凭证；下述示例使用代理的主密钥（master key）。AWS 侧需要 `iam:GetOutboundWebIdentityFederationInfo`；如果联合功能尚未启用，还需要 `iam:EnableOutboundWebIdentityFederation`；若你在第 3 步中添加策略，则还需要对工作负载角色的 `iam:PutRolePolicy`。工作负载需要 `sts:GetWebIdentityToken` 和 `sts:TagGetWebIdentityToken`，并限制在其被分配的团队上。

示例以 `http://localhost:4000` 表示本地代理。跨网络调用时请使用代理的 HTTPS URL。主密钥只放在设置用的终端里；工作负载只需要它的 AWS 凭证、团队 ID 和代理 URL。

在设置终端中，设置你的 AWS profile 和代理连接：

```bash
export AWS_SETUP_PROFILE="your-setup-profile"
export AWS_REGION="us-west-1"
export LITELLM_PROXY_URL="http://localhost:4000"
export LITELLM_MASTER_KEY="<your-proxy-master-key>"
export TEAM_ID="data-platform"

# For an IAM Identity Center profile, sign in first.
aws sso login --profile "$AWS_SETUP_PROFILE"
aws sts get-caller-identity --profile "$AWS_SETUP_PROFILE"
```

### 1. 查找你的 AWS 账户的 issuer

检查出站身份联合是否已经启用：

```bash
aws iam get-outbound-web-identity-federation-info \
  --profile "$AWS_SETUP_PROFILE"
```

如果 AWS 返回 `FeatureDisabled`，为该账户启用一次，然后重复检查：

```bash
aws iam enable-outbound-web-identity-federation \
  --profile "$AWS_SETUP_PROFILE"
```

已启用的账户会返回一个 issuer 和 `JwtVendingEnabled: true`：

```json
{
  "IssuerIdentifier": "https://<id>.tokens.sts.global.api.aws",
  "JwtVendingEnabled": true
}
```

保存该 issuer 供后续步骤使用。不要为了重跑教程而禁用再重新启用联合；那样会更换账户的签名密钥。

```bash
export AWS_ISSUER="$(aws iam get-outbound-web-identity-federation-info \
  --profile "$AWS_SETUP_PROFILE" \
  --query IssuerIdentifier --output text)"
```

### 2. 创建 LiteLLM 团队

创建一个团队：可读 ID 为 `data-platform`，可访问 `my-model`，共享 50 美元的预算：

```bash
jq -n --arg team_id "$TEAM_ID" \
  '{team_id:$team_id, team_alias:"Data Platform", models:["my-model"], max_budget:50}' \
  | curl --fail-with-body -sS \
      "$LITELLM_PROXY_URL/team/new" \
      -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
      -H 'Content-Type: application/json' \
      --data-binary @- \
  | jq '{team_id, team_alias, models, max_budget}'
```

预期得到 `team_id: "data-platform"`。如果团队已存在，跳过创建，并把 `TEAM_ID` 设为其既有 ID。下文的 IAM 策略和工作负载命令都要使用同一个 ID。`team_alias` 只是显示名称，不用于授权。

### 3. 允许工作负载为该团队请求令牌

把该策略保存为 `litellm-token-policy.json`。如果你使用其他团队 ID，请替换其中全部三处 `data-platform`。将该策略挂到专门用于此团队的工作负载角色上。

**团队 ID 放在 `Condition` 里，而不是 `Resource` 里。**这些 STS 操作不支持资源级权限，因此 AWS 要求 `"Resource": "*"`。`aws:RequestTag/litellm_team_id` 条件控制工作负载能在其令牌中写入哪个团队。参见 [AWS STS 授权参考](https://docs.aws.amazon.com/service-authorization/latest/reference/list_sts.html)。

```json title="litellm-token-policy.json"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "IssueTeamToken",
      "Effect": "Allow",
      "Action": "sts:GetWebIdentityToken",
      "Resource": "*",
      "Condition": {
        "StringEquals": {
          "aws:RequestTag/litellm_team_id": "data-platform"
        },
        "ForAllValues:StringEquals": {
          "sts:IdentityTokenAudience": "litellm-proxy",
          "aws:TagKeys": ["litellm_team_id"]
        },
        "Null": { "sts:IdentityTokenAudience": "false" }
      }
    },
    {
      "Sid": "IncludeTeamTag",
      "Effect": "Allow",
      "Action": "sts:TagGetWebIdentityToken",
      "Resource": "*",
      "Condition": {
        "StringEquals": {
          "aws:RequestTag/litellm_team_id": "data-platform"
        },
        "ForAllValues:StringEquals": {
          "aws:TagKeys": ["litellm_team_id"]
        }
      }
    },
    {
      "Sid": "DenyWrongOrMissingTeam",
      "Effect": "Deny",
      "Action": ["sts:GetWebIdentityToken", "sts:TagGetWebIdentityToken"],
      "Resource": "*",
      "Condition": {
        "StringNotEquals": {
          "aws:RequestTag/litellm_team_id": "data-platform"
        }
      }
    }
  ]
}
```

要签发带请求标签的令牌，两个操作都必须具备。即使其他策略授予了更宽泛的令牌权限，显式 Deny 仍会拦截不同或缺失的团队 ID。它也作用于该角色对其他服务的令牌请求，因此请使用专用于此流程的角色。受众条件作用于 `GetWebIdentityToken`；LiteLLM 也会独立检查受众。

把该策略挂到你既有的工作负载角色上。`AWS_WORKLOAD_ROLE` 是该角色的名称。

```bash
export AWS_WORKLOAD_ROLE="data-pipeline"

aws iam put-role-policy \
  --profile "$AWS_SETUP_PROFILE" \
  --role-name "$AWS_WORKLOAD_ROLE" \
  --policy-name LiteLLMTeamToken \
  --policy-document file://litellm-token-policy.json
```

对 IAM Identity Center 角色，通过其权限集管理权限。本地试验时，使用一个已允许这两个令牌操作及所需标签的角色 profile。

:::important 限制谁可以主张某个团队 ID

标签由工作负载提供；AWS 在检查 IAM 权限之后为其签名。LiteLLM 信任该账户的 issuer，因此每个被允许为该代理签发带标签令牌的角色，都必须被限制在其被分配的团队 ID 上。一个令牌与打标签权限都不受限制的角色，可以主张其他团队的 ID。请对这些角色施加同等限制，或通过权限边界或组织策略来强制执行。

:::

### 4. 配置 LiteLLM 读取团队 ID

把这段配置合并进你代理的 `config.yaml`，保留其既有的 `model_list`。把 issuer 占位符替换为第 1 步得到的 `AWS_ISSUER` 取值，然后用既有的数据库、主密钥和许可证环境变量重启代理。

```yaml title="config.yaml"
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
  enable_jwt_auth: true
  litellm_jwtauth:
    public_key_ttl: 600
    enforce_team_based_model_access: true
    team_id_upsert: false
    team_claim_fallback: false
    fallback_to_db_teams: false
    team_allowed_routes: ["openai_routes"]
    issuers:
      - issuer: https://<id>.tokens.sts.global.api.aws
        audience: litellm-proxy
        team_id_jwt_field: 'https://sts\.amazonaws\.com/.request_tags.litellm_team_id'
```

AWS 把请求标签放在 `https://sts.amazonaws.com/` 声明之下。反斜杠用于转义该声明名称中的点号，请保留 YAML 单引号。LiteLLM 从验证通过的令牌中读取 `litellm_team_id`，并在其数据库中查找这个确切的团队 ID。`enforce_team_based_model_access: true` 会拒绝不带团队的令牌；其余开关用于阻止自动创建团队和回退访问。

如果你之前配置过虚拟密钥映射流程，请移除 `virtual_key_claim_field`。该流程直接选定团队。LiteLLM 会读取该 issuer 的 OIDC 发现文档并获取其公开签名密钥，因此 `jwks_url` 是可选的。代理需要能对该 issuer 发起出站 HTTPS 访问。

如果代理只信任这些 issuer 条目，请让全局环境变量 `JWT_PUBLIC_KEY_URL` 和 `litellm_jwtauth.public_key_url` 保持未设置。否则未匹配的 issuer 会回退到那条全局配置；仅靠 `issuers` 并不是允许名单。

### 5. 请求携带团队 ID 的 AWS 令牌

另开一个终端运行工作负载命令。本地测试时，用 `export AWS_PROFILE="your-workload-profile"` 选择其 profile；如果它使用 SSO，请先登录。在 EC2、ECS 或 Lambda 上，使用提供给工作负载的角色凭证，而不是设置本地 profile。

```bash
export AWS_REGION="us-west-1"
export LITELLM_PROXY_URL="http://localhost:4000"
export TEAM_ID="data-platform"
aws sts get-caller-identity

get_litellm_token() {
  aws sts get-web-identity-token \
    --region "$AWS_REGION" \
    --endpoint-url "https://sts.${AWS_REGION}.amazonaws.com" \
    --audience litellm-proxy \
    --signing-algorithm ES384 \
    --duration-seconds 300 \
    --tags Key=litellm_team_id,Value="$TEAM_ID" \
    --query WebIdentityToken --output text
}

export AWS_JWT="$(get_litellm_token)"
```

`GetWebIdentityToken` 要求使用区域性（Regional）STS 端点。AWS 支持 `ES384` 和 `RS256`，两者都能配合 LiteLLM 使用。上面的端点适用于标准 AWS 区域；在 AWS 中国分区请使用你所在分区的区域性 STS 端点。

不打印完整令牌，只查看 issuer、受众和团队标签：

```bash
python3 - <<'PY'
import base64
import json
import os

payload = os.environ["AWS_JWT"].split(".")[1]
claims = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
print(json.dumps({
    "iss": claims["iss"],
    "aud": claims["aud"],
    "team_id": claims["https://sts.amazonaws.com/"]["request_tags"]["litellm_team_id"],
}, indent=2))
PY
```

预期看到你账户的 issuer、`litellm-proxy` 受众以及 `team_id: "data-platform"`。这次解码只用于检查；LiteLLM 会在下一个请求中校验令牌签名。令牌的 `sub` 仍然标识 AWS 调用者，但你不需要把它复制或注册到 LiteLLM。参见 [AWS 令牌声明](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_outbound_token_claims.html)。

### 6. 调用 LiteLLM 并检查团队用量

如果已超过五分钟，先刷新令牌，然后调用该团队的模型：

```bash
export AWS_JWT="$(get_litellm_token)"

curl --fail-with-body -sS -w '\nHTTP %{http_code}\n' \
  "$LITELLM_PROXY_URL/v1/chat/completions" \
  -H "Authorization: Bearer $AWS_JWT" \
  -H 'Content-Type: application/json' \
  -d '{"model":"my-model","messages":[{"role":"user","content":"Hello"}]}'
```

预期得到 `HTTP 200`，且 `choices` 中有一段对话补全。LiteLLM 会把签名的 `data-platform` 标签解析为第 2 步创建的团队。调用使用该团队的模型访问权限和共享预算。

在设置终端中，等代理刷写其花费更新之后检查该团队：

```bash
curl --fail-with-body -sS --get "$LITELLM_PROXY_URL/team/info" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  --data-urlencode "team_id=$TEAM_ID" \
  | jq '.team_info | {team_id, team_alias, models, max_budget, spend}'
```

预期看到 `team_id: "data-platform"`、`team_alias: "Data Platform"` 和 `max_budget: 50`。对已配置价格模型的成功调用会增加该团队的 `spend`。要让另一个工作负载访问同一个团队，把同样的团队受限令牌策略授予其角色即可，无需新的 LiteLLM 映射。

### 7. 在工作负载中使用 OpenAI SDK

在应用的 Python 环境中安装最新版的 `boto3` 和 `openai` 包。boto3 版本必须提供带 `Tags` 支持的 `get_web_identity_token`。

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install --upgrade boto3 openai
```

将其保存为 `call_litellm.py`，并在具备工作负载凭证、`TEAM_ID` 和 `LITELLM_PROXY_URL` 的环境下运行 `python3 call_litellm.py`。它会在本次调用时获取一个新令牌，并作为 OpenAI 客户端的 API 密钥发送。

```python title="call_litellm.py"
import os

import boto3
from openai import OpenAI

region = os.environ.get("AWS_REGION", "us-west-1")
sts = boto3.client(
    "sts",
    region_name=region,
    endpoint_url=f"https://sts.{region}.amazonaws.com",
)
token = sts.get_web_identity_token(
    Audience=["litellm-proxy"],
    SigningAlgorithm="ES384",
    DurationSeconds=300,
    Tags=[{"Key": "litellm_team_id", "Value": os.environ["TEAM_ID"]}],
)["WebIdentityToken"]

with OpenAI(
    base_url=f"{os.environ['LITELLM_PROXY_URL'].rstrip('/')}/v1",
    api_key=token,
) as client:
    response = client.chat.completions.create(
        model="my-model",
        messages=[{"role": "user", "content": "Hello"}],
    )
    print(response.choices[0].message.content)
```

对长期运行的应用，在令牌的 `Expiration` 之前刷新令牌并更新客户端的 API 密钥。复用上面的客户端不会自动刷新其 JWT。

### 故障排查与密钥轮换

| 结果 | 检查项 |
| --- | --- |
| 设置期间 AWS 返回 `FeatureEnabled` | 联合功能已启用。用 `get-outbound-web-identity-federation-info` 获取其 issuer。 |
| 请求令牌时 AWS 返回 `AccessDenied` | 检查两个令牌操作、受众、确切的 `litellm_team_id` 标签，以及任何权限边界或组织策略。 |
| AWS 拒绝该端点或时长 | 使用区域性 STS。请求的令牌生命周期不得超过 AWS 会话；必要时刷新 SSO 凭证。 |
| LiteLLM 返回 `403` 且找不到团队 | 携带团队标签，并保留 `team_id_jwt_field` 中转义的声明路径。 |
| LiteLLM 拒绝未知团队 | 先创建该团队，或使用其既有 `team_id`；显示别名不是 ID。 |
| LiteLLM 因受众、签名或过期返回 `401` | 使用 `litellm-proxy`，签发一个新令牌，并检查能否访问受信任 issuer 的 JWKS。 |
| 认证成功但模型访问失败 | 使用代理上存在且团队被允许的模型；检查该团队的预算。 |

有了第 3 步的策略，更改或省略团队标签都会被 AWS 显式拒绝。LiteLLM 也会拒绝缺少团队或团队未知的已验证令牌。面向其他受众的令牌会被 LiteLLM 以 `401` 拒绝；除非另一条策略授予更宽泛的权限，该策略的 Allow 语句把签发范围限制在期望的受众上。

在自动轮换期间，AWS 会先发布新的签名密钥再使用它们。禁用并重新启用联合会更换签名密钥。LiteLLM 会把发现与 JWKS 响应缓存 `public_key_ttl` 时长，且不会因未知 `kid` 提前刷新。如果轮换或重新启用之后新签名的令牌校验失败，请等配置的缓存 TTL 过期，再用新令牌重试。参见[密钥缓存](#caching-public-keys)与 [AWS 轮换指引](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_outbound.html#verification-key-rotation)。


## 把 JWT 绑定到已注册的智能体

设置 `agent_id_jwt_field`，从验证通过的声明中识别一个[已注册智能体](../a2a.md#%E6%B7%BB%E5%8A%A0%E6%99%BA%E8%83%BD%E4%BD%93)。LiteLLM 先按 `agent_id` 查找该值，再按 `agent_name` 查找。

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    agent_id_jwt_field: "agent_client_id"
    team_id_jwt_field: "team"
```

声明存在但不匹配任何已注册智能体时，请求以 `403` 被拒绝，管理员令牌也不例外。声明缺失则保持正常认证流程不变。解析成功后，调用方会使用该智能体的[策略与花费归属](./access_management/jwt_permissions.md#%E5%B7%B2%E6%B3%A8%E5%86%8C%E6%99%BA%E8%83%BD%E4%BD%93%E7%AD%96%E7%95%A5)。

选择一个只由应当被视为智能体的调用方携带的声明。例如，Microsoft Entra ID 的 `azp` 声明也可能出现在受委派的用户令牌上；映射它会把那些用户一并绑定或拒绝。

当 JWT 解析到既有的[虚拟密钥映射](./jwt_key_mapping.md)时，以被映射密钥的 `agent_id` 为准，`agent_id_jwt_field` 不会被查询。

## 故障排查

排查被拒绝的请求时，用 `--detailed_debug` 查看 `JWT Auth:` 日志条目。

| 错误或现象 | 检查项 |
| --- | --- |
| `No matching public key found` | 确认令牌的 `kid` 出现在提供商的 JWKS 中。密钥轮换后，缓存的密钥集可能保留到 `public_key_ttl` 过期为止。不带 `kid` 的令牌需要只含一把密钥的 JWKS。 |
| 出现 `Signature verification failed` 且配置了多个提供商 | 检查各提供商之间是否有重复的 `kid`。使用按 issuer 单独配置来限定密钥查找范围。 |
| `Invalid issuer` | 对比 `iss` 精确取值与 `JWT_ISSUER` 或匹配的 issuer 条目。 |
| `Audience doesn't match` 或缺少 `aud` | 让提供商签发所配置的受众，并核对对应的 `JWT_AUDIENCE` 或各 issuer 的 `audience`。 |
| 算法不被允许 | 使用受支持的非对称算法之一，例如 RS256。 |
| 发现文档缺少 `jwks_uri` | 提供真实的发现 URL，或提供路径不含 `/.well-known/openid-configuration` 的 JWKS URL。 |
| `Missing JWT Public Key URL` | 令牌未匹配任何 issuer 条目，且未配置全局 JWKS URL。添加预期的 issuer。 |
| JWKS 端点不可达导致 `503` | 检查代理到提供商的出站访问，以及配置的缓存与过期密钥（stale-key）时间窗。 |
| 团队或模型访问被拒绝 | 参见 [JWT 权限故障排查](./access_management/jwt_permissions.md#%E6%95%85%E9%9A%9C%E6%8E%92%E6%9F%A5)。 |

<a id="all-jwt-params"></a>

完整配置 schema 见[源码中的 `LiteLLM_JWTAuth`](https://github.com/BerriAI/litellm/blob/main/litellm/proxy/_types.py)。
