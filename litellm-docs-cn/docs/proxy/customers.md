---
title: 客户管理与终端用户追踪
sidebar_label: 快速上手
description: 追踪客户与终端用户的花费，设置预算，并按组织、团队和成员查看用量。自 LiteLLM v1.111 起可用。
keywords: [customer management, customer tracking, end user tracking, end-user tracking, end_user, enduser, customer usage, customer spend, customer budgets, per-user budgets, customers, customer spend tracking]
---

# 客户管理

<SinceVersion v="1.111.0" />

为你的应用客户和终端用户追踪 LLM 花费。新的集成请使用客户管理（Customer Management），按客户组织、团队和成员查看用量并设置预算。

用你现有的应用密钥，在每次请求中带上客户的身份。无需为每个客户创建密钥，也无需配置 webhook，即可开始追踪。

| 客户层级 | 用途 |
| --- | --- |
| 组织 | 一个客户账户（例如 Acme）及其总预算。 |
| 团队 | 该客户内的一个分组（例如 Support），共享一份预算。 |
| 成员 | 单个终端用户（例如 Alice），拥有自己的额度。 |

这些客户记录与 LiteLLM 内部的组织、团队和用户相互独立。如果你在使用 `user`、`x-litellm-customer-id`、`x-litellm-end-user-id` 或 `/customer/*`，请参考[从旧版终端用户追踪迁移](https://docs.litellm.ai/docs/proxy/customers#moving-from-legacy-end-user-tracking)。这些 API 仍然受支持。

:::info 客户不是内部用户

客户请求头或 `user` 值绝不会让请求以内部用户身份运行，即使它与某个内部用户的 ID 一致。见[客户与内部用户](https://docs.litellm.ai/docs/proxy/multi_tenant_architecture#%E7%BB%84%E7%BB%87)。

:::

## 开始之前

使用 v1.111 及以上版本的 [LiteLLM 网关](./docker_quick_start.md)，搭配 PostgreSQL，并已应用数据库迁移。你需要一个能调用所选模型的应用密钥，以及代理管理员权限，才能查看客户管理或读取其管理 API。

通过你现有的环境或密钥存储设置以下环境变量：

| 变量 | 取值 |
| --- | --- |
| `LITELLM_BASE_URL` | 网关根 URL，不含 `/v1` 或 `/ui`，例如 `http://localhost:4000`。 |
| `LITELLM_API_KEY` | 你现有的应用密钥。 |
| `LITELLM_MODEL` | 网关上已配置且该密钥有权调用的 Chat Completions 模型别名。 |

密钥应保存在你的服务器上。由你的后端认证客户，并根据其会话选择组织别名和成员 ID。成员 ID 要稳定且在整个网关内唯一，例如 `acme-alice`。

没有企业版时，最多可创建 **5 个客户组织、每个组织 5 个团队、每个团队 5 名成员**。`default` 团队也计入该上限。见[免费层上限及达到上限后的追踪行为](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend)。

## 1. 发送请求 {#track-customer-spend}

在请求头中传入组织别名和成员 ID：

```bash title="追踪 Acme 的 Alice 发起的一次请求"
curl --fail-with-body "$LITELLM_BASE_URL/v1/chat/completions" \
  --header "Authorization: Bearer $LITELLM_API_KEY" \
  --header "Content-Type: application/json" \
  --header "x-litellm-customer-org-alias: Acme" \
  --header "x-litellm-customer-member-id: acme-alice" \
  --data "{
    \"model\": \"$LITELLM_MODEL\",
    \"messages\": [{\"role\": \"user\", \"content\": \"Say hello.\"}]
  }"
```

应能收到模型响应。首次请求时，LiteLLM 会注册未知的组织别名，并把新成员加入其 `default` 团队（受容量上限约束）。已有成员保持其所属团队不变。同样的请求头也适用于 Responses 和 Anthropic Messages；见 [SDK 示例](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend)。

如果配置了组织的默认成员预算，新成员会继承它。没有默认值时，新成员起初没有自己的上限。若要从第一个请求起就强制执行客户限额，请[先创建组织和预算](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend)。

## 2. 查看客户用量 {#view-usage}

在管理界面中打开 **Customer Management → Customers**，选择 **Acme**，再用 **Select Time Range** 把你的请求包含进时间范围。查看花费、请求数和 Token 数。用 **Break down by** 细看团队和成员。

![Acme 的客户管理用量](../../static/img/customer_portal/usage-overview.jpg)

*示例来自一个使用受控提供商的本地网关。实际成本和 Token 数取决于模型与请求。*

用量统计在后台运行。如果用量尚未出现，请确认日期范围和请求头无误，然后检查用量统计是否完成以及网关告警。仅凭一次成功的模型响应并不能确认客户追踪已生效。达到免费层上限时，请求可能成功，但新的客户层级未被注册或追踪；已有层级仍然会被追踪。零成本请求可能显示 Token 数和请求数，而花费为 $0。

在后端读取用量时，请使用代理管理员密钥调用[客户用量 API](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend)。把数据返回给你的产品之前，先校验该客户的访问权限。组织、团队和成员三个层级的汇总描述的是同一批请求，不要把它们相加。

## 3. 设置预算并录入客户结构 {#customer-budgets}

打开客户的 **Settings**，用 **Set budget** 或 **Edit budget** 设置 **Spend limit (USD)** 和 **Reset period**。成员的默认额度用其 **Budget template** 配置。

团队预算限制的是整个分组的合计花费；成员模板则给每一名成员各自的额度。两者可以同时使用。完整的 API 配置、共享预算示例、速率限制、模型访问、预算超限拒绝以及可选的 webhook 通知，请参考[设置预算并读取用量](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend)。

| 下一步任务 | 指南 |
| --- | --- |
| 在首次请求之前创建带预算的团队和成员 | [导入客户](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend) |
| 对比团队共享预算与按成员额度 | [预算示例](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend) |
| 在产品中展示花费和剩余额度 | [读取用量](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend)与[读取预算](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend) |
| 客户达到阈值时通知你的后端 | [预算 webhook](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend) |
| 查找某次请求的客户和成本 | [花费日志](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend) |
| 查询字段、端点或错误 | [客户管理 API 参考](https://docs.litellm.ai/docs/proxy/customer_management/api_reference) |

<span id="tracking-customer-spend--permissions" />
<span id="1-make-llm-api-call-w-customer-id" />
<span id="2-get-customer-spend" />
<span id="restricting-which-ids-become-customers" />
<span id="keeping-a-default-budget-for-unregistered-customers" />
<span id="bucketing-internal-traffic-under-one-customer" />
<span id="restricting-which-models-a-customer-can-use" />
<span id="setting-customer-object-permissions" />
<span id="what-are-object-permissions" />
<span id="creating-a-customer-with-object-permissions" />
<span id="updating-customer-object-permissions" />
<span id="viewing-customer-object-permissions" />
<span id="use-cases" />
<span id="setting-customer-budgets" />
<span id="default-budget-for-all-customers" />
<span id="quick-start" />
<span id="assign-pricing-tiers" />
<span id="1-create-a-budget" />
<span id="2-assign-budget-to-customer" />
<span id="3-test-it" />

## 从旧版终端用户追踪迁移

自 v1.111 起，客户管理是推荐的方案。现有的终端用户追踪仍然可用。两套系统的记录和用量 API 相互独立；发送旧版身份字段不会创建客户管理成员。

| 现有集成方式 | 客户管理 |
| --- | --- |
| 在 `user`、`x-litellm-customer-id` 或 `x-litellm-end-user-id` 中传扁平的终端用户 ID | 在 `x-litellm-customer-org-alias` 和 `x-litellm-customer-member-id` 中传组织别名和成员 ID。 |
| `/customer/new`、`/customer/update`、`/customer/info` | `/management/v1/customer_organizations`、`/management/v1/customer_teams` 和 `/management/v1/customer_members`。 |
| 终端用户默认预算或指定的旧版预算 | 组织和团队上限，外加成员预算模板与覆盖值。 |
| **Usage → Customer Usage** 和日志中的 **End User** 过滤器 | **Customer Management → Customers**、客户用量 API，以及请求的 **Customer** 详情。 |

为每个现有终端用户选择对应的组织和团队。确认某个终端用户 ID 在整个网关内唯一后，可以把它复用为成员 ID。先创建客户记录和等效预算，再切换你应用的身份请求头，最后在客户管理中验证一次请求及其用量。

旧版记录请保留用于历史报表。该迁移不会把旧的花费或预算计数复制到新记录中。请规划好预算切换时机，避免客户在周期中途意外获得一份新额度。两套系统并存期间，不要把同一批请求的旧版和新版汇总相加。

对于依赖旧版身份路径的功能，请继续保留旧版集成，包括 JWT 终端用户映射，以及面向 MCP 服务器、向量库和智能体的客户对象权限。新的客户请求头不能替代这些控制。参见[旧版参考](https://docs.litellm.ai/docs/proxy/legacy_end_users)和[旧版用量仪表板](./customer_usage.md)。
