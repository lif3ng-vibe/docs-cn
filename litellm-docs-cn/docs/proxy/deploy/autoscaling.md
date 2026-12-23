---
title: 自动扩缩容
description: 使用 HPA 按每秒请求数、每秒 token 数、CPU 和内存对 LiteLLM 网关 Pod 进行扩缩容。
toc_max_heading_level: 2
---

# 自动扩缩容

{/* keep-version-note */}

对 LiteLLM 扩缩容时，把每秒请求数（RPS）和每秒 token 数（TPS）与 CPU、内存利用率一起使用。请求等待模型提供商时 CPU 占用可能一直很低，因此 RPS 和 TPS 提供了有用的负载信号。

在 [Helm values](./helm.md) 中配置 `gateway.hpa`。分体服务模式下它扩缩容网关，单体服务模式下扩缩容整个代理。

## HPA 指标 {#scale-on-requests-and-tokens-per-pod}

| 指标 | 度量内容 |
| --- | --- |
| RPS | 每个 Pod 每秒完成的请求数 |
| TPS | 每个 Pod 每秒的输入和输出 token 数 |
| CPU | CPU 占用占 Pod CPU request 的百分比 |
| 内存 | 内存占用占 Pod 内存 request 的百分比 |

CPU 和内存指标需要安装 Kubernetes Metrics Server。RPS 和 TPS 需要安装 Prometheus Operator 和 Prometheus Adapter。Adapter 必须在 `custom.metrics.k8s.io` 上为每个网关 Pod 暴露这两个速率。

### Helm values 配置

在 `values.yaml` 中启用指标并设置每个 Pod 的 HPA 目标值。目标值应根据你的模型和流量组合做压测来确定。

```yaml title="values.yaml"
gateway:
  config:
    proxy_config:
      litellm_settings:
        callbacks: [prometheus]
  metricsServer:
    enabled: true
  serviceMonitor:
    enabled: true
    interval: 15s
  hpa:
    enabled: true
    minReplicas: 2
    maxReplicas: 10
    targetCPUUtilizationPercentage: 70
    targetMemoryUtilizationPercentage: 80
    targetRequestsPerSecond: "50"
    targetTokensPerSecond: "100000"
    behavior:
      scaleDown:
        stabilizationWindowSeconds: 300
```

设置容器的 resource requests，Kubernetes 才能计算利用率。合并这些配置时保留你的模型配置和已有回调。如果你的 Prometheus 实例需要标签来选择 ServiceMonitor，添加 `gateway.serviceMonitor.labels`。指标 Service 保持私有。

### Prometheus Adapter

把这些规则加到 [Prometheus Adapter 的配置](https://github.com/kubernetes-sigs/prometheus-adapter/blob/master/docs/config.md)中。这是 Adapter 自己的 `config.yaml`，与 LiteLLM 的 Helm values 是两个文件：

```yaml title="Prometheus Adapter config.yaml"
rules:
  - seriesQuery: 'litellm_proxy_total_requests_metric_total{namespace!="",pod!=""}'
    resources:
      overrides:
        namespace: {resource: namespace}
        pod: {resource: pod}
    name: {as: litellm_requests_per_second}
    metricsQuery: sum(rate(<<.Series>>{<<.LabelMatchers>>}[1m])) by (<<.GroupBy>>)
  - seriesQuery: 'litellm_total_tokens_metric_total{namespace!="",pod!=""}'
    resources:
      overrides:
        namespace: {resource: namespace}
        pod: {resource: pod}
    name: {as: litellm_tokens_per_second}
    metricsQuery: sum(rate(<<.Series>>{<<.LabelMatchers>>}[1m])) by (<<.GroupBy>>)
```

保留 `namespace` 和 `pod` 抓取标签，并且每个 Pod 只抓取一次。`rate()` 返回每秒速率。

### 选择目标值

HPA 采用需要最多副本数的那个指标。例如，400 RPS 分布在五个 Pod 上是每 Pod 80 RPS，目标值 50 需要 8 个副本。TPS、CPU 或内存可能要求更多。

LiteLLM 在请求结束时更新请求和 token 计数器。长流式响应会延迟这些信号，所以要保留一些余量副本。用短请求和长请求分别测试扩容。指标细节见 [Prometheus 指标](../prometheus.md)。

## KEDA 替代方案

chart 在两种部署模式下都支持 `gateway.keda`。安装 KEDA 并禁用 `gateway.hpa`。Prometheus 触发器直接向 Prometheus 查询整个 Helm release 的速率，并按每个副本设置目标值。CPU 和内存需要 Metrics Server。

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
    interval: 15s
  hpa:
    enabled: false
  keda:
    enabled: true
    minReplicaCount: 2
    maxReplicaCount: 10
    pollingInterval: 15
    cooldownPeriod: 300
    triggers:
      - type: cpu
        metricType: Utilization
        metadata:
          value: "70"
      - type: memory
        metricType: Utilization
        metadata:
          value: "80"
    prometheus:
      serverAddress: http://prometheus-operated.monitoring.svc:9090
      targetRequestsPerSecond: "50"
      targetTokensPerSecond: "100000"
```

替换其中的 Prometheus 地址和阈值。生成的查询会按指标 Service 的 `job` 和 release 命名空间筛选，抓取配置中要保留这些标签。自定义触发器放在 `gateway.keda.triggers` 下。回退行为放在 `gateway.keda.fallback`，HPA 行为覆盖放在 `gateway.keda.advanced.horizontalPodAutoscalerConfig.behavior`。

## 验证扩缩容

应用配置后，检查自动扩缩容器并用正常流量组合做测试：

```bash
kubectl -n litellm get hpa
kubectl -n litellm describe hpa
kubectl get --raw '/apis/custom.metrics.k8s.io/v1beta1/namespaces/litellm/pods/*/litellm_requests_per_second'
kubectl get --raw '/apis/custom.metrics.k8s.io/v1beta1/namespaces/litellm/pods/*/litellm_tokens_per_second'
```

HPA 方案要确认两项自定义指标对每个网关 Pod 都返回当前值。KEDA 方案运行 `kubectl -n litellm get scaledobjects` 并检查 KEDA 创建的 HPA。

确认自动扩缩容器在负载下会增加副本。检查请求成功，且在副本停止前进行中的流式响应能正常结束。

选阈值之前先用[容量与扩缩](./sizing.md)测量容量。ECS 或 Cloud Run 使用 [Terraform 指南](./terraform.md)中的扩缩容设置。

## 副本数上限与 chart 默认值

设置 `maxReplicas` 时要考虑集群容量和 PostgreSQL 连接预算。除非启用 `database.connectionPool`，每个 worker 都有各自的连接池。该连接池限制的是每个网关 Pod 的连接数。要为后端 Pod、迁移和滚动更新预留连接。参见[数据库连接上限](../prod.md#%E9%99%90%E5%88%B6%E6%95%B0%E6%8D%AE%E5%BA%93%E8%BF%9E%E6%8E%A5%E6%95%B0)。

| 组件 | 默认启用 HPA | 默认副本范围 | 默认目标值 |
| --- | --- | --- | --- |
| 网关或单体服务 | 是 | 1–10 | 70% CPU，80% 内存 |
| 后端 | 是 | 1–4 | 70% CPU |
| UI | 否 | 启用时 1–3 | 80% CPU |

CPU 和内存目标值以容器 resource requests 的百分比表示利用率。

要固定网关副本数，同时禁用 `gateway.hpa.enabled` 和 `gateway.keda.enabled`，然后设置 `gateway.replicaCount`。后端和 UI 使用各自的 `hpa.enabled` 和 `replicaCount` 字段。所有配置项见 [Helm values 参考](./helm.md#valuesyaml-%E5%8F%82%E8%80%83)。
