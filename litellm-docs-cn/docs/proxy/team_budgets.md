---
title: 团队预算
description: 用 max_budget 限定一个 LiteLLM 团队在其密钥、项目与成员上的全部花费，并说明谁能设置它、它如何落在组织预算之下。
---

# 团队预算

{/* keep-version-note */}

团队预算以美元为单位，限定所有计入该团队的请求花费。由代理管理员和该团队所属组织的管理员设置；在代理管理员允许时，团队管理员也可以修改。

## 工作原理

每个计入该团队的请求都会占用预算。这包括持有该团队 `team_id` 的所有密钥（无论属于谁），包括服务账户与[项目](./project_management.md)密钥，以及代表团队行事的 JWT 或 SSO 会话。一旦团队花费超过 `max_budget`，所有计入该团队的请求都会失败，直到预算重置或有人调高预算。

团队预算位于[组织预算](https://docs.litellm.ai/docs/proxy/organization_budgets)之下、其内部的[团队成员](https://docs.litellm.ai/docs/proxy/team_member_budgets)、项目与[密钥](https://docs.litellm.ai/docs/proxy/key_budgets)预算之上。每一层各自独立检查，因此团队成员或密钥即使还有余量，一旦团队预算用尽也会被拦截。见[预算优先级](https://docs.litellm.ai/docs/proxy/access_management/inheritance)。

组织内的团队，其 `max_budget` 不能超过组织预算。非代理管理员的调用者，在组织外创建团队时，其 `max_budget` 不能超过自己的个人 `max_budget`。

只有当 `general_settings.team_admin_editable_team_fields` 列出 `max_budget` 时，团队管理员才能修改上限；只有当列表中还包含 `raise_max_budget` 时才能调高。他们永远不能移除上限，也不能修改 `budget_duration`。见[选择团队管理员可编辑的字段](./access_control.md#%E9%80%89%E6%8B%A9%E5%9B%A2%E9%98%9F%E7%AE%A1%E7%90%86%E5%91%98%E5%8F%AF%E7%BC%96%E8%BE%91%E7%9A%84%E5%AD%97%E6%AE%B5)。

## 设置预算 {#add-budgets-to-teams}

```bash
curl -X POST "$LITELLM_BASE_URL/team/new" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"team_alias": "<team-alias>", "max_budget": 500, "budget_duration": "1mo"}'
```

在管理界面（Admin UI）中，在 **Teams** 页面选择 **Create Team**，填入 **Max Budget (USD)** 与 **Reset Budget**；之后也可以在该团队的 **Settings** 标签页中用 **Edit Settings** 修改。

## 字段

| 字段 | 在哪里设置 | 作用 |
| --- | --- | --- |
| `max_budget` | `/team/new`、`/team/update` | 团队合计花费的美元上限。`null` 表示移除上限。 |
| `budget_duration` | `/team/new`、`/team/update` | 团队花费的重置频率，例如 `1mo`。不设置则预算永不重置。 |
| `soft_budget` | `/team/new`、`/team/update` | 低于 `max_budget` 的告警阈值，从不拦截。见[软预算与预算告警](https://docs.litellm.ai/docs/proxy/budget_alerts)。 |
| `team_member_budget` | `/team/new`、`/team/update` | 每个成员的默认上限。见[团队成员预算](https://docs.litellm.ai/docs/proxy/team_member_budgets)。 |
| `team_info.spend`、`team_info.budget_reset_at` | `GET /team/info?team_id=<team_id>` 响应 | 当前周期的团队花费及重置时间。 |
| `litellm_remaining_team_budget_metric` | [Prometheus](./prometheus.md#%E5%9B%A2%E9%98%9F%E9%A2%84%E7%AE%97) | 每个团队的剩余预算，与 `litellm_team_max_budget_metric`、`litellm_team_budget_remaining_hours_metric` 并列。 |

[预算功能](https://docs.litellm.ai/docs/proxy/budgets)列出了哪些层级支持窗口、结转、告警等能力。
