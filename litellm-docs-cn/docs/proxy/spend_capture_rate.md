---
title: 提供商成本对账
description: 将 LiteLLM 追踪到的 OpenAI、Anthropic、Amazon Bedrock、Azure 与 Vertex AI 花费与各提供商的账单进行比对，提供告警、Prometheus 指标、管理端点和一个 Usage 标签页。
---

# 提供商成本对账

:::info[Experimental]
<SinceVersion v="1.114.2" /> 提供商成本对账目前是实验性功能，默认关闭。在代理上设置 `LITELLM_ENABLE_EXPERIMENTAL_SPEND_RECONCILIATION=true` 即可开启。没有这个标志时，`GET /spend/capture_rate` 会返回 `404`，定时的 `spend_capture_rate_check` 任务会跳过运行并把 `litellm_spend_capture_rate` 清为 `NaN`，管理界面也会隐藏 Provider Cost Reconciliation 标签页。标志关闭时，已保存的配置和已存储的账单都会保留。
:::

提供商成本对账把 LiteLLM 为某个提供商追踪到的花费，与该提供商在相同 UTC 日期开出的账单进行比对。它报告的数值是捕获率（capture rate），即账单中经过 LiteLLM 的部分所占比例：

```
capture_rate = captured_spend / provider_spend
```

捕获率为 1.0 表示提供商开出的每一美元都经过了 LiteLLM 并被计价。低于 1.0 表示有请求绕过 LiteLLM 直达提供商（直接使用的 API 密钥、另一个网关），或者 LiteLLM 的成本追踪遗漏了花费。高于 1.0 表示 LiteLLM 的计价高于账单。

支持五个提供商：OpenAI、[Anthropic](#anthropic)、[Amazon Bedrock](#amazon-bedrock)、[Azure](#azure) 和 [Google Vertex AI](#google-vertex-ai)。LiteLLM 一侧始终是 `LiteLLM_DailyUserSpend` 表，按该提供商的 `custom_llm_provider` 取值求和（OpenAI 对应 `openai` 与 `text-completion-openai`）。OpenAI 一侧是[组织成本 API](https://platform.openai.com/docs/api-reference/usage/costs)（`GET https://api.openai.com/v1/organization/costs`，带 `bucket_width=1d`），用一个 OpenAI Admin API 密钥读取。对其他所有提供商，[排查成本差异](../troubleshoot/cost_discrepancy)中的手动比对仍是可行做法。

管理界面中没有账单数据源的配置表单。你要在代理配置中启用某个提供商，并按下面各节的说明，通过环境变量或云身份让代理获得该提供商账单的只读访问权限。LiteLLM 永远不会把账单凭证写入自己的数据库。

## 设置

<SinceVersion v="1.114.2" /> 在代理上开启这个实验性功能标志：

```bash
export LITELLM_ENABLE_EXPERIMENTAL_SPEND_RECONCILIATION=true
```

该标志从进程环境或已配置的托管密钥管理器（最多每分钟轮询一次）读取，无法从管理界面切换，因此大多数部署在修改它之后都需要重启代理。

在 [platform.openai.com/settings/organization/admin-keys](https://platform.openai.com/settings/organization/admin-keys) 创建一个 Admin API 密钥。只读的管理密钥就足够了。在代理上将其设置为 `OPENAI_ADMIN_KEY`：

```bash
export OPENAI_ADMIN_KEY="sk-admin-..."
```

这个密钥与你的部署所用的 `OPENAI_API_KEY` 相互独立。它只读取账单数据，从不服务请求。这项检查还需要代理数据库，因为捕获的花费来自 `LiteLLM_DailyUserSpend`。

如果你的组织使用独立的 OpenAI 环境（例如 FedRAMP 或政府端点），请把 `OPENAI_ADMIN_API_BASE` 设置为该环境的 API base。此后 LiteLLM 会从 `$OPENAI_ADMIN_API_BASE/organization/costs` 读取账单。不设置时读取 `https://api.openai.com/v1/organization/costs`。

```bash
export OPENAI_ADMIN_API_BASE="https://<your-openai-environment>/v1"
```

## Anthropic

在 `providers` 中加入 `anthropic` 后，账单来自 Anthropic 的 Admin API 成本端点（`GET https://api.anthropic.com/v1/organizations/analytics/cost`，带 `time_bucket_width=1d`），捕获花费则是 LiteLLM 在 `custom_llm_provider` 为 `anthropic` 与 `anthropic_text` 下追踪到的全部金额。这指的是发往 Anthropic 自有 API 的流量。经 Amazon Bedrock、Vertex AI、Azure 或其他任何提供商调用的 Claude 仍记在那个提供商的名下。

在 Claude Console 中该组织的设置下创建 Admin API 密钥，并在代理上设置为 `ANTHROPIC_ADMIN_KEY`。Anthropic 会拒绝该端点上的普通 API 密钥，因此部署所用的 `ANTHROPIC_API_KEY` 在这里行不通。管理密钥只读取账单数据，从不服务请求。

```bash
export ANTHROPIC_ADMIN_KEY="<your-anthropic-admin-key>"
```

```yaml
general_settings:
  spend_capture_rate_check:
    providers: ["anthropic"]
    anthropic_workspace_ids: []
```

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `anthropic_workspace_ids` | `[]` | 账单限定到这些 Anthropic 工作区 id。为空表示整个组织。捕获花费永远不会做限定，因此请列出 LiteLLM 的 Anthropic 密钥所属的每一个工作区 |

| 环境变量 | 含义 |
| --- | --- |
| `ANTHROPIC_ADMIN_KEY` | 必需。用于读取账单的 Anthropic Admin API 密钥 |
| `ANTHROPIC_ADMIN_API_BASE` | Admin API base。不设置时为 `https://api.anthropic.com/v1`，账单从 `$ANTHROPIC_ADMIN_API_BASE/organizations/analytics/cost` 读取 |

Anthropic 以美分上报金额，LiteLLM 会换算成美元，每天按 UTC 日计。Anthropic 每次请求最多接受 31 天，因此 LiteLLM 会把更长的区间拆成多次请求。

有四个限制需要注意。该端点处于 beta 阶段，LiteLLM 会发送固定的 `anthropic-beta` 头（`analytics-usage-cost-2026-08-24`）；如果 Anthropic 停用该版本，在 LiteLLM 升级之前将无法读取 Anthropic 账单。Priority Tier 的花费不在这份成本数据中，因此使用 Priority Tier 的组织账单会偏低、捕获率会偏高。账单覆盖该组织（或所列工作区）下所有成本类型和所有密钥，因此 LiteLLM 之外的 Anthropic 用量会拉低捕获率。工作区只能在配置中设置：`GET /spend/capture_rate` 没有 workspace 参数，对 Anthropic 会忽略 `project_ids`。

## Amazon Bedrock

在 `providers` 中加入 `bedrock` 后，账单来自 AWS Cost Explorer 的 `GetCostAndUsage`（按日的 `UnblendedCost`，美元），捕获花费则是 LiteLLM 在 `custom_llm_provider` 为 `bedrock` 与 `bedrock_mantle` 下追踪到的全部金额。代理用与 Bedrock 调用相同的 AWS 凭证链对该请求签名，因此唯一的新要求是给该身份加上 `ce:GetCostAndUsage` 权限。账户上必须启用 Cost Explorer，且 AWS 按 Cost Explorer API 请求收费。

```yaml
general_settings:
  spend_capture_rate_check:
    providers: ["bedrock"]
    settle_days: 3
    bedrock_cost_explorer_services: ["Amazon Bedrock"]
    bedrock_linked_account_ids: []
```

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `bedrock_cost_explorer_services` | `["Amazon Bedrock"]` | 作为 Bedrock 账单求和的 Cost Explorer `SERVICE` 名称。经 AWS Marketplace 出售的模型按各自的服务名称计费，因此请列出 LiteLLM 调用的每一个，否则捕获率会偏高 |
| `bedrock_linked_account_ids` | `[]` | 账单限定到这些 AWS 账户 id。为空表示计费身份可见的每一个账户。捕获花费永远不会做限定，因此请列出 LiteLLM 的 Bedrock 流量使用的每一个账户 |

| 环境变量 | 含义 |
| --- | --- |
| `AWS_COST_EXPLORER_ROLE_ARN` | 读取账单时担任的角色，适用于账单在管理账户中的情况 |
| `AWS_COST_EXPLORER_ENDPOINT` | Cost Explorer 端点。不设置时为 `https://ce.us-east-1.amazonaws.com` |

Bedrock 的费用到达 Cost Explorer 要晚两到三天，因此请把 `settle_days` 保持在默认值 `3` 或更高；更短的值会让完整的 LiteLLM 花费去比对一份不完整的账单，捕获率偏高。`settle_days` 作用于 `providers` 中的每一个提供商。账单覆盖限定账户上的所有 Bedrock 用量，因此绕过 LiteLLM 直达 Bedrock 的流量会拉低捕获率。

## Azure

在 `providers` 中加入 `azure` 后，账单来自 Azure Cost Management 的 [Query - Usage](https://learn.microsoft.com/en-us/rest/api/cost-management/query/usage) API（按日实际成本，美元），捕获花费则是 LiteLLM 在 `custom_llm_provider` 为 `azure`、`azure_text` 与 `azure_ai` 下追踪到的全部金额。代理使用与 Azure OpenAI 的 Entra ID 认证相同的 Azure 身份设置（`AZURE_CLIENT_ID`、`AZURE_TENANT_ID` 与 `AZURE_CLIENT_SECRET`、托管标识，或 `AZURE_CREDENTIAL`）进行认证。该身份需要在列出的每个范围上拥有 Cost Management Reader 角色。

```yaml
general_settings:
  spend_capture_rate_check:
    providers: ["azure"]
    azure_cost_management_scopes: ["/subscriptions/<subscription-id>/resourceGroups/<resource-group>"]
    azure_cost_service_names: []
```

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `azure_cost_management_scopes` | `[]` | 必需。作为 Azure 账单求和的 Cost Management 范围，例如 `/subscriptions/<id>` 或 `/subscriptions/<id>/resourceGroups/<name>` |
| `azure_cost_service_names` | `[]` | 要保留的 Cost Management `ServiceName` 值。为空会统计这些范围内的每一笔费用，适合只放模型部署的订阅或资源组。共享范围则请从 Azure 门户的"成本分析"中抄下模型费用对应的服务名称 |

为主权云设置 `AZURE_COST_MANAGEMENT_ENDPOINT`，例如 Azure Government 对应 `https://management.usgovcloudapi.net`。不设置时为 `https://management.azure.com`。令牌也向同一个主机请求。

## Google Vertex AI

Google Cloud 没有成本查询 API，因此在 `providers` 中加入 `vertex_ai` 后，账单从 BigQuery 中的 Cloud Billing [标准用量成本导出](https://cloud.google.com/billing/docs/how-to/export-data-bigquery-tables/standard-usage)读取（`cost` 减去 `credits` 后按日求和，美元，即开单金额），捕获花费则是 LiteLLM 在 `custom_llm_provider` 为 `vertex_ai` 与 `vertex_ai_beta` 下追踪到的全部金额。请先为计费账户开启导出；Google 不会补齐开启之前的日期。代理使用其 Google 应用默认凭据认证，与模型未设置自己的凭据时 Vertex AI 调用所用的凭据相同。查询在导出表所在的项目中运行，因此该身份需要在项目上有 `bigquery.jobs.create`，在表上有 `bigquery.tables.getData`。

```yaml
general_settings:
  spend_capture_rate_check:
    providers: ["vertex_ai"]
    gcp_billing_export_table: "<project>.<dataset>.gcp_billing_export_v1_<billing-account-id>"
    gcp_billing_service_names: ["Vertex AI"]
    gcp_billing_project_ids: []
```

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `gcp_billing_export_table` | 未设置 | 必需。导出表，格式为 `<project>.<dataset>.<table>` |
| `gcp_billing_service_names` | `["Vertex AI"]` | 作为 Vertex AI 账单求和的 `service.description` 值。LiteLLM 调用的每个按自己名称计费的合作伙伴模型，都要加上它的服务名称；可从 Cloud Billing 的"报告"页复制 |
| `gcp_billing_project_ids` | `[]` | 账单限定到这些项目 id。为空表示导出中的每一个项目。捕获花费永远不会做限定，因此请列出 LiteLLM 的 Vertex AI 流量使用的每一个项目 |

设置 `GCP_BILLING_BIGQUERY_ENDPOINT` 可覆盖 BigQuery 端点。不设置时为 `https://bigquery.googleapis.com`。每次读取是对导出表的一次 BigQuery 查询，计入表所在项目的费用。导出行可能晚一天或更久才到达，默认的 `settle_days`（`3`）可以覆盖这一点。

## 定时检查

在 `general_settings` 下启用每日检查：

```yaml
general_settings:
  spend_capture_rate_check:
    providers: ["openai"]        # default ["openai"]; "anthropic", "bedrock", "azure" and "vertex_ai" are also supported
    threshold: 0.9               # default 0.9, alert when the rate over the window is under it
    upper_threshold: 1.1         # default 1.1, also alert when the rate is over it; null never alerts on a rate above 1.0
    lookback_days: 7             # default 7, days in the window, 1 to 180
    settle_days: 3               # default 3, most recent UTC days left out of the window, today included, 1 to 30
    openai_project_ids: []       # optional, scope the OpenAI bill to these project ids; default is the whole organization
```

| 键 | 默认值 | 作用 |
| --- | --- | --- |
| `providers` | `["openai"]` | 要检查的提供商：`openai`、`anthropic`、`bedrock`、`azure`、`vertex_ai` |
| `threshold` | `0.9` | 窗口内的捕获率低于该值时告警。大于 0 且不超过 1 |
| `upper_threshold` | `1.1` | 窗口内的捕获率高于该值时也告警。大于 1。设为 `null` 则捕获率高于 1.0 时不告警 |
| `lookback_days` | `7` | 要比对的 UTC 天数，止于最后一个已结算日。1 到 180 |
| `settle_days` | `3` | 被排除在窗口之外的最近 UTC 天数，含今天。`1` 表示窗口止于昨天，`3` 表示止于三天前。提供商账单滞后时调高。1 到 30 |
| `openai_project_ids` | `[]` | 账单限定到这些 OpenAI 项目 id。为空表示整个组织。捕获花费永远不会做限定，因此请列出 LiteLLM 的 OpenAI 密钥所属的每一个项目 |

未知的键或超出范围的值会让代理启动失败并报校验错误，因此拼写错误绝不会以静默默认值的形式运行。每次运行前都会重新读取这一节，因此通过数据库配置重载送达的修改会在下一次运行时生效而无需重启，而以此方式送达的无效值会让该次运行失败，并在代理日志中报同样的校验错误。

任务每天在 01:15 UTC 运行一次，并在代理启动约两分钟后额外运行一次，这样启用后你马上就能得到第一份读数。它在每个副本的每个 worker 进程中运行，因此每个进程都会设置自己的 Prometheus gauge。配置了 Redis 时，检查结果有待告警事项的副本会认领一把持续 15 分钟的跨副本锁，只有认领到锁的副本发送告警，因此低于阈值的窗口只会产生一条告警，而不是每个 worker 一条。检查中途失败的副本从不认领锁，因此它不会让成功跑完的副本噤声。没有 Redis 或读不到锁时，每个副本都会告警，因为漏掉一条告警的代价高于重复告警。

当窗口内的捕获率低于 `threshold` 或高于 `upper_threshold`、某个提供商的账单凭证或必需设置在代理上缺失、或某个提供商的账单无法读取时，该检查会把捕获率发布到 Prometheus，并经代理配置的[告警](./alerting)发出告警（告警类型 `failed_tracking_spend`，级别 High）。告警会给出捕获率、阈值、捕获与开单金额以及日期区间，并回链到本页。

提供商没有开单的窗口没有捕获率：gauge 被设为 `NaN`，也不发出告警。高于 1.0 的捕获率会照常发布，且只在超过 `upper_threshold` 时告警。

## 存储的账单

每次定时运行都会把读取到的账单存入 `LiteLLM_ProviderDailyBilledSpend` 表，每个提供商每个 UTC 日一行：开单美元金额、读取时间，以及所用账单过滤条件与端点的哈希。端点与管理界面会读取这些行，只为没有存储的日期调用提供商，因此定时检查已覆盖的区间不再产生提供商调用。只有定时检查会写入；按需读取从不写入。

只有当读取请求的账单切片与存储时完全一致时，存储的日期才会被复用：相同的 OpenAI 项目 id、Anthropic 工作区 id、Bedrock 服务、关联账户与角色、Azure 范围与服务名称、导出表、服务名称与项目 id，以及相同的端点覆盖。过滤条件不同的读取会去调提供商。该表每个提供商每天只有一行，因此保留下来的是定时检查的过滤条件，而重新读取某天时取的是提供商的最新数值。哈希不覆盖凭证本身，所以在同一个端点后更换密钥或身份之后，已存储的日期会继续使用，直到定时检查覆盖它们。

该表由迁移在代理启动于带此功能的版本时创建。它只保存金额。

## Prometheus 指标

设置了 `litellm_settings.callbacks: ["prometheus"]`（见 [Prometheus 指标](./prometheus)）时，定时检查会发布一个 gauge：

| 指标 | 标签 | 值 |
| --- | --- | --- |
| `litellm_spend_capture_rate` | `api_provider` | 检查窗口内的捕获率。上一次检查没有产出捕获率时为 `NaN` |

只有定时检查会设置该 gauge，下文的按需端点从不触碰它。没有产出捕获率的检查（提供商没有开单、账单凭证未设置，或账单无法读取）会把它设为 `NaN`，而不是保留上一个有效值，因此过期的捕获率不会被误读为当前值。`NaN` 在 PromQL 中比较结果为 false，所以下面的规则对它保持沉默；密钥缺失与账单不可读的情况则通过代理自身的告警通知你。

凡是有数据库和 Prometheus 回调的代理都存在该 gauge，即使没有配置 `spend_capture_rate_check`，或未把 `LITELLM_ENABLE_EXPERIMENTAL_SPEND_RECONCILIATION` 设为 `true`：此时任务会把每个受支持提供商的 gauge 都设为 `NaN`，这样按指标名建立的仪表板或规则在检查开启之前就能找到该序列。设置了 `prometheus_metrics_config` 时，要把 `litellm_spend_capture_rate` 列入某个分组，否则它不会被输出。通过 `prometheus_exclude_labels` 排除 `api_provider` 会让 gauge 失去所有标签。

一条在捕获率持续低于 0.9 一小时时触发的 Prometheus 告警规则：

```yaml
groups:
  - name: litellm-spend-capture-rate
    rules:
      - alert: LiteLLMSpendCaptureRateLow
        expr: litellm_spend_capture_rate < 0.9
        for: 1h
        labels:
          severity: warning
        annotations:
          summary: "LiteLLM is capturing under 90% of the OpenAI bill"
          description: "Spend is reaching OpenAI outside LiteLLM, or cost tracking is dropping it. See https://docs.litellm.ai/docs/proxy/spend_capture_rate"
```

## 按需检查

`GET /spend/capture_rate` 对任意日期区间执行同样的比对，并返回按天拆分的明细。它需要一个代理管理密钥（`PROXY_ADMIN` 或 `PROXY_ADMIN_VIEW_ONLY`，见[基于角色的访问控制](./access_control)）。定时检查已[存储](https://docs.litellm.ai/docs/proxy/spend_capture_rate#stored-bills)的日期来自数据库；其余日期则实时从提供商读取，因此代理上必须设置该提供商的账单凭证。

```bash
curl "http://localhost:4000/spend/capture_rate?provider=openai&start_date=2026-09-17&end_date=2026-09-23&threshold=0.9&project_ids=proj_a&project_ids=proj_b" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

| 查询参数 | 必需 | 默认值 | 含义 |
| --- | --- | --- | --- |
| `start_date` | 是 | | 第一个 UTC 日，`YYYY-MM-DD`，含当日 |
| `end_date` | 是 | | 最后一个 UTC 日，`YYYY-MM-DD`，含当日 |
| `provider` | 否 | `openai` | 要比对的提供商：`openai`、`anthropic`、`bedrock`、`azure` 或 `vertex_ai` |
| `threshold` | 否 | `0.9` | `below_threshold` 为 true 的比率界限。大于 0 且不超过 1 |
| `upper_threshold` | 否 | `1.1` | `above_threshold` 为 true 的比率界限。大于 1 |
| `project_ids` | 否 | | 账单限定到这些 OpenAI 项目 id。多个项目请重复传参。省略时使用 `spend_capture_rate_check.openai_project_ids`，若也未设置则为整个组织。捕获花费永远不会做限定 |

响应：

```json
{
  "provider": "openai",
  "start_date": "2026-09-17",
  "end_date": "2026-09-23",
  "captured_spend": 812.4,
  "provider_spend": 903.1,
  "capture_rate": 0.8996,
  "threshold": 0.9,
  "below_threshold": true,
  "upper_threshold": 1.1,
  "above_threshold": false,
  "days": [
    {"date": "2026-09-17", "captured_spend": 120.1, "provider_spend": 130.0, "capture_rate": 0.9238},
    {"date": "2026-09-18", "captured_spend": 0.0, "provider_spend": 0.0, "capture_rate": null}
  ]
}
```

某天没有账单时 `capture_rate` 为 `null`；整个区间内提供商都没有开单时，整个区间也为 `null`，此时 `below_threshold` 为 `false`。数值按计算结果原样返回，不做舍入。

| 状态码 | 场景 |
| --- | --- |
| `400` | `end_date` 早于 `start_date`，或区间超过 180 天 |
| `401` | 密钥不是代理管理员 |
| `404` | 未把 `LITELLM_ENABLE_EXPERIMENTAL_SPEND_RECONCILIATION` 设为 `true` <SinceVersion v="1.114.2" /> |
| `422` | 某个查询参数未通过校验，例如日期格式错误或 `threshold` 超出 (0, 1] |
| `500` | 代理没有数据库 |
| `502` | 无法读取提供商的账单。错误详情带有提供商返回的状态码与消息 |
| `503` | 代理上未设置该提供商的账单凭证或必需设置，例如 `OPENAI_ADMIN_KEY`、`ANTHROPIC_ADMIN_KEY`、Azure 范围或导出表 |

## 管理界面

当代理上设置了 `LITELLM_ENABLE_EXPERIMENTAL_SPEND_RECONCILIATION=true` 时（<SinceVersion v="1.114.2" />；该状态会通过 `GET /get/ui_settings` 以 `enable_spend_reconciliation` 只读暴露），代理管理员可以在仪表板的 Usage 下看到同样的比对，即 Errors 旁边的 Provider Cost Reconciliation 标签页，上面带有一个 Beta 徽章。标志关闭时，该标签页会被隐藏，`?tab=reconciliation` 会回退到默认标签页。它一次性读取所有提供商，默认显示截至今天的 30 个 UTC 日。比 settle days 字段（默认 3）更新的日期会以淡色显示且不计入合计，因为它们的账单尚未最终确定。三张卡片分别给出开单金额、LiteLLM 追踪到的金额和两者的差额，各自按提供商拆分；无法读取账单的提供商会标记为未连接，其在表格中的行会显示代理的错误。一张图表按天绘制追踪花费与账单的对比，下方是每日差额；每个提供商行可以展开为按天的行，并标出低于或超出界限。下界与上界默认为 0.9 与 1.1。该视图对每个提供商各调用一次 `GET /spend/capture_rate`，因此它会复用[已存储的账单](https://docs.litellm.ai/docs/proxy/spend_capture_rate#stored-bills)，而对未存储的日期，每个提供商都需要在代理上设置账单凭证。没有凭证或必需设置的提供商会列为未连接，并注明缺失的内容。

## 如何解读这个数值

比对按已结束的 UTC 日进行。定时检查从不包含今天，而包含今天的端点区间在两侧都不完整，所以应把今天的行读作"进行中"而不是"缺口"。

OpenAI 账单默认覆盖整个组织，除非用 `openai_project_ids`（或端点上的 `project_ids`）加以限定，而捕获花费始终是 LiteLLM 为 OpenAI 追踪到的全部金额。因此，只要有任何流量绕过 LiteLLM，该组织的捕获率就会低于 1.0。要么把检查限定到 LiteLLM 密钥所属的每个项目（漏掉一个会让捕获率偏高，因为它的捕获花费仍然计入），要么把差额当作直连流量的度量，并找发送这些流量的团队解决。

每个配置了 `custom_llm_provider: openai` 的部署都计入捕获花费，包括那些 `api_base` 指向 OpenAI 兼容服务器（如 vLLM 机器或另一个网关）的部署。这些花费不会出现在 OpenAI 账单上，因此会抬高捕获率。如果你希望捕获率只反映 OpenAI，请给这些部署分配它们自己的提供商，例如 `hosted_vllm`。

LiteLLM 按自己的[成本表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)计价，因此任何一侧的价格变动都会让捕获率偏移，直到成本表跟上。没有直连流量却出现高于 1.0 的捕获率，通常意味着某条成本表条目高于 OpenAI 当前的收费。

OpenAI 的成本 API 可能比用量滞后几个小时，因此最近一天在结算完成前可能偏低。这也是定时窗口默认止于三天前的另一个原因。账单结算更慢时请调高 `settle_days`。

其他提供商尚未接入。对这些提供商，请遵循[排查成本差异](../troubleshoot/cost_discrepancy)。

## 另请参阅

- [花费追踪](./cost_tracking)
- [告警 / Webhooks](./alerting)
- [Prometheus 指标](./prometheus)
- [排查成本差异](../troubleshoot/cost_discrepancy)
