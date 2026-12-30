---
title: 模型弃用告警
description: 找出仍在接收流量的退役中模型，检查受影响的密钥，并在管理界面中追踪迁移进度。
---

<SinceVersion v="1.110.0" />

模型弃用告警展示已退役或将在 30 天内退役、且最近 30 天仍有记录流量的已配置模型。打开 **Alerts**，在类型过滤器中选择 **Model deprecations**。

LiteLLM 从模型目录以及你部署中 `model_info.deprecation_date` 的覆盖值读取退役日期。没有已知退役日期的模型不会产生弃用告警。

## 查看迁移

选择一条弃用告警即可查看退役日期和最近的请求历史。如果模型目录或部署配置中指定了替代模型，你可以在调整路由前先查看这条推荐。

打开 **View migration details** 查看受影响的密钥及其用量。用团队过滤器找到负责人，然后顺着该资源的 Activity 链接深入排查。LiteLLM 不会替你切换模型。

迁移完成后选择 **Mark resolved**；如果该发现无需处理，选择 **Dismiss**。这个决定对所有网关管理员共享。如果 LiteLLM 之后又记录到该模型的新流量，告警会回到 Open 状态——即使新请求发生在你做出决定的同一天。

只读管理员可以查看告警和迁移细节，但不能更改其状态。弃用告警不消耗 5 条的性能告警额度。关闭 **Performance monitoring** 也不会禁用它们。

## 邮件提醒

在 **Alerts** 中选择 **Set up email reminders**，然后选择 **Open Email Settings**。填入你的 SMTP 设置和网关公网 URL，并发送一封测试邮件。在 **Email events** 下打开 **Model Deprecations** 并保存。该选项默认关闭。

受影响的密钥所有者和团队管理员会在退役前 30 天和 1 天收到提醒，依据是他们记录在案的用量。仪表板的弃用信息流不依赖邮件配置。

SMTP、Resend 和 SendGrid 的配置请参见[邮件通知](../email.md)。这套配置只作用于弃用提醒，不涉及性能发现结果。

## API

弃用信息流有自己的一组端点，并不来自 `GET /alerts`。

把 `LITELLM_BASE_URL` 设为你的网关 base URL（不带 `/v1`，末尾不带斜杠），把 `LITELLM_API_KEY` 设为一个已有的网关管理员密钥。

```bash
curl --get "$LITELLM_BASE_URL/model/deprecations" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  --data-urlencode 'warn_within_days=30'
```

响应会把已配置的模型分成 `deprecated`、`imminent` 和 `upcoming` 三组。每个条目包含模型名称、退役日期、剩余天数，以及已知时的替代模型。响应还返回 `warn_within_days` 和 `checked_at`。

这个端点列出的是完整的退役时间表。仪表板会把它缩小到最近有用量的模型，并套用每个模型已保存的状态。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| `GET` | `/model/deprecations` | 读取退役时间表。 |
| `GET` | `/alerting/model-deprecations/state` | 读取某个模型和退役日期的共享状态。 |
| `PUT` | `/alerting/model-deprecations/state` | 保存状态以及做出决定时观测到的流量。 |
| `GET` | `/alerting/model-deprecations/tags` | 读取一页受影响密钥的用量标签。 |

state 和 tags 端点需要数据库，并要求网关管理员或只读管理员角色。只有网关管理员可以写入。读取 state 时，请以查询参数的形式提供 `model` 和 `deprecation_date`。写入时，请把示例值替换成你核查过的模型及其最新用量。

```bash
curl -X PUT "$LITELLM_BASE_URL/alerting/model-deprecations/state" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
  "model": "example-provider/retiring-model",
  "deprecation_date": "2026-12-01",
  "status": "resolved",
  "last_seen_date": "2026-11-09",
  "last_seen_requests": 24000
}'
```

状态取值为 `open`、`resolved` 和 `dismissed`。last-seen 字段让仪表板在发现更新的流量时重新打开告警。保存状态不会改变模型的退役时间表。
