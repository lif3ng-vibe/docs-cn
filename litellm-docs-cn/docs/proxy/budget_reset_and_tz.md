---
title: 预算重置时间与时区
description: LiteLLM 在何时重置各 budget_duration——按你所在时区的自然日、周、月和你指定的时刻重置，以及重置任务如何运行。
---

# 预算重置时间与时区

<SinceVersion v="1.67.7" />

带 `budget_duration` 的预算会在日历边界上重置：`1d` 每天重置，`7d` 每周一重置，`30d` 每月 1 日重置，默认时间为 UTC 午夜。代理管理员可以用 `litellm_settings.timezone` 和 `litellm_settings.budget_reset_time` 为代理上的所有预算移动这些边界。

## 工作原理 {#how-budget-resets-work}

在设置或修改 `budget_duration` 时，LiteLLM 会按当时生效的时区和重置时刻把 `budget_reset_at` 设到下一个边界。后台重置任务大约每 10 分钟检查一次到期的预算；一旦发现某个 `budget_reset_at` 已成过去，它就把该预算的花费清零（或通过[预算结转](https://docs.litellm.ai/docs/proxy/budget_rollover)结转超支部分），并把 `budget_reset_at` 推到再下一个边界。因此，用尽的预算会在其边界之后最多约 10 分钟重新开放。没有 `budget_duration` 的预算永不重置。`/key/info`、`/team/info` 和 `/user/info` 返回的 `budget_reset_at` 都是 UTC 时间。

| 配置项 | 在哪里设置 | 作用 |
| --- | --- | --- |
| `timezone` | `litellm_settings` | 每个重置边界使用的时区。默认 `UTC` |
| `budget_reset_time` <SinceVersion v="1.95.0" /> | `litellm_settings` | 日、周、月重置落点的钟表时刻，需加引号的 `"HH:MM"` 或 `"HH:MM:SS"`。默认为午夜 |
| `proxy_budget_rescheduler_min_time`, `proxy_budget_rescheduler_max_time` | `general_settings`，优先于 `PROXY_BUDGET_RESCHEDULER_MIN_TIME` 与 `PROXY_BUDGET_RESCHEDULER_MAX_TIME` 环境变量 | 重置任务两次运行之间的间隔秒数。默认 597 和 605 |
| `disable_reset_budget` | `general_settings` | 设为 `true` 会停止该实例上的重置任务 |
| `RESET_BUDGET_JOB_BATCH_SIZE`, `RESET_BUDGET_JOB_MAX_CHUNKS_PER_RUN` | 环境变量 | 每批读取的行数（默认 500），以及每次运行处理密钥、用户、团队和预算行的批数（默认 100） |

按下面的配置，`1d` 预算在美国东部时间 09:00 重置，`7d` 预算在周一 09:00 重置，`30d` 预算在每月 1 日 09:00 重置，重置任务每分钟运行一次。

```yaml title="config.yaml"
litellm_settings:
  timezone: "US/Eastern"
  budget_reset_time: "09:00"
general_settings:
  proxy_budget_rescheduler_min_time: 60
  proxy_budget_rescheduler_max_time: 60
```

### 时长格式 {#duration-formats}

| `budget_duration` | 重置时间 | 是否遵循 `budget_reset_time` |
| --- | --- | --- |
| `1d` | 每天 | 是 |
| `24h`、`daily` 及其他以小时计的整天（如 `48h`） | 在午夜重置，每 1 天或 N/24 天一次 | 否 |
| `7d`、`1w`、`weekly` | 每周一 | 是 |
| `30d`、`1mo`、`monthly` | 每月 1 日 | 是 |
| `12mo` <SinceVersion v="1.111.0" /> | 每年 1 月 1 日 | 是 |
| 其他天数或周数（如 `2d`、`14d`、`2w`） | 从预算设置或上次重置那天的零点起，经过相应天数后 | 是 |
| 其他小时数（如 `1h`、`6h`、`hourly`） | 每 N 小时一次，从午夜起算 | 否 |
| 分钟或秒（如 `30m`、`10s`） | 每 N 分钟或秒一次，从所在小时或分钟的起点起算 | 否 |

`2mo` 之类的其他月数、零时长以及 LiteLLM 无法解析的值都会被拒绝。

### 配置时区 {#configuring-the-timezone}

未设置 `timezone` 时，所有边界都按 UTC 计算。重置任务在代理启动时读取该设置，因此修改后请重启代理。各预算保留已有的 `budget_reset_at`，从下次重置起才使用新时区。

### 配置重置时刻 {#configuring-the-reset-time-of-day}

`budget_reset_time` 必须加引号，因为 YAML 会把 `12:00` 这样未加引号的值当成数字。格式错误的值会让代理在启动时直接失败，而不是回退到午夜。以小时、分钟或秒表示的时长会忽略该设置，`24h` 和 `daily` 也一样，所以想让每日预算在这个时刻重置，请使用 `1d`。重置遵循夏令时：落在被跳过小时内的重置时刻会后移一小时，落在重复小时内的则取第一次出现。

### 支持的时区 {#supported-timezones}

任何 [IANA 时区名](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)都可用 <SinceVersion v="1.82.0" />，底层通过 Python 的 `zoneinfo` 读取，例如 `UTC`、`US/Eastern`、`US/Pacific`、`Europe/London`、`Asia/Kolkata`、`Asia/Bangkok`、`Asia/Tokyo`、`Australia/Sydney`。LiteLLM 无法识别的名称会静默回退到 UTC，不报任何错误，所以设置后请检查一下 `budget_reset_at`。

### 重置任务 {#reset-job}

每个实例在启动时调度该任务，运行间隔固定在两个 rescheduler 设置之间，并带有最多 30 秒的随机抖动。间隔越短，预算越贴近其边界重新开放，但每次运行会增加数据库读取。配置了 Redis 时，由一个实例获取租约并执行每轮清扫；没有 Redis 时，每个实例都会各自清扫。每轮运行会依次重置密钥、内部用户（包括整个代理的预算）、团队，然后是带有组织、项目、标签、模型访问组、团队成员和客户的预算行，最后是 `budget_limits` 窗口。没处理完的行会等下一轮。该任务需要数据库，因此没有数据库的代理永远不会重置预算。

## 支持的范围

### 可重置的预算 {#reset-budgets}

这些规则覆盖所有接受 `budget_duration` 的范围：通过 `litellm_settings.budget_duration` 设置的整个代理、组织、团队、团队成员、项目、密钥、内部用户、客户、标签、模型访问组，以及 [`budget_limits`](https://docs.litellm.ai/docs/proxy/budget_windows) 中的每个窗口。每个[范围页面](https://docs.litellm.ai/docs/proxy/budgets)都说明了在哪里设置，[默认预算](https://docs.litellm.ai/docs/proxy/default_budgets)也可以补上它。[单模型预算](https://docs.litellm.ai/docs/proxy/per_model_budgets)、[提供商预算](./provider_budget_routing.md)和 `tag_budget_config` 的每个窗口都从第一个请求起算，这两项设置对它们都不适用。Agent 会话预算没有 `budget_duration`。

## 限制

`/budget/new` 允许你为某行的首次重置自定 `budget_reset_at`，之后的每次重置都遵循上述规则。
