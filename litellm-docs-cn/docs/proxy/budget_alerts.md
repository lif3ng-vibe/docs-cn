---
title: 软预算与预算告警
description: 当密钥、团队、项目、用户、标签或代理的预算接近或超过上限时，发送 Slack、Teams、webhook 和邮件告警，并提供永不阻断请求的软预算。
---

# 软预算与预算告警

<SinceVersion v="1.28.11" />

软预算（soft budget）是一个美元金额：当某个范围的花费达到该金额时就会发送告警，并且永远不会阻断请求。预算告警还会在 `max_budget` 快要用完以及已经用完时发出提醒。`soft_budget` 与告警接收人在该范围预算所用的同一批端点上设置，告警目的地则由代理管理员在 `general_settings.alerting` 中选择。

## 工作原理

LiteLLM 会在每次响应后记录花费，并在下一个请求到达时检查预算，因此在花费越过阈值后，第一个请求就会触发告警。该请求仍会被正常处理，除非花费已达到 `max_budget`，此时它会收到 [`budget_exceeded` 错误](./budget_exceeded_errors.md)。

Slack、Microsoft Teams 和 webhook 目的地会收到一个事件，其中的 `event_group` 标明所属范围，例如 `key`、`team`、`team_member`、`user`、`project`、`organization`、`proxy`、`tag` 或 `model_access_group`。当花费达到 `soft_budget` 时 `event` 为 `soft_budget_crossed`；当 `max_budget` 只剩 15% 或更少时为 `threshold_crossed`；当预算用完时为 `budget_crossed`。带软预算的密钥还会在其消费速率按趋势将在预算重置前（若密钥没有 `budget_duration`，则在月末前）超出软预算时发送 `projected_limit_exceeded`。当软预算只剩 15% 或更少时，该告警会改为以 `threshold_crossed` 或 `budget_crossed` 的形式发出。[webhook 事件的 API 规范](./alerting.md#webhook-%E4%BA%8B%E4%BB%B6%E7%9A%84-api-%E8%A7%84%E8%8C%83)列出了 webhook 的字段。

<EnterpriseFeature feature="Emailing budget alerts" />

邮件告警需要在 `general_settings.alerting` 中配置 `email`，并完成[邮件集成](./email.md#1-%E9%85%8D%E7%BD%AE%E9%82%AE%E4%BB%B6%E9%9B%86%E6%88%90)。邮件会在 `max_budget` 的整数百分比处发出，每个百分比各有自己的接收人；[邮件通知](./email.md#3-%E9%85%8D%E7%BD%AE%E9%A2%84%E7%AE%97%E5%91%8A%E8%AD%A6%E5%8F%AF%E9%80%89)列出了每个范围下谁会收到邮件。

在 `alerting_args.budget_alert_ttl` 时间窗口内，每条 Slack、Teams、webhook 或 SMTP 告警对每个「范围 + 事件 + 目的地」组合只发送一次；因此「只剩 5%」的告警（同样是 `threshold_crossed`）会等到 15% 告警的窗口结束后才发送。每封百分比或软预算邮件在 `EMAIL_BUDGET_ALERT_TTL` 窗口内对每个「范围 + 阈值」只发送一次。两个窗口默认都是 24 小时，且预算重置不会清空它们，因此只要花费仍高于阈值，同一条告警可能在一天后再次发送。如果有多个 worker 或 pod，请配置 [Redis](./redis_requirements.md)，让它们共享这些窗口；否则每个进程各持有一份窗口，可能重复发送同一条告警。

## 支持的范围

| 范围 | 告警内容 |
| --- | --- |
| 整个代理 | 剩余 15% 和用完时的 `litellm_settings.max_budget`，通过 Slack、Teams 和 webhook 发送 |
| 组织 | [`max_budget` 各百分比处的邮件](./email.md#organization-budget-thresholds-and-recipients) <SinceVersion v="1.115.0" />；以及当请求因超出 `max_budget` 被拒绝时，通过 Slack、Teams 和 webhook 发送。组织的 `soft_budget` 不会触发任何告警 |
| 团队 | `max_budget` 各百分比处的邮件 <SinceVersion v="1.112.0" />；旧版[团队软预算](#team-soft-budget-alerts)（剩余 15% 时也会发送 `threshold_crossed`）；以及当请求因超出 `max_budget` 被拒绝时的 Slack、Teams 和 webhook 告警 |
| 团队成员 | 成员预算各百分比处的邮件 <SinceVersion v="1.105.0" />。当花费达到最低百分比后，剩余 15% 和用完时还会通过 Slack、Teams 和 webhook 发送 |
| 项目 | 通过 Slack、Teams、webhook 和邮件发送的 `soft_budget`；以及当请求因超出 `max_budget` 被拒绝时的 Slack、Teams 和 webhook 告警 |
| 虚拟密钥 | 通过 Slack、Teams 和 webhook 发送的 `soft_budget`、`projected_limit_exceeded`，以及剩余 15% 和用完时的 `max_budget`；`soft_budget` 处的邮件，以及 `max_budget` 的 80% 处或所配置百分比处的邮件 <SinceVersion v="1.83.10" /> |
| 内部用户 | 在个人预算生效的请求上，剩余 15% 和用完时的 `max_budget`，通过 Slack、Teams 和 webhook 发送 |
| 客户 | 客户管理（Customer Management）有自己的一套[预算 webhook](./customer_management/track-customer-spend.md#1-set-up-budget-webhooks) |
| 标签、模型访问组 | 通过 Slack、Teams 和 webhook 发送的 `soft_budget` <SinceVersion v="1.114.0-rc.1" /> |

其他范围不会发送预算告警。

## 配置项

| 字段 | 设置位置 | 作用 |
| --- | --- | --- |
| `alerting` | `general_settings` | 启用告警目的地。`slack` 发送到 `SLACK_WEBHOOK_URL`，`ms_teams` 发送到 `MS_TEAMS_WEBHOOK_URL`，`webhook` 发送到 `WEBHOOK_URL`，`email` 则使用邮件集成 |
| `alert_types` | `general_settings` | 如果设置该项，则必须像默认列表一样包含 `budget_alerts`，Slack、Teams、webhook 和 SMTP 告警才能生效。百分比与软预算邮件会忽略它 |
| `alert_to_webhook_url` | `general_settings` | 将 `budget_alerts` 映射到单独的 Slack 频道。参见[告警](./alerting.md#%E5%B0%86-slack-%E9%A2%91%E9%81%93%E6%98%A0%E5%B0%84%E5%88%B0%E5%91%8A%E8%AD%A6%E7%B1%BB%E5%9E%8B) |
| `alerting_args.budget_alert_ttl` | `general_settings` | 同一条 Slack、Teams、webhook 或 SMTP 告警再次发送前需等待的秒数，默认 86400 |
| `soft_budget` | `/key/generate`、`/key/update`、`/project/new`、`/project/update`、`/tag/new`、`/tag/update`、`PUT /access_group/{access_group}/budget`，以及用于[团队软预算](#team-soft-budget-alerts)的 `/team/new` 或 `/team/update` | 触发软预算告警的花费金额（美元） |
| `metadata.max_budget_alert_emails` | 密钥、团队或组织。在管理界面中为密钥表单里的 **Budget Alert Thresholds** 和团队设置中的 **Team Budget Alerts** | 将 `max_budget` 的整数百分比映射到接收人 |
| `metadata.team_member_max_budget_alert_emails` | 团队 | 将团队中各成员预算的百分比映射到额外接收人 |
| `default_key_max_budget_alert_emails` | `litellm_settings` | 所有密钥都会继承的百分比映射 |
| `EMAIL_BUDGET_ALERT_MAX_SPEND_ALERT_PERCENTAGE` | 环境变量 | 密钥在没有任何百分比映射覆盖时的那一个邮件阈值，默认 0.8 |
| `EMAIL_BUDGET_ALERT_TTL` | 环境变量 | 同一封百分比或软预算邮件再次发送前需等待的秒数，默认 86400 |

## 示例

在 `general_settings.alerting` 中配置 `slack` 和 `email` 后，这把密钥一旦花费达到 80 美元，就会向 Slack 发送告警并给其所有者（即创建密钥时指定的用户）发邮件。它每个自然月的预算为 100 美元：花费达到 50 美元时会发邮件给所有者和团队负责人，达到 90 美元时会发邮件给所有者和财务。

```bash
curl -X POST "$LITELLM_BASE_URL/key/generate" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "<owner-user-id>",
    "max_budget": 100,
    "budget_duration": "1mo",
    "soft_budget": 80,
    "metadata": {
      "max_budget_alert_emails": {"50": ["<team-lead-email>"], "90": ["<finance-email>"]}
    }
  }'
```

## 团队软预算告警 {#team-soft-budget-alerts}

<SinceVersion v="1.81.9" />

<EnterpriseFeature feature="The team soft budget email" />

当团队花费达到 `soft_budget` 时，会向团队 `metadata.soft_budget_alerting_emails` 中的地址发送邮件，该字段可以是列表或逗号分隔的字符串。即使 `general_settings.alerting` 中没有 `email` 也照样生效，且无需重启，但需要完成[邮件集成](./email.md#1-%E9%85%8D%E7%BD%AE%E9%82%AE%E4%BB%B6%E9%9B%86%E6%88%90)。`general_settings.alerting` 中的 Slack、Teams 和 webhook 目的地也会收到该告警。没有接收人的软预算不会在任何地方发送告警。如果团队设置了 `max_budget`，软预算必须低于它；没有设置 `max_budget` 的团队同样可以使用此告警。在 `EMAIL_BUDGET_ALERT_TTL` 窗口内，每个团队至多发送一封邮件。

### 配置团队软预算 {#team-soft-budget-setup}

这种固定金额告警已被弃用，建议改用 `metadata.max_budget_alert_emails` 中的百分比设置，后者会在 `max_budget` 变化时自动跟随。已有的告警仍会正常工作且可以继续编辑，系统不会做任何迁移；同时配置了两者时，两个告警都会发送。在管理界面中，打开 **Teams**，选择该团队，然后进入 **Settings** 和 **Edit Settings**，使用 **Legacy dollar alerts (deprecated)** 下的字段。使用 API 时，向 `PATCH /team/{team_id}` 发送 `{"soft_budget": 500, "metadata": {"soft_budget_alerting_emails": ["<lead-email>"]}}` <SinceVersion v="1.93.0" />，它会合并而不是替换 `metadata`。

### 验证告警 {#team-soft-budget-check}

要验证配置，可以让团队花费越过一个较低的测试软预算，然后确认所列接收人中有人收到了邮件。

## 限制

密钥、团队或项目的软预算告警读取的是 worker 本地缓存副本中的花费，该副本过期后（默认 60 秒，`general_settings.user_api_key_cache_ttl`）会从数据库重新加载。花费会每隔 `proxy_batch_write_at` 秒（默认 10 秒）分批写入数据库。因此软预算告警可能在花费越过软预算约一分钟后才发出。

如果 `general_settings.alerting` 中配置了 `email`，`budget_crossed` 告警也会通过 SMTP 发送邮件（只使用 `SMTP_*` 配置项），但百分比中包含 100 的密钥或团队成员除外。来自没有自身邮件的预算检查的 `threshold_crossed` 告警也一样，例如内部用户的 `max_budget`。每份邮件都会发给告警所指向的密钥所有者或用户，或发给团队中留有邮箱的每一位成员；组织、项目和代理级告警则没有接收人。
