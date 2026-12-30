---
title: 预算与花费上限
description: 按密钥、用户、团队、组织、项目、客户或标签为 LiteLLM 代理的花费设置美元上限，并了解各项预算功能在哪个范围生效。
keywords: [budgets, spend limits, set spend limits, spend caps]
---

# 预算与花费上限

{/* keep-version-note */}

预算（budget）以美元为调用方设定通过 LiteLLM 代理可花费的上限，作用在下面列出的某个范围上。预算需要数据库（`DATABASE_URL`），因为 LiteLLM 要从数据库读取花费。在调用提供商之前，LiteLLM 会检查对受预算约束的请求适用的每一项预算，超出其中任何一项的请求都会被拒绝，默认返回 HTTP 422 `budget_exceeded`。对[价格为 0 美元的模型](./free_model_budgets.md)的调用会跳过这些检查；被[限流](./budget_throttling.md)的密钥即使超出自身上限，也会以缩减后的上限继续服务。响应格式及其他例外情况见[预算超限错误](./budget_exceeded_errors.md)。

每项预算都独立检查，因此生效的最严格上限获胜。[预算优先级](./access_management/inheritance.md#budgets)列出了各类请求适用哪些预算，[身份与租户](./multi_tenant_architecture.md#identities)则解释了这些范围之间的关系。

预算与[速率限制](./rate_limits.md)是两回事，后者限制每分钟的 token 数和请求数。[预算路由](./provider_budget_routing.md)在路由器内部为提供商、部署和配置标签设置上限，当所有可用部署都没有剩余预算时以 429 拒绝请求。花费数据来自 LiteLLM 的[成本追踪](./cost_tracking.md)。

## 选择预算范围

| 范围 | 限制谁的花费 | 设置方式 |
| --- | --- | --- |
| [整个代理](./proxy_budget.md) | 通过代理的每个请求 | `litellm_settings.max_budget` |
| [组织](./organization_budgets.md)（企业版） | 组织内的每个团队、项目和密钥 | `/organization/new`、`/organization/update` |
| [团队](./team_budgets.md) | 团队的每个密钥、项目和成员 | `/team/new`、`/team/update` |
| [团队成员](./team_member_budgets.md) | 一个团队中的某个用户 | 团队上的 `team_member_budget`；单个成员用 `max_budget_in_team` |
| [项目](./project_management.md)（企业版） | 一个项目中的密钥，这些密钥同时计入其团队 | `/project/new`、`/project/update` |
| [虚拟密钥](./key_budgets.md) | 一个 API 密钥 | `/key/generate`、`/key/update` |
| [内部用户](./internal_user_budgets.md) | 某用户的个人密钥；开启 `apply_user_budget_to_team_keys` 时还包括其团队密钥 | `/user/new`、`/user/update` |
| [客户](./customers.md) | 你应用的一个终端用户，通过 `user` 字段或客户请求头传入 | 客户管理（Customer Management）；[旧版终端用户](./legacy_end_users.md)用 `/customer/new` |
| [标签](./tag_budgets.md) | 携带该标签的每个请求 | `/tag/new`、`/tag/update` |
| [模型访问组](./model_access_group_budgets.md) | 被按名称授予该组的调用方对该组模型的请求 | `PUT /access_group/{access_group}/budget` |
| [智能体会话](../a2a_iteration_budgets.md) | 智能体的一个会话 | 智能体 `litellm_params` 中的 `max_budget_per_session` |

## 设置你的第一个预算

这会创建一个每个自然月可花费 100 美元的密钥。代理运行在 `$LITELLM_BASE_URL`，`$LITELLM_MASTER_KEY` 中存放一个管理员密钥。

```bash
curl -X POST "$LITELLM_BASE_URL/key/generate" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"max_budget": 100, "budget_duration": "1mo"}'
```

响应中包含新的 `key` 及其 `token_id`（即密钥的哈希值）。要验证预算生效，用新密钥发送一个模型请求，再用同一个密钥读取该密钥的花费。不传参数时，`/key/info` 会查找 `Authorization` 请求头中的密钥。

```bash
curl "$LITELLM_BASE_URL/key/info" \
  -H "Authorization: Bearer <new-key>"
```

`info.spend` 是该密钥在当前周期的花费，`info.budget_reset_at` 是该周期的结束时间。管理员读取其他密钥时传入其哈希值，例如 `/key/info?key=<token_id>`，这样原始密钥就不会出现在 URL 和访问日志中。一旦 `info.spend` 达到 100 美元，该密钥受预算约束的请求就会被拒绝，直到预算重置，或你通过 `/key/update` 调高 `max_budget`。

## 预算功能

| 功能 | 作用 | 适用范围 |
| --- | --- | --- |
| [共享预算](./shared_budgets.md) | 通过 `budget_id` 把一条 `/budget/new` 记录挂到多个对象上，各自统计自己的花费 | 组织、项目、密钥、客户、标签、模型访问组 |
| [默认预算](./default_budgets.md) | 当创建请求未设置预算时，为新对象赋予一个预算 | 团队、团队成员、密钥、内部用户、客户 |
| [按模型预算](./per_model_budgets.md)（企业版） | 在范围整体预算之下，为单个模型的花费设置上限 | 密钥、内部用户、团队、团队成员、旧版客户，以及组织、项目和标签 <SinceVersion v="1.114.0-rc.1" /> |
| [多个预算窗口](./budget_windows.md) | 在一个对象上设置多个各自重置的上限，例如每天 10 美元、每月 100 美元 | 密钥、团队、内部用户、客户管理中的客户 |
| [预算重置时间与时区](./budget_reset_and_tz.md) | 在你所在时区下设定 `budget_duration` 何时重置花费 | 除智能体会话外的所有范围 |
| [预算结转](./budget_rollover.md) | 把超支额或未用完的预算结转到下一个周期 | 除智能体会话外所有范围的超支额；内部用户和团队成员的未用完预算 |
| [软预算与预算告警](./budget_alerts.md) | 在接近或达到上限时发送 Slack、webhook 和邮件告警 | 除旧版客户和智能体会话外的所有范围。标签和模型访问组 <SinceVersion v="1.114.0-rc.1" /> |
| [预算超限错误](./budget_exceeded_errors.md) | 说明调用方收到的 422 以及如何更改其状态码 | 除智能体会话外的所有范围；路由器强制执行的预算返回 429 |
| [对超预算密钥进行限流](./budget_throttling.md) | 超预算密钥以缩减后的 TPM 和 RPM 继续服务，而不是被拒绝 | 密钥 |
| [预算回退](./budget_fallbacks.md) | 按模型预算用尽时改路由到另一个模型 | 密钥；团队成员通过路由器 `fallbacks` |
| [临时预算提升](./temporary_budget_increase.md) | 在到期时间之前把预算提高固定额度 | 密钥、团队成员 |
| [预算预留](./budget_reservation.md) | 占用可计价请求的预估成本，可减少并发超支，但不把上限变成硬性天花板 | 除整个代理、按模型预算、客户管理的 `max_budget` 和智能体会话外的所有范围 |
| [失败即关闭的预算强制执行](./fail_closed_budgets.md) | 当花费无法读取时，以 503 拒绝受预算约束的请求 | 密钥、团队、团队成员、内部用户、组织、项目 |
| [免费模型与预算](./free_model_budgets.md) | 预算用尽后仍放行对 0 美元模型的请求 | 除客户管理中的客户、路由器强制执行的预算和智能体会话外的所有范围 |
| [自助预算调整](./self_serve_budgets.md) | 让密钥所有者在管理员设定的限度内调整自己密钥的预算 | 密钥 |
