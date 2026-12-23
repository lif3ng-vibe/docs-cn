---
title: 身份标识与租户
description: 组织、团队、项目、内部用户、团队成员、虚拟密钥、服务账号与客户在 LiteLLM 中各指什么，以及它们之间的关系。
keywords: [multi-tenant, multi-tenancy, tenancy, identities, organizations, teams, team members, internal users, virtual keys, service accounts, customers, end users, user management hierarchy]
---

# 身份标识与租户

{/* keep-version-note */}

一个 LiteLLM 代理可以同时服务公司内部的多个租户，例如业务部门、团队与环境，并让它们的模型访问、花费与管理彼此隔离。本页定义每个请求背后的各类身份及其关系；代理管理员可以通过[角色](https://docs.litellm.ai/docs/proxy/multi_tenant_architecture#角色)把管理工作下放出去。

## 身份标识 {#identities}

```mermaid
flowchart TB
  accTitle: LiteLLM identities and how they relate
  accDescr: An organization contains teams, and a team can contain projects. An internal user joins a team as a team member. A key belongs to an internal user, a team, or both. A service account key belongs to a team and has no user. A request authenticates with one credential and can also name a customer, which is never an internal user.
  ORG["Organization (Enterprise)"] -->|contains| TEAM["Team"]
  TEAM -->|contains| PROJ["Project (Enterprise)"]
  USER["Internal user"] -->|joins as| MEMBER["Team member"]
  MEMBER -->|belongs to| TEAM
  USER -->|owns| PKEY["Personal key"]
  MEMBER -->|owns| TKEY["Team key"]
  TEAM -->|owns| SAKEY["Service account key"]
  PKEY & TKEY & SAKEY -->|authenticate| REQ["Request"]
  REQ -.->|names| CUST["Customer (end user)"]
  classDef default fill:#ffffff,stroke:#9ca3af,color:#111827;
```

| 身份 | 是什么 | 用途 |
| --- | --- | --- |
| 组织（企业版） | 一组团队，拥有自己的模型列表、预算和组织管理员。 | 一个业务部门或地区，其团队由组织管理员管理。 |
| 团队 | 一组共享模型、密钥与预算的内部用户。 | 一个项目、部门或环境。 |
| 项目（企业版） | 单个团队的一部分，拥有自己的模型与预算。其密钥同时也是团队的密钥。 | 同一团队内部的不同用途。见[项目管理](./project_management.md)。 |
| 内部用户 | 拥有 LiteLLM 账号的个人，例如通过 SSO 登录的员工。拥有一个代理角色和可选的个人预算，可同时属于多个团队。 | 任何使用 Admin UI、从编程工具登录或持有密钥的人。 |
| 团队成员 | 内部用户在某个团队中的成员身份，带有团队角色 `admin` 或 `user`，以及可选的成员预算。 | 在团队内部对某个人设上限或下放权限。 |
| 虚拟密钥 | 一种 API 凭证，拥有自己的模型与限额，归内部用户、团队或两者共同所有。其花费同时记录在密钥、所有者与团队上。 | 应用与脚本。个人密钥适合单个开发者；成员的团队密钥则在团队内保留个人问责。见[虚拟密钥](./virtual_keys.md)与 [JWT 密钥映射](./jwt_key_mapping.md)。 |
| 服务账号 | 没有归属用户的团队密钥，通过 `/key/service-account/generate` 创建。 | 人员离开后仍需持续运行的生产工作负载。见[服务账号](https://docs.litellm.ai/docs/proxy/multi_tenant_architecture#服务账号)。 |
| 客户（最终用户） | 你的应用所服务的人，在每次请求中被指名。拥有自己的花费与预算，从不做身份验证。 | 按产品的客户追踪并限制花费。见[客户与内部用户](https://docs.litellm.ai/docs/proxy/multi_tenant_architecture#客户与内部用户)。 |

团队、内部用户、虚拟密钥、服务账号与客户在开源版中即可使用。组织与项目需要企业版许可，因此在开源版中团队就是顶层租户，指派团队角色 `admin` 同样需要企业版。

每个请求都以一个凭证完成身份验证——虚拟密钥，或内部用户的会话、JWT——该凭证决定请求以哪个内部用户与团队的身份运行；JWT 客户端也可以通过 `x-litellm-team-id` 请求头选择自己所属的某个团队。在组织中创建或更新团队时，LiteLLM 会拒绝高于组织预算的团队 `max_budget`，以及组织未列出的任何团队模型。团队与组织逐一独立比较，因此组织的上限不必覆盖各团队上限之和。

删除内部用户会连带删除其拥有的所有密钥；把成员移出团队会删除其在该团队的密钥，这些密钥随后会出现在[已删除密钥](./deleted_keys_teams.md)中。服务账号密钥在两种情况下都能保留。

## 服务账号 {#service-accounts}

服务账号是没有归属用户的团队密钥。无论请求里写了什么，`/key/service-account/generate` 都会把 `user_id` 置为 null，因此该密钥永远不会继承某个人的角色、个人预算或生命周期。配置方法见[服务账号](./service_accounts.md)。

服务账号不能持有管理员角色。密钥的代理角色来自其归属用户，因此没有归属者的密钥永远不会以代理管理员身份行事；LiteLLM 还把服务账号在自己团队中的团队角色固定为 `user`。只有当团队的[成员权限](./access_control.md#%E5%9B%A2%E9%98%9F%E6%88%90%E5%91%98%E6%9D%83%E9%99%90)允许成员创建或更新密钥时，它才能对该团队的密钥做这些操作，且永远不能作用于其他团队。

做管理自动化时，为工具创建一个内部用户并赋予它所需的代理角色，例如全代理范围的变更用 `proxy_admin`，只读任务用 `proxy_admin_viewer`。若要把它限制在单个组织或团队内，可通过 `/organization/member_add` 以 `org_admin` 角色加入组织，或通过 `/team/member_add` 以团队角色 `admin` 加入团队——两者都需要企业版。然后给工具一把带该 `user_id` 的密钥。这个用户要与任何真人账号分开维护，因为删除用户会连带删除其密钥。主密钥也能用，但它拥有一切权限且无法限定范围。

## 客户与内部用户 {#customers-vs-internal-users}

客户（customer），也称最终用户，是你的应用所服务的人；内部用户则是拥有 LiteLLM 账号的人。应用在每次请求中通过[客户管理请求头](./customers.md#track-customer-spend)或[旧版最终用户字段](https://docs.litellm.ai/docs/proxy/legacy_end_users)指名客户。

`user` 请求参数指名的是客户，绝不会是内部用户。个人预算与团队成员预算只针对凭证所属的用户校验，即使某条带 `internal_user` 角色的 `user_header_mappings` 配置把花费记到请求头所指的用户名下也不例外。下面这个请求以 `$ALICE_KEY` 的所有者身份运行，并把 `bob` 记为客户：

```bash
curl "$LITELLM_BASE_URL/v1/chat/completions" \
  -H "Authorization: Bearer $ALICE_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "{{openai_small}}", "messages": [{"role": "user", "content": "Hi"}], "user": "bob"}'
```

LiteLLM 会把请求与适用于 Alice 密钥的每一项上限比对，同时与 `bob` 的客户预算比对。即使恰有内部用户也叫 `bob`，该请求也不会以那个用户的身份运行，那个用户的个人预算也不适用。

## 角色 {#roles}

每个内部用户有一个代理角色，例如 `proxy_admin`、`proxy_admin_viewer` 或 `internal_user`。组织成员身份可以额外授予该组织的 `org_admin`，每个团队成员身份则带有团队角色 `admin` 或 `user`。代理管理员创建组织与团队，组织管理员管理自己组织内的团队，团队管理员管理本团队的成员与密钥。各角色的具体能力见[基于角色的访问控制](./access_control.md)；管理端的变更会记录在[审计日志](./audit_logs.md)中。

## 访问与预算

[LLM 访问](https://docs.litellm.ai/docs/proxy/access_management/llm)、[MCP 访问](https://docs.litellm.ai/docs/proxy/access_management/mcp)与[智能体访问](https://docs.litellm.ai/docs/proxy/access_management/agents)决定每种身份可以调用什么。[访问组（access groups）](./access_groups.md)可以一次把模型、MCP 服务器与智能体授予多个团队或密钥；[访问继承](https://docs.litellm.ai/docs/proxy/access_management/inheritance)解释密钥的访问权限如何与其团队及所有者的权限叠加。[身份预配](./identity_provisioning.md)从你的身份提供方创建用户、团队与成员关系。[预算优先级](https://docs.litellm.ai/docs/proxy/access_management/inheritance)说明每类请求适用哪些预算，[预算](https://docs.litellm.ai/docs/proxy/budgets)则列出所有作用域。

## 常见模式

**部门。** 为每个部门建一个组织，部门内的每个小组各建一个团队。开源版中则每组一个团队，没有部门级上限，也没有组织管理员。

**环境。** 把生产、预发与开发放进不同的团队，各自拥有自己的模型、预算与速率限制，开发流量也就花不到生产的预算。生产工作负载跑在服务账号上。

**额度分级。** 为每个档位建一个团队，例如每月 $120、$240 与 $1,000，并设置各团队的 `team_member_budget`。再根据身份提供方的用户组把人映射到对应档位，示例见[不借助 SCIM 为 SSO 用户设置每月额度](./identity_provisioning.md#set-monthly-allowances-for-sso-users-without-scim)。
