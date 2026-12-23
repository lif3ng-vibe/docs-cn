---
sidebar_label: 把身份映射到虚拟密钥
---

# 把身份映射到虚拟密钥

<EnterpriseFeature feature="JWT authentication" />

让客户端用身份提供商（IdP）签发的 JWT 代替静态的 LiteLLM 凭据完成认证。把一个稳定的 JWT claim 映射到已有的[虚拟密钥（virtual key）](./virtual_keys.md)，然后把 JWT 作为 bearer 令牌发送即可。

## 工作原理

LiteLLM 用你配置的签名密钥、issuer 和 audience 校验 JWT，然后查找配置的 claim。匹配到的映射会确定用于授权和用量统计的虚拟密钥。该密钥的权限请通过[访问管理](https://docs.litellm.ai/docs/proxy/access_management/inheritance)配置。

如果没有映射，`unregistered_jwt_client_behavior` 决定是拒绝请求、使用标准 JWT 授权、创建密钥，还是关联已有密钥。

:::warning 未映射的 JWT 默认会被接受

`unregistered_jwt_client_behavior` 默认为 `fallback_team_mapping`。在该模式下，没有映射、或缺少映射 claim 的有效 JWT 不会被拒绝，而是落到标准 JWT 授权，并且永远不会套用任何虚拟密钥的模型列表、预算或速率限制。除非你在 [JWT 权限](https://docs.litellm.ai/docs/proxy/access_management/jwt_permissions)中设置了 `enforce_rbac` 或 `enforce_team_based_model_access`，否则解析不到任何团队或用户的令牌可以调用代理上的所有模型。

如果只允许已注册的客户端访问，请设置 `unregistered_jwt_client_behavior: reject`。只有当你希望未映射的调用方由其 JWT 的团队、用户和角色设置来约束时，才保留默认值。

:::

## 前提条件

先完成[身份提供商配置](./token_auth.md)，并把代理连接到数据库。准备好一把已有的虚拟密钥，具备调用方所需的 [LLM](https://docs.litellm.ai/docs/proxy/access_management/llm)、[MCP](https://docs.litellm.ai/docs/proxy/access_management/mcp) 或[智能体](https://docs.litellm.ai/docs/proxy/access_management/agents)访问权限。密钥的创建与设置见[虚拟密钥](./virtual_keys.md)。

下面的测试请求使用一把已配置、且该密钥有权访问的模型 `my-model`。

选择一个能标识调用方的稳定 claim。个人用 `sub`，工作负载用提供商的应用标识。共享的应用 `client_id` 无法区分单个用户。

映射管理需要[代理管理员或管理员查看者角色，具体取决于操作](https://docs.litellm.ai/docs/proxy/access_management/jwt_permissions)。

## 配置步骤

<a id="step-1-configure-the-jwt-claim-to-map-on"></a>

### 1. 配置映射 claim {#step-1-configure-the-claim-and-unmapped-client-policy}

把这些配置加入你现有的代理配置。本示例要求由管理员注册每一条映射。

```yaml
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: sub
    virtual_key_claim_field: sub
    unregistered_jwt_client_behavior: reject
```

### 2. 注册映射 {#step-2-register-a-mapping}

把已有密钥登记到调用方的 claim 值上。claim 名称必须与 `virtual_key_claim_field` 一致，值必须与调用方 JWT 中的一致。

```bash
curl -X POST 'http://localhost:4000/jwt/key/mapping/new' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "jwt_claim_name": "sub",
    "jwt_claim_value": "user-123",
    "key": "<existing-virtual-key>",
    "description": "user-123"
  }'
```

创建映射不会创建或修改密钥。

#### 用密钥哈希代替明文密钥进行映射 {#map-with-the-keys-hash-instead-of-the-plaintext-key}

<SinceVersion v="1.104.0" />

如果明文密钥已经不在手上，可以把它的 SHA-256 哈希作为 `token` 传入。`token` 取自 `/key/generate` 的返回值，密钥哈希取自 `/key/list` 的返回值。`key` 与 `token` 二者只能传其一；把哈希当作 `key` 传会被再次哈希，并返回 `The provided key does not match an existing virtual key.`

```bash
curl -X POST 'http://localhost:4000/jwt/key/mapping/new' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "jwt_claim_name": "sub",
    "jwt_claim_value": "user-123",
    "token": "<64-character lowercase hex key hash>",
    "description": "user-123"
  }'
```

## 测试认证

<a id="step-3-test-it"></a>

从你的身份提供商获取一个带有 `sub: user-123` 的 JWT，并把它作为 bearer 令牌发送。

```bash
export JWT_TOKEN="<identity-provider-jwt>"

curl 'http://localhost:4000/v1/chat/completions' \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "my-model",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

该请求会使用被关联密钥的既有权限。可以在仪表板中或通过 `/key/info` 查看它的用量。

## 为工作负载 JWT 保证项目级成本归属

先创建一个[带预算的项目](./ui_project_management.md)，再用该项目的 `project_id` 创建一枚虚拟密钥。选择一个能标识该工作负载的稳定 JWT claim，并把代理配置为拒绝缺少或未映射该 claim 的令牌，避免请求退回到仅按团队归属。

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    virtual_key_claim_field: <workload-claim-name>
    unregistered_jwt_client_behavior: reject
    issuers:
      - issuer: <jwt-issuer>
        jwks_url: <issuer-jwks-url>
        audience: <jwt-audience>
```

把 issuer 和 claim 值登记到绑定项目的密钥上。

```bash
curl -X POST '<proxy-url>/jwt/key/mapping/new' \
  -H 'Authorization: Bearer <proxy-admin-key>' \
  -H 'Content-Type: application/json' \
  -d '{
    "jwt_issuer": "<jwt-issuer>",
    "jwt_claim_name": "<workload-claim-name>",
    "jwt_claim_value": "<workload-claim-value>",
    "key": "<project-bound-virtual-key>"
  }'
```

工作负载只需把自己的 JWT 作为 bearer 凭据发送。LiteLLM 会把花费计入被映射密钥所属的项目，无需项目请求头。每条工作负载映射都应指向绑定项目的密钥。缺少或未映射 claim 的 JWT 会收到 HTTP 403。

## 配置参考

### 映射 claim 与缓存

`virtual_key_claim_field` 支持嵌套 claim（如 `user.sub`）。它的旧名 `jwt_client_id_field` 仍作为别名可用。`virtual_key_mapping_cache_ttl` 以秒为单位设置映射缓存的生命周期，默认为 `300`。

| `unregistered_jwt_client_behavior` | 无映射时 |
| --- | --- |
| `fallback_team_mapping` | 使用标准 JWT 授权，不带任何虚拟密钥限制。这是默认值，它会[接受未映射的 JWT](https://docs.litellm.ai/docs/proxy/jwt_key_mapping#how-it-works)。 |
| `reject` | 返回 403。 |
| `auto_register` | 在 JWT 授权之后创建虚拟密钥和映射。可选用已有密钥优先。 |
| `link_only` | 关联一把符合条件的已有用户密钥，否则返回 403。从不创建密钥。 |

在 `reject`、`auto_register` 和 `link_only` 模式下，缺少 claim 同样返回 403。在 `fallback_team_mapping` 模式下，缺少 claim 与未映射一样，落到标准 JWT 授权。

### 自动创建映射 {#create-mappings-automatically}

设置 `unregistered_jwt_client_behavior: auto_register`，未映射身份的第一个请求就会创建密钥和映射。用[身份 claim 设置](https://docs.litellm.ai/docs/proxy/jwt_auth_reference)配置你希望新密钥继承的用户、团队和组织 claim。

在创建任何东西之前，LiteLLM 会先执行 JWT 授权，包括已配置的角色与 scope 检查、`custom_validate` 以及邮箱域名限制。新密钥继承解析出的身份。如果管理员必须在密钥的第一次请求之前就配置好它，请改用手动映射；见[访问管理](https://docs.litellm.ai/docs/proxy/access_management/inheritance)。

设置 `auto_register_map_existing_key: true` 可以优先复用符合条件的用户密钥，只有不存在时才创建新密钥。要复用，`virtual_key_claim_field` 必须与 `user_id_jwt_field` 或 `user_email_jwt_field` 一致。此功能需要数据库连接。未映射的代理管理员 JWT 会直接通过认证，不会创建映射。

### 关联到已有密钥 {#link-to-existing-keys}

<SinceVersion v="1.109.0" />

当管理员提前预配好密钥时，使用 `link_only`。第一个通过授权的请求会把该身份关联到它最新的一把符合条件的密钥。如果没有密钥符合条件，LiteLLM 返回 403，内容为 `JWT Key Mapping: No eligible existing virtual key for this identity. Access denied.`

```yaml
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: sub
    virtual_key_claim_field: sub
    user_id_upsert: false
    unregistered_jwt_client_behavior: link_only
```

映射 claim 必须与 `user_id_jwt_field` 或 `user_email_jwt_field` 一致，且数据库必须已连接。该模式从不创建密钥。`user_id_upsert: true` 仍可能创建用户，因此如果要求用户必须已存在，请保持为 `false`。未映射的代理管理员 JWT 会直接通过认证，不关联密钥。

#### 会选中哪把已有密钥 {#which-existing-key-is-selected}

对于 `link_only` 和 `auto_register_map_existing_key`，密钥必须属于解析出的用户和团队；JWT 没有解析出团队时，密钥也不能有团队。密钥必须永不过期、未被阻止（blocked），且不能是管理界面会话密钥或自动注册的密钥。最新的一把符合条件的密钥胜出。此后即使创建了更新的密钥，后续请求仍沿用该映射。

`allowed_routes` 不影响选择。开启自动关联之前，请检查已有密钥的权限，包括它授予的任何管理路由权限。

### 多个身份提供商 {#multiple-identity-providers}

用 [per-issuer 配置](https://docs.litellm.ai/docs/proxy/jwt_auth_reference)中的 `litellm_jwtauth.issuers` 配置绑定签发方的校验，然后在每条映射上把 `jwt_issuer` 设为对应的已配置 issuer。按 issuer 设置的 `virtual_key_claim_field` 和 `unregistered_jwt_client_behavior` 可以覆盖全局值。

```json
{
  "jwt_issuer": "https://idp.example.com",
  "jwt_claim_name": "sub",
  "jwt_claim_value": "user-123",
  "key": "<existing-virtual-key>"
}
```

LiteLLM 先查找按 issuer 划分的映射，找不到再回退到没有 `jwt_issuer` 的全局映射。全局映射在所有提供商之间共享同一个 claim 命名空间。要区分来自不同提供商的相同 claim 值，请使用按 issuer 划分的映射。

### 管理映射 {#managing-mappings}

映射的响应包含 `id`、claim 名称与值、issuer、描述、启用标志和审计元数据，从不返回被关联的密钥或其哈希。密钥本身请通过[虚拟密钥](./virtual_keys.md)管理。

| 操作 | 端点 | 输入 |
| --- | --- | --- |
| 列出 | `GET /jwt/key/mapping/list` | `page` 与 `size` 查询参数 |
| 查看 | `GET /jwt/key/mapping/info` | `id` 查询参数 |
| 更新 | `POST /jwt/key/mapping/update` | JSON `id`，加 `key` 或 `token`、`description`、`is_active` 或 `jwt_issuer` |
| 删除 | `POST /jwt/key/mapping/delete` | JSON `id` |

例如，先列出映射找到 ID，再把该映射指向替换后的密钥。

```bash
curl 'http://localhost:4000/jwt/key/mapping/list?page=1&size=50' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"

curl -X POST 'http://localhost:4000/jwt/key/mapping/update' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"id": "<mapping-id>", "key": "<replacement-key>"}'
```

各操作允许的角色见[映射管理权限](https://docs.litellm.ai/docs/proxy/access_management/jwt_permissions)。

## 故障排查

<a id="error-codes"></a>

| 代码 | 含义 |
| --- | --- |
| 400 | 密钥标识无效或密钥不存在。 |
| 403 | 未映射身份被策略拒绝、没有符合条件的已有密钥，或映射管理权限不足。 |
| 404 | 找不到映射。 |
| 409 | 该 issuer、claim 名称和 claim 值的映射已存在。 |

签名、issuer、audience 或签名密钥相关的错误见 [JWT 故障排查](https://docs.litellm.ai/docs/proxy/jwt_auth_reference)。如果映射后的凭据通过了认证，但对资源的请求被拒绝，请在[访问管理](https://docs.litellm.ai/docs/proxy/access_management/inheritance)中检查被关联密钥的权限。

## 相关指南

令牌校验的配置见[身份提供商配置](./token_auth.md)；要直接解析调用方身份，见[把身份映射到用户与团队](https://docs.litellm.ai/docs/proxy/jwt_user_team_auth)。被关联凭据的管理见[虚拟密钥](./virtual_keys.md)；映射管理角色与策略行为见 [JWT 权限](https://docs.litellm.ai/docs/proxy/access_management/jwt_permissions)。

Claude Code 客户端的配置见[使用身份提供商令牌](./client_setup/claude_code.md#%E4%BD%BF%E7%94%A8%E8%BA%AB%E4%BB%BD%E6%8F%90%E4%BE%9B%E5%95%86%E4%BB%A4%E7%89%8C)。
