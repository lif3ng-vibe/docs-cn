---
title: 代理整体预算
description: 通过 litellm_settings.max_budget 限制经 LiteLLM 代理发出的所有请求的合计花费，并按 budget_duration 设置的周期重置。
---

# 代理整体预算

{/* keep-version-note */}

`litellm_settings.max_budget` 以美元为单位，限制经由代理发出的所有请求的合计花费，无论请求来自哪个密钥、团队或用户。该值由管理代理 `config.yaml` 的人设置。

## 工作原理

LiteLLM 把代理花费记录在一个 ID 为 `litellm-proxy-budget` 的保留用户记录上；只要 `max_budget` 大于 0，它就会把每个请求的成本累加到该记录上。在每个 LLM API 请求发出之前——包括提供商透传路由——LiteLLM 都会把该花费与 `max_budget` 比较，一旦超出就拒绝请求。管理路由和 `/v1/models` 不做检查，而使用主密钥或代理管理员密钥发出的请求也不能豁免。

代理预算是最外层的范围。请求还必须同时满足其组织、团队、团队成员、密钥和用户预算，详见[预算优先级](./access_management/inheritance.md#budgets)。

启动时 LiteLLM 会把 `max_budget` 和 `budget_duration` 写入该记录，但保留已统计的花费和当前重置日期。因此一旦代理重启，更低的上限就可能立刻阻断请求；新的 `budget_duration` 则从下一次重置起生效。

## 设置预算

```yaml
litellm_settings:
  max_budget: 100
  budget_duration: 30d
```

管理界面中没有对应的字段。

## 字段

| 字段 | 设置位置 | 作用 |
| --- | --- | --- |
| `max_budget` | `litellm_settings` | 所有代理花费的美元上限。默认值 `0` 表示不设上限。 |
| `budget_duration` | `litellm_settings` | 代理花费的重置周期，例如 `30d` 或 `1mo`。连接数据库时必须与 `max_budget` 一起设置，否则代理启动失败并报 `budget_duration not set on Proxy`。 |
| `user_info.spend`、`user_info.budget_reset_at` | `GET /user/info?user_id=litellm-proxy-budget` 响应 | 当前周期内的代理花费及重置时间。`/global/spend` 则是对最近 30 天花费日志求和，因此不跟随重置。 |

## 限制

没有数据库时，代理会在启动时记录一条警告，并且放行超过 `max_budget` 的请求。`/global/spend/reset` 会把密钥和团队花费清零，但不影响代理花费，因此代理花费只随 `budget_duration` 重置。

[预算功能](./budgets.md#%E9%A2%84%E7%AE%97%E5%8A%9F%E8%83%BD)列出了哪些范围支持预算周期、结转、告警等其余特性。
