---
title: 性能告警 API
sidebar_label: API
description: 列出并查看已保存的性能告警，检查其证据，并开启或关闭监控。
---

<SinceVersion v="1.110.0" />

使用网关的 base URL（不带 `/v1`）。把 `LITELLM_BASE_URL` 设为该 URL（末尾不带斜杠），把 `LITELLM_API_KEY` 设为一个已有的网关管理员密钥。只读操作可以使用只读管理员密钥。网关需要连接数据库。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| `GET` | `/alerts` | 列出已保存的告警。 |
| `GET` | `/alerts/{id}` | 读取一条告警及其用量历史。 |
| `PATCH` | `/alerts/{id}` | 解决、忽略或重新打开一条告警。 |
| `GET` | `/alerts/monitoring` | 读取监控与额度设置。 |
| `PATCH` | `/alerts/monitoring` | 开启或关闭监控。 |

网关管理员可以读写，只读管理员只能读，其他角色会收到 `403`。这些端点暴露的是网关范围的发现结果，而不是某个用户自己的告警。

仪表板会合并性能告警和模型弃用告警。它的弃用信息流使用[模型弃用 API](./model-deprecations.md#api)，所以单靠 `GET /alerts` 无法复现仪表板的完整收件箱。

## 列出告警

```bash
curl --get "$LITELLM_BASE_URL/alerts" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  --data-urlencode 'status=open' \
  --data-urlencode 'type=performance' \
  --data-urlencode 'limit=25'
```

| 查询参数 | 默认值 | 取值 |
| --- | --- | --- |
| `status` | `open` | `open`、`resolved`、`dismissed` |
| `type` | 不按类型过滤 | `performance`、`spend`、`traffic`、`latency`、`reliability`、`model_deprecation` |
| `limit` | `25` | 1 到 100 的整数 |
| `cursor` | 第一页 | 上一页响应返回的 `next_cursor` |

`performance` 包含花费激增（`spend`）、流量激增（`traffic`）、响应变慢（`latency`）和错误率升高（`reliability`）。`model_deprecation` 只匹配该类型的持久化记录，不会加载仪表板的实时弃用信息流。

下面是合成数据的示例响应。花费以美元计，该团队从每天 200 美元的基线涨到了 1,200 美元。

```json
{
  "data": [
    {
      "id": "42",
      "type": "spend",
      "resource_type": "team",
      "resource_id": "example-team",
      "window_start": "2026-11-09T00:00:00Z",
      "window_end": "2026-11-10T00:00:00Z",
      "evidence": {
        "value": 1200,
        "baseline": 200,
        "unit": "usd",
        "sample_size": 24000
      },
      "status": "open",
      "created_at": "2026-11-10T01:05:00Z",
      "updated_at": "2026-11-10T01:05:00Z",
      "updated_by": null,
      "resource_name": "Research team",
      "history": [
        {"date": "2026-11-02", "value": 160},
        {"date": "2026-11-03", "value": 180},
        {"date": "2026-11-04", "value": 220},
        {"date": "2026-11-05", "value": 200},
        {"date": "2026-11-06", "value": 240},
        {"date": "2026-11-07", "value": 180},
        {"date": "2026-11-08", "value": 220},
        {"date": "2026-11-09", "value": 1200}
      ]
    }
  ],
  "next_cursor": null
}
```

结果按最新在前排列。如果 `next_cursor` 不为 `null`，请用 `--data-urlencode "cursor=$NEXT_CURSOR"` 重复同样的请求，并把 `NEXT_CURSOR` 设为返回的值。status 和 type 过滤条件保持不变。当 `next_cursor` 为 `null` 时停止。

## 读取一条告警

把 `ALERT_ID` 设为列表返回的某个 `id`。请把这些 ID 当作字符串处理。

```bash
curl "$LITELLM_BASE_URL/alerts/$ALERT_ID" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

响应包含一个告警对象，字段与 `data` 中的条目相同。

| 字段 | 含义 |
| --- | --- |
| `type` | 性能类发现为 `spend`、`traffic`、`latency` 或 `reliability`。 |
| `resource_type` | `gateway`、`model`、`team`、`user` 或 `key`。 |
| `resource_id` | 资源标识符。网关告警用 `gateway`，模型告警用模型组名称，密钥告警用密钥哈希（绝不包含密钥明文）。 |
| `window_start`、`window_end` | 观测到的 UTC 日期，起点包含在内，终点不包含。 |
| `evidence` | 保存下来的观测值、基线、单位和请求样本量。 |
| `created_at` | 首次检测到的时间。 |
| `updated_at`、`updated_by` | 最近一次状态更新的时间和操作者。状态未变更前 `updated_by` 为 `null`。 |
| `resource_name` | 当前的显示名称，不可用时为 `null`。 |
| `history` | 同一单位下最多 8 个按天的数值，不可用时为 `null`。缺失的日期即为空缺。 |

单位包括 `usd`、`requests`、`milliseconds` 和 `ratio`。错误率 `0.05` 表示 5%。对于响应时间告警，`sample_size` 统计的是计时的请求；其他性能告警统计的是被记录的请求。

保存下来的 `evidence` 保持不变。`history` 反映的是当前 Usage 中的数据，包括延迟补记的入账。图表缺数据并不会删除已保存的发现。

## 更改状态

```bash
curl -X PATCH "$LITELLM_BASE_URL/alerts/$ALERT_ID" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"status":"resolved"}'
```

用 `dismissed` 忽略告警，用 `open` 重新打开。响应会返回已保存的告警及其新的 `status`、`updated_at` 和 `updated_by`。响应中不含 `resource_name` 和 `history`；如果需要，请重新请求详情。

更改状态不会重置免费额度，也不会抑制之后几天的发现。没有公开的创建或删除端点。

## 监控

```bash
curl "$LITELLM_BASE_URL/alerts/monitoring" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

下面是免费额度用完后的示例。

```json
{
  "enabled": true,
  "alerts_used": 5,
  "alert_limit": 5,
  "disabled_by_config": false
}
```

`enabled` 是监控设置。只有它为 `true` 且额度仍有剩余时，检测才会运行。企业版（Enterprise）的 `alert_limit` 为 `null`。`alerts_used` 是整个生命周期的免费额度计数器，上限为 5，并不是所有企业版告警的数量。

用管理员密钥关闭监控。

```bash
curl -X PATCH "$LITELLM_BASE_URL/alerts/monitoring" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"enabled":false}'
```

响应包含相同的监控字段。发送 `{"enabled":true}` 可以重新开启。该设置对共享同一数据库的所有 worker 生效，并会保留已保存的告警和额度使用记录。

如果 `disabled_by_config` 为 `true`，请先从代理配置中移除 `general_settings.performance_alerts_enabled: false` 并重启，然后再通过本 API 开启监控。

## 错误

| 状态码 | 含义 |
| --- | --- |
| `401` | 认证缺失或无效。 |
| `403` | 调用方缺少所需的网关管理员角色。 |
| `404` | 没有已保存的告警使用这个 ID。 |
| `409` | 当前配置阻止开启监控。 |
| `422` | ID、过滤条件、状态、limit 或请求体无效。 |
| `503` | 网关没有可用于告警的数据库连接。 |
