---
title: JWT 权限
description: 为通过 JWT 身份验证的调用方配置团队模型访问、路由、角色与作用域。
---

# JWT 权限

{/* keep-version-note */}

配置通过 JWT 身份验证的用户和团队在 LiteLLM 中能做什么。先[验证令牌](../token_auth.md)并[映射其身份声明](../jwt_user_team_auth.md)。把代理连接到数据库，并配置下文用到的模型；示例中使用 `my-model` 和 `my-embedding-model`。

<EnterpriseFeature feature="JWT-based Auth" />

这些设置适用于标准 JWT 授权流程。对于已关联[虚拟密钥](../jwt_key_mapping.md)的 JWT，请在所关联的密钥上配置后续权限。标准 JWT 角色与作用域检查会在回退路径上，或在自动创建映射之前执行。

## 通过团队授予模型访问权限 {#control-model-access-with-teams}

创建一个 LiteLLM 团队，使其 `team_id` 与令牌 `groups` 声明中的某个值一致，并为该团队开放你已配置的模型。

```bash
curl 'http://localhost:4000/team/new' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "team_id": "engineering",
    "team_alias": "Engineering",
    "models": ["my-model"]
  }'
```

对提供商可能分配的每个团队重复上述操作。JWT 中的团队 ID 必须与 LiteLLM 团队 ID 一致，仅在两个系统里显示相同名称是不够的。

在[用户与团队声明映射](../jwt_user_team_auth.md)的基础上，启用基于团队的模型检查：

```yaml title="config.yaml"
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: "sub"
    team_ids_jwt_field: "groups"
    user_id_upsert: true
    enforce_team_based_model_access: true
```

`enforce_team_based_model_access` 要求存在一个已解析的团队来授予对所请求模型的访问权限。在没有显式选择团队时，LiteLLM 会选择第一个能访问该模型的声明团队；如果没有任何团队授予该模型，请求将被拒绝。调用方的团队如何解析，参见[团队选择](../jwt_user_team_auth.md#select-team-via-request-header)与[数据库团队成员关系](../jwt_user_team_auth.md#use-database-team-memberships)。

若要在管理界面（Admin UI）中管理同样的授权，参见 [LLM 访问](./llm.md#%E4%B8%BA%E5%9B%A2%E9%98%9F%E6%8E%88%E6%9D%83)。MCP 与智能体资源请分别使用 [MCP 访问](./mcp.md)与[智能体访问控制](./agents.md)。

## 从指定邮箱域名创建用户 {#upsert-users--allowed-email-domains}

若要将自动创建用户的范围限制在某个邮箱域名，请添加邮箱映射与域名检查：

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: "sub"
    user_email_jwt_field: "email"
    user_allowed_email_domain: "example.com"
    user_id_upsert: true
```

如果不设置 `user_allowed_email_domain`，该流程不会限制用户的邮箱域名。在创建用户的同时，仍需保留你的团队或虚拟密钥授权策略配置。

## 授予管理员权限 {#set-accepted-jwt-scope-names}

默认的管理员作用域是 `litellm_proxy_admin`。可以配置提供商只向代理管理员授予该作用域，或者更改可接受的作用域：

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    admin_jwt_scope: "litellm-proxy-admin"
```

令牌的 `scope` 声明可以是空格分隔的字符串，也可以是列表。管理员令牌默认可以访问管理、花费和信息类路由。要更改这些权限，请使用[允许的路由](https://docs.litellm.ai/docs/proxy/access_management/jwt_permissions#allowed-routes)。

```bash
curl 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $ADMIN_ACCESS_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"models": ["my-model"]}'
```

## 封锁团队 {#block-teams}

管理员无需改动身份提供商即可封锁一个团队：

```bash
curl 'http://localhost:4000/team/block' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"team_id": "engineering"}'
```

使用相同请求体调用 `/team/unblock` 即可恢复访问。

## 允许的路由

`admin_allowed_routes` 与 `team_allowed_routes` 接受命名的路由组、精确路径，或以 `*` 结尾的前缀。

| 设置 | 默认访问范围 |
| --- | --- |
| `admin_allowed_routes` | 管理、花费追踪、全局花费追踪和信息类路由。 |
| `team_allowed_routes` | OpenAI 兼容、信息和 MCP 路由，外加 `/v1/messages`、`/v1/messages/count_tokens` 与 RAG 摄取/查询路由。 |
| `public_allowed_routes` | `public_routes` 路由组。 |

设置某一路由列表会替换其默认值。请把调用方仍然需要的每一个路由组或路径都写进去。

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    team_id_jwt_field: "team_id"
    team_allowed_routes:
      - "openai_routes"
      - "info_routes"
      - "mcp_routes"
      - "anthropic_routes"
      - "/internal-models/*"
```

这里 `anthropic_routes` 包含的 Anthropic 端点比默认允许的两条消息路由更多。`/internal-models/*` 匹配该前缀下的路径，但不匹配裸的 `/internal-models` 路径。只支持结尾处的 `*`。

其他路由组还有 `google_routes`、`mapped_pass_through_routes`、`management_routes` 和 `spend_tracking_routes`。完整且最新的路由清单请查看[源码中的 `LiteLLMRoutes`](https://github.com/BerriAI/litellm/blob/main/litellm/proxy/_types.py)。

## 将提供商角色映射为权限（beta） {#beta-control-access-with-oidc-roles}

将提供商角色映射为 LiteLLM 角色，并用 `role_permissions` 限制其可用模型与端点。设置 `enforce_rbac: true` 以强制执行这些权限。

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    object_id_jwt_field: "oid"
    roles_jwt_field: "roles"
    role_mappings:
      - role: "litellm.api.consumer"
        internal_role: "team"
    enforce_rbac: true
  role_permissions:
    - role: "team"
      models: ["my-model"]
      routes: ["/v1/chat/completions"]
```

在这个示例中，带有 `roles: ["litellm.api.consumer"]` 的令牌会被当作一个团队，`oid` 提供其团队 ID。请在 LiteLLM 中预先创建该团队，或显式开启 `team_id_upsert` 来自动创建。角色映射不能替代令牌验证或数据库预置。

支持的内部角色有 `team`、`internal_user` 和 `proxy_admin`。当由角色决定同一个声明代表团队还是用户时，使用 `object_id_jwt_field`；当这两类身份各自有独立声明时，使用 `user_id_jwt_field` 与 `team_id_jwt_field`。该功能处于 beta 阶段。

## 用作用域限制模型（beta） {#beta-control-model-access-with-scopes}

使用 `scope_mappings` 让令牌作用域可以访问指定的已配置模型名称。设置 `enforce_scope_based_access: true` 以强制执行该映射。

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    team_id_jwt_field: "client_id"
    scope_mappings:
      - scope: "litellm.api.consumer"
        models: ["my-model"]
      - scope: "litellm.api.embedding"
        models: ["my-embedding-model"]
    enforce_scope_based_access: true
    enforce_rbac: true
```

在发起请求前，先创建 `client_id` 标识的团队，或配置团队自动创建。令牌的 `scope` 可以是列表，也可以是空格分隔的字符串。同时携带两个作用域的令牌可以调用其中任意一个模型，但仍受其他访问检查约束。模型名称必须与 `model_list` 完全一致；该映射不会展开通配模型名称。该功能处于 beta 阶段。

## 同步用户角色与团队（beta） {#beta-sync-user-roles-and-teams-with-idp}

开启 `sync_user_role_and_teams`，可在 JWT 身份验证过程中同步用户的数据库角色与团队成员关系。请先创建团队，再在令牌中分配其 ID。

```yaml
general_settings:
  enable_jwt_auth: true
  litellm_jwtauth:
    user_id_jwt_field: "sub"
    team_ids_jwt_field: "groups"
    roles_jwt_field: "roles"
    user_id_upsert: true
    sync_user_role_and_teams: true
    jwt_litellm_role_map:
      - jwt_role: "AI_ADMIN_*"
        litellm_role: "proxy_admin"
      - jwt_role: "AI_USER"
        litellm_role: "internal_user"
      - jwt_role: "AI_VIEWER"
        litellm_role: "internal_user_viewer"
```

`jwt_litellm_role_map` 接受提供商角色名称的通配模式。它更新的是已存储的用户角色；[`role_mappings`](#beta-control-access-with-oidc-roles) 则是为请求授权做角色映射。

团队同步会加入 JWT 中的成员关系，并移除其中未出现的成员关系。设置 `fallback_to_db_teams: true` 后，没有团队声明的令牌会保留数据库中的成员关系；否则，空的团队列表可能移除已有成员关系。同步需要访问数据库，并在身份验证过程中执行。该功能处于 beta 阶段。

## 已注册智能体策略

当通过验证的 JWT[标识了一个已注册智能体](../jwt_auth_reference.md#%E6%8A%8A-jwt-%E7%BB%91%E5%AE%9A%E5%88%B0%E5%B7%B2%E6%B3%A8%E5%86%8C%E7%9A%84%E6%99%BA%E8%83%BD%E4%BD%93)时，LiteLLM 会应用该智能体的 trace-ID 要求、MCP 限制与花费归属。这些策略请配置在智能体上。例如：

```yaml
agents:
  - agent_name: research-agent-client-id
    agent_card_params:
      name: research-agent
      url: http://localhost:9999/a2a
      version: "1.0.0"
    litellm_params:
      require_trace_id_on_calls_by_agent: true
```

其配置的智能体声明解析为 `research-agent-client-id` 的 JWT 必须携带 `x-litellm-trace-id`，否则调用会返回 `400`。如果该 JWT 解析到已有的虚拟密钥映射，则改由密钥的 `agent_id` 决定调用方智能体。

要控制调用方可以调用哪些已注册智能体，请使用[智能体访问控制](./agents.md)。

## 虚拟密钥映射 {#virtual-key-mappings}

只有代理管理员可以创建、更新或删除映射。代理管理员与管理员查看者可以列出和查看映射。

映射建立后，LiteLLM 会验证 JWT 并使用所关联密钥的权限。标准 JWT 角色、作用域、自定义验证与邮箱域名策略会在使用回退路径时，或在自动创建映射之前执行。后续权限请通过[访问管理](./inheritance.md)维护。

身份与密钥的关联关系请通过[映射生命周期操作](../jwt_key_mapping.md#managing-mappings)管理。

## 故障排查

遇到团队或模型访问被拒时，请检查声明映射、已有的团队 ID 或别名、所选团队的模型授权，以及任何 `x-litellm-team-id` 选择。即使令牌有效，也仍需具备对所请求资源和路由的权限。

签名、签发者、受众或签名密钥相关的错误，请参见 [JWT 故障排查](../jwt_auth_reference.md#%E6%95%85%E9%9A%9C%E6%8E%92%E6%9F%A5)。
