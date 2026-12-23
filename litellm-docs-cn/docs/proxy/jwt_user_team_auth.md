# 把身份映射到用户与团队

{/* keep-version-note */}

使用验证通过的 JWT 声明来标识一个用户及其所在的 LiteLLM 团队。LiteLLM 会把请求归属于解析出的用户和团队。

<EnterpriseFeature feature="JWT-based Auth" />

## 工作原理

LiteLLM 验证 JWT，读取已配置的身份声明，并把它们解析为 LiteLLM 的用户与团队记录。除非你配置了别名映射，声明取值必须与记录的 ID 一致。LiteLLM 用解析出的身份进行用量归属和权限检查。

## 前提条件

开始之前，先[连接身份提供商](./token_auth.md#usage)，并把代理连接到它的数据库。[预置团队及其模型访问权限](./access_management/llm.md#%E4%B8%BA%E5%9B%A2%E9%98%9F%E6%8E%88%E6%9D%83)，然后在测试之前配置好 [JWT 团队权限](./access_management/jwt_permissions.md#control-model-access-with-teams)。下面的请求使用一个已配置的、名为 `my-model` 的模型。

## 设置步骤

### 1. 匹配团队身份 {#control-model-access-with-teams}

该示例期望你的身份提供商签发以下声明：

```json
{
  "iss": "https://keycloak.example.com/realms/my-realm",
  "aud": "litellm-proxy",
  "sub": "user-123",
  "email": "user@example.com",
  "groups": ["engineering"]
}
```

这是一个示例负载（payload），不是已签名的令牌。实际的访问令牌请从你的提供商获取。

令牌中 `groups` 声明里的 `engineering` 取值必须与某个既有 LiteLLM `team_id` 匹配。逐一核对你的提供商可能分配的每个团队；两个系统里显示相同的名称并不足够。如果你的提供商签发的是团队名称，请使用[别名映射](#resolve-by-name-alias-instead-of-id)。

### 2. 映射声明 {#2-map-the-claims}

把这些设置合并进你既有的代理配置：

```yaml title="config.yaml"
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: "sub"
    user_email_jwt_field: "email"
    team_ids_jwt_field: "groups"
    user_id_upsert: true
```

`user_id_upsert` 会在首次使用时创建用户记录。如果管理员会提前预置每一个用户，请保持其关闭。把这些身份字段与前提条件中的[团队强制设定](./access_management/jwt_permissions.md#control-model-access-with-teams)合并使用。

如果令牌只含一个团队 ID，请改用 `team_id_jwt_field: "team_id"`，而不是 `team_ids_jwt_field`。没有默认的团队声明；请配置你的提供商实际签发的字段。

## 测试认证

<a id="3-make-a-request"></a>

获取一个带有上述声明的访问令牌并发送给网关：

```bash
export ACCESS_TOKEN="<identity-provider-access-token>"

curl 'http://localhost:4000/v1/chat/completions' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "my-model",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

LiteLLM 会验证令牌并解析出用户和团队。配置了上文[团队权限](./access_management/jwt_permissions.md#control-model-access-with-teams)之后，它会为 `my-model` 选定一个团队，并检查该团队的访问权限。

## 配置参考

### 为请求选择团队 {#select-team-via-request-header}

当一个用户属于多个团队时，发送 `x-litellm-team-id` 来指定适用哪个团队的权限与用量归属：

```bash
curl 'http://localhost:4000/v1/chat/completions' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H 'x-litellm-team-id: engineering' \
  -H 'Content-Type: application/json' \
  -d '{"model":"my-model","messages":[{"role":"user","content":"Hello"}]}'
```

该请求头接受团队 ID 或唯一的 `team_alias`。默认情况下，它必须指向 JWT 授予的某个团队；否则 LiteLLM 返回 `403`。用量与策略检查使用解析出的团队 ID。不带该请求头时，LiteLLM 会选择第一个对所请求模型有访问权限的已声明团队。

设置 `fallback_to_db_teams: true` 后，即使 JWT 携带团队声明，该请求头也可以选择用户在数据库中所属的任意团队。启用该行为之前，先阅读[数据库团队回退](#use-database-team-memberships)。

### 使用团队或组织名称 {#resolve-by-name-alias-instead-of-id}

如果你的提供商签发的是名称而非数据库 ID，请映射别名声明：

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: "sub"
    team_alias_jwt_field: "team_name"
    org_alias_jwt_field: "organization.name"
    user_id_upsert: true
```

LiteLLM 会拿 `team_name` 去匹配团队的 `team_alias`，拿 `organization.name` 去匹配组织的 `organization_alias`。这些记录必须已经存在，且其别名必须唯一。如果 ID 声明和别名声明都含有取值，以 ID 为准。

所有声明路径都支持用点号表示法访问嵌套对象。声明名称中的字面点号用 `\.` 转义；例如 `'kubernetes\.io.namespace'` 读取的是 `kubernetes.io` 声明内部的 `namespace`。

### 使用数据库团队归属关系 {#use-database-team-memberships}

按团队分配信息的来源选择合适的设置：

| 设置 | 适用场景 | 结果 |
| --- | --- | --- |
| `fallback_to_db_teams: true` | JWT 不包含任何团队声明 | 解析用户在数据库中既有的团队。请求头也可以选择数据库中的团队归属，即使 JWT 已携带团队声明。需要 `user_id_upsert: true`。 |
| `team_claim_fallback: true` | 已配置的团队声明存在，但其取值没有一个能解析到 LiteLLM 团队 | 仅当用户在数据库中恰好只有一个团队时才回退。 |

两项设置默认都是 `false`。解析出的团队若缺少模型访问权限，仍然会导致拒绝；`team_claim_fallback` 不会绕过该检查。如果未提供任何团队声明，既有的单团队回退机制可以直接使用用户在数据库中唯一的团队，无需启用 `team_claim_fallback`。

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: "sub"
    user_id_upsert: true
    fallback_to_db_teams: true
```

<a id="fall-back-to-db-team-when-jwt-claims-dont-resolve"></a>

仅当身份提供商的团队声明仅供参考时，才使用 `team_claim_fallback`。当这些声明是团队访问的权威依据时，请保持其关闭。

## 故障排查

| 问题 | 检查项 |
| --- | --- |
| 签名、issuer、受众或签名密钥错误 | 参见 [JWT 令牌校验](./jwt_auth_reference.md#%E6%95%85%E9%9A%9C%E6%8E%92%E6%9F%A5)。 |
| 用户或团队解析不出来 | 核对已配置的声明路径与取值是否与数据库记录一致。仅当提供商签发的是名称而非 ID 时，才使用别名设置。 |
| 团队选择请求头返回 `403` | 选择令牌授予的团队；启用数据库回退时，也可以选择既有的数据库归属。 |
| 令牌被接受但模型请求被拒绝 | 在 [JWT 权限](./access_management/jwt_permissions.md#%E6%95%85%E9%9A%9C%E6%8E%92%E6%9F%A5)中检查解析出的团队的授权与路由策略。 |

## 相关指南

[JWT 配置参考](./jwt_auth_reference.md)涵盖[终端用户与组织追踪](./jwt_auth_reference.md#tracking-end-users--internal-users--team--org)和[已注册智能体身份](./jwt_auth_reference.md#%E6%8A%8A-jwt-%E7%BB%91%E5%AE%9A%E5%88%B0%E5%B7%B2%E6%B3%A8%E5%86%8C%E7%9A%84%E6%99%BA%E8%83%BD%E4%BD%93)。要以既有虚拟密钥的身份完成认证，请[把 JWT 声明映射到该密钥](./jwt_key_mapping.md)。

[邮箱域名限制](./access_management/jwt_permissions.md#upsert-users--allowed-email-domains)、管理员访问、角色、作用域（scopes）、路由、成员归属同步与团队封锁，都在 [JWT 权限](./access_management/jwt_permissions.md)中配置。
