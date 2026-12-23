---
title: 共享预算
description: 用 /budget/new 创建可复用的预算，并通过 budget_id 绑定到密钥、客户、标签、组织、项目和模型访问组。
---

# 共享预算

<SinceVersion v="1.38.0" />

共享预算（shared budget）是 LiteLLM 预算表中的一条记录，保存 `max_budget`、`budget_duration`、`tpm_limit` 和 `rpm_limit` 等限制。代理管理员用 `/budget/new` 创建一次，之后任意数量的密钥、客户、标签、组织、项目和模型访问组都可以通过 `budget_id` 指向它。

## 工作方式

记录上的每个对象都会获得该记录的限制，并各自统计自己的花费与之比较，因此一条记录的作用类似于定价档位，绝不汇总花费。当 $50 记录上的某个客户超过 $50 时，只有该客户被阻断。速率限制同理，`rpm_limit: 100` 的记录上的两把密钥各自都能每分钟发送 100 次请求。要限制多个调用方的合计花费，应把他们放进同一个团队、标签、组织或模型访问组，并对那个对象设置预算。

当记录的 `budget_duration` 结束时，[重置任务](./budget_reset_and_tz.md#reset-job)会同时重置记录上的所有对象。自行设置了 `budget_duration` 的密钥按自己的时间表重置。

`POST /budget/update` 会为记录上的所有对象修改这条记录。发送到 `/organization/update`、`/tag/update`、`/customer/update` 或 `PUT /access_group/{access_group}/budget` 的预算字段，以及发送到 `/key/update` 的 `soft_budget`，也会写入对象所指向的记录，因此在共享记录上它们会改变其中所有对象的限制。`/project/update` 则会为项目创建共享记录的一份自己的副本。<SinceVersion v="1.114.0-rc.1" />

下面的示例创建一条记录并把一个客户绑定到它上面。用 `{"budgets": ["pro-tier"]}` 调用 `POST /budget/info` 可以读回记录，`GET /budget/list` 会列出所有记录。在 Admin UI 中，打开 **Access Control** 下的 **Budgets**，然后选择 **Create Budget**。

```bash
curl -X POST "$LITELLM_BASE_URL/budget/new" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"budget_id": "pro-tier", "max_budget": 50, "budget_duration": "30d", "rpm_limit": 100}'

curl -X POST "$LITELLM_BASE_URL/customer/new" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"user_id": "<customer-id>", "budget_id": "pro-tier"}'
```

## 支持的范围

团队和内部用户的预算保存在各自的记录上，团队成员记录由 LiteLLM 自行管理，因此它们都不接受 `budget_id`。[客户管理](./customers.md)中的组织、团队和成员也可以接受 `budget_id`，而且只有它们能接受带有[预算窗口](./budget_windows.md)的记录。

### 各范围应用的字段 {#what-each-scope-reads}

| 范围 | 绑定记录的方式 | 应用的记录字段 |
| --- | --- | --- |
| 组织 | `/organization/new` 上的 `budget_id`，或代理管理员通过 `/organization/update` 设置 <SinceVersion v="1.114.0-rc.1" /> | `max_budget`、`budget_duration`、`tpm_limit`、`rpm_limit`，以及 `model_max_budget` <SinceVersion v="1.114.0-rc.1" /> |
| 项目 | `/project/new` 上的 `budget_id`，或代理管理员通过 `/project/update` 设置 <SinceVersion v="1.114.0-rc.1" /> | `max_budget`、`soft_budget`、`budget_duration`，以及 `model_max_budget` <SinceVersion v="1.114.0-rc.1" /> |
| 虚拟密钥 | `/key/generate` 或 `/key/update` 上的 `budget_id` | `soft_budget`；当密钥自身没有这些设置时，还包括 `max_budget`、`tpm_limit`、`rpm_limit`、`tpd_limit` 和 `model_max_budget`；当密钥没有 `budget_duration` 时，还包括 `budget_duration` |
| 客户 | `/customer/new` 或 `/customer/update` 上的 `budget_id`，或[默认客户预算](./default_budgets.md) | `max_budget`、`budget_duration`、`tpm_limit`、`rpm_limit`、`tpd_limit`、`model_max_budget`、`model_tpm_limit`、`model_rpm_limit` |
| 标签 | `/tag/new` 或 `/tag/update` 上的 `budget_id` | `max_budget`、`soft_budget`、`budget_duration`、`tpm_limit`、`rpm_limit`，以及 `model_max_budget` <SinceVersion v="1.114.0-rc.1" /> |
| 模型访问组 | `PUT /access_group/{access_group}/budget` 上的 `budget_id` | `max_budget`、`soft_budget`、`budget_duration` |

## 限制

带有 [`budget_limits` 窗口](./budget_windows.md)的记录不能绑定到本页的任何范围，向已被其中某个范围使用的记录添加窗口也会被拒绝。

在 `/key/generate` 中把 `soft_budget` 与 `budget_id` 一起发送，会为密钥创建一条新的私有记录并丢弃共享记录；[密钥默认值](./default_budgets.md#%E9%99%90%E5%88%B6)可以填充新密钥自身的限制，之后这些限制会优先于记录的值。

用 `{"id": "pro-tier"}` 调用 `POST /budget/delete` 会把该记录从其上的密钥、客户、项目、标签和模型访问组上解除绑定，它们随之失去这些限制。组织或客户管理正在使用的记录无法删除。
