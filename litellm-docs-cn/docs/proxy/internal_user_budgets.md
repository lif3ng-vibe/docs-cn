---
title: 内部用户预算
description: 用 max_budget 限制单个 LiteLLM 内部用户在其个人密钥上的花费，并了解该个人上限何时也会作用于其团队密钥。
---

# 内部用户预算

{/* keep-version-note */}

内部用户预算（internal user budget）是单个用户以美元（USD）计的个人花费上限，通过在用户上设置 `max_budget` 实现。它作用于用户的个人密钥；除非设置 `general_settings.apply_user_budget_to_team_keys: true`，团队范围的请求会跳过这一上限，不过这些请求仍会计入该用户的花费，详见[预算优先级](./access_management/inheritance.md#budgets)。新建的内部用户可以通过 `litellm_settings.max_internal_user_budget` 获得默认个人预算，参见[默认预算](./default_budgets.md)。

## 工作原理

当请求使用了用户拥有的密钥（例如用 `/key/generate` 配合该用户的 `user_id` 创建的密钥），或是以该用户身份生效的 JWT 或 SSO 会话时，该请求就会计入这个用户。一旦用户的花费达到 `max_budget`，其个人密钥与会话上的请求都会失败，直到预算重置或有人调高上限。在团队内部，则改由[团队成员预算](./team_member_budgets.md)来约束该用户。

只有代理管理员才能修改既有用户的预算。`/user/update` 是代理管理员路由，内部用户调用它会得到 401。修改会在处理该请求的代理实例上立即生效，并由 Redis 广播到其他实例。没有 Redis 时，其他实例会继续沿用旧值，直到它们缓存的用户数据过期，默认为 60 秒。

## 设置预算

```bash
curl -X POST "$LITELLM_BASE_URL/user/new" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"user_id": "<user-id>", "max_budget": 10, "budget_duration": "1mo"}'
```

在管理界面（Admin UI）中，从 **Internal Users** 页面打开该用户，在 **Details** 标签页使用 **Edit Settings** 设置 **Max Budget (USD)** 和 **Reset Budget**，也可以选择 **Unlimited Budget** 来移除上限。

## 字段

| 字段 | 设置位置 | 作用 |
| --- | --- | --- |
| `max_budget` | `/user/new`、`/user/update` | 以美元（USD）计的个人花费上限。设为 `null` 即移除。 |
| `budget_duration` | `/user/new`、`/user/update` | 用户花费的重置周期，例如 `1mo`。不设置则预算永不重置。 |
| `user_info.spend`、`user_info.budget_reset_at` | `GET /user/info?user_id=<user-id>` 响应 | 用户当前周期的花费（含团队范围的请求），以及下次重置时间。 |

[预算功能](./budgets.md#%E9%A2%84%E7%AE%97%E5%8A%9F%E8%83%BD)列出了哪些范围支持预算窗口、结转、告警等功能。
