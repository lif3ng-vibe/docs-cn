---
title: 默认预算
description: 当创建请求没有设置预算时，为新的内部用户、团队、团队成员、密钥和客户填入预算的各项配置，以及各自的生效方式。
---

# 默认预算

{/* keep-version-note */}

默认预算（default budget）会在新建对象上补上没人设置过的预算。大多数默认值由代理管理员在 `config.yaml` 的 `litellm_settings` 下设置，每个团队的 `team_member_budget` 则是其成员的默认值。

## 工作原理

用户、团队和密钥的默认值在 LiteLLM 创建对象时复制到对象上，因此之后再修改默认值不会影响已有对象。团队成员和客户的默认值在每次请求时读取，因此修改会作用于所有依赖它的人。创建请求中的 `max_budget` 或 `budget_duration` 始终优先于默认值；在 `/team/new` 上显式传入 `"budget_duration": null` 会跳过团队默认的重置周期。密钥遵循[限制](https://docs.litellm.ai/docs/proxy/default_budgets#limits)一节的规则。

```yaml title="config.yaml"
litellm_settings:
  max_internal_user_budget: 120
  internal_user_budget_duration: "1mo"
  default_team_params:
    max_budget: 1000
    budget_duration: "1mo"
  default_key_generate_params:
    max_budget: 25
  upperbound_key_generate_params:
    max_budget: 100
  max_end_user_budget_id: "free-tier"
```

### 为所有内部用户设置默认预算 {#set-default-budget-for-all-internal-users}

`max_internal_user_budget` 和 `internal_user_budget_duration` 是普通默认值；`default_max_internal_user_budget` 是一个旧名称，只在 `max_internal_user_budget` 未设置时才被读取。`default_internal_user_params` 接受 `/user/new` 的字段，例如 `max_budget`、`budget_duration`、`user_role`、`models` 和 `teams`，管理界面（Admin UI）中 **Internal Users** 的 **Default User Settings** 标签页可以编辑它。新用户拿到哪一份取决于 LiteLLM 用哪种方式创建该用户。

| 创建方式 | 拿到的预算 |
| --- | --- |
| `/user/new` 或 SCIM | `default_internal_user_params` 填补请求未给出的字段，除非请求设置了 `user_role: proxy_admin`。`max_internal_user_budget` 只在请求设置 `user_role: internal_user` 且尚未设置 `max_budget` 时生效。`default_internal_user_params` 未设置 `user_role` 时，SCIM 用户得到 `internal_user_viewer` |
| 首次通过管理界面 SSO 或 `lite login` 登录 | 先应用 `max_internal_user_budget`（不限角色），再由 `default_internal_user_params` 替换它指定的每个字段 |
| `/team/member_add` 或 `/organization/member_add` 添加尚不存在的用户 | 取 `default_internal_user_params` 中的 `max_budget` 和 `budget_duration`，否则取 `max_internal_user_budget` 和 `internal_user_budget_duration` |
| 使用 `user_id_upsert` 的 JWT 认证 | 仅 `default_internal_user_params` |

这些默认值设置的是用户的[个人预算](./internal_user_budgets.md)。落在团队密钥上的 SSO 登录见[为 SSO 用户设置月度额度](./identity_provisioning.md#set-monthly-allowances-for-sso-users-without-scim)。

## 支持的范围

| 范围 | 配置项 | 作用 |
| --- | --- | --- |
| 内部用户 | `max_internal_user_budget`、`internal_user_budget_duration`、`default_internal_user_params` | 见[上文](#set-default-budget-for-all-internal-users) |
| 团队 | `default_team_params`，或 **Teams** 的 **Default Team Settings** 标签页 | 在 `/team/new` 上以及由 SSO、SCIM、LDAP 和 JWT `team_id_upsert` 创建的团队上填补 `max_budget`、`budget_duration`、`tpm_limit` 和 `rpm_limit` <SinceVersion v="1.82.3" />。那里没有 `max_budget` 时，LiteLLM 会从旧配置列表 `default_team_settings` 的第一项取一个 |
| 团队成员 | 团队上的 `team_member_budget` 和 `team_member_budget_duration` | 每个没有自己的 `max_budget_in_team` 的成员的额度。见[团队成员预算](./team_member_budgets.md) |
| 虚拟密钥 | `default_key_generate_params`，然后是 `upperbound_key_generate_params` | 为 `/key/generate` 和 `/key/service-account/generate` 创建的密钥填补 `max_budget`、`budget_duration`、`tpm_limit`、`rpm_limit` 和 `max_parallel_requests`。上限配置还会以 400 拒绝更大的取值 |
| 管理界面会话密钥 | `max_ui_session_budget` | 限制每个管理界面登录会话密钥，用于运行 playground 和测试连通性的调用。默认 1 美元 |
| 客户 | `max_end_user_budget_id`，或调用密钥的 `end_user_budget_id` <SinceVersion v="1.103.0" /> | 为每个自身没有预算的客户指定一条[共享预算](./shared_budgets.md)记录，包括首次出现的客户。[客户预算](./access_management/inheritance.md#customer-budget-resolution)说明了 LiteLLM 选择记录的顺序 |

组织、项目、标签、模型访问组和智能体会话没有默认预算，而 `litellm_settings.max_budget` 是[整个代理自身的预算](./proxy_budget.md)。在[客户管理](./customers.md)中，新建的组织、应用和应用组可以采用配置好的默认预算模板，新成员则采用其组织的默认成员模板。

## 限制

`/user/update` 和 `/user/bulk_update` 在把用户移动到 `internal_user` 角色、且未传 `max_budget` 或 `budget_duration` 时，会应用 `max_internal_user_budget` 和 `internal_user_budget_duration`。`litellm_settings.max_user_budget` 会被接受但被忽略，内部用户请使用 `max_internal_user_budget`。

密钥默认值会直接写到密钥上，因此用共享 `budget_id` 创建的密钥，除非请求自己设置，否则拿到的是默认 `max_budget` 而不是那条预算记录的值。显式传 `"budget_duration": null` 会跳过 `default_key_generate_params`，但 `upperbound_key_generate_params.budget_duration` 仍会填补它。由 `/user/new` 连同新用户一起创建的密钥两项设置都不读取。

默认情况下，LiteLLM 会把默认客户预算记录缓存 60 秒，因此对它的修改最多需要一分钟才生效。密钥 `end_user_budget_id` 上的客户，在设置了 `max_end_user_budget_id` 时按该记录重置，否则按密钥的记录重置。
