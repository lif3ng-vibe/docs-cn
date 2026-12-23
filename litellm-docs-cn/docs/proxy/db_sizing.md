---
title: 数据库容量规划
description: 为 LiteLLM 代理选择可支撑 20K RPS 的 Postgres 规格，包含云厂商建议、连接数预算和存储估算。
---

# 数据库容量规划

配置相关见[生产环境最佳实践](./prod.md)，数据库中存了什么见[数据库中存储的内容](./db_info.md)。Redis 容量规划见 [Redis 容量规划](./redis_sizing.md)。代理的吞吐与延迟见[网关基准测试](../benchmarks.md)。

## 工作负载 {#what-the-proxy-asks-of-the-database}

Postgres 承担两类工作：认证读和计费写。认证通过 `LiteLLM_VerificationToken`、`LiteLLM_UserTable` 和 `LiteLLM_TeamTable` 的索引读完成。缓存可以减少重复读取。

计费会更新密钥、用户、团队和组织的花费。每次请求的日志写入 `LiteLLM_SpendLogs`。数据库容量主要取决于这些写入，因此请启用[花费批量写入](./prod.md#%E6%89%B9%E9%87%8F%E5%86%99%E5%85%A5%E8%8A%B1%E8%B4%B9%E6%95%B0%E6%8D%AE)，并在约 1K RPS 以上时使用 [Redis 事务缓冲](./prod.md#%E4%BC%98%E9%9B%85%E5%BA%94%E5%AF%B9%E6%95%B0%E6%8D%AE%E5%BA%93%E4%B8%8D%E5%8F%AF%E7%94%A8)。

## 按请求速率选择规格

下述实例规格只是规划估算。10K–20K 这一档是在 5K 基线上的外推，日志、批量写入和查询组合保持不变，请用负载测试验证。这些实例系列从 16 vCPU 直接跳到 32 vCPU，因此 10K–20K 共用一档。

存储容量按保留期估算，连接数按下文的工作线程池预算估算。[只读副本](./db_read_replica.md)可以承接部分受支持的读流量，但无法消除主库上的写入竞争。

<span id="cloud-recommendations" />

### AWS RDS for PostgreSQL

| 持续 RPS | 实例类型 | vCPU | RAM |
| --- | --- | --- | --- |
| 最多 1K | `db.m7g.xlarge` | 4 | 16 GiB |
| 1K 到 5K | `db.m7g.2xlarge` | 8 | 32 GiB |
| 5K 到 10K | `db.m7g.4xlarge` | 16 | 64 GiB |
| 10K 到 20K | `db.m7g.8xlarge` | 32 | 128 GiB |

参见 [RDS 实例规格](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.DBInstanceClass.Summary.html)。建议使用 [gp3 存储](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_Storage.html#gp3-storage)、[Multi-AZ](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html) 和 [Database Insights](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_DatabaseInsights.html)。

### Google Cloud SQL for PostgreSQL

| 持续 RPS | 实例类型（Enterprise Plus） | vCPU | RAM |
| --- | --- | --- | --- |
| 最多 1K | `db-perf-optimized-N-4` | 4 | 32 GB |
| 1K 到 5K | `db-perf-optimized-N-8` | 8 | 64 GB |
| 5K 到 10K | `db-perf-optimized-N-16` | 16 | 128 GB |
| 10K 到 20K | `db-perf-optimized-N-32` | 32 | 256 GB |

参见 [Cloud SQL 机型规格](https://docs.cloud.google.com/sql/docs/postgres/machine-series-overview#n2-machine-types)。建议启用区域级高可用和存储自动扩容。SSD 吞吐同时受磁盘容量和 vCPU 上限影响。另请查看[存储限制](https://cloud.google.com/sql/docs/postgres/storage-options-overview)。

### Azure Database for PostgreSQL

| 持续 RPS | 实例类型（General Purpose） | vCore | RAM |
| --- | --- | --- | --- |
| 最多 1K | `D4ds_v5` | 4 | 16 GiB |
| 1K 到 5K | `D8ds_v5` | 8 | 32 GiB |
| 5K 到 10K | `D16ds_v5` | 16 | 64 GiB |
| 10K 到 20K | `D32ds_v5` | 32 | 128 GiB |

参见 [Azure 计算选项](https://learn.microsoft.com/en-us/azure/postgresql/compute-storage/concepts-compute)。建议使用 [Premium SSD v2](https://learn.microsoft.com/en-us/azure/postgresql/configure-maintain/concepts-storage) 和[区域冗余高可用](https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-high-availability)。内置的 [PgBouncer](https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-pgbouncer) 在 `6432` 端口提供连接池。

## 容量规划

### 连接数预算 {#connections-break-before-cpu-does}

连接池被打满时，CPU 还没到上限就可能先出现 `FATAL: sorry, too many clients already`。对于直连 Postgres 的工作线程，要把自动扩缩容的最大实例数和发布期间额外存活的实例都算进去：

```text
direct connections = database_connection_pool_limit × workers_per_instance × (maximum_instances + rollout_overlap)
```

在池上限为 10、每实例 1 个工作线程、最大 100 个实例、发布期间额外多 25 个实例的情况下，网关最多可打开 1250 个连接。还要为后端服务、迁移和运维操作预留容量。连接池可通过[连接数上限配置](./configs.md#%E9%85%8D%E7%BD%AE%E6%95%B0%E6%8D%AE%E5%BA%93%E8%BF%9E%E6%8E%A5%E6%B1%A0%E4%B8%8A%E9%99%90%E4%B8%8E%E8%BF%9E%E6%8E%A5%E8%B6%85%E6%97%B6)设置。

启用 [Helm 中的 `database.connectionPool`](https://docs.litellm.ai/docs/proxy/deploy/helm) 后，同一 pod 内的网关工作线程共享一个 PgBouncer 池。此时网关的 Postgres 连接数预算变为 `maxDbConnections × (maximum_pods + rollout_overlap)`。后端与迁移的连接是直连的，需要单独计算。

| 云平台 | 连接数上限 | 参考 |
| --- | --- | --- |
| AWS RDS 和 Aurora | 默认公式为 `LEAST({DBInstanceClassMemory/9531392}, 5000)`。请核对实例实际生效的参数。 | [RDS 参数默认值](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_Limits.html#RDS_Limits.MaxConnections) |
| GCP Cloud SQL | 默认值由实例内存推导而来。除非你自行设置了该 flag，否则调整实例规格后会自动更新。 | [Cloud SQL 标志](https://cloud.google.com/sql/docs/postgres/flags#postgres-m) |
| Azure 弹性服务器 | `D4ds_v5` 允许 1718 个总连接、1703 个应用连接；`D8ds_v5` 允许 3437 个总连接、3422 个应用连接。 | [Azure 限制](https://learn.microsoft.com/en-us/azure/postgresql/configure-maintain/concepts-limits#maximum-connections) |

如果应用侧需求超过了数据库连接预算，请使用 RDS Proxy、Azure 内置的 PgBouncer 或其他连接池工具。使用池化会话时请设置 [`database_disable_prepared_statements: true`](./configs.md#%E7%A6%81%E7%94%A8%E6%9C%8D%E5%8A%A1%E7%AB%AF%E9%A2%84%E7%BC%96%E8%AF%91%E8%AF%AD%E5%8F%A5)。

事务在等待共享的花费行时，连接也会一直被占用。LiteLLM 为花费汇总（rollup）事务设置了 `SPEND_ROLLUP_LOCK_TIMEOUT_MS`，默认 5000 毫秒。超过该等待时间后 Postgres 会取消该语句，LiteLLM 则把这些行重新排队到下一次刷写，并释放连接。要查看锁等待，可运行：

```sql
SELECT query, count(*)
FROM pg_stat_activity
WHERE wait_event_type = 'Lock'
GROUP BY query
```

### 存储与写入吞吐

存储容量取决于请求日志量和保留期。先按每条日志请求 1–2 KB（不含提示词）估算，再实测实际的行和索引大小。开启 `store_prompts_in_spend_logs` 可能把这个值放大 10 倍左右。

```text
log data bytes = logged requests per second × 86400 × retention days × bytes per request
```

| 持续日志记录 RPS | 每天日志数据量（按每条 1–2 KB 计） |
| --- | --- |
| 10K | 0.864–1.728 TB |
| 15K | 1.296–2.592 TB |
| 20K | 1.728–3.456 TB |

以上按十进制 TB 估算，未包含索引、WAL 和维护所需空闲空间。请乘以保留天数，并把这些开销加上。

以下数值可作为写入测试的起点，之后再根据保留期扩大存储。由于批量写入会改变写入速率，请在 10K、15K 和 20K 档位实测写入延迟和 IOPS。

| 持续 RPS | SSD 起步容量 | IOPS 起步值 |
| --- | --- | --- |
| 最多 1K | 200 GB | 3000 |
| 1K 到 5K | 500 GB | 5000 |
| 5K 到 20K | 1 TB | 10000 |

### 让数据库保持精简

用 `proxy_batch_write_at: 60` 批量写入花费数据。把[错误日志排除在数据库之外](./prod.md#%E4%B8%8D%E8%A6%81%E6%8A%8A%E9%94%99%E8%AF%AF%E6%97%A5%E5%BF%97%E5%86%99%E8%BF%9B%E6%95%B0%E6%8D%AE%E5%BA%93)，并设置[花费日志保留期](./spend_logs_deletion.md)。如果不需要在界面中看到每次请求的记录，可以设置 `disable_spend_logs: True`，把成本数据留在你的日志集成里。只有在需要提示词历史时才开启 `store_prompts_in_spend_logs`，因为它还会增加网关内存占用。

## 需要监控的指标

关注连接数与 `max_connections` 的对比、写入延迟、锁等待和存储增长。用 `litellm_in_memory_spend_update_queue_size` 和 `litellm_redis_spend_update_queue_size` 观察排队中的花费更新。用 `litellm_pod_lock_manager_size` 检查事务缓冲刷写锁。
