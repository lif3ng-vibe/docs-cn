---
title: 多个预算窗口
description: 在一个密钥、团队、内部用户或客户上同时设置多个花费上限，例如每天 10 美元、每月 100 美元，各自独立追踪并按各自的周期重置。
---

# 多个预算窗口

<SinceVersion v="1.83.10" />

`budget_limits` 可以在一个对象上同时设置多个花费上限，每个上限有各自的周期，例如每天 10 美元、每月 100 美元。只要任何一个窗口用满，LiteLLM 就会拒绝下一个请求，而每个窗口按各自的周期重置。

## 工作原理

每个窗口都保有各自的花费计数，与对象原有的 `max_budget` 和 `budget_duration` 并存，后者仍是一个独立的上限。在调用提供商之前，LiteLLM 会读取密钥上、密钥所属团队上，以及在适用用户个人预算时的用户身上的每一个窗口，只要其中任何一个已达到其 `max_budget`，就以 [`budget_exceeded` 错误](./budget_exceeded_errors.md)拒绝该请求。窗口的周期遵循[时长格式](./budget_reset_and_tz.md#duration-formats)中的日历规则：在 `litellm_settings.timezone` 时区下，`24h` 到午夜结束，`7d` 到周一结束，`30d` 到每月 1 日结束。每个窗口都存储自己的 `reset_at` 和 `window_start`。当重置任务发现某个窗口已过其 `reset_at` 时，只会把该窗口推进到下一个周期，其余窗口不受影响。新周期从零花费开始；若开启了 [`budget_rollover`](./budget_rollover.md)，则以结转的超支额开始。

`budget_limits` 是一个由 `{budget_duration, max_budget}` 对象组成的列表，每个 duration 至多出现一次。重复的 duration、负数上限或 LiteLLM 无法解析的 duration 都会返回 422。更新时，新列表会整体替换已存储的列表：仍在列表中的窗口保留其 `reset_at` 和花费，因此调高上限不会重启其周期；`[]` 则移除所有窗口。`/key/info`、`/team/info` 和 `/user/info` 会返回 `budget_limits_usage`，以 duration 为键，给出每个窗口的 `current_spend`。

```bash
curl -X POST "$LITELLM_BASE_URL/key/generate" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"budget_limits": [{"budget_duration": "24h", "max_budget": 10}, {"budget_duration": "30d", "max_budget": 100}]}'
```

## 支持的范围

| 范围 | 设置 `budget_limits` 的位置 |
| --- | --- |
| 虚拟密钥 | `/key/generate` 或 `/key/update`，或管理界面（Admin UI）密钥表单中 **Optional Settings** > **Budget Settings** > **Advanced Budget Settings** 下的 **Budget Windows**，提供每小时、每天、每周和每月窗口 |
| 团队 | `/team/new` 或 `/team/update` |
| 内部用户 <SinceVersion v="1.111.0" /> | `/user/new`、`/user/update` 或 `/user/bulk_update`。仅在适用用户[个人预算](./internal_user_budgets.md)时检查 |
| 客户 <SinceVersion v="1.111.0" /> | 客户管理（Customer Management）中组织、团队、成员覆盖（member overrides）和模板的[预算对象](./customer_management/api_reference.md#%E9%A2%84%E7%AE%97%E5%AF%B9%E8%B1%A1) |

组织、项目、团队成员、标签、模型访问组以及通过 `/customer/new` 创建的客户只有一个 `budget_duration`、没有窗口；含窗口的 `/budget/new` 记录只能服务于客户管理。

## 限制

LiteLLM 不会在窗口之间比较，也不会拿窗口与 `max_budget` 比较，因此请把每个较短窗口的上限设在较长窗口之下。已用满的密钥、团队或用户窗口会在其 `reset_at` 之后第一次运行的[重置任务](./budget_reset_and_tz.md#reset-job)时推进，默认设置下最多延迟约 10 分钟。开启 `budget_rollover` 时，结转到新周期的超支额可能再次填满窗口，因此窗口可能再保持满额一个周期。

在周期中途添加的窗口，可能一开始就带有已有花费，因为 LiteLLM 会把该对象自本周期开始以来已记录的花费计入其中。

即使开启了 `throttle_on_budget_exceeded`，用满的窗口也会拒绝密钥；窗口检查不会发送[预算告警](./budget_alerts.md)。`POST /key/{key}/reset_spend` 也会清空密钥上的所有窗口，并让每个窗口从那一刻重新开始。
