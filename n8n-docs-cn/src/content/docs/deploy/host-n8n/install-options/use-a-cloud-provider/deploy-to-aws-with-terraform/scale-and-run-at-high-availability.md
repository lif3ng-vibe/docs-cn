---
title: "在 AWS 上扩容并以高可用方式运行"
description: "在 terraform-aws-n8n 模块中配置多主实例、worker 自动扩缩容和 Redis 高可用。"
---


在 terraform-aws-n8n 模块中配置多主实例、worker 自动扩缩容和 Redis 高可用。

[terraform-aws-n8n](https://github.com/n8n-io/terraform-aws-n8n) 模块默认以[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)部署 n8n，并采用[多主实例（multi-main）部署](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/#multi-main-setup)来实现高可用。本页介绍该拓扑对应的模块专属设置：多主实例许可、worker 自动扩缩容，以及 Redis 高可用。

## 多主实例部署

默认情况下，模块会运行多个主（main）pod，并要求企业版许可证。将 `n8n_main_hpa_min_replicas = 1` 可以改为只运行单个主 pod，这样只需 Business 套餐许可证，因为在该模式下 n8n 的多主实例 leader election（主节点选举）功能是关闭的。

:::caution
**单主实例模式在升级时会停机**

设置 `n8n_main_hpa_min_replicas = 1` 后，主 pod 的自动扩缩容上限会被强制为 1，升级改用 `Recreate` 策略，且 pod 中断预算允许驱逐唯一的主 pod。升级和维护期间，编辑器、REST API 以及定时触发器都会停机。请规划好维护窗口。
:::

主 pod 前面的任何负载均衡器或 Ingress 都需要开启会话保持（粘性会话，sticky sessions），让浏览器始终连接到同一个主 pod。模块自带的 Ingress 默认已设置。如果你使用自己的 Ingress，请参阅[自定义 AWS 基础设施](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/customize-the-infrastructure/#客户自管入口)。

## worker 自动扩缩容

worker pod 依据 Redis 队列深度进行扩缩容，由模块自动安装的 [KEDA](https://keda.sh/) 驱动。要检查某个 worker 的自动扩缩器能否连上 Redis：

```bash
kubectl -n n8n get scaledobject
```

健康的扩缩器会报告 `READY=True`。如果报告 `READY=False`，请查看 KEDA operator 日志找原因：

```bash
kubectl -n keda logs -l app=keda-operator | grep -i 'connection to redis'
```

:::note
**worker HPA 的 TARGETS 列可能有误导性**

对于由 KEDA 驱动的 worker HPA，`kubectl get hpa` 的 TARGETS 列经常显示 `<unknown>`，即使自动扩缩容其实工作正常。请改用 `kubectl get scaledobject` 检查扩缩器健康状况。
:::

如果你启用了 [Redis 传输中加密](#redis-传输中加密与-auth)，KEDA 的队列深度触发器会自动使用与 worker 相同的加密、认证连接。

## Redis 高可用

默认情况下，模块将 Redis 部署为单节点的 `aws_elasticache_cluster`，这对 worker 队列和多主实例 leader election 来说都是单点故障。设置 `redis_high_availability_enabled = true` 可以改为部署一个复制组（一主一副本），跨两个可用区（Availability Zone）自动故障转移：

```hcl
module "n8n" {
  # ...
  redis_high_availability_enabled = true
  redis_node_type                 = "cache.r6g.large"
}
```

两个节点都用 `redis_node_type`，因此开启高可用大约会让 Redis 成本翻倍。

:::caution
**高可用并不能避免 pod 重启**

Redis 故障转移大约二十秒即可提升副本为主节点，但 Redis 复制是异步的，因此副本尚未收到的近期队列写入可能丢失。不过，每个 main、worker 和 webhook pod 仍然都会重启：一旦 Redis 不可达的时间超过 `QUEUE_BULL_REDIS_TIMEOUT_THRESHOLD`（默认十秒），n8n 的 Redis 客户端就会退出进程。这是一种快速失败（fail-fast）设计，不是崩溃循环。Kubernetes 会立即把每个 pod 拉起来，只要 Redis 可用，通常一分钟内即可恢复。
:::

### 避免 failover 期间的重启

设置 `n8n_redis_timeout_threshold` 可以延长 n8n 在退出前等待 Redis 的时间。实际可用的预算比你设置的数值更粗略，因为每次失败的连接尝试大约耗时 11.1 秒（1 秒重试间隔加 10 秒连接超时）：

| 你设置的值        | 实际预算     | 退出前的重连次数               |
| ----------------- | ------------ | ------------------------------ |
| `10000`（默认）   | 11.1 秒      | 1                              |
| `30000`           | 33.2 秒      | 3                              |
| `60000`           | 66.4 秒      | 6                              |

由于 DNS 缓存，failover 之后过期的 Redis 端点解析时间可能比 failover 本身还长。实践中把阈值设为 `60000` 就能解决，pod 会记录 `Recovered Redis connection` 日志而不是重启：

```hcl
module "n8n" {
  # ...
  redis_high_availability_enabled = true
  n8n_redis_timeout_threshold     = 60000
}
```

这是一种权衡，不是白捡的好处：同一阈值也决定了 pod 在面对真正挂掉的 Redis 时等多久才重启。对 worker 来说这通常是划算的，因为 Redis 不可达时无论重启与否都无济于事。

### 切换拓扑

在运行中的部署上切换 `redis_high_availability_enabled` 会销毁现有缓存并创建新缓存，那一刻所有排队中或进行中的内容都会丢失。请把它当作维护窗口操作：阻止新任务进入 n8n，等 worker 排空，并在 apply 之前确认 Redis 中的 `bull:jobs:wait`、`bull:jobs:active` 和 `bull:jobs:delayed` 都已清空。

## Redis 淘汰策略

模块将 Redis 的 `maxmemory-policy` 设为 `noeviction`（对应 `redis_maxmemory_policy`），而不是 ElastiCache 默认的 `volatile-lru`。在内存压力下，`noeviction` 模式的 Redis 会以内存溢出错误拒绝新写入，而不是悄悄淘汰队列键（例如任务锁）。这样 Redis 被填满时表现为写入失败和任务锁续期失败，而不是队列数据莫名其妙地消失。请把队列和 n8n 缓存的内存需求合并起来规划 Redis 内存，因为二者共用同一实例。

## Redis 传输中加密与 AUTH

默认情况下，Redis 位于私有子网中，由只放行 VPC 流量的安全组保护，不启用 TLS 也没有密码。设置 `redis_transit_encryption_enabled = true` 可以同时加上两者：模块会启用 TLS、生成 AUTH 令牌，并把它注入每个 n8n 容器。

```bash
terraform output -raw redis_auth_token
```

## 相关资源

* [用 Terraform 部署到 AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/)
* [在 AWS 上部署你的第一个 n8n 实例](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/deploy-your-first-instance/)
* [在 AWS 上配置企业版功能](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/use-enterprise-features-on-aws/)
* [自定义 AWS 基础设施](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/customize-the-infrastructure/)
* [维护并销毁 AWS 部署](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/maintain-and-tear-down/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)

