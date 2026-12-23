---
title: 组织预算
description: 限制 LiteLLM 组织内所有团队、项目和密钥合计的花费，并了解组织内的团队预算如何对照该上限进行检查。
---

# 组织预算

{/* keep-version-note */}

<EnterpriseFeature feature="An organization budget" />

组织预算（organization budget）以美元为单位，限制组织内所有团队、项目和密钥合计的花费。只有代理管理员才能创建组织或修改其预算。

## 工作原理

当请求的密钥带有该组织的 `organization_id`，或密钥所属的团队隶属于该组织时，该请求会计入组织。团队自己的密钥即使不带 `organization_id` 也照样计入，团队各项目下的密钥同样如此。

### 在请求时

LiteLLM 在每个请求上都会检查组织的花费，叠加在其下团队、团队成员、项目和密钥各自的预算检查之上。一旦组织花费达到 `max_budget`，组织内所有团队和密钥的请求都会失败，即使该团队还有剩余预算。参见[预算优先级](./access_management/inheritance.md#budgets)。

### 在团队创建或修改时

组织的 `max_budget` 也会约束每个团队自身的 `max_budget`。如果团队值更高，`/team/new` 和 `/team/update` 会返回 400 并报错 `Team max_budget (...) exceeds organization's max_budget (...)`；把一个 `max_budget` 更高的团队移入该组织则会以 403 失败。该检查每次只比较单个团队。LiteLLM 从不把各团队预算之和与组织预算相比较，因此多个团队可以各自拿到组织的全额预算，之后下调组织预算也不会改动已经更高的团队预算。真正限制它们合计花费的是请求时检查。

### 按成员的额度

`/organization/member_update` 接受 `max_budget_in_organization`，将其存储在成员关系上，LiteLLM 会追踪每个成员在该组织中的花费。但不会有任何请求因它而被拒绝。`/organization/member_add` 接受该字段但不存储。要限制某个人，请使用[团队成员预算](./team_member_budgets.md)。

## 设置预算

```bash
curl -X POST "$LITELLM_BASE_URL/organization/new" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"organization_alias": "<org-alias>", "max_budget": 1000, "budget_duration": "1mo"}'
```

在管理界面中，于 **Organizations** 页面选择 **+ Create New Organization**，填写 **Max Budget (USD)** 和 **Reset Budget**；之后也可以在该组织的 **Settings** 标签页中通过 **Edit Settings** 修改。

## 字段

| 字段 | 设置位置 | 作用 |
| --- | --- | --- |
| `max_budget` | `/organization/new`、`/organization/update` | 以美元为单位的组织合计花费上限。未设置时，只有其团队和密钥的预算生效。 |
| `budget_duration` | `/organization/new`、`/organization/update` | 组织花费的重置周期，例如 `1mo`。未设置时预算永不清零。 |
| `budget_id` | `/organization/new`，或 `/organization/update` <SinceVersion v="1.114.0-rc.1" /> | 改为使用某条[共享预算](./shared_budgets.md)记录中的限制。 |
| `spend`、`litellm_budget_table` | `GET /organization/info?organization_id=<organization_id>` 响应 | 当前花费，以及当前生效的上限和重置日期。代理管理员、代理管理员查看者和组织管理员可读取。 |
| `max_budget_in_organization` | `/organization/member_update` | 按成员存储并追踪、但从不强制执行的金额。 |

[预算功能](./budgets.md#%E9%A2%84%E7%AE%97%E5%8A%9F%E8%83%BD)列出了哪些范围支持预算周期、结转、告警等其余特性。
