---
title: L7 代理搭配 LiteLLM
sidebar_label: L7 代理搭配 LiteLLM
description: 使用 L7 代理缓冲短暂的流量突发，并把请求路由到健康的 LiteLLM 副本。本示例使用 Kubernetes 上的 HAProxy。
toc_max_heading_level: 2
---

import HAProxyKubernetesArchitecture from '@site/src/components/HAProxyKubernetesArchitecture';

# L7 代理搭配 LiteLLM

{/* keep-version-note */}

L7 代理可以缓冲短暂的流量突发、限制并发请求数，并把流量路由到健康的 LiteLLM 副本。本示例使用 **Kubernetes 上的 HAProxy**，并启用 LiteLLM 准入控制（admission control）与 KEDA 自动扩缩容。**HAProxy 与 KEDA 均为可选项**；如果现有的 ingress 与自动扩缩容组件已能提供下述控制能力，可直接复用。

<HAProxyKubernetesArchitecture />

## 容量规划

在多个节点和可用区之间保留热备副本，并为故障 Pod 与滚动更新峰值预留余量。内存要按并发请求、排队负载和流式响应来估算；数据库连接数则要按最大副本数、worker 数量和迁移任务来分配。参见 [规格与扩缩容](../sizing.md)、[连接数上限](../../prod.md#%E9%99%90%E5%88%B6%E6%95%B0%E6%8D%AE%E5%BA%93%E8%BF%9E%E6%8E%A5%E6%95%B0)与[使用 Helm 部署 GKE](../cloud/gcp.md#gke-with-helm)。

## 负载均衡

LiteLLM 的准入队列保护每个 worker，但排队的请求仍留在该 worker 上。HAProxy 则能在**请求到达 LiteLLM 之前**提供按 Pod 的连接数上限和短队列，从而在流量突发时减轻 worker 的压力。如果你现有的 ingress 已提供同等的限制与缓冲能力，可以直接复用。

每个 HAProxy 副本各自维护自己的队列。**未分配的后端队列**中的请求可以使用任意就绪 Pod，包括新加入的 Pod；而按 server 排队的请求则已被指派给该 Pod。

本示例假设客户端使用 HTTP/1.1，且每个 Pod 只有一个 worker。请在 ingress 处终结 TLS，并把示例地址替换为通过服务发现维护的 Pod IP。应直接路由到 Pod：Kubernetes Service 的 VIP 会掩盖单个 Pod 的容量。各项限制请根据自身工作负载调整。

```text title="haproxy.cfg"
defaults
    mode http
    timeout connect 3s
    timeout check 3s
    timeout client 180s
    timeout server 180s
    timeout queue 2s

frontend gateway
    bind :8080
    maxconn 1024
    default_backend gateways

backend gateways
    balance leastconn
    option http-server-close
    option httpchk GET /health/readiness
    http-check expect status 200
    server pod1 10.0.0.11:4000 check maxconn 64 maxqueue 8
    server pod2 10.0.0.12:4000 check maxconn 64 maxqueue 8
```

按 server 配置的 `maxconn` 限制进行中的上游请求数；`maxqueue` 限制已指派并在等待的请求数。frontend 的 `maxconn` 限制已接受的客户端连接数，队列超时则返回 `503`。client/server 超时衡量的是**空闲时间**，而非总时长。上述限制对每个 HAProxy 副本分别生效；同时也要考虑操作系统监听队列（listener backlog）的容量。

## 准入控制

启用[按 worker 的准入控制](../../server_tuning.md#%E5%8D%95-worker-%E5%87%86%E5%85%A5%E6%8E%A7%E5%88%B6)，并配置一个小队列：

```yaml
general_settings:
  max_in_flight_requests_per_worker: 64
  max_queued_requests_per_worker: 8
  admission_queue_timeout_seconds: 1.0
```

队列已满或队列超时会返回 `503` 和 `retry-after: 1`。客户端应遵循该响应头，并使用带抖动（jitter）和总时限的有界重试。请与 [Router 重试](../../../routing.md)协同配置；避免重放不完整的流式响应，或副作用不确定的请求。

配合[共享 Redis](../../redis_requirements.md) 应用[密钥与团队速率限制](../../rate_limits.md)，实现租户级配额。这些控制不会在 worker 之间迁移排队的请求，也不能替代准入限制。

## 自动扩缩容

**基于请求数的自动扩缩容并不需要 KEDA。** KEDA 的作用是把 Prometheus 查询接入 Kubernetes HPA，并代为管理 HPA。[HPA 搭配 Prometheus Adapter](../autoscaling.md#scale-on-requests-and-tokens-per-pod) 同样支持按请求数扩缩容；如果已在用该方案，请继续沿用。

除了 RPS 之外，还可以基于 `litellm_admission_admitted_requests` 和 `litellm_admission_queued_requests` 扩缩容。这两个 gauge 都不包含 HAProxy 队列，而已完成请求计数器在长流式响应下会滞后。同时也要监控队列深度、拒绝数、CPU 与内存。

使用这个 KEDA 示例时，请先安装 KEDA 与 Prometheus Operator，然后合并以下 Helm values，并保留已有的 callbacks 配置。该示例以每个 Pod 48 个进行中请求为目标，请结合自身 worker 上限调整。

```yaml
gateway:
  config:
    proxy_config:
      litellm_settings:
        callbacks: [prometheus]
  metricsServer:
    enabled: true
  serviceMonitor:
    enabled: true
  hpa:
    enabled: false
  keda:
    enabled: true
    minReplicaCount: 4
    maxReplicaCount: 20
    pollingInterval: 15
    prometheus:
      serverAddress: http://prometheus-operated.monitoring.svc:9090
      targetRequestsPerSecond: "50"
    triggers:
      - type: prometheus
        metricType: AverageValue
        metadata:
          serverAddress: http://prometheus-operated.monitoring.svc:9090
          query: 'sum(litellm_admission_admitted_requests{namespace="litellm",job="litellm-gateway-metrics"}) + sum(litellm_admission_queued_requests{namespace="litellm",job="litellm-gateway-metrics"})'
          threshold: "48"
          ignoreNullValues: "false"
```

设置你的命名空间、metrics Service 的 job 标签、地址和阈值，并确认这两个 gauge 确实存在。`ignoreNullValues: "false"` 会把缺失结果视为错误；请为指标故障配置 [KEDA fallback](../autoscaling.md#keda-%E6%9B%BF%E4%BB%A3%E6%96%B9%E6%A1%88)。

保持热备容量：短队列能吸收流量突发，但无法保证请求可以等待新 Pod 启动完成。当 worker 被阻塞时，metrics sidecar 可能返回冻结的计数器，因此在监控抓取失败之外，还要监控外部健康探针和请求延迟。
