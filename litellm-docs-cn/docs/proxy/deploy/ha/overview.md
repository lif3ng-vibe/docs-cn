---
title: 高可用
sidebar_label: 概述
description: 在实例故障、区域中断和升级期间保持 LiteLLM 可用。使用冗余服务并演练恢复流程。
---

# 高可用

{/* keep-version-note */}

把副本分布在多个可用区（availability zone），以应对实例故障和升级。如果有恢复时间或延迟方面的要求，可以再增加一个区域。

| 主题 | 适用场景 |
| --- | --- |
| [L7 代理搭配 LiteLLM](./haproxy.md) | 缓冲流量突发、限制每个 Pod 的并发数，并扩缩网关副本。 |
| [蓝绿发布](./blue_green.md) | 先验证一套完整的替代部署，再切换流量。 |
| [金丝雀发布](./canary.md) | 在晋升新版本之前，先让它承接一小部分请求。 |
| [多区域](../../multi_region.md) | 运行多个区域网关，共享同一数据库并各自配置区域级 Redis。 |
| [路由](../multi_region/routing.md) | 决定由哪个区域承接请求。 |
| [故障转移](../multi_region/failover.md) | 决定何时摘除一个区域，以及如何恢复。 |

## 让单个区域具备韧性

```mermaid
flowchart LR
    Client[Apps] --> Ingress[Load balancer]
    subgraph Region[One region]
        Ingress --> A[Zone A replicas]
        Ingress --> B[Zone B replicas]
        A --> State[PostgreSQL + Redis]
        B --> State
    end
```

至少运行两个服务副本并放在不同节点上，同时把它们分散到多个可用区。预留足够的空闲容量，保证故障发生后剩余副本能承接全部流量。参见[规格与扩缩容](../sizing.md)以及各云平台的[参考架构](../architecture.md)。

在 Kubernetes 上，使用 [topology spread constraints](https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/) 来摆放副本。[PodDisruptionBudget](https://kubernetes.io/docs/tasks/run-application/configure-pdb/) 可以限制主动驱逐（如节点排水），但不能防止节点或可用区故障。将 Deployment 的滚动更新策略设置为在升级期间保持足够多的副本可用。

## 保护数据服务

一个部署中的所有副本使用同一个逻辑 PostgreSQL 数据库。跨可用区配置数据库复制与自动故障转移，并演练写入者切换后的连接恢复和备份还原。连接池要按最大副本数来估算，包括滚动更新期间多出的 Pod。参见[数据库规格估算](../../db_sizing.md)。

需要共享速率限制计数器、Router 状态和缓存的副本，应使用共享 Redis。配置 Redis 复制与故障转移，并测试 Redis 不可用时各功能的表现。参见[哪些功能需要 Redis](../../redis_requirements.md)与 [Redis 规格估算](../../redis_sizing.md)。

为提供商故障配置并演练[模型回退](../../reliability.md)。

## 使用正确的健康信号

`/health/liveliness` 用于判断进程存活，`/health/readiness` 用于判断实例能否接收流量。两者都不会发起 LLM 请求。可以额外加一个受控的合成请求，用来检查身份验证、模型访问权限和提供商连通性。参见[健康检查](../../health.md)。

默认情况下，配置的数据库不可达时 readiness 会返回 503。如果启用 `allow_requests_on_db_unavailable`，数据库中断期间 readiness 可以保持 200。该设置会改变中断期间的身份验证与配额执行行为，启用前请先阅读[优雅应对数据库不可用](../../prod.md#%E4%BC%98%E9%9B%85%E5%BA%94%E5%AF%B9%E6%95%B0%E6%8D%AE%E5%BA%93%E4%B8%8D%E5%8F%AF%E7%94%A8)。多个区域共享数据库时，请使用[多区域健康策略](../multi_region/failover.md#%E9%80%89%E6%8B%A9%E5%81%A5%E5%BA%B7%E7%AD%96%E7%95%A5)。

## 验证恢复

在测试环境中，依次执行：摘除一个副本、排水一个节点、触发数据库故障转移、中断 Redis 访问。确认剩余容量仍能满足你的延迟与错误率目标。检查计划内排水期间流式响应能正常结束、花费队列能恢复正常。记录从发现故障到恢复服务所耗的时间。如果恢复方案覆盖整个区域中断，请继续阅读[多区域](../../multi_region.md)。
