---
title: 按模型预算
description: 为密钥、用户、团队、团队成员、客户、组织、项目或标签设置对单个模型的花费上限，每个模型都有各自的限额和重置窗口。
---

# 按模型预算

<SinceVersion v="1.55.8" />

<EnterpriseFeature feature="Per-model budgets" />

`model_max_budget` 在某个范围（scope）的总体预算之下，限制它对单个模型的花费。每个条目指定一个模型、一个 `*` 模式或一个模型访问组，并为其设定以美元计的限额和各自的重置窗口。

## 工作原理

每个范围为每个条目各维护一个花费计数器。当该条目上第一个成功请求结束时（哪怕花费为 0 美元），窗口即开启，并从那一刻起持续 `time_period` 时长，因此日历边界、[重置任务](./budget_reset_and_tz.md#reset-job)和该范围自身的 `budget_duration` 都不会影响它。`1mo` 窗口在下个月同一天的同一 UTC 时刻结束；若目标月份更短，则在当月最后一天结束。在调用提供商之前，LiteLLM 会把已记录的花费与覆盖该请求的每一个按模型上限相比较——涵盖密钥、密钥所有者、团队、团队成员、客户、组织、项目和标签——其中任何一项达到上限，请求就会被拒绝并返回 [`budget_exceeded` 错误](./budget_exceeded_errors.md)。该范围的其他模型照常可用，被限额模型上的花费仍会计入所有总体预算。

`/key/info`、`/user/info` 和 `/team/info` 会返回 `model_max_budget_usage`，其中每个条目的 `current_spend` 来自与强制执行相同的计数器，`budget_reset_at` <SinceVersion v="1.107.0" /> 则是当前窗口结束的 UTC 时刻。没有窗口开启时 `budget_reset_at` 为 `null`，缺少或含有无效 `time_period` 的条目会被省略。要测试某个密钥的上限，请使用一个对该模型没有设置[预算回退](./budget_fallbacks.md)的密钥，用它向被限额的模型发送请求，并从 `/key/info` 读取 `info.model_max_budget_usage`，做法见[设置你的第一个预算](./budgets.md#%E8%AE%BE%E7%BD%AE%E4%BD%A0%E7%9A%84%E7%AC%AC%E4%B8%80%E4%B8%AA%E9%A2%84%E7%AE%97)。一旦某条目的 `current_spend` 达到其 `budget_limit`，该模型的下一个请求就会收到 `budget_exceeded` 错误，而密钥的其他模型照常可用。如果配置了回退，该请求会改发到回退模型。

### 条目格式 {#genericbudgetinfo}

| 字段 | 含义 |
| --- | --- |
| `budget_limit` | 该范围在一个窗口内可在条目模型上花费的美元金额。`max_budget` 会被当作同一字段接受 |
| `time_period` | 窗口长度，例如 `30s`、`30m`、`1h`、`1d`、`1w` 或 `1mo`。`budget_duration` 会被当作同一字段接受。缺少该字段的条目会被存储但从不强制执行，团队端点则直接拒绝 |
| `tpm_limit`、`rpm_limit` | 仅限密钥。当密钥未设置 `model_tpm_limit` 或 `model_rpm_limit` 时，作为该模型的[速率限制](./rate_limits.md)使用。团队端点拒绝这两个字段 |

### LiteLLM 如何匹配模型名称 {#how-litellm-matches-model-names}

对每个范围，LiteLLM 使用第一个匹配所请求模型的条目。以模型命名的条目优先，其次是以提供该模型的[模型访问组](./model_access_groups.md)命名的条目，然后是最具体的 `*` 模式，即字面字符最多的那个。模型还会与去掉提供商前缀后的条目名匹配，因此 `{{anthropic_large}}` 的条目也覆盖 `anthropic/{{anthropic_large}}`。对成本表中有定价的 Bedrock 模型，它还会匹配 Bedrock 基础模型和裸系列名，因此一个条目即可覆盖 `us.` 和 `eu.` 跨区域 ID；`router_settings.model_group_alias` 的名称则匹配其指向的模型组的条目。

模式或访问组条目覆盖的每个模型都从该条目的同一个计数器中扣减 <SinceVersion v="1.109.0" />，而拥有自己条目的模型只计入该条目。条目命名请使用 `model_list` 中的 `model_name` 取值。

## 支持的范围

| 范围 | 在哪里设置 `model_max_budget` |
| --- | --- |
| 虚拟密钥 | `/key/generate` 或 `/key/update`；当密钥未自行设置时，则为其 `budget_id` 指向的预算记录 |
| 内部用户 <SinceVersion v="1.99.0" /> | `/user/new`、`/user/update` 或 `/user/bulk_update`（在 `/user/update` 与 `/user/bulk_update` 上强制执行企业版权限检查 <SinceVersion v="1.114.0" />） |
| 团队 <SinceVersion v="1.103.0" /> | `/team/new` 或 `/team/update`。每个条目的一个计数器覆盖整个团队 |
| 团队成员 <SinceVersion v="1.107.0" /> | `/team/new` 或 `/team/update` 上的 `team_member_model_max_budget` 作用于所有成员；`/team/member_update` 上的 `model_max_budget` 作用于单个成员，传 `{}` 则恢复为团队默认值 |
| 客户 <SinceVersion v="1.82.0" /> | 客户的[预算记录](./shared_budgets.md)、[默认客户预算](./default_budgets.md)，或在持有企业版权限时 `/customer/new` 上的 `model_max_budget` <SinceVersion v="1.114.0" />。[客户管理](./customers.md)预算不支持该字段 |
| 组织、项目、标签 <SinceVersion v="1.114.0-rc.1" /> | `/organization/new`、`/organization/update`、`/project/new`、`/project/update`、`/tag/new` 或 `/tag/update`，或它们指向的预算记录 |

模型访问组、智能体会话和整个代理自身都没有按模型上限，不过其他范围上的条目可以指定某个模型访问组。[预算路由](./provider_budget_routing.md)针对所有调用方限制单个部署的用量。密钥、内部用户、团队和团队成员的管理界面编辑表单中都有一个 **Per-Model Budgets** 区块。

### 虚拟密钥 {#add-model-specific-budgets-to-keys}

下面这个密钥每月总预算 100 美元，其中 `{{openai_large}}` 在每个 30 天窗口内最多 40 美元，匹配 `claude-opus*` 的模型每天最多 10 美元。在管理界面中，密钥表单的 **Optional Settings**、**Budget Settings**、**Advanced Budget Settings** 下有 **Per-Model Budgets**。

```bash
curl -X POST "$LITELLM_BASE_URL/key/generate" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "max_budget": 100,
    "budget_duration": "30d",
    "model_max_budget": {
      "{{openai_large}}": {"budget_limit": 40, "time_period": "30d"},
      "claude-opus*": {"budget_limit": 10, "time_period": "1d"}
    }
  }'
```

密钥自身以所请求模型命名的条目会取代团队的同名条目，此后团队条目对该密钥的请求既不限制也不计数，而团队的模式和访问组条目仍然生效。[预算回退](./budget_fallbacks.md)可以把密钥上限已用完的请求改发到另一个模型，而不是直接拒绝。

### 内部用户 {#internal-user-model-specific}

用户的按模型预算作用于其拥有的每一个密钥，包括团队密钥，因此用户无法用另一个密钥绕开它。在使用自有按模型预算的密钥上的请求会同时计入两个上限。非代理管理员的用户不能修改自己的 `model_max_budget`。除非 `auto_create_key` 为 `false`，`/user/new` 还会把 `model_max_budget` 复制到它创建的密钥上；之后即使用户的上限被修改，该密钥仍保留自己的副本。

## 限制

LiteLLM 只检查已记录的花费，并在响应返回之后才把请求的成本加上去，不会预先保留额度，因此突破上限的那个请求会正常完成，并发请求也可能超出上限。

没有 Redis 时，各实例通过数据库共享每个窗口的花费 <SinceVersion v="1.109.0" />，因此另一个实例要到下一次批量写入后才能看到新增花费；在默认 `proxy_batch_write_at` 为 10 秒的情况下，通常在 20 秒左右以内。客户窗口永远不会通过这种方式共享，因此没有 Redis 时，每个实例都各自执行自己那份客户上限副本。

当团队成员对所请求模型的上限用完时，LiteLLM 会尝试该模型的路由器 `fallbacks`，并把请求改写到成员仍有余量的第一个回退目标，除非请求设置了 `disable_fallbacks`。
