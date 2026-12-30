
import Image from '@theme/IdealImage';


# LiteLLM 的 SCIM

✨ **企业版**：SCIM 支持需要高级许可证。

让身份提供商（Okta、Azure AD、OneLogin 等）能够在 LiteLLM 上自动完成用户与团队（用户组）的预配（provisioning）、更新和取消预配。

对于暴露 LDAP 的目录，[LDAP 团队同步](../proxy/ldap_sync.md)会周期性读取分组，并为现有 LiteLLM 用户维护团队成员关系。它不预配或删除用户，不删除团队，也不处理登录。每个团队只用一个成员关系来源，避免 LDAP 与 SCIM 互相覆盖花名册。


本教程将带你完成把你的 IDP 连接到 LiteLLM SCIM 端点的步骤。

### 支持 SCIM 的 SSO 提供商
下面是可连接 LiteLLM SCIM 端点的 SSO 提供商列表。
- Microsoft Entra ID（Azure AD）
- Okta
- Google Workspace
- OneLogin
- Keycloak
- Auth0


## 1. 获取你的 SCIM 租户 URL 与 Bearer 令牌

在 LiteLLM 中，进入 Settings > Admin Settings > SCIM。在这个页面你会创建一个 SCIM 令牌，它让你的 IDP 能够向 litellm 的 `/scim` 端点认证。

<Image img={require('../../img/scim_2.png')}  style={{ width: '800px', height: 'auto' }} />

## 2. 把你的 IDP 连接到 LiteLLM SCIM 端点

在你的 IDP 提供商上，进入你的 SSO 应用并选择 `Provisioning` > `New provisioning configuration`。

在这个页面粘贴你的 litellm SCIM 租户 URL 和 Bearer 令牌。

粘贴完成后，点击 `Test Connection`，确认你的 IDP 能向 LiteLLM SCIM 端点认证。

<Image img={require('../../img/scim_4.png')}  style={{ width: '800px', height: 'auto' }} />


## 3. 测试 SCIM 连接 {#3-test-scim-connection}

### 3.1 把用户组分配给你的 LiteLLM 企业应用

在你的 IDP 门户中，进入 `Enterprise Applications` > 选择你的 litellm 应用

<Image img={require('../../img/msft_enterprise_app.png')}  style={{ width: '800px', height: 'auto' }} />

<br />
<br />

选中你的 litellm 应用后，点击 `Users and Groups` > `Add user/group`

<Image img={require('../../img/msft_enterprise_assign_group.png')}  style={{ width: '800px', height: 'auto' }} />

<br />

现在选择你在步骤 1.1 中创建的用户组，并把它添加到 LiteLLM 企业应用。到这里，我们已经把 `Production LLM Evals Group` 添加到了 LiteLLM 企业应用。下一步是让 LiteLLM 在新用户登录时，自动在 LiteLLM 数据库中创建 `Production LLM Evals Group`。

<Image img={require('../../img/msft_enterprise_select_group.png')}  style={{ width: '800px', height: 'auto' }} />


### 3.2 通过 SSO 登录 LiteLLM 界面

通过 SSO 登录 LiteLLM 界面。你应该会被重定向到 Entra ID 的 SSO 页面。这次 SSO 登录流程会触发 LiteLLM 从 Azure Entra ID 拉取最新的用户组和成员。

<Image img={require('../../img/msft_sso_sign_in.png')}  style={{ width: '800px', height: 'auto' }} />

### 3.3 在 LiteLLM 界面上查看新团队

在 LiteLLM 界面上，进入 `Teams`，你应该能看到新团队 `Production LLM Evals Group` 已在 LiteLLM 上自动创建。

<Image img={require('../../img/msft_auto_team.png')}  style={{ width: '900px', height: 'auto' }} />

> **注意**：当用户通过 SCIM 被取消预配时，LiteLLM 会封锁该用户拥有的所有虚拟密钥，并把它们从认证缓存中移除，立即撤销访问。这些密钥会保留在数据库中以保留花费历史。参见[停用与取消预配](#deactivation-and-deprovisioning)。

## 用户属性映射 {#user-attribute-mapping}

对于提交到 `POST /scim/v2/Users` 和 `PUT /scim/v2/Users/{id}` 的 SCIM 用户资源，LiteLLM 会处理以下属性。未列在本表中的属性将被忽略。

| SCIM 属性 | 存储为 | 说明 |
|---|---|---|
| `userName` | `user_id` | 原样存储。若省略，LiteLLM 会生成一个随机 UUID。 |
| `emails[0].value` | `user_email` | 无论 `primary` 值如何，只处理第一条邮箱条目。 |
| `name.givenName` | `user_alias` 和 `metadata.scim_metadata.givenName` | 用于派生用户别名；`POST` 或 `PUT` 时不使用 `displayName`。 |
| `name.familyName` | `metadata.scim_metadata.familyName` | 作为 SCIM 元数据存储。 |
| `groups[].value` | `teams` | 每个值都被视为一个已存在的 LiteLLM `team_id`。 |
| `externalId` | `sso_user_id` | 仅在 `PUT` 和 `PATCH` 时存储。初始 `POST` 预配后保持未设置，直到第一次更新。 |
| `active` | `metadata.scim_active` | 仅对 `PUT` 和 `PATCH` 生效。携带 `active: false` 的 `POST` 请求仍会创建一个启用状态的用户。 |
| `entitlements`、`roles` | `metadata.scim_entitlements`、`metadata.scim_roles` | 为后续读取响应保留；这些值不授予 LiteLLM 权限。 |
| `urn:ietf:params:scim:schemas:extension:enterprise:2.0:User` | `metadata.scim_enterprise` | 为后续读取响应保留。 |

`POST` 和 `PUT` 不处理 `displayName`。针对 `displayName` 的 `PATCH` 操作会更新 `user_alias`，因此最终的别名取决于最近一次适用的请求。

SCIM 的读取与写入表示默认并不相同。`GET /scim/v2/Users` 用 `user_email` 构造 `userName` 和 `displayName`，而写操作把 `userName` 存为 `user_id`。读取响应中不包含 `externalId` 的值。为了支持身份提供商的查找流程，`userName eq` 过滤器会同时匹配 `user_email` 和 `user_id`，让 Okta 这类提供商能在应用生命周期更新前定位到之前预配过的用户。

### 将 SCIM `userName` 映射到 `user_id`（Microsoft Entra ID） {#map-scim-username-to-user_id-microsoft-entra-id}

<SinceVersion v="1.114.2" /> 当 `objectId` 映射到 `userName` 时，Microsoft Entra ID 可能因 `DuplicateTargetEntries` 跳过更新，因为过滤查找匹配的是 `user_id`，而直接读取返回的 `userName` 是 `user_email`。请在 `config.yaml` 中加入可选的 `scim_settings` 映射，以一致地返回 `user_id`：

```yaml title="config.yaml"
scim_settings:
  attribute_mapping:
    userName: user_id
```

启用该设置不会迁移已有账号。如果已有的 LiteLLM `user_id` 与 Entra 对象 ID 不一致，用相同邮箱预配会以 `409 Conflict` 失败，因此开启前请先核对不一致的用户 ID。

启用 `userName: user_id` 后，`GET /scim/v2/Users` 与直接读取会把 `user_id` 作为 `userName` 返回（`displayName` 仍使用 `user_email`），`userName eq` 过滤器只匹配 `user_id`，SCIM User schema 会把 `userName` 标记为 `immutable` 而不是 `readWrite`。`POST /scim/v2/Users` 要求 `userName` 非空（省略或为空返回 `400`），当 `emails[0].value` 匹配另一个 `user_id` 时返回 `409 Conflict` 而不是重新指定键。`PUT` 与 `PATCH` 会以 `400`（`scimType: "mutability"`）拒绝更改或移除 `userName` 的尝试。

## 预配一个已存在的用户

LiteLLM 按以下顺序评估潜在冲突：

1. 如果 `userName` 匹配一个已存在的 LiteLLM `user_id`，`POST /scim/v2/Users` 会返回 `409 Conflict`。随后身份提供商可以用 `PUT` 或 `PATCH` 更新这个已存在的用户。
2. 如果 `userName` 是新的，但 `emails[0].value` 匹配一个已有用户，LiteLLM 会更新已有记录而不是创建重复记录。它会用传入的 `userName` 替换 `user_id`，用提交的 `groups` 重新对齐团队成员关系，并替换 `user_email`、`user_alias`、`teams` 和 `metadata`。端点返回 `201`。已有的密钥、成员关系和花费历史仍与更新后的记录关联。要防止这种基于邮箱的重新归属，请在身份提供商中配置一个稳定的 `userName`。

这一行为与 `litellm_settings.scim_upsert_user` 无关。该设置只在解析用户组成员时生效。默认值 `true` 时，对用户组的 `PUT` 或 `PATCH` 请求会为 LiteLLM 尚未见过的成员 ID 创建用户。设为 `false` 时，请求返回 `400` 并要求先创建该用户。该设置不影响 `POST /Users` 中基于邮箱的匹配。

## 分配代理管理员角色

默认情况下，新预配的 SCIM 用户会获得 `litellm_settings.default_internal_user_params.user_role` 中配置的角色。如果没有配置角色，LiteLLM 会分配 `internal_user_viewer`。已有用户保留其当前角色。

配置 `scim_admin_group`，通过 SCIM 用户组成员关系管理全局角色：

```yaml title="config.yaml"
litellm_settings:
  scim_admin_group: "litellm-admins"
```

LiteLLM 会把该设置与每个用户组的 `value` 和 `display` 名称进行比较。匹配用户组的成员获得 `proxy_admin` 角色；所有其他用户获得上述默认角色。LiteLLM 在每一次 SCIM 写操作时都会评估这个映射，因此把用户从所配置的管理员用户组中移除后，用户的角色会在下一次同步时改变。如果不配置 `scim_admin_group`，SCIM 不会修改通过管理界面（Admin UI）或管理 API 分配的角色。

## 向 SCIM 用户组授予 MCP 访问权限

每个 SCIM 用户组都会成为一个 LiteLLM 团队，因此你可以把 MCP 服务器或访问组授予 SCIM 创建的团队，成员用属于该团队的密钥即可访问它们。SCIM 同步会保持这条授权不变。命名了某个 MCP 访问组的用户组、角色和权利（entitlement）值本身并不会授予 MCP 访问权限；完整步骤与背后的考虑参见[通过 SCIM 预配的团队授予 MCP 访问权限](../mcp_grant_access#通过-scim-预配的团队授予-mcp-访问权限)。

## 停用与取消预配 {#deactivation-and-deprovisioning}

当 `PUT` 或 `PATCH` 请求把 `active` 设为 `false` 时，LiteLLM 会封锁该用户拥有的所有虚拟密钥，并从认证缓存中移除相应凭据，立即撤销访问。LiteLLM 会记录哪些密钥是这次操作封锁的。如果该用户被重新启用，只有这些密钥会被解封；由管理员独立封锁的密钥保持封锁。省略 `active` 的 `PUT` 请求会保留用户当前的启用状态。

`DELETE /scim/v2/Users/{id}` 会移除用户的团队和组织成员关系，删除关联的邀请链接，封锁用户的虚拟密钥，并删除该用户记录。这些密钥会保留在数据库中以保留历史花费数据。
