---
title: 预算失效即拒绝（fail-closed）
description: 当花费无法对照 Redis 或数据库核验时，以 503 拒绝受预算控制的请求，让预算在故障期间仍是一道硬上限。
---

# 预算失效即拒绝（fail-closed）

<SinceVersion v="1.90.0" />

`fail_closed_budget_enforcement` 会让每个受预算控制的请求都对照 Redis 或数据库核验其花费，当两者都无法给出结果时以 503 拒绝该请求，从而在 Redis 宕机或数据过期时，预算仍是一道硬上限。该功能由代理管理员在 `config.yaml` 中开启，默认关闭。

## 工作原理

预算检查从 Redis 中一个由所有 worker 共享的计数器读取花费，数据库则在后台逐步同步。基于旧快照重启 Redis，可能让计数器恢复到的值低于已记录的花费。默认情况下，LiteLLM 只在以下情况读取数据库：计数器缺失；读到的值低于 LiteLLM 已为该预算缓存的花费；或是[预算窗口](./budget_windows.md)。如果 Redis 不可达，它会依据能读到的任何花费放行请求，包括 worker 内存中的副本。

开启该设置后，即使预算读到的值仍低于其上限，也会对照数据库中记录的花费再检查一次，并取两者中较大的值；数据库读取结果按 worker 缓存 5 秒。超过上限的请求照常收到 [`budget_exceeded` 错误](./budget_exceeded_errors.md)。如果 Redis 有响应、只是数据库读取失败，请求会对照 Redis 计数器与 worker 缓存花费中较大的一方进行检查。如果 Redis 不可达且数据库读取也失败，即使 worker 手里仍持有缓存的花费值，请求也会收到 503——除非该 worker 在最近 5 秒内刚从数据库读取过同一个预算。

该设置还会让[预算预留](./budget_reservation.md)变得严格。预估成本超出剩余预算的请求会被预先拒绝 <SinceVersion v="1.101.0" />，而默认行为是以较小的预留额度放行，且报错信息中会附加 `Estimated request cost`。无法写入的预留会返回 503 <SinceVersion v="1.95.0" />，而默认行为是跳过该预留。这两类 503 的报错信息中都带有 `Budget enforcement unavailable`，客户端可以按退避策略重试。

## 支持的预算范围

该设置覆盖密钥、团队、团队成员、内部用户、组织和项目，包括它们的预算窗口。在一个设有默认成员预算的团队中，没有成员记录的用户会收到 403 拒绝，直到团队管理员通过 `/team/member_add` 将其加入 <SinceVersion v="1.111.0" />。标签（tags）、模型访问组和旧版终端用户的花费与其数据库行一同读取，因此对它们而言只有预留环节变得严格。客户管理（Customer Management）的预算窗口即使不开启该设置，也会在花费无法读取时返回 503，报错信息为 `Customer budget window spend is unavailable`。整个代理的 `litellm_settings.max_budget`、[按模型预算](./per_model_budgets.md)和代理会话预算在各自的路径上读取花费，该设置不会改变这些路径。

## 配置项

| 字段 | 设置位置 | 作用 |
| --- | --- | --- |
| `fail_closed_budget_enforcement` | `config.yaml` 的 `general_settings` | 设为 `true` 时，对每个受预算控制的请求启用上述检查 |
| `disable_budget_reservation` | `config.yaml` 的 `general_settings` | 保持不设置。关闭预留后，并发请求可以超出只容得下其中一部分的预算，即使本设置已开启 |

## 示例

```yaml title="config.yaml"
general_settings:
  fail_closed_budget_enforcement: true
```

开启后，一个预算为 $10、已花费 $9.50 的团队会拒绝一个预估成本 $1 的请求，返回 422 以及类似 `Budget has been exceeded! Team=<team_id> Current cost: 9.5, Estimated request cost: 1.0, Max budget: 10.0` 的报错。

## 限制

该设置会给请求所属的每个预算最多增加一次数据库读取，且每个预算在每个 worker 上至多每 5 秒读取一次。没有 Redis 时，每个 worker 都依赖这些读取，因此在数据库不可达期间，未超上限的请求也会收到 503。严格预留按[输出上限](./budget_reservation.md#how-it-works)估算每个请求的成本，因此在接近预算上限时，即使请求的真实成本本可以放行，也可能被拒绝。
