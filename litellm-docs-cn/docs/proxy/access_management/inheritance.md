---
title: 访问继承与预算优先级
description: 组织、团队、用户与虚拟密钥权限在 LiteLLM 中如何叠加，以及哪些预算可以拦截各类请求。
---

# 访问继承与预算优先级

{/* keep-version-note */}

权限可以分配给组织、团队、用户和虚拟密钥（virtual key）。LiteLLM 会检查这些权限，决定请求可以访问哪些模型、MCP 服务器和智能体。本页说明权限如何继承与检查，以及哪些[预算](#budgets)可以拦截请求。

```mermaid
flowchart TD
  accTitle: Organization, team, user, and Virtual Key relationships
  accDescr: An organization contains a team. A user can belong to the team. A Virtual Key can be assigned to the team and the user.
  O["Organization"] -->|contains| T["Team"]
  U["User"] -.->|member of| T
  T -->|has| K["Virtual Key"]
  U -.->|owns, when assigned| K
  classDef default fill:#ffffff,stroke:#9ca3af,color:#111827;
```

一把虚拟密钥可以同时分配给一个团队和一个用户。下表展示团队、用户与组织权限如何影响密钥可访问的资源。

## 分配给团队的密钥

一个用户可以属于多个团队，但虚拟密钥使用的是分配给它的那个团队的权限。[代表调用方执行操作的智能体](./agents.md#act-for-the-caller)还会转发调用方的用户与团队 ID。

| 资源 | 密钥与团队 | 用户与组织 |
| --- | --- | --- |
| **模型** | 密钥和团队都必须允许该模型。访问组（Access Groups）可以额外放行更多模型，见下文说明。 | 团队成员的模型限制会进一步收窄访问。无团队的密钥适用用户的模型列表。LiteLLM 在创建或更新团队时检查组织模型列表，不会在每个请求上单独检查组织模型。 |
| **MCP 服务器与工具** | 密钥和团队都必须允许该服务器。未配置 MCP 服务器的密钥默认继承其团队的服务器。工具权限也会被检查。 | 用户与组织权限可以进一步限制服务器和工具。 |
| **智能体** | 密钥和团队都必须允许该智能体。未设置智能体限制的密钥继承其团队的访问权限。 | 团队密钥不会再叠加用户或组织层面的智能体限制。 |

例如，某团队允许 **Search** 与 **Support**，而它的密钥只允许 **Search**，那么这把密钥就只能调用 Search 智能体。

### 访问组可以扩大访问范围 {#access-groups-add-grants}

分配给密钥的、经过授权的[访问组](../access_groups.md)可以放行其团队不允许的模型和 MCP 服务器。对于智能体，团队也必须允许该智能体。收回访问权限时，除了密钥自身的权限，还要检查访问组权限。

被标记为[对所有密钥可用](../../mcp_control.md#%E5%85%AC%E5%85%B1-mcp-%E6%9C%8D%E5%8A%A1%E5%99%A8allow_all_keys)的 MCP 服务器也可能因此放行访问。设置 `general_settings.mcp_allow_all_keys_respects_mcp_scope: true`，可以让虚拟密钥的 MCP 限制同样作用于这些服务器。

## 无团队的密钥

只有当密钥和其用户都允许某个模型时，个人密钥才能调用它。如果用户设置了 `no-default-models`，其个人密钥将无法调用任何模型。

默认情况下，个人密钥不继承其用户所在团队的权限。设置 `litellm_settings.personal_key_model_access_from_teams: true` 后，用户所在团队中至少要有一个团队也允许该模型。该设置同时会让 MCP 服务器与智能体权限从用户所在团队继承，但上文描述的 MCP 与智能体权限检查仍然适用。该设置默认关闭。

[服务账号密钥](../service_accounts.md)属于某个团队，没有用户所有者。密钥的所有者是分配给它的用户，可能与创建它的管理员不是同一个人。

## 留空选择可能恢复访问权限

清空一个选择，可能移除一项限制，也可能恢复继承而来的访问权限。

| 选择 | 含义 |
| --- | --- |
| 密钥模型列表为空 | 密钥不额外增加模型限制。团队与用户限制仍按上文所述适用。**All Team Models** 使用的就是所分配团队的模型列表。 |
| 密钥未选择任何 MCP 服务器 | 密钥默认继承其团队的 MCP 服务器。[要求每把密钥显式声明 MCP 权限](../../mcp_control.md#%E8%A6%81%E6%B1%82%E5%AF%86%E9%92%A5%E8%87%AA%E8%A1%8C%E5%AE%9A%E4%B9%89-mcp-%E8%AE%BF%E9%97%AE%E6%9D%83%E9%99%90)可关闭这一行为。**No MCP Servers** 会阻断该密钥的所有 MCP 访问。 |
| 密钥与团队都未设置智能体限制 | 智能体访问默认开放。设置 `general_settings.agent_access_default_deny: true` 可要求非管理员密钥显式声明智能体权限。 |

若要彻底拦截某个应用的请求，可以封锁或删除其虚拟密钥。

## 预算 {#budgets}

一个请求可能同时落在多个预算之下。LiteLLM 会用各自的已花费金额检查每一项适用的预算，只要其中任何一项用尽，就拒绝该请求，因此实际生效的是最严格的那道上限。请求的成本会计入它所在的每一个范围，且没有任何预算是从其他预算中划分出来的，所以提高某一道上限并不会解除另一道。当多道上限同时超支时，[报错](../budget_exceeded_errors.md)只会点名其中一道，提高它之后可能就会轮到下一道。

### 哪些预算会生效 {#budget-scope-matrix}

标记为 Yes 的单元格表示 LiteLLM 会针对该请求检查相应预算。未设置的预算永远不会拦截。

| 请求 | 密钥 | 团队 | 团队成员 | 内部用户 | 项目 | 组织 |
| --- | --- | --- | --- | --- | --- | --- |
| 个人密钥 | Yes | No | No | Yes | No | 若密钥指定了组织，则检查 |
| 由成员持有的团队密钥 | Yes | Yes | Yes | [可选择开启](#apply-user-budget-to-team-keys) | 若密钥属于某个项目 | Yes |
| [服务账号](../multi_tenant_architecture.md#service-accounts)密钥，或其他无所有者的团队密钥 | Yes | Yes | No | No | 若密钥属于某个项目 | Yes |
| Claude Code 网关或 `lite login` 会话，或 JWT，且无团队 | No | No | No | Yes | No | 若 JWT 指定了组织，则检查 |
| 同上但带有团队 | No | Yes | Yes | 可选择开启 | No | Yes |

组织取密钥或 JWT 指定的那个，否则取团队所属的组织。登录会话与 JWT 没有密钥预算，而通过 [JWT 密钥映射](../jwt_key_mapping.md)映射的 JWT 会以其对应的密钥运行，因此适用密钥所在行。在所在行之外，请求还会按其指定的客户预算、请求或其密钥上的每个[标签](../tag_budgets.md)、放行该模型的[模型访问组](../model_access_group_budgets.md)，以及[整个代理](../proxy_budget.md)的预算逐项检查。[按模型预算](../per_model_budgets.md)与[智能体会话预算](../../a2a_iteration_budgets.md)另有各自的检查。

### 团队成员预算 {#team-member-budget-precedence}

成员自己的 `max_budget_in_team`（通过 `/team/member_add` 或 `/team/member_update` 设置）会替换该成员的团队默认值 `team_member_budget`，没有单独设置的成员则使用默认值。两者都不会改变团队的 `max_budget`，LiteLLM 会按整个团队的花费单独检查这一项。参见[团队成员预算](../team_member_budgets.md)。

### 团队请求上的个人预算 {#apply-user-budget-to-team-keys}

归属于团队的请求默认跳过内部用户的个人 `max_budget`，改由团队预算和团队成员预算封顶。但用户的花费统计仍会计入这些请求，因此团队花费可能耗尽其个人密钥所依赖的个人预算。若要让团队密钥和团队会话也检查个人预算，请设置：

```yaml
general_settings:
  apply_user_budget_to_team_keys: true
```

服务账号没有关联用户，因此无论是否开启该设置，都不会应用个人预算。

### 客户预算 {#customer-budget-resolution}

出现在 `user` 字段或客户请求头中的客户永远不是通过身份验证的用户，原因见[客户与内部用户](../multi_tenant_architecture.md#customers-vs-internal-users)。其预算首先取客户自身的预算，否则取发起请求密钥的 `end_user_budget_id`（只有代理管理员能设置），再否则取 `litellm_settings.max_end_user_budget_id`。`litellm_settings.max_end_user_budget` 虽然接受美元金额，但 LiteLLM 从不执行它，所以应把 `max_end_user_budget_id` 指向一条 `/budget/new` 记录。[客户管理](../customers.md)会以同样的方式检查其组织、团队与成员预算，各项各自独立。

### 示例 {#examples}

**提高了成员上限，团队上限依然会拦截**。某团队设置 `max_budget: 1000` 和 `team_member_budget: 120`，其中一个成员设置 `max_budget_in_team: 240`。当团队总花费达到 1000 美元时，即使该成员只花了 50 美元，他的下一个请求也会失败，因为 LiteLLM 会单独检查团队上限。

## 角色与限制

[角色](../access_control.md)控制管理操作，例如创建密钥或编辑团队。模型、MCP 与智能体权限控制密钥可以调用什么。[预算](#budgets)与[速率限制](../rate_limits.md)限制用量。密钥自身的限制不会覆盖适用于该请求的其他限制。

配置方法参见 [LLM 访问](./llm.md)、[MCP 访问](./mcp.md)与[智能体访问控制](./agents.md)。
