---
title: 团队成员预算
description: 通过团队默认值、team_member_budget 与用 max_budget_in_team 设置的单成员覆盖值，限制每个用户在单个 LiteLLM 团队内的花费。
---

# 团队成员预算

{/* keep-version-note */}

团队成员预算（team member budget）以美元限制单个用户在限定于某个团队的请求上的花费。由代理管理员、团队的管理员以及该团队所属组织的管理员设置。

## 工作方式

成员在某个团队中的花费统计他们持有的该团队密钥，以及他们代表该团队行事的 JWT 或 SSO 会话。身处两个团队的用户在各自团队中有独立的预算和独立的花费。[团队预算](./team_budgets.md)仍会对所有成员合计限制，因此即使成员未超出自己的上限，一旦团队额度用尽也会被阻断。参见[预算优先级](./access_management/inheritance.md#budgets)。

团队上的 `team_member_budget` 是所有没有自己预算的成员的默认值。这些成员共享同一条预算记录，因此对默认值的修改会作用于他们所有人，其花费也按默认值的 `team_member_budget_duration` 一起重置，而不是每个成员各自一个日期。未带 `team_member_budget_duration` 创建的默认值会复制团队自身的 `budget_duration`。`max_budget_in_team` 为单个成员提供自己的预算，之后对默认值的修改不影响它，它按该成员自己的 `budget_duration` 重置。

只有当 `general_settings.team_admin_editable_team_fields` 列出 `team_member_budget`（或重置周期对应的 `team_member_budget_duration`）时，团队管理员才能修改默认值。单个成员的预算不需要额外权限。

### 后补的预算会立即计入已有花费 {#existing-spend-counts-against-a-budget-added-later}

LiteLLM 会为每个成员追踪花费，包括没有预算的成员。没有预算的成员没有重置周期，因此其花费会持续累积。在团队的 **Members** 标签页上，**Current Period Spend (USD)** 是与预算比较的值，**Total Spend (USD)** 则永不重置。

之后在团队上设置 `team_member_budget`（会把所有没有预算的成员关联到它），或为单个成员设置 `max_budget_in_team` 时，已经累积的花费会立即计入新预算。一个在没有预算期间花了 $500 的成员，在管理员设置 $100 预算后，下一次请求就会被拒绝。如果新预算带重置周期，该成员会在下一次重置时解除阻断；如果没有，则一直阻断，直到有人[重置其花费](#reset-a-team-members-spend)。

## 设置预算

```bash
curl -X POST "$LITELLM_BASE_URL/team/update" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"team_id": "<team_id>", "team_member_budget": 120, "team_member_budget_duration": "1mo"}'
```

### 在 Admin UI 中设置团队成员预算 {#set-team-member-budgets-in-the-admin-ui}

在 **Teams** 页面打开该团队，然后在 **Member Defaults** 标签页用 **Edit Defaults** 设置默认值，或在 **Members** 标签页该成员所在行用 **Edit member** 设置其预算。

### 更新团队成员的预算 {#update-a-team-members-budget}

向 `/team/member_update` 发送单个成员的 `max_budget_in_team`，即可为其设置自己的预算，从其下一次请求开始生效。原本使用默认值的成员保留当前的重置日期，除非同一次调用还发送了 `budget_duration`，那会开启一个新周期。要让成员回到默认值，可以调用 `POST /team/{team_id}/member/{user_id}/reset_budget`，或在 **Members** 标签页其预算旁选择 **Use team default**。其花费会保留。<SinceVersion v="1.104.0" />

### 重置团队成员的花费 {#reset-a-team-members-spend}

用 `{"reset_to": 0}` 调用 `POST /team/{team_id}/member/{user_id}/reset_spend` 会设置该成员当前周期的花费（即与预算比较的那个值），而不改变预算。总花费和日志都会保留，且 `reset_to` 不得高于该成员当前的花费或预算。代理管理员、团队管理员和组织管理员都可以调用。只有代理管理员能重置自己的花费，因此团队管理员或组织管理员对自己执行会得到 403。在 Admin UI 中，可在 **Members** 标签页该成员所在行选择 **Reset spend**。每次调用只重置一个成员。<SinceVersion v="1.100.0" />

## 字段

| 字段 | 设置位置 | 作用 |
| --- | --- | --- |
| `team_member_budget` | `/team/new`、`/team/update` | 所有没有自己预算的成员的默认上限（美元）。`null` 移除默认值。 |
| `team_member_budget_duration` | `/team/new`、`/team/update` | 默认值的重置周期。`null` 停止重置。 |
| `max_budget_in_team` | `/team/member_add`、`/team/member_update` | 单个成员的上限（美元），覆盖默认值。 |
| `budget_duration` | `/team/member_add`、`/team/member_update` | 成员自有预算的重置周期。在 `/team/member_update` 上覆盖默认值的预算沿用默认值的周期；否则不带 `budget_duration` 的预算永不重置。 |
| `team_memberships` | `GET /team/info?team_id=<team_id>` 响应 | 每个成员的当前周期 `spend`、`total_spend`、`litellm_budget_table` 中的预算，以及 `budget_source`（取值为 `team_default`、`custom` 或 `none`）。 |

[预算功能](./budgets.md#%E9%A2%84%E7%AE%97%E5%8A%9F%E8%83%BD)列出了哪些范围支持窗口、结转、告警等功能。
