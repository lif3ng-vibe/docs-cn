---
title: 临时预算提升
description: 在到期时间之前，将虚拟密钥或团队成员的预算提高固定的美元金额；到期后 LiteLLM 会重新按原始预算检查。
---

# 临时预算提升

<SinceVersion v="1.58.2" />

临时预算提升（temporary budget increase）会在到期时间之前，为虚拟密钥（virtual key）或团队成员的预算增加固定的美元金额。你只需同时传入 `temp_budget_increase` 和 `temp_budget_expiry`，LiteLLM 从不修改基础预算，因此事后没有任何需要撤销的东西。

## 工作原理

LiteLLM 在每次请求时把到期时间与当前 UTC 时间比较。到期之前，花费按「基础预算 + 提升额度」检查；从到期那一刻起，重新按基础预算检查。到期时不会运行任何任务，这两个字段也会保持原样存储。提升期间产生的花费在提升结束后仍然计入，因此一个基础预算 100 美元、提升 50 美元、已花费 130 美元的密钥，在提升结束后就会超出预算，直到下一次重置或调高 `max_budget`。密钥请求的响应会在 `x-litellm-key-max-budget` 头中携带当前生效的上限。

`temp_budget_expiry` 是一个时间点，因此 `30d` 这类时长值会返回 422。它接受 ISO 8601 日期或日期时间（如 `2030-01-15` 或 `2030-01-15T18:00:00Z`），也可以是秒级 Unix 时间戳。不带 UTC 偏移的值按 UTC 解读，仅写日期表示当天 UTC 零点，因此 `2030-01-15` 会在 1 月 15 日开始时结束提升。再次同时传入这两个字段会替换之前的提升，因此提升额度不会累加。

```bash
curl -X POST "$LITELLM_BASE_URL/key/update" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"key": "<key>", "temp_budget_increase": 25, "temp_budget_expiry": "2030-01-15T18:00:00Z"}'
```

## 支持的范围

| 范围 | 设置方式 | 提前结束方式 |
| --- | --- | --- |
| 虚拟密钥 | `/key/update`。该密钥需要有 `max_budget`（自身的，或来自其预算行）。`/key/info` 仍显示基础 `max_budget`，提升额度则放在 `metadata` 下，管理界面（Admin UI）的密钥表单中没有对应字段 | `temp_budget_increase: 0`（过期时间任意），或传入一个已过去的过期时间。两个字段都传 `null` 则保留已存储的提升 |
| 团队成员 <SinceVersion v="1.103.0" /> | `/team/member_update`（代理管理员、团队管理员或该团队所属组织的管理员可调用），或成员编辑表单中的 **Temporary Budget Increase (USD)** 与 **Temporary Budget Expiry (UTC)** | 两个字段都传 `null` |

团队成员的提升会加到其自身的 `max_budget_in_team` 上；如果该成员使用团队默认值，则加到团队的 `team_member_budget` 上，并叠加任何[结转额度](https://docs.litellm.ai/docs/proxy/budget_rollover)。使用团队默认值且没有结转上限的成员会继续沿用该默认值，因此之后对默认值的修改仍会影响到他们。团队、内部用户、组织、项目和客户没有临时提升，而[客户管理](https://docs.litellm.ai/docs/proxy/customer_management/api_reference)有自己独立的提升请求。

## 限制

提升只调高 `max_budget`。密钥的[预算窗口](https://docs.litellm.ai/docs/proxy/budget_windows)、[按模型预算](https://docs.litellm.ai/docs/proxy/per_model_budgets)，以及其他所有覆盖该请求的预算，其上限都保持不变。

既没有自身预算也没有团队默认值的团队成员，会把该提升当作到期前的全部上限，因此其在团队内已产生的花费也会计入其中。

到期时间会忽略 `budget_duration`，因此比重置周期更长的提升也会作用于下一个周期。

对于由其他成员拥有的密钥，团队管理员即使有 `member_key_budgets`，使用这些字段也会收到 403。
