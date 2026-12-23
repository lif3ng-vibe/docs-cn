---
title: 为客户设置预算并读取用量
sidebar_label: 设置预算并读取用量
description: 导入客户，在 LLM 请求中传入客户身份，并为你的产品获取用量和预算。
---

# 为客户设置预算并读取用量

:::info

没有 LiteLLM 企业版许可时，客户管理（Customer Management）最多免费支持 5 个客户组织、每个组织 5 个客户团队、每个团队 5 个客户成员。自动创建的 `default` 团队也计入团队上限。[LiteLLM 企业版](https://www.litellm.ai/enterprise)可解除这些限制。

:::

为你的客户使用同一个应用 API 密钥。每次请求都传入客户的组织别名和成员 ID。LiteLLM 会解析该成员所属的团队和组织，检查各级预算，并在组织、团队、成员三个层级分别记录花费、token 数和请求数。

<SinceVersion v="1.111.0" />

先阅读[客户管理](../customers.md)追踪你的第一个请求。借助本指南，你可以在发送流量之前创建带预算的客户，添加团队和成员，并在自己的后端读取用量。Webhook 通知是可选的。

![Acme 的客户管理用量：花费 0.14 美元，1 个请求，120 个 token](../../../static/img/customer_portal/usage-overview.jpg)

*发送一个受控提供商请求后的本地客户管理界面，用量从记账账本中读取。*


## 免费层限制

会超出免费层限制的管理操作会返回 `403`。一个成员会计入其 `parent_team_ids` 中每个团队的上限。

持有有效虚拟密钥（virtual key）的请求仍可正常工作，但需通过常规的认证、模型访问、预算和速率限制检查。如果某项限制阻止了自动注册，新的组织别名或成员 ID 就不会在该客户层级自动注册和追踪。代理会记录一条 `CUSTOMER TRACKING OFF` 警告。请求中已存在的其他客户层级仍会被追踪。

当任一免费层限制达到上限时，Customers 仪表板会显示横幅提示。如果企业版许可过期，已有的记录会继续被追踪，即使其数量超出免费层限制。这些限制只约束新建操作，不影响已有的追踪。代理管理员可以通过[限额 API](./api_reference.md#%E5%AE%A2%E6%88%B7%E7%AE%A1%E7%90%86%E5%AE%B9%E9%87%8F%E4%B8%8A%E9%99%90) 查看当前容量。

## 开始之前

你需要一个正在运行的 [LiteLLM 网关](../docker_quick_start.md)、一个已连接且应用了客户迁移的 PostgreSQL 数据库、你现有的应用 API 密钥，以及一个用于管理操作和用量读取的代理管理员密钥。

在应用的环境变量以及运行 curl 的终端中准备好以下值：

| 变量 | 值 |
| --- | --- |
| `LITELLM_BASE_URL` | 网关 URL，不含 `/v1`，例如 `http://localhost:4000`。 |
| `LITELLM_MODEL` | 你的应用密钥可用的某个已有网关模型别名。 |
| `LITELLM_API_KEY` | 你现有的应用 API 密钥。所有客户共用这一个密钥。 |
| `LITELLM_ADMIN_KEY` | 用于客户管理、用量读取和日志读取的代理管理员密钥。 |
| `START_DATE`, `END_DATE` | `YYYY-MM-DD` 格式的 UTC 日期（含首尾两天）。首次运行时两者都填当前 UTC 日期。 |

密钥要保存在你的服务器上。后端先认证客户身份，并从该客户的会话中选取身份请求头，再调用 LiteLLM；在把用量返回给你的产品之前，后端还要对该客户的访问做授权。

## 1. 导入客户 {#2-import-a-customer}

先创建组织，再创建其团队和成员。ID 可以使用你应用里的，也可以省略并由 LiteLLM 生成，然后保存返回的 ID。

### 创建组织与默认成员预算

Acme 的预算为 1,000 美元。其默认成员模板给每个成员 50 美元预算、40 美元软阈值以及速率限制。

```bash title="POST /management/v1/customer_organizations"
curl --request POST "$LITELLM_BASE_URL/management/v1/customer_organizations" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "customer_org_id": "org-acme",
    "alias": "Acme",
    "budget": {
      "max_budget": 1000,
      "budget_duration": "30d"
    },
    "default_budgets": [
      {
        "name": "standard",
        "max_budget": 50,
        "soft_budget": 40,
        "budget_duration": "30d",
        "rpm_limit": 60,
        "tpm_limit": 100000
      }
    ],
    "default_budget_template": "standard"
  }'
```

预期返回 `201 Created`。软预算（soft budget）只是一个通知阈值，不会拦截请求。[Webhook 投递](#1-set-up-budget-webhooks)需要启用客户预算回调。

### 创建团队

```bash title="POST /management/v1/customer_teams"
curl --request POST "$LITELLM_BASE_URL/management/v1/customer_teams" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "customer_team_id": "acme-support",
    "parent_org_id": "org-acme",
    "alias": "Support",
    "budget": {
      "max_budget": 250,
      "budget_duration": "30d"
    }
  }'
```

预期返回 `201`，且 `parent_org_id: "org-acme"`。

### 创建 Alice 和 Bob

创建成员时在 `parent_team_ids` 中填入 Support 团队的 ID。省略 `budget_id` 即选用 Acme 的默认成员模板。

```bash title="创建 Alice"
curl --request POST "$LITELLM_BASE_URL/management/v1/customer_members" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "customer_member_id": "acme-alice",
    "parent_team_ids": ["acme-support"],
    "alias": "Alice"
  }'
```

```bash title="创建 Bob"
curl --request POST "$LITELLM_BASE_URL/management/v1/customer_members" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "customer_member_id": "acme-bob",
    "parent_team_ids": ["acme-support"],
    "alias": "Bob"
  }'
```

每个成员预期都返回 `201`。读取响应中的 `effective_budget` 以确认继承的 50 美元上限。用 `budget_id` 选择其他模板，或用 `budget_override` 为成员做定制。当前 API 会拒绝旧字段 `budget_template_id`。

### 用邮箱作为成员 ID {#add-an-email-preview}

如果邮箱字符串在你的应用中是一个稳定的、全网关唯一的 ID，就可以把它用作 `customer_member_id`。LiteLLM 把它当作 ID 对待；v1.111 没有单独的成员 `email` 字段，也不支持 `x-litellm-customer-member-email` 查询。如果邮箱可能变化，请使用应用自有的 ID。

### 重复导入

对已有 ID 重复创建会返回 `409`。先检索该 ID，确认其父级，再通过 patch 修改需要的字段。这样你的后端就能用现有 API 实现一个 upsert 流程。

```bash title="检索已有成员"
curl "$LITELLM_BASE_URL/management/v1/customer_members/acme-alice" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY"
```

确认 `parent_team_ids` 中包含 `acme-support` 后，更新 Alice：

```bash title="更新已有成员"
curl --request PATCH "$LITELLM_BASE_URL/management/v1/customer_members/acme-alice" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "alias": "Alice"
  }'
```

组织和团队也使用同样的创建、检索、更新流程。需要可重复的组织和成员导入时，使用 [upsert 端点](./api_reference.md#%E9%87%8D%E8%AF%95%E4%B8%80%E6%AC%A1%E5%AE%A2%E6%88%B7%E5%AF%BC%E5%85%A5)。

## 2. 为 Alice 发送请求 {#3-send-a-request-for-alice}

使用你现有的应用密钥，并在请求头中传入 Alice 的身份：

```http
x-litellm-customer-org-alias: Acme
x-litellm-customer-member-id: acme-alice
```

LiteLLM 把 `acme-alice` 解析到 `acme-support`，再解析到 `org-acme`。同一组身份请求头适用于 Responses、Chat Completions 和 Anthropic Messages。

### OpenAI Responses SDK

在你的应用项目中运行 `pip install openai`。原始响应会暴露 `x-litellm-call-id`，你可以用它去花费日志中查找这次请求。

```python
import os

from openai import OpenAI

client = OpenAI(
    api_key=os.environ["LITELLM_API_KEY"],
    base_url=f"{os.environ['LITELLM_BASE_URL'].rstrip('/')}/v1",
)
raw_response = client.responses.with_raw_response.create(
    model=os.environ["LITELLM_MODEL"],
    input="Write a short welcome message.",
    extra_headers={
        "x-litellm-customer-org-alias": "Acme",
        "x-litellm-customer-member-id": "acme-alice",
    },
)
response = raw_response.parse()
print(response.output_text)
print("LiteLLM call ID:", raw_response.headers.get("x-litellm-call-id"))
```

预期得到一次成功的 Responses 调用。LiteLLM 会检查组织、团队、成员三级预算，以及模型访问和速率限制，然后把用量归因到全部三条记录上。

### LangChain Deep Agents

运行 `pip install deepagents langchain-openai`。使用支持工具调用的模型别名。为通过认证的客户的请求配置模型：

```python
import os

from deepagents import create_deep_agent
from langchain_openai import ChatOpenAI

model = ChatOpenAI(
    model=os.environ["LITELLM_MODEL"],
    base_url=f"{os.environ['LITELLM_BASE_URL'].rstrip('/')}/v1",
    api_key=os.environ["LITELLM_API_KEY"],
    use_responses_api=True,
    default_headers={
        "x-litellm-customer-org-alias": "Acme",
        "x-litellm-customer-member-id": "acme-alice",
    },
)
agent = create_deep_agent(model=model)
result = agent.invoke({"messages": [{"role": "user", "content": "Say hello to Alice."}]})
print(result["messages"][-1].text)
```

每个经过认证的请求都要选取对应客户的请求头。不要在共享模型实例还在服务其他客户时修改它的请求头。

已存在的成员 ID 不带组织请求头也能解析出父级。当传入已存在的组织别名和一个新的成员 ID 时，LiteLLM 会把该成员注册到 `org-acme:default` 下，并分配组织的默认成员模板。只传别名时，用量会归因到组织。

关于首次请求的注册与团队选择，参见[推理身份请求头](./api_reference.md#%E6%8E%A8%E7%90%86%E8%AF%B7%E6%B1%82%E7%9A%84%E5%AE%A2%E6%88%B7%E5%BD%92%E5%B1%9E)。

如果想把客户身份放在 JWT 而不是请求头中传递，参见[来自 JWT 声明的客户身份](./jwt-customer-identity.md)。如果 JWT 标识的是你的应用、而客户身份来自请求头，参见[如何在同一个请求中同时传递两者](./jwt-customer-identity.md#app-jwt-customer-headers)。

## 3. 为你的产品获取用量 {#5-fetch-usage-for-your-product}

组织聚合端点一次性返回该日期范围内完整的花费、token 和请求总量，无需分页。它最多接受 100 个客户组织 ID。

```bash title="Acme 的完整用量"
curl --get "$LITELLM_BASE_URL/management/v1/customer_organizations/daily/activity/aggregated" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --data-urlencode "customer_org_ids=org-acme" \
  --data-urlencode "start_date=$START_DATE" \
  --data-urlencode "end_date=$END_DATE"
```

读取响应顶层的元数据：

```json title="本地示例的用量响应节选"
{
  "metadata": {
    "total_spend": 0.14,
    "total_tokens": 120,
    "total_api_requests": 1
  }
}
```

日期为含首尾的 UTC 天，起止日期最多相差 400 天。`total_spend` 是以美元计的成本。你可以在自己产品的定价或成本分摊（chargeback）计算中使用它；该 API 不会生成账单或收款。密钥明细只列出用量最大的密钥，而总量统计包含所有密钥。

### 团队与成员用量

```bash title="Support 团队用量，第一页"
curl --get "$LITELLM_BASE_URL/management/v1/customer_teams/daily/activity" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --data-urlencode "customer_team_ids=acme-support" \
  --data-urlencode "start_date=$START_DATE" \
  --data-urlencode "end_date=$END_DATE" \
  --data-urlencode "page=1" \
  --data-urlencode "page_size=100"
```

```bash title="Alice 的用量，第一页"
curl --get "$LITELLM_BASE_URL/management/v1/customer_members/daily/activity" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --data-urlencode "customer_member_ids=acme-alice" \
  --data-urlencode "start_date=$START_DATE" \
  --data-urlencode "end_date=$END_DATE" \
  --data-urlencode "page=1" \
  --data-urlencode "page_size=100"
```

这些端点对存储的记录行分页。跟随 `metadata.has_more` 递增 `page`，直到它为 `false`。每页的总量只累加一次；同一个日期可能出现在多页上。参见[分页契约](./api_reference.md#%E7%94%A8%E9%87%8F%E5%88%86%E9%A1%B5)。不要把组织、团队、成员的总量相加：它们包含同样的请求。

记账在后台异步执行。如果请求成功后用量迟迟没有出现，请检查记账是否完成、UTC 日期以及身份请求头。零成本模型可能报告了请求数和 token 数，但花费为 0 美元。

## 4. 获取预算与上限 {#6-fetch-budgets-and-caps}

检索 Acme 当前已花费的预算金额和组织上限：

```bash title="组织预算"
curl "$LITELLM_BASE_URL/management/v1/customer_organizations/org-acme" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY"
```

检索 Support 团队当前的花费和上限：

```bash title="团队预算"
curl "$LITELLM_BASE_URL/management/v1/customer_teams/acme-support" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY"
```

检索 Alice 继承的预算和生效中的覆盖配置：

```bash title="成员预算"
curl "$LITELLM_BASE_URL/management/v1/customer_members/acme-alice" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY"
```

组织读取 `budget.max_budget`，团队或成员读取 `effective_budget.max_budget`。同样的对象里还包含 `rpm_limit`、`tpm_limit`、模型限制和允许的模型列表。团队或成员的生效预算由其模板加上生效中的覆盖配置组成；过期的覆盖配置不再起作用。

`spend` 是当前的预算计数器，`budget_usage` 列出每个预算窗口的当前计数器和 `reset_at`，`budget_reset_at` 记录下一次重置时间。用量读取按 UTC 天报告你所选日期的历史花费。重置只是把计数器清零，并不会抹掉这些历史。预算按照单独配置的[预算重置时区](../budget_reset_and_tz.md)重置，因此窗口边界不必与 UTC 天对齐。要在你的产品中解析成员的父级，读取它的 `parent_org_id` 和 `parent_team_ids`。第一个团队就是它的默认团队。

打开 **Customer Management → Customers**，选择 **Acme**，再点击 **Select Time Range** 把你的请求纳入统计。用量页面会显示花费、请求数、token 数以及成员上限。在 **Break down by** 中选择 **Teams** 即可查看 Support 团队。

![Acme 的成员用量，展示 Alice 和 Bob 及其配置的预算](../../../static/img/customer_portal/member-caps.jpg)

*本地客户管理中的真实客户记录与记账数据。Alice 的受控提供商请求记录了 0.14 美元和 120 个 token。*

## 设置预算 webhook（可选） {#1-set-up-budget-webhooks}

如果不需要预算通知，可以跳过本节。在你的产品中准备一个 POST 端点，接受 JSON 并在 10 秒内返回成功的 `2xx` 响应。网关必须能访问到它。

把下面示例端点替换成你的接收端 URL。在测试 webhook 投递之前加上这段配置，然后重启网关：

```yaml title="config.yaml，在现有配置上追加"
general_settings:
  use_spend_logs_ledger: true

litellm_settings:
  callbacks: [customer_budget_webhook]

callback_settings:
  customer_budget_webhook:
    endpoint: https://billing.example.com/litellm/customer-budget
    headers:
      X-Source: litellm
```

把这些条目与现有配置合并。如果你已经有回调列表，把 `customer_budget_webhook` 加进去即可。需要通过密钥存储注入的值，使用 `CUSTOMER_BUDGET_WEBHOOK_URL` 和 `CUSTOMER_BUDGET_WEBHOOK_HEADERS`；参见[配置优先级](./api_reference.md#%E5%AE%A2%E6%88%B7%E9%A2%84%E7%AE%97%E4%BA%8B%E4%BB%B6)。

一笔正数的花费更新提交后，LiteLLM 会检查受影响的组织、团队和成员。花费达到或超过 `soft_budget` 会产生 `soft_budget_crossed`；达到或超过 `max_budget` 会产生 `budget_crossed`。一次更新可能在多个层级同时产生这两类事件。免费请求以及在推理之前就被拒绝的请求不会产生客户预算花费事件。

```json title="Alice 越过 40 美元软阈值的事件示例"
{
  "event": "soft_budget_crossed",
  "scope": "customer_member",
  "entity_id": "acme-alice",
  "customer_org_id": "org-acme",
  "customer_org_alias": "Acme",
  "customer_team_id": null,
  "customer_team_alias": null,
  "customer_member_id": "acme-alice",
  "customer_member_alias": "Alice",
  "spend": 41.25,
  "budget": 40,
  "period": "2026-12-13T12:00:00+00:00",
  "timestamp": "2026-11-13T12:00:00Z"
}
```

`budget` 是触发本次事件的阈值。`period` 是记录的下一次重置时间戳，没有记录重置时为 `"lifetime"`。用 `customer_org_id` 对事件做路由，以更新你产品中该客户的余额。成员预算覆盖该成员在所有团队中的花费，因此成员事件只包含组织和成员 ID，团队字段为 `null`。

请在 10 秒内返回成功的 `2xx` 响应。投递是尽力而为的：在预算重置之前，同一事件、范围、实体和周期的重复事件会被缓存标记抑制，即使投递失败也是如此。终身预算使用 TTL 为 100 年的缓存标记。跨 worker 去重需要共享 Redis；本地回退可能产生重复事件。HTTP 客户端会对连接错误重试一次，但超时或非成功的 HTTP 响应没有持久化重试队列或重试计划。漏掉的事件要通过用量 API 对账找回。

在客户和 SDK 示例就绪之后，通过 [webhook 测试](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend#verify-webhook-delivery)验证投递。

## 检查预算与 webhook 投递 {#4-check-budgets-and-webhook-delivery}

创建一个预算为零的独立客户来验证拒绝行为，而不用改动 Acme 的设置：

```bash title="创建零上限的测试客户"
curl --request POST "$LITELLM_BASE_URL/management/v1/customer_organizations" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "customer_org_id": "org-budget-check",
    "alias": "Budget check",
    "budget": {
      "max_budget": 0
    }
  }'
```

使用[为 Alice 发送请求](#3-send-a-request-for-alice)中的 `client`，同样的应用密钥和模型，加上这个客户的别名：

```python
from openai import APIStatusError

try:
    response = client.responses.create(
        model=os.environ["LITELLM_MODEL"],
        input="Budget check",
        extra_headers={"x-litellm-customer-org-alias": "Budget check"},
    )
    print("Request succeeded:", response.id)
except APIStatusError as error:
    print(error.status_code)
```

预期返回 `422`，并附带指明 `customer_org=org-budget-check` 的预算错误，且不会发起提供商请求。部署可以把该状态码改为 `429`；参见[在客户端处理预算拒绝](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend#handle-a-budget-refusal-in-your-client)。

### 验证 webhook 投递

如果没有配置[预算 webhook](#1-set-up-budget-webhooks)，可以跳过本测试。测试 webhook 要用有成本的模型。把测试上限设为 1 美元、软阈值设为 0 美元，然后重跑同一个 SDK 调用。请求会成功并产生该模型的正常成本。零成本请求不会产生花费事件。

```bash title="放行测试请求并触发软预算告警"
curl --request PATCH "$LITELLM_BASE_URL/management/v1/customer_organizations/org-budget-check" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "budget": {
      "max_budget": 1,
      "soft_budget": 0
    }
  }'
```

在记账提交这笔请求的成本后，到 webhook 接收端检查 `soft_budget_crossed` 事件，其 `scope: "customer_org"`、`entity_id: "org-budget-check"`。该事件的 `budget` 为 `0`，`spend` 大于 `0`。之前被拒绝的那次请求不会产生这个事件。

```json title="预期的 webhook 节选（按本地示例的成本）"
{
  "event": "soft_budget_crossed",
  "scope": "customer_org",
  "entity_id": "org-budget-check",
  "customer_org_id": "org-budget-check",
  "spend": 0.14,
  "budget": 0
}
```

如果事件没有到达，请确认回调已启用、网关能访问你的端点、记账已记录正数花费，并检查网关日志中的投递错误。重复这个测试时要换用新的测试组织 ID 和别名：在预算周期内重复事件会持续被抑制，即使投递失败也一样。

把测试客户的上限恢复为 0，并移除其软阈值：

```bash title="检查完成后恢复测试上限"
curl --request PATCH "$LITELLM_BASE_URL/management/v1/customer_organizations/org-budget-check" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "budget": {
      "max_budget": 0,
      "soft_budget": null
    }
  }'
```

最先耗尽的范围会拒绝请求，顺序为：组织、团队、成员。展示余额时要考虑到已在途中的请求和后台记账的延迟。

### 在客户端处理预算拒绝

预算拒绝默认返回 `422`。如果在 `litellm_settings` 下设置了 `budget_exceeded_status_code: 429`，则返回 `429`，因此要从解析后的错误体来识别拒绝，而不要依赖状态码或消息文本。

```yaml title="config.yaml，可选：预算拒绝时返回 429"
litellm_settings:
  budget_exceeded_status_code: 429
```

`/v1/chat/completions` 等 OpenAI 兼容路由会把 `error.type` 设为 `budget_exceeded`：

```json title="Chat Completions，默认 422"
{
  "error": {
    "message": "ExceededBudget: customer_org=org-budget-check over budget. Spend=0.0, Budget=0.0. Spend resumes when the budget window resets.",
    "type": "budget_exceeded",
    "param": null,
    "code": "422"
  }
}
```

`/v1/messages` 保留 Anthropic 的错误类型，并附加 `error.litellm_error_type`：

```json title="Anthropic Messages，默认 422"
{
  "type": "error",
  "error": {
    "type": "invalid_request_error",
    "message": "ExceededBudget: customer_org=org-budget-check over budget. Spend=0.0, Budget=0.0. Spend resumes when the budget window resets.",
    "litellm_error_type": "budget_exceeded"
  }
}
```

| 路由 | 状态码 | `error.type` | `error.litellm_error_type` |
| --- | --- | --- | --- |
| `/v1/chat/completions` | `422`（默认） | `budget_exceeded` | 无 |
| `/v1/messages` | `422`（默认） | `invalid_request_error` | `budget_exceeded` |
| `/v1/chat/completions` | `429`（配置后） | `budget_exceeded` | 无 |
| `/v1/messages` | `429`（配置后） | `rate_limit_error` | `budget_exceeded` |

普通速率限制（例如某个范围的 `rpm_limit`）同样返回 `429`，但错误体不同：在 OpenAI 兼容路由上 `error.type` 为 `throttling_error`；在 `/v1/messages` 上为 `rate_limit_error`，且没有 `litellm_error_type`。

OpenAI SDK 会把内层的 `error` 对象暴露为 `error.body`：

```python title="用 OpenAI SDK 识别预算拒绝"
import os

from openai import APIStatusError, OpenAI

client = OpenAI(
    api_key=os.environ["LITELLM_API_KEY"],
    base_url=f"{os.environ['LITELLM_BASE_URL'].rstrip('/')}/v1",
)


def is_budget_refusal(error: APIStatusError) -> bool:
    body = error.body
    return isinstance(body, dict) and body.get("type") == "budget_exceeded"


try:
    client.chat.completions.create(
        model=os.environ["LITELLM_MODEL"],
        messages=[{"role": "user", "content": "Budget check"}],
        extra_headers={"x-litellm-customer-org-alias": "Budget check"},
    )
except APIStatusError as error:
    if is_budget_refusal(error):
        print("Budget exhausted, do not retry:", error.status_code)
    else:
        raise
```

Anthropic SDK 暴露的是完整的响应体，因此要读取嵌套的 `error` 对象。先运行 `pip install anthropic`。Anthropic 要求传入 `max_tokens`；把 `LITELLM_MODEL_MAX_OUTPUT_TOKENS` 设置为你所配置模型文档标注的原生输出上限。

```python title="用 Anthropic SDK 识别预算拒绝"
import os

from anthropic import Anthropic, APIStatusError

client = Anthropic(
    api_key=os.environ["LITELLM_API_KEY"],
    base_url=os.environ["LITELLM_BASE_URL"].rstrip("/"),
)


def is_budget_refusal(error: APIStatusError) -> bool:
    body = error.body
    detail = body.get("error") if isinstance(body, dict) else None
    return isinstance(detail, dict) and detail.get("litellm_error_type") == "budget_exceeded"


try:
    client.messages.create(
        model=os.environ["LITELLM_MODEL"],
        max_tokens=int(os.environ["LITELLM_MODEL_MAX_OUTPUT_TOKENS"]),
        messages=[{"role": "user", "content": "Budget check"}],
        extra_headers={"x-litellm-customer-org-alias": "Budget check"},
    )
except APIStatusError as error:
    if is_budget_refusal(error):
        print("Budget exhausted, do not retry:", error.status_code)
    else:
        raise
```

立刻重试没有用：请求在到达提供商之前就被拒绝，响应也不带 `Retry-After` 头。同一个请求可以在耗尽的预算或窗口重置之后、在获批的[预算提升申请](./api_reference.md#%E9%A2%84%E7%AE%97%E6%8F%90%E9%A2%9D%E7%94%B3%E8%AF%B7)之后，或管理员调高上限之后成功。没有 `budget_duration` 也没有窗口的预算不会自动重置，无论消息文本怎么说，因此在告诉客户何时可以重试之前，先从管理 API 读取 `budget_reset_at` 和 `budget_limits[].reset_at`。

两个 SDK 默认都会对 `429` 做两次带退避的重试，之后你的代码才会看到异常。使用默认 `422` 时，拒绝在第一次请求后就到达你的 `except` 块。使用配置后的 `429` 时，上面的检查仍然能识别出拒绝，但前提是 SDK 已经把请求发了三次。要避免这些额外请求，可以保留默认 `422`，或给客户端传 `max_retries=0`，或对单次调用使用 `client.with_options(max_retries=0)`，并且只在与预算无关的错误时才在自己的代码里重试。

## 在花费日志中排查请求 {#7-debug-a-request-in-spend-logs}

使用 Responses SDK 打印出的 `x-litellm-call-id`。在运行 curl 的环境中把该值设为 `LITELLM_CALL_ID`。

```bash title="按 LiteLLM 调用 ID 查找请求"
curl --get "$LITELLM_BASE_URL/spend/logs/v2" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --data-urlencode "request_id=$LITELLM_CALL_ID" \
  --data-urlencode "start_date=$START_DATE 00:00:00" \
  --data-urlencode "end_date=$END_DATE 23:59:59"
```

即使带了请求 ID，这个 API 也要求日期范围。检查保存的元数据，验证 Alice → Support → Acme 这条链路：

```json title="保存的客户身份节选"
{
  "metadata": {
    "user_api_key_customer_member_id": "acme-alice",
    "user_api_key_customer_member_alias": "Alice",
    "user_api_key_customer_team_id": "acme-support",
    "user_api_key_customer_team_alias": "Support",
    "user_api_key_customer_org_id": "org-acme",
    "user_api_key_customer_org_alias": "Acme"
  }
}
```

把 `spend` 和 `total_tokens` 与用量对照。`metadata.status` 为 `"failure"` 表示失败的请求；状态缺失或为 null 时按默认的成功行为处理。

打开 `/ui/logs/?log_id=<x-litellm-call-id>`。在请求详情中，查看 **Customer** 确认解析出的层级，查看 **Metrics** 确认成本和 token 数：

![花费日志请求详情：Acme、Support、Alice，成本 0.14 美元，120 个 token](../../../static/img/customer_portal/spend-log-customer.jpg)

*本地网关中真实保存的请求，使用受控提供商和记账账本。*

日志 API 没有客户组织、团队或成员的过滤参数。`user_id`、`team_id` 和 `end_user` 指向的是另外的 LiteLLM 实体。单个请求按调用 ID 查找，客户总量则使用客户用量 API 获取。

## 共享团队预算或每成员额度

团队预算是整个团队共用的一个计数器：每个成员的花费都会扣减同一个额度。成员模板是一组限制，每个被分配的成员都会继承它，但各自有独立的计数器，因此三个成员使用同一个 10 美元模板时可以各花 10 美元。团队预算用来限制一个群体的总量，模板用来给每个人一份额度。两者可以组合使用。

下面的示例接续[导入客户](#2-import-a-customer)，并使用 `org-acme`。它们需要 `jq` 来从响应中读取 ID。`effective_budget` 响应来自本地网关；正文中的花费数字仅作示意。

### 单一共享团队预算

创建一个预算为 100 美元的 Research 团队，并添加三个成员。他们继承 Acme 的 `standard` 模板，因此每人还有 50 美元的成员上限。

```bash title="创建共享预算 100 美元的团队"
curl --request POST "$LITELLM_BASE_URL/management/v1/customer_teams" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "customer_team_id": "acme-research",
    "parent_org_id": "org-acme",
    "alias": "Research",
    "budget": {
      "max_budget": 100,
      "budget_duration": "30d"
    }
  }'
```

```bash title="向团队添加三个成员"
for member in acme-carol acme-dan acme-erin; do
  curl --request POST "$LITELLM_BASE_URL/management/v1/customer_members" \
    --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
    --header "Content-Type: application/json" \
    --data "{
      \"customer_member_id\": \"$member\",
      \"parent_team_ids\": [\"acme-research\"]
    }"
done
```

团队的 `spend` 是其成员请求的总和。如果 Carol 花了 45 美元、Dan 40 美元、Erin 15 美元，团队计数器到达 100 美元，LiteLLM 会拒绝三人中任意一人的下一个请求，即使每个人的花费都低于 50 美元的成员上限。

### 为每个成员单独设置额度

添加一个包含 10 美元月度窗口和 100 美元年度窗口的模板。响应返回的是组织，因此要按名称从其 `default_budgets` 数组中读出新模板的 ID。

```bash title="添加含月度和年度窗口的模板"
export TEMPLATE_ID="$(curl --silent --request POST \
  "$LITELLM_BASE_URL/management/v1/customer_organizations/org-acme/default_budgets" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "name": "monthly-allowance",
    "budget_limits": [
      {"budget_duration": "1mo", "max_budget": 10},
      {"budget_duration": "12mo", "max_budget": 100}
    ]
  }' | jq -r '.default_budgets[] | select(.name == "monthly-allowance") | .budget_id')"
echo "$TEMPLATE_ID"
```

创建一个不带团队预算的 Sales 团队，并通过 `budget_id` 把模板分配给三个成员。

```bash title="创建团队并把模板分配给三个成员"
curl --request POST "$LITELLM_BASE_URL/management/v1/customer_teams" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "customer_team_id": "acme-sales",
    "parent_org_id": "org-acme",
    "alias": "Sales"
  }'

for member in acme-frank acme-grace acme-heidi; do
  curl --request POST "$LITELLM_BASE_URL/management/v1/customer_members" \
    --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
    --header "Content-Type: application/json" \
    --data "{
      \"customer_member_id\": \"$member\",
      \"parent_team_ids\": [\"acme-sales\"],
      \"budget_id\": \"$TEMPLATE_ID\"
    }"
done
```

每个响应都包含相同的继承限制：

```json title="每个成员的 effective_budget 节选"
{
  "budget_limits": [
    {"budget_duration": "1mo", "max_budget": 10, "reset_at": "2026-12-01T00:00:00Z"},
    {"budget_duration": "12mo", "max_budget": 100, "reset_at": "2027-01-01T00:00:00Z"}
  ]
}
```

三人都从模板继承同样的限制，但各自有独立的花费计数器。如果 Frank 这个月花了 10 美元，LiteLLM 会拒绝 Frank 的下一个请求，直到月度窗口重置，而 Grace 和 Heidi 仍可以各花 10 美元。Sales 没有团队预算，因此三人一个月合计可以花 30 美元。

### 修改所有已分配成员的额度

通过 patch 把模板的月度窗口提高到 20 美元。对 `budget_limits` 的 patch 会替换整个数组，因此要重新发送年度窗口以保留它。

```bash title="把月度额度提高到 20 美元"
curl --request PATCH \
  "$LITELLM_BASE_URL/management/v1/customer_organizations/org-acme/default_budgets/$TEMPLATE_ID" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "budget_limits": [
      {"budget_duration": "1mo", "max_budget": 20},
      {"budget_duration": "12mo", "max_budget": 100}
    ]
  }'
```

检索其中两个成员：

```bash title="读取 Frank 和 Grace 的生效限制"
for member in acme-frank acme-grace; do
  curl --silent "$LITELLM_BASE_URL/management/v1/customer_members/$member" \
    --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
    | jq '{customer_member_id, spend, limits: .effective_budget.budget_limits}'
done
```

两人现在都报告 20 美元的月度窗口，且各自保留自己的 `spend`：

```text title="模板修改后的输出"
{
  "customer_member_id": "acme-frank",
  "spend": 0,
  "limits": [
    {"budget_duration": "1mo", "max_budget": 20, "reset_at": "2026-12-01T00:00:00Z"},
    {"budget_duration": "12mo", "max_budget": 100, "reset_at": "2027-01-01T00:00:00Z"}
  ]
}
{
  "customer_member_id": "acme-grace",
  "spend": 0,
  "limits": [
    {"budget_duration": "1mo", "max_budget": 20, "reset_at": "2026-12-01T00:00:00Z"},
    {"budget_duration": "12mo", "max_budget": 100, "reset_at": "2027-01-01T00:00:00Z"}
  ]
}
```

模板的修改会作用于所有仍分配到它的成员。修改组织的 `default_budget_template_id` 则不同：它只为之后创建的成员选择模板，不会重新分配已有成员。如果 `monthly-allowance` 成为默认模板，Carol、Dan 和 Erin 仍留在 `standard` 上。

### 覆盖单个成员

给 Frank 一个 50 美元的月度窗口，有效期到年底。使用带时区的未来时间戳。

```bash title="覆盖 Frank 的月度窗口"
curl --request PATCH "$LITELLM_BASE_URL/management/v1/customer_members/acme-frank" \
  --header "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "budget_override": {
      "budget_limits": [
        {"budget_duration": "1mo", "max_budget": 50}
      ]
    },
    "budget_override_expires_at": "2027-01-01T00:00:00Z"
  }'
```

Frank 的 `effective_budget` 现在有一个 50 美元的月度窗口和模板的 100 美元年度窗口。覆盖窗口会替换模板中相同 `budget_duration` 的窗口，模板的其他窗口仍然生效。其他非 null 的覆盖字段会替换模板中对应的字段。有两种情况不同：覆盖中自带 `max_budget` 时，会丢弃所有模板窗口，只保留覆盖中的窗口；非空的 `allowed_models` 覆盖会替换继承的模型列表。

`budget_override_expires_at` 过期后，Frank 的 `effective_budget` 会回到模板的 20 美元和 100 美元窗口。响应中仍会包含已存储的 `budget_override`，因此要以 `effective_budget` 为准来判断当前生效的限制。

### 月度与年度窗口

每个 `budget_limits` 条目接受 `"1mo"` 表示月度窗口，或 `"12mo"` 表示年度窗口，各自最多一个。其他取值（包括 `"1y"`）会返回 `422`，错误信息为 `Input should be '1mo' or '12mo'`。这条规则只针对窗口条目。`max_budget` 旁边的标量字段 `budget_duration` 有自己的格式，例如 `"30d"`。

### 多项限制如何叠加

一个请求必须通过适用于它的每一项限制：组织预算、请求解析到的团队预算，以及成员的生效预算（包括它的每个窗口）。每项限制都与自己的计数器比较，因此数值最小的那一项并不单独决定结果。Erin 可能在个人花费 15 美元时被拒，因为 Research 已达到 100 美元；Frank 也可能在 20 美元的月度窗口处被拒，而 Acme 和 Sales 都还有余量。LiteLLM 先检查组织，再检查团队，最后检查成员，错误信息会指出第一个耗尽的范围。

## 未能解析的客户身份 {#fail-open-handling-pending}

如果 LiteLLM 无法注册一个未知的组织或成员，它会记录一条警告并继续处理，只是不追踪该客户层级。已解析的层级仍会被追踪，请求的其他认证、模型、预算和速率限制也照常执行。组织、成员或团队身份存在冲突时返回 `403`。设置完成后要验证用量，而不要把一次成功的模型响应当作归因成功的证明。参见[身份处理](./api_reference.md#%E6%8E%A8%E7%90%86%E8%AF%B7%E6%B1%82%E7%9A%84%E5%AE%A2%E6%88%B7%E5%BD%92%E5%B1%9E)。

## 故障排查

| 结果 | 排查 |
| --- | --- |
| 导入时出现 `409` | 检索已有 ID，验证其父级，然后 patch 需要修改的字段。 |
| 创建成员时出现 `422` | 使用 `parent_team_ids` 和 `budget_id`。组织没有默认模板时，提供模板或覆盖。 |
| 推理时出现 `401` | 检查应用密钥和网关认证。 |
| 推理时出现 `403` | 确认组织别名与该成员所属组织一致。 |
| 预算 `422`，或配置后的 `429` | 确认这是一次[预算拒绝](https://docs.litellm.ai/docs/proxy/customer_management/track-customer-spend#handle-a-budget-refusal-in-your-client)，然后读取组织、团队、成员的花费和上限，找出第一个耗尽的范围。 |
| `429` 但没有预算错误类型 | 检查该范围的 RPM、TPM 和模型限制。 |
| 日志中缺少客户用量或 ID | 检查身份请求头、注册警告、免费层容量和记账完成情况。 |
