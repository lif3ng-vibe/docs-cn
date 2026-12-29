---
sidebar_label: "状态与缓存键"
description: "LiteLLM Router 保存的路由状态、它的缓存键，以及每个键的存活时长。"
---

# 路由状态与缓存键

{/* keep-version-note */}

这里汇总路由器在请求之间记住的所有内容、它们存放在哪里、能存活多久。这些状态存放在路由器的路由缓存（一个 `DualCache`）中。每个 worker 使用的键、编码与 TTL 都相同，因此整个集群可以共享一个 Redis。在下述键里，`{id}` 是部署的 `model_info.id`，`{minute}` 是 `HH-MM` 格式的 UTC 时间。

![路由缓存键（配置了 Redis 时经 Redis 共享），以及仅保留在本进程内的状态](../img/state-and-cache-keys-1.svg)

| 缓存键 | 写入方 | 读取方 | 值 | TTL | 层级 |
| --- | --- | --- | --- | --- | --- |
| `deployment:{id}:cooldown` | `Health::add_cooldown` | 冷却过滤器、`health().cooldowns` | `{exception_received, status_code, timestamp, cooldown_time}` | 冷却时间 | memory + Redis，memory 每 1 秒对照 Redis 复核一次 |
| `deployment:{id}:allowed_fails` | `Health::record_failure` | 同上 | 失败次数 | 冷却时间 | memory + Redis |
| `deployment:{id}:allowed_fails:{suffix}` | 同上，配合部署级策略 | 同上 | 按错误类型计的失败次数 | 冷却时间 | memory + Redis |
| `{id}:successes`、`{id}:fails` | `Health::record_success`、`Health::record_failure` | 默认错误率冷却规则、`health().failures_this_minute()` | 计数 | 60s | 仅 memory |
| `global_router:{id}:{model}:tpm:{minute}`、`:rpm:` | `Health::record_success` 在每次响应后写入 | 调用前速率限制检查、`health().usage()` | 计数 | 60s | Redis 自增，memory |
| `global_router:{id}:{model}:itpm:{minute}`、`:otpm:` | 输入与输出 Token 速率限制检查 | 同一检查 | 输入与输出 Token 数 | 60s | memory + Redis |
| `{id}:{model}:tpm:{minute}`、`{id}:{model}:rpm:{minute}` | `usage-based-routing-v2` 策略 | 同一策略 | 计数 | 60s | memory，每 1 秒推送到 Redis |
| `{model_group}_map` | `latency-based-routing` 策略 | 同一策略 | 每个部署的延迟与 ttft 样本 | `routing_strategy_args.ttl`，1 小时 | memory + Redis |
| `{model_group}_request_count:{id}` | `least-busy` 策略 | 同一策略 | 正在处理中的请求数 | 1 小时 | memory + Redis |

策略与插件还维护各自的键（上表中的策略计数器、预算限制器、提示词缓存固定项（prompt cache pins），以及部署与会话亲和）。

## 进程本地状态

有些状态属于单个路由器，从不共享。

- 注册表（含其索引与 `registry().version`）以及设置视图，各自以一份快照保存，由 `apply()` 整体换入换出
- 提供商客户端，按部署缓存 `client_ttl` 秒
- `health().health_checks` 中的后台健康检查结果

这些状态在每个进程中都从配置重建，因此部署 ID 必须在各进程之间保持稳定。
