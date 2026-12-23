---
title: 预算结转
description: 使用 budget_rollover 把超支结转到下一个预算周期，或使用 rollover_max_budget 把未用完的预算以额度的形式结转，并可通过上限加以约束。
---

# 预算结转

<SinceVersion v="1.100.0" />

默认情况下，重置会让下一个周期从零花费开始，因此超支部分被一笔勾销，而未用完的预算也随之作废。`budget_rollover` 会把超支结转到重置任务所重置的每一项预算的下一个周期；`rollover_max_budget` <SinceVersion v="1.112.0" /> 则会为内部用户和团队成员把未用完的预算以额度（credit）的形式结转到下期。

## 工作原理

设置 `litellm_settings.budget_rollover: true` 后，重置时超出上限的花费会保留在预算上，作为下一个周期的起始花费；因此一个 100 美元的预算如果本周期结束时花了 110 美元，下一个周期会从 10 美元起步。上限是 `max_budget` 加上任何已获得的额度，但绝不包括[临时预算提升](./temporary_budget_increase.md)。当某个请求的成本超过剩余额度，或密钥是被[限流](./budget_throttling.md)而不是被阻断时，周期结束时的花费会高于上限。当 `config.yaml` 未设置 `budget_rollover` 时，代理管理员可以在管理界面（Admin UI）的 **Router Settings** 的 **General** 标签页中切换该选项，该设置会存入数据库。

`rollover_max_budget` 是基础预算加上结转额度之和的上限。每次重置时，未用完的金额（即 `max_budget` 加当前额度减去本周期花费）会成为新的额度，并被保持在 0 到「上限减 `max_budget`」之间。一个 `max_budget: 100`、`rollover_max_budget: 150` 的用户如果只花了 40 美元，下一个周期将拥有 150 美元可用额度：因为未用完的金额是 60 美元，而在上限之内只能计入其中 50 美元。结束时花费超过上限的周期不会留下任何额度。

上限必须高于 `max_budget`，`max_budget` 必须大于 0，且预算必须设置 `budget_duration`，否则修改会返回 400。`"rollover_max_budget": null` 会关闭额度并清掉已获得的全部额度。`/user/info` 会返回 `rollover_credit` 和 `effective_max_budget`（即 `max_budget` 加额度）；`/team/info` 则会为 `team_memberships` 中的每个条目返回这两个字段。

```bash
curl -X POST "$LITELLM_BASE_URL/user/update" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"user_id": "<user-id>", "max_budget": 100, "budget_duration": "1mo", "rollover_max_budget": 150}'
```

## 支持的范围

| 配置项 | 设置位置 | 覆盖范围 |
| --- | --- | --- |
| `budget_rollover` | `litellm_settings`，或管理界面中的 **Router Settings** | 整个代理、组织、团队、团队成员、项目、密钥、内部用户、通过 `/customer/new` 创建的客户、[客户管理](./customers.md)预算、标签和模型访问组，以及密钥、团队和内部用户的 `budget_limits` 窗口 |
| `rollover_max_budget` | `/user/new`、`/user/update` 或 `/user/bulk_update`，或用户编辑表单中的 **Rollover Cap (USD)** | 内部用户 |
| `team_member_rollover_max_budget` | `/team/new` 或 `/team/update`，或团队成员默认设置中的 **Member Rollover Cap (USD)** | 团队成员 |

这两项配置都不覆盖[按模型预算](./per_model_budgets.md)、`tag_budget_config` 和智能体会话。

## 限制

用户的额度会提高其[个人预算](./internal_user_budgets.md)的上限，因此只在个人预算生效的地方生效，且不会提高该用户的 `budget_limits` 窗口。只有当代理管理员把 `team_member_rollover_max_budget` 列入 `team_admin_editable_team_fields` 时，团队管理员才能修改它，详见[选择团队管理员可编辑的字段](./access_control.md#%E9%80%89%E6%8B%A9%E5%9B%A2%E9%98%9F%E7%AE%A1%E7%90%86%E5%91%98%E5%8F%AF%E7%BC%96%E8%BE%91%E7%9A%84%E5%AD%97%E6%AE%B5)。

`budget_limits` 窗口的结转超支只保存在其花费计数器中，而该计数器位于 Redis 或各 worker 的内存里，因此周期内丢失该计数器就会丢失这部分结转超支。

没有 `budget_duration` 的预算永远不会重置，因此这两项配置对它都不起作用。
