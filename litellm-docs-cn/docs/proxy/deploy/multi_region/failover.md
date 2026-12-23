---
title: 多区域故障转移
sidebar_label: 故障转移
description: 检测区域故障，并把新的 LiteLLM 请求发往健康区域。为共享数据库单独制定恢复方案。
---

# 多区域故障转移

{/* keep-version-note */}

故障转移（failover）指在一个区域故障后，把新请求发往健康区域。已有的流式响应可能中断，且幸存区域仍然依赖[共享数据库](../../multi_region.md)。

```mermaid
flowchart LR
    Clients[Apps] --> Route[Global routing]
    Route -.->|Stop new traffic| A[Region A: down]
    Route -->|New requests| B[Region B: healthy]
    B --> DB[(Shared PostgreSQL)]
    B --> Redis[(Region B Redis)]
```

## 选择健康策略

用 `/health/liveliness` 检测进程是否在运行，用 `/health/readiness` 判断网关是否可以承接流量。两者在优雅关停期间都会返回 503，也都不会端到端地测试一次模型请求。参见[健康检查](../../health.md)与 [readiness 实现](https://github.com/BerriAI/litellm/blob/fdafffb84285892c1e97bf8b31d5eba0cbd7420a/litellm/proxy/health_endpoints/_health_endpoints.py)。

| 策略 | 探针行为 | 运维影响 |
| --- | --- | --- |
| 常规数据库服务 | 配置的数据库不可达时，readiness 返回 503。 | 移除无法满足正常服务要求的网关。共享数据库中断可能导致所有区域都未就绪。 |
| 显式降级服务 | 设置 `allow_requests_on_db_unavailable: true` 后，即使数据库不可用，readiness 也可保持 200。 | 只有在降级后的认证与配额执行策略可接受时才路由流量。数据库状态和失败操作需单独监控。 |
| 仅进程存活探针 | 依赖不可用时 liveliness 仍可返回 200。 | 用它监控进程即可。它不能证明该区域能承接正常流量。 |

在选择健康策略之前，先确定数据库中断期间允许哪些操作。不要只为了让流量继续而用 liveness 取代 readiness。`allow_requests_on_db_unavailable` 可能让请求绕过对虚拟密钥的正常数据库检查。请遵循[优雅应对数据库不可用](../../prod.md#%E4%BC%98%E9%9B%85%E5%BA%94%E5%AF%B9%E6%95%B0%E6%8D%AE%E5%BA%93%E4%B8%8D%E5%8F%AF%E7%94%A8)中的私有网络限制，并审查其错误行为。用你部署的版本测试未缓存密钥、缓存过期、预算和模型凭据。

增加一个低流量的测试请求来验证带认证的模型访问。PostgreSQL 和 Redis 的健康状态需分别监控。如果某个共享的提供商模型故障，应让区域继续为其他可用模型服务。设置故障判定与恢复阈值，避免短暂事故期间流量快速来回切换。

## 示例：使用 HAProxy 的主备模式

以下 backend 片段需要一个已有的冗余 HAProxy frontend。frontend 终结客户端 TLS，并把网关流量发往 `litellm_regions`。请替换示例中的私有 ingress 地址和 CA 路径。两个区域 ingress 端点都必须以对该主机名有效的证书提供 `llm.example.com` 服务。

```text title="haproxy.cfg backend 片段"
backend litellm_regions
    mode http
    retries 0
    option httpchk
    http-check send meth GET uri /health/readiness ver HTTP/1.1 hdr Host llm.example.com
    http-check expect status 200
    timeout connect 5s
    timeout server 650s
    default-server check inter 3s fall 3 rise 3
    server region_a 10.10.0.10:443 ssl verify required ca-file /etc/haproxy/ca.pem verifyhost llm.example.com sni str(llm.example.com) check-sni llm.example.com
    server region_b 10.20.0.10:443 ssl verify required ca-file /etc/haproxy/ca.pem verifyhost llm.example.com sni str(llm.example.com) check-sni llm.example.com backup
```

当没有常规服务器可用时，backup 服务器会承接新流量。连续三次探针失败会摘除区域 A，连续三次成功后它重新具备接管资格。探针超时和连接失败都会影响检测时间。`retries 0` 禁用后端重试，由客户端决定是否重试失败的操作。frontend 的超时和流式处理要与 backend 匹配。参见 [HAProxy health checks](https://www.haproxy.com/documentation/haproxy-configuration-tutorials/reliability/health-checks/)与 [server options](https://docs.haproxy.org/3.2/configuration.html#5.2)。

该配置会在区域 A 恢复后自动让它重新成为主用。如果要手动回切（failback），可在它通过你的检查之前不让它参与路由，再通过 ingress 管控流程恢复。为你的[托管路由服务](./routing.md#%E5%AE%9E%E7%8E%B0%E7%A4%BA%E4%BE%8B)配置同等的健康、优先级与恢复设置。

## 区分区域故障与共享层故障

| 故障类型 | 影响范围 | 故障转移能做到什么 |
| --- | --- | --- |
| 单个网关或可用区 | 该区域损失部分容量。 | 区域 ingress 使用幸存的就绪副本。仅当区域无法承载自身负载时才使用全局故障转移。 |
| 某个区域的 ingress 或网络 | 该区域端点不可用。 | 把新请求发往另一个能访问数据库和模型提供商的区域。 |
| 区域级 Redis | 本地计数器、缓存或 Router 状态可能失效。 | 另一个区域有独立的 Redis，但其计数器不包含故障区域的用量。启用自动故障转移前先测试该策略。 |
| 共享 PostgreSQL 写入者 | 所有区域失去同一依赖。 | 仅靠网关路由无法恢复正常的数据库服务。请恢复数据库，或采用事先批准的降级策略。 |
| 共享的提供商端点 | 同一模型可能在所有区域同时故障。 | 使用经过测试的模型回退，或等待提供商恢复。迁移网关未必有用。 |

请确认你的路由产品在所有端点都不健康时的行为。例如，[在没有健康端点时，AWS Global Accelerator 仍可能把流量发给不健康的端点](https://docs.aws.amazon.com/global-accelerator/latest/dg/about-endpoints.html)。不健康状态并不总会阻止请求。

## 恢复共享数据库

设定恢复时间目标（RTO）和恢复点目标（RPO）。异步的区域副本可能有延迟，提升（promotion）可能丢失最近的写入。基于备份的恢复则需要更长时间。

使用数据库服务商文档中的故障转移流程。确立唯一可写的主库，并阻止旧写入者继续接受冲突写入。为每个区域更新或恢复写入端点，验证 TLS、DNS 和连通性。在恢复全部流量之前，测试密钥查询、一次管理写入、花费更新和排队任务。不要在每个网关区域各自提升一个可写数据库。

`DATABASE_URL_READ_REPLICA` 只负责读路由，不会提升 reader，也不会改变 `DATABASE_URL`。参见[数据库只读副本](../../db_read_replica.md)。要在区域之间隔离数据库故障，请使用带独立密钥和预算的[独立部署](../../global_control_plane.md)。

## 测试故障转移与回切

先演练计划内的区域排水：停止新路由，让已有的流式响应结束，确认幸存区域能承接负载。然后再演练突然的区域故障，它可能中断流式响应，使请求结果不确定。为每类操作设置客户端重试上限，连接断开后不要自动重放所有请求。

分别度量故障检测、路由切换、DNS 缓存、新连接成功率、流式响应失败和数据库恢复。回切之前，检查恢复区域的版本、密钥、提供商配额和依赖。逐步增加流量，在恢复区域于负载下保持稳定之前，健康区域保持可用。
