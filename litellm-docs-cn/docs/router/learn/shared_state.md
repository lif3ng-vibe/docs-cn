---
sidebar_label: "共享状态"
description: "LiteLLM 代理的哪些 worker 通过 Redis 共享路由状态、哪些状态留在单个进程内，以及每份状态的新鲜度有多高。"
---

# 代理 worker 之间的共享状态

{/* keep-version-note */}

生产环境的代理会运行多个 worker，每个 worker 都有各自基于同一份配置构建的 Router。它们通过 Redis 就路由达成一致。本页解释哪些是共享的、哪些不是，以及每份状态能保证多新鲜。

![三个代理 worker，各自拥有一个 Router 和自己的内存 DualCache 层，全部与同一个共享 Redis 同步，后者保存冷却、失败计数、用量与策略状态](../img/shared-state-1.svg)

## 路由缓存

路由器把路由状态保存在一个由 `redis_*` 参数构建的 `DualCache`（`litellm/caching/dual_cache.py`）里。该缓存有两层：内存层和 Redis 层。写入会同时落到两层。读取先查内存，未命中才去查 Redis，随后把 Redis 的值复制回内存。没有配置 Redis 时，路由器只带内存层运行。这对单进程来说没问题，但意味着每个进程都基于自己的视图做路由。

该缓存可从 `router.health().store` 获取。

先读内存可以让 Redis 退出热路径，代价是新鲜度。另一个进程写入的值，只有在本地副本过期后、或者本地从来没有过这个副本时才会被看到。路由器对每种状态的处理方式各不相同。

| 状态 | 键 | 层级 | 其他进程多快能看到 |
| --- | --- | --- | --- |
| 冷却 | `deployment:{id}:cooldown` | 内存 + Redis | 本地副本至少每隔 `DEFAULT_COOLDOWN_REDIS_READ_INTERVAL_SECONDS`（1 秒）会与 Redis 复核一次 |
| 允许失败计数器 | `deployment:{id}:allowed_fails` | 内存 + Redis，在 Redis 中自增 | 自增时即对整个集群生效；Redis 失败时回退为本地计数 |
| 错误率规则的成功 / 失败计数 | `{id}:successes`、`{id}:fails` | 仅内存，60 秒 TTL | 永远不会，每个进程只根据自己的流量判断 |
| 每分钟用量 | `global_router:{id}:{model}:tpm:{HH-MM}`、`...:rpm:...` | 每次响应后在 Redis 中自增 | Redis 中立即可见。worker 的本地副本在下一次写入或下一分钟时追平 |
| 策略状态（usage-based v2、延迟、最少占用） | 策略键 | 内存，每隔 `DEFAULT_REDIS_SYNC_INTERVAL`（1 秒）或在写入时推送到 Redis | 滞后约一秒 |

完整的键清单及其 TTL 见[路由状态与缓存键](../api_reference/state_and_cache_keys.md)。

## 实际含义

冷却是共享的。一个 worker 把某个部署置入冷却后，其他 worker 会在约一秒内停止选中它。

通过 `rpm` 和 `tpm` 实现的速率限制是软性的。进程不会在调用前预留容量，而是读取在响应之后才自增的计数器，因此一次突发流量可能超出部署限额，超出量大致等于整个集群在一个同步间隔内发送的量。代理自身面向密钥与团队的限流器是另一套系统，使用原子 Lua 脚本，路由器并不使用它。

默认的错误率冷却由每个进程自行决定。一个在所有地方都失败掉一半流量的部署，会被每个进程各自置入冷却，而由此产生的冷却键是共享的。设置了 `allowed_fails` 或 `allowed_fails_policy` 时，计数器存放在 Redis 中，阈值对整个集群生效。

![时序：一个 worker 在收到 429 后把某部署的冷却写入 Redis，第二个 worker 读到它并同样过滤该部署，随后该键在两层同时过期](../img/shared-state-2.svg)

## Redis 故障

Redis 失败时路由器仍会继续路由。缓存会记录这次失败并改从内存提供服务，`allowed_fails` 自增则回退为进程自己的计数。直到 Redis 恢复之前，路由质量都会退回到每个进程各自的认知水平。
