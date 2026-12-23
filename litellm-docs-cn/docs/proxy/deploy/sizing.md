---
title: 容量规划与扩缩容
sidebar_label: 概览
description: 为 LiteLLM 规划网关、PostgreSQL 和 Redis 的容量，然后针对你的流量配置自动扩缩。
---

# 容量规划与扩缩容

{/* keep-version-note */}

为网关、PostgreSQL 和 Redis 按同一峰值负载做容量规划。

从预期的请求速率、Token 量和并发流数量入手，用你的应用实际使用的模型和响应长度进行测试。一条长流即使网关 CPU 占用很低，也会持续占用一条连接。

在 Kubernetes 上，把每秒请求数（RPS）和每秒 Token 数（TPS）加入 HPA 的 CPU 与内存目标。参见 [HPA 指标](./autoscaling.md#scale-on-requests-and-tokens-per-pod)。

## 选择指南

| 需要决定的事项 | 指南 |
| --- | --- |
| 网关的 CPU、内存与 worker 数量 | [容量与 worker](../prod.md#%E5%AE%B9%E9%87%8F%E8%A7%84%E5%88%92%E4%B8%8E-worker) |
| 数据库的计算、存储与连接上限 | [数据库容量规划](../db_sizing.md) |
| 哪些功能需要共享状态 | [哪些功能需要 Redis](../redis_requirements.md) |
| Redis 的内存与连接容量 | [Redis 容量规划](../redis_sizing.md) |
| 按 RPS 和 TPS 扩缩网关副本 | [自动扩缩](./autoscaling.md) |
| 高流量下如何降低数据库压力 | [高吞吐部署](../high_throughput.md) |
| 如何把数据库读请求发送到副本 | [数据库只读副本](../db_read_replica.md) |
| 如何调优 worker、关停与服务器 | [服务器调优](../server_tuning.md) |

## 约束数据库连接数

每个 worker 拥有独立的连接池。按自动扩缩器可以启动的最大副本数来规划：

```text
pool limit × workers per replica × maximum replicas
```

为管理服务、迁移和其他数据库客户端预留余量。在启用自动扩缩之前，先用[数据库容量规划](../db_sizing.md#connections-break-before-cpu-does)设定连接池和副本上限。
