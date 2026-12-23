---
title: Redis 容量规划
description: 为 LiteLLM 代理做 Redis 容量规划，覆盖最高 20K RPS，提供云厂商推荐、分片容量与内存建议。
---

# Redis 容量规划

接入设置参见[生产环境中的 Redis](./prod.md#redis)与[缓存配置](./caching_redis.md)。Postgres 的容量规划见[数据库容量规划](./db_sizing.md)。

## 工作负载 {#what-the-proxy-asks-of-redis}

Redis 存储速率限制计数器、路由器与冷却状态，以及缓存的响应。开启 `use_redis_transaction_buffer` 后，它还会暂存花费更新，直到 LiteLLM 把它们写入 Postgres。

内存取决于你启用的功能、缓存保留时长和响应大小。吞吐量取决于命令量和每个分片的容量。给单个节点增加 vCPU 并不能保证吞吐量成比例提升。[Google 建议在需要更高吞吐量时增加分片](https://docs.cloud.google.com/memorystore/docs/cluster/cluster-node-specification)。

没有共享的 Redis 状态时，每个网关都会各自执行速率限制并维护自己的缓存，实际限额可能随实例数成倍放大。

## 按请求速率选型

<span id="cloud-recommendations" />

请把这些配置当作压测的起点。AWS 与 GCP 两张表假设一个主分片可以支撑 2,500 LiteLLM RPS，并为突发流量留有余量。这只是示例假设，不是基准测试结果。请在开启你所需要的功能后实测每种节点类型，并按 `primary shards = ceil(target RPS / measured RPS per primary)` 计算。

请对整个集群做测试，因为键分布和共享计数器都可能限制扩展。内存总量不含预留开销与副本上的数据拷贝。

### AWS ElastiCache

| Target RPS | Node type | Primary shards | Usable primary memory |
| --- | --- | --- | --- |
| Up to 1K | `cache.m7g.xlarge` | 1 | About 9.70 GiB |
| 1K to 5K | `cache.m7g.xlarge` | 2 | About 19.40 GiB |
| 5K to 10K | `cache.m7g.xlarge` | 4 | About 38.79 GiB |
| 10K to 15K | `cache.m7g.xlarge` | 6 | About 58.19 GiB |
| 15K to 20K | `cache.m7g.xlarge` | 8 | About 77.58 GiB |

每个[节点](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/CacheNodes.SupportedTypes.html)有 12.93 GiB 内存，默认还会[预留 25% 内存](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/redis-memory-management.html)。请为每个主分片添加一个副本，并启用 [Multi-AZ 与自动故障转移](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/AutoFailover.html)。多分片场景请使用 [Redis Cluster 配置](./caching_redis.md#redis-cluster)。

ElastiCache Serverless 支持响应缓存。[Valkey 语义缓存](./caching_semantic.md#valkey)则需要带 search 模块的基于节点的集群。

### Google Cloud Memorystore for Redis Cluster

| Target RPS | Node type | Primary shards | Usable primary memory |
| --- | --- | --- | --- |
| Up to 1K | `redis-highmem-medium` | 1 | 10.4 GB |
| 1K to 5K | `redis-highmem-medium` | 2 | 20.8 GB |
| 5K to 10K | `redis-highmem-medium` | 4 | 41.6 GB |
| 10K to 15K | `redis-highmem-medium` | 6 | 62.4 GB |
| 15K to 20K | `redis-highmem-medium` | 8 | 83.2 GB |

每个[节点](https://docs.cloud.google.com/memorystore/docs/cluster/cluster-node-specification)有 2 个 vCPU，扣除预留开销后有 10.4 GB 可写内存。请使用 [Redis Cluster 配置](./caching_redis.md#redis-cluster)，并采用[多可用区部署，为每个主分片配置一个副本](https://docs.cloud.google.com/memorystore/docs/cluster/create-instances)。

### Azure Managed Redis

这些 SKU 是内存容量的起点。每个 SKU 的分片数量由 Azure 管理。选定 SKU 之前，请先用压测验证吞吐量。

| Target RPS | Balanced SKU | Memory | Usable memory |
| --- | --- | --- | --- |
| Up to 1K | `B10` | 12 GB | About 9.6 GB |
| 1K to 5K | `B20` | 24 GB | About 19.2 GB |
| 5K to 10K | `B50` | 60 GB | About 48 GB |
| 10K to 20K | `B100` | 120 GB | About 96 GB |

这些 [SKU 规格](https://azure.microsoft.com/en-us/pricing/details/managed-redis/)给出的是 Azure [预留 20%](https://learn.microsoft.com/en-us/azure/redis/plan-tiers-and-capacity#reserved-memory)之后的可用内存。如果瓶颈在吞吐量而内存尚有余量，请测试同后缀的 Compute Optimized SKU，例如用 `X50` 替代 `B50`。

请启用[高可用性](https://learn.microsoft.com/en-us/azure/redis/overview#high-availability)。在支持可用区的区域，Azure 会把节点分布到多个可用区。

## 容量规划

### 功能容量

请运行 Redis 7.0 或更新版本。为计数器、路由器状态、缓存的响应以及排队中的花费更新预留内存。响应缓存会随响应大小和保留时长增长，因此内存需求不能只看 RPS。

正常运行期间应避免发生逐出（eviction）。逐出不仅会清掉缓存的响应，还可能清掉速率限制计数器或排队中的花费更新。如果使用了事务缓冲区，请配置受支持的持久化，并在故障转移时测试排队更新的恢复。

在大约 1K RPS 或 10 个网关实例规模以上，请使用 [Redis 事务缓冲区](./prod.md#redis-%E4%BA%8B%E5%8A%A1%E7%BC%93%E5%86%B2%E5%8C%BA)来减轻 Postgres 的写入压力，并把队列的峰值大小计入 Redis 内存预算。

### 连接预算

每个网关 worker 都会打开一个 Redis 连接池。把连接池大小与托管服务的连接数上限对比时，请计入网关实例数的最大值。

如果看到 `Got exception from REDIS No connection available`，请先检查客户端连接池，再考虑调整 Redis 规格。当连接池对负载而言太小时，调大 `cache_params` 中的 `max_connections`。

## 监控要点

关注内存使用量与 `maxmemory` 的对比、逐出情况、命令延迟以及连接数。通过 `litellm_redis_spend_update_queue_size` 和 `litellm_in_memory_spend_update_queue_size` 查看排队中的花费更新。用 `litellm_pod_lock_manager_size` 检查当前哪个 pod 持有事务缓冲区的落盘锁。
